import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'

export const tau=Math.PI*2
export const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x))
export const ease=x=>(x=clamp(x),x*x*(3-2*x))
export const lerp=(a,b,t)=>a+(b-a)*t
export const vec=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
export const hex=(n,d=2)=>(n>>>0).toString(16).toUpperCase().padStart(d,'0')
export const bits=n=>(n&255).toString(2).padStart(8,'0')
export const teal=0x46ffcb, amber=0xffad49, blue=0x51beff
export function rng(seed=7581){
 return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
}
export function texture(w,h,draw){
 const el=document.createElement('canvas')
 el.width=w;el.height=h
 const ctx=el.getContext('2d')
 draw?.(ctx,w,h)
 const t=new T.CanvasTexture(el)
 t.colorSpace=T.SRGBColorSpace
 t.anisotropy=4
 return t
}
export function noise(ctx,w,h,amount=12){
 const r=rng(),img=ctx.getImageData(0,0,w,h),a=img.data
 for(let i=0;i<a.length;i+=4){
   const f=(r()+r()-1)*amount
   a[i]+=f;a[i+1]+=f;a[i+2]+=f
 }
 ctx.putImageData(img,0,0)
}
export function environment(){
 // Studio softboxes in linear HDR. PMREM filters them once for every roughness.
 const w=512,h=256,arr=new Uint16Array(w*h*4)
 // Rectangular softboxes and black flags, projected from a three-dimensional
 // light tent. Finite area and soft edges give metals broad highlight rolls.
 const lights=[
  [-.92,.78,-.35,.64,.44,6.4,1,.91,.79],
  [.9,.48,.26,.21,.84,4.2,.78,.89,1],
  [.48,.43,-1,.75,.064,14,.72,.85,1],
  [-.43,.68,-.98,.055,.53,12,1,.92,.78],
  [.14,.97,.41,.46,.18,2.7,1,1,1],
  [-.57,.14,.92,.74,.043,6,1,.72,.41],
  [-.97,.08,-.5,.028,.59,10,1,1,1]
 ].map(([x,y,z,width,height,intensity,...rgb])=>{
  const n=vec(x,y,z).normalize(),a=vec().crossVectors(n,vec(0,1,0)).normalize()
  return {n,a,b:vec().crossVectors(n,a),width,height,intensity,rgb}
 })
 const dir=vec()
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const phi=tau*(x/w-.5),theta=Math.PI*(y/h-.5),idx=(x+y*w)*4
  dir.set(Math.cos(theta)*Math.cos(phi),Math.sin(theta),Math.cos(theta)*Math.sin(phi))
  const base=.009+.075*Math.max(0,dir.y)+.032*Math.max(0,-dir.y)
  const light=[base,base*1.07,base*1.15]
  for(const {n,a,b,width,height,intensity,rgb} of lights){
   const z=n.dot(dir)
   if(z<=0)continue
   const u=Math.abs(a.dot(dir))/(z*width),v=Math.abs(b.dot(dir))/(z*height)
   const d=Math.max(u,v)
   if(d>=1.15)continue
   const f=intensity*(1-ease((d-.89)/.26))*(1-.46*v*v)
   for(let j=0;j<3;j++)light[j]+=rgb[j]*f
  }
  for(let c=0;c<4;c++)arr[idx+c]=T.DataUtils.toHalfFloat(light[c]??1)
 }
 const t=new T.DataTexture(arr,w,h,T.RGBAFormat,T.HalfFloatType)
 t.mapping=T.EquirectangularReflectionMapping
 t.needsUpdate=true
 return t
}

export function kit(){
 const root=new T.Group(),fixed=new T.Group()
 root.add(fixed)
 const geometries=new Map(),materials=new Map(),all=new Set()
 const keep=o=>(all.add(o),o)
 const reuse=(id,f)=>{if(!geometries.has(id))geometries.set(id,keep(f()));return geometries.get(id)}
 const mat=(color,metalness=.05,roughness=.42,extra={})=>keep(new T.MeshStandardMaterial({color,metalness,roughness,...extra}))
 const basic=(color,extra={})=>keep(new T.MeshBasicMaterial({color,...extra}))
 const solid=color=>{
  if(color.isMaterial)return color
  if(!materials.has(color))materials.set(color,mat(color))
  return materials.get(color)
 }
 // Use independent roughness and relief so highlights move over a machined
 // or injection-molded surface without painting light into the base color.
 function finish(milled){
  const r=rng(milled?212:41)
  const t=keep(texture(512,512,(ctx,w,h)=>{
    const img=ctx.createImageData(w,h)
    for(let y=0;y<h;y++){
     const line=milled?(r()-.5)*46:0
     for(let x=0;x<w;x++){
      const i=4*(x+y*w)
      const grain=(r()+r()-1)*(milled?24:54)
      const value=116+line+grain
      img.data[i]=value;img.data[i+1]=196+grain+line;img.data[i+2]=value;img.data[i+3]=255
     }
    }
    ctx.putImageData(img,0,0)
    for(let i=0;i<(milled?440:25);i++){
     const x=r()*w,y=r()*h
     ctx.strokeStyle=r()>.55?'#ffffff64':'#14141072'
     ctx.lineWidth=.25+r()*.7
     ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+r()*94,y+(r()-.5)*(milled?1:31));ctx.stroke()
    }
  }))
  t.colorSpace=T.NoColorSpace
  t.wrapS=t.wrapT=T.RepeatWrapping
  return {roughnessMap:t,bumpMap:t,bumpScale:milled?.0011:.0017}
 }
 const satin=finish(true),mold=finish(false)
 const steel=mat(0xc2c6c7,.94,.36,satin),chrome=mat(0xe2e5e8,.98,.132),gold=mat(0xffbc55,.93,.31,satin),
 copper=mat(0xd87d45,.86,.31,satin),dark=mat(0x252a30,.57,.41,satin),black=mat(0x14161a,.05,.52,mold),
 resin=mat(0x26282b,.08,.72,mold),ceramic=mat(0xa67747,.11,.36)
 const add=(obj,x=0,y=0,z=0,parent=fixed)=>{
  obj.position.set(x,y,z);parent.add(obj);return obj
 }
 const group=(x,y,z,p)=>add(new T.Group(),x,y,z,p)
 const mesh=(geometry,m,x,y,z,p)=>{
  const obj=new T.Mesh(keep(geometry),solid(m))
  obj.receiveShadow=true;obj.castShadow=!obj.material.transparent
  return add(obj,x,y,z,p)
 }
 function box(x,y,z,w,h,d,m,r=0,p){
  r=Math.min(w/2,h/2,d/2,r)
  const geometry=r?reuse([w,h,d,r].join(),()=>new RoundedBoxGeometry(w,h,d,1,r)):reuse('box',()=>new T.BoxGeometry())
  const obj=mesh(geometry,m,x,y,z,p)
  if(!r)obj.scale.set(w,h,d)
  return obj
 }
 function cyl(x,y,z,r,h,m,p,n=48,rt=r){
  const geo=reuse('c'+n+'/'+rt/r,()=>new T.CylinderGeometry(rt/r,1,1,n))
  const o=mesh(geo,m,x,y,z,p)
  o.scale.set(r,h,r)
  return o
 }
 function ring(x,y,z,r,tube,m,p,n=64){
  const obj=mesh(reuse('t'+[r,tube,n],()=>new T.TorusGeometry(r,tube,10,n)),m,x,y,z,p)
  obj.rotation.x=Math.PI/2
  return obj
 }
 function tube(points,r,m,p,round=false){
  const curve=round?new T.CatmullRomCurve3(points.map(v=>vec(...v))):new T.CurvePath()
  if(!round)for(let i=1;i<points.length;i++)curve.add(new T.LineCurve3(vec(...points[i-1]),vec(...points[i])))
  return mesh(new T.TubeGeometry(curve,round?points.length*4:points.length*2,r,7,false),m,0,0,0,p)
 }
 function plane(x,y,z,w,d,m,p){
  const o=mesh(reuse('plane',()=>new T.PlaneGeometry(1,1)),m,x,y,z,p)
  o.rotation.x=-Math.PI/2;o.scale.set(w,d,1)
  o.castShadow=false
  return o
 }
 const soft=keep(texture(128,128,c=>{
   const g=c.createRadialGradient(64,64,0,64,64,64)
   for(const [d,a] of [[0,1],[.15,.72],[.45,.21],[.8,.03],[1,0]])g.addColorStop(d,'rgba(255,255,255,'+a+')')
   c.fillStyle=g;c.fillRect(0,0,128,128)
 }))
 const ao=basic(0x000000,{map:soft,transparent:true,opacity:.86,depthWrite:false})
 const shadow=(x,y,z,w,d,p)=>plane(x,y+.004,z,w*1.95,d*1.95,ao,p)
 function glow(x,y,z,r,color=teal,p=root){
  const m=keep(new T.SpriteMaterial({map:soft,color,transparent:true,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false}))
  const o=add(new T.Sprite(m),x,y,z,p);o.scale.setScalar(r);o.renderOrder=8;return o
 }
 function label(x,y,z,text,width,color='#d2ddd5',p,rotation=0){
   const size=Math.max(96,text.length*38),tex=keep(texture(size,80,(c,w,h)=>{
    c.fillStyle=color;c.textAlign='center';c.textBaseline='middle';c.font='bold 54px Mono,monospace';c.fillText(text,w/2,h/2,w*.97)
   }))
   const o=plane(x,y,z,width,width*80/size,mat(0xffffff,.12,.61,{map:tex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1}),p)
   o.rotateZ(rotation)
   return o
 }
 function cover(x,y,z,w,d){
  const glass=mat(0x24303b,.45,.082,{transparent:true,opacity:.118,depthWrite:false,envMapIntensity:2})
  // Keep cover and emissive surface in the same pass even with a cached PCB.
  const pane=plane(x,y,z,w,d,glass,root)
  pane.renderOrder=3
 }
 function screen(x,y,z,w,d,res=512,p=root){
   const image=keep(texture(res,Math.round(res*d/w)))
   image.generateMipmaps=false;image.minFilter=T.LinearFilter
   const m=basic(0xffffff,{map:image,toneMapped:false})
   const o=plane(x,y,z,w,d,m,p)
   const ctx=image.image.getContext('2d')
   let last=null
   return {o,draw(id,f){
    if(id===last)return
    last=id;f(ctx,image.image.width,image.image.height);image.needsUpdate=true
   }}
 }
 function bolt(x,y,z,r,p){
  const cap=reuse('socket',()=>{
   const profile=[[.44,.09],[.5,.18],[.82,.18],[.96,.112],[1,.036],[1,-.05],[.94,-.13],[.33,-.13]]
   return new T.LatheGeometry(profile.reverse().map(([x,y])=>new T.Vector2(x,y)),36)
  })
  const height=Math.min(r,.23)
  mesh(cap,steel,x,y,z,p).scale.set(r,height,r)
  cyl(x,y+.045*height,z,r*.49,.065*height,chrome,p,6,r*.432)
  cyl(x,y+.083*height,z,r*.442,.018*height,black,p,6)
  ring(x,y+.146*height,z,r*.837,r*.032,chrome,p,36)
  cyl(x,y-.139*height,z,r*1.06,height*.061,dark,p,36)
 }
 function batch(parent=fixed){
  // Keep labels, dynamic materials and translucent parts separate.
  parent.updateWorldMatrix(true,true)
  const inv=parent.matrixWorld.clone().invert(),buckets=new Map()
  parent.traverse(o=>{
   if(!o.isMesh||Array.isArray(o.material)||o.material.transparent||o.geometry.attributes.color)return
   if(!buckets.has(o.material))buckets.set(o.material,[])
   buckets.get(o.material).push(o)
  })
  for(const [material,items] of buckets){
    if(items.length<2)continue
    const pieces=items.map(o=>{
      const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()
      g.applyMatrix4(new T.Matrix4().multiplyMatrices(inv,o.matrixWorld))
      o.removeFromParent()
      return g
    })
    const merged=mergeGeometries(pieces,false)
    mesh(merged,material,0,0,0,parent)
    for(const g of pieces)g.dispose()
  }
 }
 function dispose(){
  all.forEach(o=>{if(o.map)o.map.dispose();o.dispose()})
  root.clear()
 }
 return {root,fixed,cover,soft,mat,basic,add,group,mesh,box,cyl,ring,tube,plane,shadow,glow,label,screen,bolt,batch,keep,dispose,
  steel,chrome,gold,copper,dark,black,resin,ceramic,satin,mold}
}
