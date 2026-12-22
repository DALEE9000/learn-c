import * as T from 'three'
import {optics} from './optics.js'
import {kit,environment,vec,clamp,ease} from './kit.js'
import {instrument} from './board.js'
import {die,memory} from './silicon.js'
import {disk,fan,speaker} from './mechanics.js'
import {panel} from './panel.js'

const factories={cpu:k=>die(k,false),gpu:k=>die(k,true),ram:memory,disk,fan,speaker,panel}
export function studio(canvas,fail){
 const gl=canvas.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'high-performance'})
 if(!gl)throw Error('WebGL 2 unavailable')
 const r=new T.WebGLRenderer({canvas,context:gl,antialias:true})
 r.setClearColor(0x0c141c)
 r.toneMapping=T.ACESFilmicToneMapping
 r.toneMappingExposure=.92
 r.shadowMap.enabled=true
 r.shadowMap.type=T.PCFSoftShadowMap
 r.shadowMap.autoUpdate=false
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(32,1,.12,95)
 const env=environment(),pm=new T.PMREMGenerator(r),studioMap=pm.fromEquirectangular(env)
 pm.dispose();env.dispose()
 scene.environment=studioMap.texture
 scene.environmentIntensity=.53
 const key=new T.DirectionalLight(0xfff0df,1.82),fill=new T.DirectionalLight(0xa5c7ff,.62)
 key.position.set(-5,9,3);fill.position.set(5,4,-6)
 key.castShadow=true
 Object.assign(key.shadow.camera,{left:-9,right:9,top:9,bottom:-9,near:.1,far:30})
 key.shadow.mapSize.set(2048,2048)
 key.shadow.bias=-.00016;key.shadow.normalBias=.011;key.shadow.radius=3
 scene.add(key,fill,new T.HemisphereLight(0xe5f6ff,0x858994,.1))
 let model,k,last,width,height,scale=.82,moving=false,base,shadow
 // On a slower GPU, hold the camera still between gestures and reuse the
 // board's color AND depth. Motors, chips, screens and signals remain live.
 const at=vec()
 const canCache=!!gl.getExtension('EXT_color_buffer_float')
 const lens=canCache?optics(r):null,backdrop=lens?.backdrop
 let frozen=null,signature=''
 if(backdrop){backdrop.frustumCulled=false;backdrop.renderOrder=-1000;backdrop.visible=false;scene.add(backdrop)}
 function remove(){
  if(k){scene.remove(k.root);k.dispose();k=null}
 }
 function load(type,id,lesson){
   if(last===type&&type!=='panel')return
   remove()
   r.localClippingEnabled=type==='speaker'
   k=kit();k.variableResistors=lesson==='bench'
   model=factories[type]?factories[type](k,id,lesson):instrument(k,type)
   k.batch()
   scene.add(k.root)
   shadow=true;last=type;signature='';frozen=null
 }
 function size(w,h,ratio=scale){
   if(!w||!h)return
   width=w;height=h;scale=ratio
   base=Math.min(1.5,Math.max(devicePixelRatio,1.35),Math.sqrt(1560000/(w*h)))
   cam.aspect=w/h;cam.updateProjectionMatrix()
   r.setSize(Math.ceil(w*base*(moving?scale:1)),Math.ceil(h*base*(moving?scale:1)),false)
 }
 function draw(state,view,orbiting=false){
   const {time,i}=state
   model.update(state)
   const cache=canCache&&(!view.auto||scale<.8)&&moving&&!orbiting
   if(cache&&frozen===null)frozen=ease(time/12)-.5
   const a=view.auto?(frozen??(ease(time/12)-.5)):0
   const yaw=model.yaw+view.x+a*.32,pitch=clamp(model.pitch+view.y+.08*a,.24,1.52)
   const d=model.span/(2*Math.tan(cam.fov*Math.PI/360)*Math.min(1.54,cam.aspect)*view.zoom*(1+.06*a))
   const [title,x,y,z]=model.targets[i]
   const follow=view.zoom>1?clamp((view.zoom-1)*.87,0,.92):0
   // Track the stage rather than a rapidly changing bit, pixel or head.
   const target=cache&&k.anchor?.i===i?k.anchor:{i,x,y,z}
   if(cache)k.anchor=target
   else k.anchor=null
   const center=vec(target.x*follow,model.y+(target.y-model.y)*follow,target.z*follow)
   cam.position.set(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch)).multiplyScalar(d).add(center)
   cam.lookAt(center)
   const mechanical=['disk','fan','speaker'].includes(last)
   r.shadowMap.needsUpdate=shadow||(!cache&&mechanical)
   const focus=d-.08
   shadow=false
   if(orbiting){
     r.render(scene,cam)
   }else if(cache){
     const stamp=[canvas.width,canvas.height,yaw,pitch,d,center.x,center.y,center.z].join()
     if(signature!==stamp){
       const oversample=Math.min(1.7,1.02/scale)
       const hidden=k.root.children.filter(o=>o!==k.fixed&&o.visible)
       for(const o of hidden)o.visible=false
       r.shadowMap.needsUpdate=true
       lens.render(scene,cam,Math.ceil(canvas.width*oversample),Math.ceil(canvas.height*oversample),focus,true)
       for(const o of hidden)o.visible=true
       signature=stamp
     }
     backdrop.visible=true;k.fixed.visible=false
     r.render(scene,cam)
     backdrop.visible=false;k.fixed.visible=true
   }else if(lens)lens.render(scene,cam,canvas.width,canvas.height,focus)
   else r.render(scene,cam)
   at.set(x,y,z).project(cam)
   return {title,x:(1+at.x)*.5*width,y:(1-at.y)*.5*height}
 }
 function lost(e){e.preventDefault();fail()}
 canvas.addEventListener('webglcontextlost',lost)
 return {load,draw,size,
   quality(active){moving=active;signature='';size(width,height)},
   adapt(slow){
    const next=clamp(scale+(slow?-.12:.065),.58,1)
    if(next!==scale&&(slow||frozen===null))size(width,height,next)
   },
   dispose(){
    canvas.removeEventListener('webglcontextlost',lost)
    remove();lens?.dispose();key.shadow.dispose();studioMap.dispose();r.dispose();r.forceContextLoss()
   }}
}
