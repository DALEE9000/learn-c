import * as T from 'three'
import {clamp,lerp,ease,vec,texture,rng,noise,teal,amber,blue,tau,hex} from './kit.js'
import {board,populate,indicator,packageIC,lane} from './board.js'

function lathe(k,profile,m,x,y,z,g){
 return k.mesh(new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),96),m,x,y,z,g)
}
function cutPlate(k,profile,height,material,x,y,z,parent,bevel=.035,bores=[]){
 const s=new T.Shape(profile.map(([x,z])=>new T.Vector2(x,-z)))
 for(const [x,z,r] of bores){
  const hole=new T.Path()
  hole.absarc(x,-z,r,0,tau,true)
  s.holes.push(hole)
 }
 const geo=new T.ExtrudeGeometry(s,{depth:height,bevelThickness:bevel,bevelSize:bevel,bevelSegments:3})
 geo.rotateX(-Math.PI/2)
 return k.mesh(geo,material,x,y,z,parent)
}
function brushed(k,rgb,reflect=.88){
 const rand=rng()
 const map=k.keep(texture(1024,1024,(ctx,w,h)=>{
  ctx.fillStyle=rgb;ctx.fillRect(0,0,w,h)
  for(let j=0;j<1300;j++){
   ctx.beginPath();ctx.arc(512,512,rand()*513,0,tau)
   ctx.strokeStyle=rand()>.5?'#ffffff28':'#0000001a';ctx.lineWidth=.54;ctx.stroke()
  }
  const g=ctx.createConicGradient(.2,512,512)
  for(let i=0;i<9;i++)g.addColorStop(i/8,i%2?'#eef7ff37':'#0d0a1b44')
  ctx.fillStyle=g;ctx.fillRect(0,0,w,h)
 }))
 return k.mat(0xffffff,reflect,.29,{map,bumpMap:map,bumpScale:.004})
}
export function disk(k){
 const {box,cyl,ring,bolt,mat,basic,chrome,steel,dark,black,copper,gold,root,label,glow,plane,shadow}=k
 const cx=-1.18
 box(0,-.55,0,26,.1,23,0x0c151e)
 box(0,-.17,0,10.7,.61,7.85,dark,.28)
 box(0,.124,0,10.45,.102,7.68,steel,.047)
 box(0,.174,0,10.27,.123,7.49,k.dark,.057)
 // Machined casting, gasket channels and mounting bosses.
 for(let side of [-1,1]){
  box(0,.264,side*3.72,10.14,.15,.102,steel,.044)
  box(side*5.106,.266,0,.102,.139,7.39,steel,.039)
  box(side*4.99,.268,0,.074,.129,7.19,black,.024)
  for(let j=0;j<2;j++){
   const px=(j?4.803:-4.803),pz=side*3.31
   cyl(px,.285,pz,.34,.13,dark)
   cyl(px,.347,pz,.272,.037,steel)
   bolt(px,.402,pz,.179)
  }
  cutPlate(k,[[-4.84,side*2.45],[-4.28,side*2.48],[-3.33,side*3.43],[-4.25,side*3.43],[-4.84,side*2.93]],.108,dark,0,.24,0)
  cyl(-4.22,.357,side*2.97,.195,.069,steel)
  cyl(-4.22,.395,side*2.97,.107,.022,black)
 }
 for(let j=0;j<7;j++)box(1.384+j*.156,.271,-3.27,.082,.065,.433,black,.028)
 box(2.29,.269,3.02,1.78,.086,.919,mat(0xa04f17,.67,.414,k.satin),.043)
 box(2.028,.315,3.036,1.45,.066,.697,black,.033)
 label(2.218,.353,2.916,'HSA   •   12',.72,'#dfd5a5')

 cyl(cx,.21,0,3.66,.12,dark)
 ring(cx,.31,0,3.6,.079,steel)
 const platter=k.group(cx,.43,0,root)
 const polish=brushed(k,'#9ca7b0',.98)
 polish.roughness=.19;polish.bumpScale=.001
 cyl(0,0,0,3.46,.12,polish,platter,128)
 ring(0,.052,0,3.435,.025,chrome,platter,120)
 for(let i=0;i<3;i++)ring(0,.062,0,1.1+i*.032,.008,dark,platter,96)
 ring(0,.065,0,3.321,.012,chrome,platter,128)
 cyl(0,.098,0,1.1,.14,chrome,platter)
 cyl(0,.18,0,1.01,.099,steel,platter)
 cyl(0,.242,0,.51,.068,dark,platter)
 cyl(0,.3,0,.38,.094,steel,platter)
 ring(0,.354,0,.29,.018,chrome,platter)
 cyl(0,.348,0,.14,.016,dark,platter)
 cyl(0,.363,0,.094,.026,chrome,platter)
 ring(0,.232,0,.586,.015,chrome,platter)
 ring(0,.223,0,.97,.018,dark,platter)
 for(let i=0;i<6;i++){
   const t=tau*(i+.5)/6
   cyl(.81*Math.cos(t),.228,.81*Math.sin(t),.055,.017,black,platter)
 }
 for(let i=0;i<6;i++)bolt(.8*Math.cos(i*tau/6),.269,.8*Math.sin(i*tau/6),.112,platter)
 k.batch(platter)
 const ax=3.35,az=1.49,armLength=3.84
 const motor=k.group(ax,.64,az,root)
 const arm=mat(0xd5dbde,.88,.34,k.satin)
 cutPlate(k,[[.22,.48],[-.45,.52],[-2.71,.19],[-2.71,-.19],[-.45,-.52],[.22,-.48]],.106,arm,0,0,0,motor,.022,[[-.978,0,.252],[-1.706,0,.204],[-2.283,0,.139]])
 cutPlate(k,[[-2.44,.17],[-3.67,.12],[-3.8,.068],[-3.8,-.068],[-3.67,-.12],[-2.44,-.17]],.031,steel,0,.024,0,motor,.016)
 for(const side of [-1,1]){
  k.tube([[-.49,.115,side*.466],[-2.565,.115,side*.158],[-2.721,.082,side*.121]],.022,chrome,motor)
  k.tube([[-.43,.13,side*.414],[-2.512,.131,side*.136],[-2.79,.082,side*.098],[-3.69,.081,side*.07]],.012,copper,motor)
 }
 cyl(-2.638,.137,0,.088,.073,chrome,motor)
 cyl(-2.638,.176,0,.043,.008,dark,motor)
 for(const z of [-.082,.082])box(-3.17,.079,z,1.08,.016,.024,gold,0,motor)
 box(-armLength,.016,0,.23,.09,.155,black,.02,motor)
 box(-armLength,.083,0,.15,.036,.12,gold,0,motor)
 box(-armLength,-.064,0,.12,.062,.13,steel,.016,motor)
 // Lower pole piece under the exposed copper voice coil.
 cutPlate(k,[[3.53,1.152],[3.681,.557],[4.78,-.01],[4.975,1.887],[4.419,2.581],[3.843,2.14]],.207,dark,0,.251,0)
 for(let i=0;i<9;i++){
   const d=i*.033
   k.tube([[.15,.043,0],[1.18-d,.043,.74-d],[1.46-d,.043,0],[1.18-d,.043,-.74+d],[.15,.043,0]],.022,copper,motor,true)
 }
 k.batch(motor)
 cyl(ax,.49,az,.66,.33,black)
 cyl(ax,.835,az,.575,.23,steel)
 ring(ax,.96,az,.48,.038,chrome)
 bolt(ax,.972,az,.27)
 cutPlate(k,[[3.01,-2.65],[4.86,-2.65],[4.86,.2],[4.11,.61],[3.36,-.33]],.245,steel,0,.37,0)
 for(const [x,z] of [[3.37,-2.32],[4.536,-2.32],[4.528,-.087],[3.84,-.648]]){
  cyl(x,.631,z,.217,.039,dark)
  bolt(x,.683,z,.158)
 }
 box(3.984,.655,-1.893,1.224,.013,.079,dark,.004)
 for(let i=0;i<24;i++)box(3.46+i*.044,.659,-1.13,.011*(1+i%3),.01,.217,dark)
 ring(ax,.947,az,.398,.019,dark)

 box(1.57,.379,3.15,.48,.136,.27,dark,.035)
 for(let i=0;i<5;i++){
   box(1.42+i*.073,.451,3.15,.041,.024,.19,gold)
   k.tube([[ax+.22,.56,az],[3.24,.54,2.57],[2.4,.39,3.12],[1.42,.445,3.15]],.025,i%2?gold:copper,undefined,true).position.x=i*.073
 }
 label(3.96,.652,-1.52,'VCM',.78,'#32373a')
 const led=glow(-armLength,.183,0,.95,amber,motor)
 const track=ring(cx,.504,0,1,.007,basic(0x38e7cb,{transparent:true,opacity:.62}),root,128)
 const targets=[['Spindle',cx,.78,0],['Voice coil',4.22,.77,1.9],['Read / write head',0,.79,0]]
 return {span:14.68,pitch:.89,yaw:.17,y:.4,targets,
  update({time,i,p,values,disk}){
    // Intersection of the actuator's fixed-radius arc with the selected track.
    const distance=Math.hypot(ax-cx,az)
    const target=1.28+((values[2]>>>0)%64)/63*1.97
    const rad=lerp(3.33,target,ease((time-3.05)/3.3))
    const angle=disk?.angle??(Math.acos(clamp((distance**2+armLength**2-rad**2)/(2*distance*armLength),-1,1))-Math.atan2(az,ax-cx))
    motor.rotation.y=angle
    platter.rotation.y=-(disk?.platter??time*1.77)
    track.scale.setScalar(target)
    track.material.opacity=i===0?.07:.68
    led.material.opacity=i===2?.88:.08
    targets[2]=['Head · track '+((values[2]>>>0)%64),ax-armLength*Math.cos(angle),.764,az+armLength*Math.sin(angle)]
    targets[1]=['Voice coil',ax+.99*Math.cos(angle),.76,az-.99*Math.sin(angle)]
  }}
}

export function fan(k){
 const {box,cyl,ring,bolt,mat,steel,dark,black,copper,root,glow,label}=k
 board(k,'#142e3a')
 populate(k,(x,z)=>Math.hypot(x,z)<4.95,26,14,11,165)
 const x=1.13
 // Shrouded axial cooler. The rounded throat, motor supports and four
 // captive screws all meet the same frame above the aluminum fin stack.
 const frame=mat(0x22282d,.09,.54,k.mold)
 const sink=mat(0xa2a9aa,.92,.39,k.satin)
 box(x,.095,0,6.77,.182,6.58,k.dark,.055)
 for(let j=0;j<44;j++)box(x-3.33+j*.155,.383,0,.055,.47,6.53,sink,.017)
 k.shadow(x,.619,0,7,7)
 const rim=new T.Shape()
 const a=3.61,b=3.09
 rim.moveTo(a,-b);rim.lineTo(a,b);rim.quadraticCurveTo(a,a,b,a)
 rim.lineTo(-b,a);rim.quadraticCurveTo(-a,a,-a,b)
 rim.lineTo(-a,-b);rim.quadraticCurveTo(-a,-a,-b,-a)
 rim.lineTo(b,-a);rim.quadraticCurveTo(a,-a,a,-b)
 const throat=new T.Path()
 throat.absarc(0,0,3.334,0,tau,true);rim.holes.push(throat)
 const housing=new T.ExtrudeGeometry(rim,{depth:.54,bevelSize:.047,bevelThickness:.05,bevelSegments:3,curveSegments:56})
 housing.rotateX(-Math.PI/2)
 k.mesh(housing,frame,x,.722,0)
 ring(x,1.263,0,3.373,.065,frame,undefined,128)
 ring(x,1.298,0,3.46,.029,k.dark,undefined,128)
 for(let j=0;j<4;j++){
  const g=k.group(x,.698,0);g.rotation.y=(.25+j)*tau/4
  box(1.96,0,.21,3.42,.12,.204,black,.047,g).rotation.y=-.11
  const px=x+(j%2?1:-1)*3.149,pz=(j<2?-1:1)*3.149
  cyl(px,.43,pz,.347,.639,frame)
  cyl(px,1.313,pz,.346,.03,black)
  cyl(px,1.335,pz,.251,.052,k.dark)
  bolt(px,1.378,pz,.207)
 }
 cyl(x,.768,0,1.033,.198,black)
 for(let j=0;j<16;j++){
   if(Math.floor(j/4)%2===1)continue
   const mount=k.group(x,1.319,0)
   mount.rotation.y=(Math.floor(j/4)*Math.PI/2+.64+.086*(j%4))
   box(3.91,0,0,.57,.021,.053,black,.01,mount)
 }
 k.label(x-2.909,1.328,-2.63,'12 V   DC',.752,'#b1b9b8')
 k.label(x+2.747,1.328,2.83,'AIR ↓',.534,'#c4c9c6')
 const rotor=k.group(x,1.1,0,root)
 const fins=mat(0x283137,.12,.447,{...k.mold,side:T.DoubleSide})
 // Two skins with a rolled leading edge and a thinner trailing edge.
 for(let j=0;j<9;j++){
   const pts=[],uv=[],ix=[],rows=22,cols=16,stride=cols+1,layer=(rows+1)*stride
   for(let side=0;side<2;side++)for(let r=0;r<=rows;r++)for(let t=0;t<=cols;t++){
     const u=r/rows,v=t/cols-.5,a=tau*j/9+.39*u*u+v*(.61-.16*u)
     const rad=.82+u*2.394-.17*Math.pow(2*v,8)*u
     const thick=.017+.045*Math.sqrt(1-4*v*v)
     pts.push(rad*Math.cos(a),v*(.48-.14*u)+.118*Math.cos(v*Math.PI)-side*thick,rad*Math.sin(a))
     uv.push(u,v+.5)
     const p=side*layer+r*stride+t
     if(r<rows&&t<cols)ix.push(p,p+1,p+stride,p+stride,p+1,p+stride+1)
     if(side===0&&r<rows&&(t===0||t===cols))ix.push(p,p+layer,p+stride,p+layer,p+stride+layer,p+stride)
     if(side===0&&r===rows&&t<cols)ix.push(p,p+1,p+layer,p+layer,p+1,p+layer+1)
   }
   const geom=new T.BufferGeometry()
   geom.setAttribute('position',new T.Float32BufferAttribute(pts,3));geom.setIndex(ix)
   geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geom.computeVertexNormals()
   k.mesh(geom,fins,0,0,0,rotor)
 }
 cyl(0,.035,0,1.14,.59,dark,rotor,64,1.023)
 ring(0,.335,0,.965,.036,frame,rotor)
 ring(0,.338,0,.882,.011,steel,rotor)
 cyl(0,.334,0,.85,.023,brushed(k,'#566671'),rotor)
 label(0,.356,-.041,'PWM',.823,'#d9eeee',rotor)
 label(0,.356,.291,'AXIAL   •   F12',.92,'#c7d1d0',rotor)
 label(0,.356,.442,'DC 12 V    0.24 A',.836,'#d6dbd8',rotor)
 cyl(.12,.36,-.624,.067,.03,goldTone(),rotor)
 k.batch(rotor)
 // A short angular exposure keeps the blade motion readable at low frame rates.
 const blades=rotor.children.find(o=>o.material===fins)
 const blur=k.keep(fins.clone())
 blur.transparent=true;blur.depthWrite=false
 const trails=[.10,.20,.30].map(offset=>{
   const ghost=k.mesh(blades.geometry,blur,0,0,0,rotor)
   ghost.rotation.y=offset;ghost.visible=false
   return ghost
 })
 const thermal=mat(0xff551c,.3,.45,{emissive:0xff4411,transparent:true,opacity:0,depthWrite:false})
 ring(x,1.326,0,3.453,.034,thermal,root,96)
 const halos=[-1,1].map(dir=>glow(x+dir*3.1,1.15,0,3.8,0xff531a))
 for(const halo of halos)halo.material.opacity=0
 packageIC(k,-3.91,0,1.6,1.67,'PWM','MOTOR',8)
 box(-3.91,.208,1.764,.988,.397,.535,k.resin,.05)
 box(-3.91,.403,1.761,.877,.093,.369,0xc8c8b9,.02)
 for(let j=0;j<4;j++){
  const a=-3.91+(j-1.5)*.204
  box(a,.241,2.04,.17,.204,.138,black,.023)
  box(a,.161,1.424,.086,.268,.126,steel,.019)
  k.tube([[a,.255,2.053],[a,.32,2.49],[-3.81+j*.169,.42,3.02-j*.08],[-2.86,.418,2.99-j*.136],[-2.43,.62,2.32-j*.11]],.072,[black,0xae3421,0xf3af32,0x1c687f][j],undefined,true)
 }
 label(-3.91,.016,1.263,'J3   FAN',.73)

 const lamp=indicator(k,-3.97,-1.72,.218,amber)
 const targets=[['Timer',-3.92,.4,0],['Drive pulses',-3.96,.44,-1.72],['Rotor',x,1.47,0]]
 return {span:13.15,y:.65,pitch:.85,yaw:-.14,targets,update({values,time,fan}){
  if(fan){
    rotor.rotation.y=-(fan.rotorAngle??fan.angle)
    blur.opacity=.33*clamp((fan.spin-.38)/.62)
    for(const ghost of trails)ghost.visible=blur.opacity>.01
    const heat=clamp((fan.heat-65)/13)
    thermal.opacity=.94*heat
    for(const halo of halos)halo.material.opacity=.42*heat
    targets[2][0]=fan.boost?'Thermal boost · 100%':'Rotor'
    lamp(fan.high?1:0)
    return
  }
  const duty=clamp(values[2]/100),t=Math.max(0,time-3.1)
  // Integrated first-order response to a step in torque.
  rotor.rotation.y=-duty*4.55*(t-1.05*(1-Math.exp(-t/1.05)))
  lamp(time>=3.1&&(t*.89%1)<duty?1:0)
 }}
}
function goldTone(){return 0xf7ae39}

export function speaker(k){
 const {box,cyl,ring,bolt,mat,dark,black,steel,copper,root,chrome,label,glow}=k
 board(k,'#133035')
 populate(k,(x,z)=>Math.abs(x)<5.3&&Math.abs(z)<3.9,7,14,11,197)
 const x=1.3
 // Reveal the coil through a moving section plane. The magnet and coil stay whole.
 const slice=new T.Plane(new T.Vector3(.18,0,-1).normalize(),4)
 const cutMaterials=new Map()
 const section=m=>{
   if(!cutMaterials.has(m)){
     const cut=k.keep(m.clone())
     cut.clippingPlanes=[slice];cut.clipShadows=true;cut.side=T.DoubleSide;cutMaterials.set(m,cut)
   }
   return cutMaterials.get(m)
 }
 const winding=mat(0xeb721c,.72,.29,{emissive:0x802e05,emissiveIntensity:.59})
 const soft=mat(0x171b1e,.04,.78,{...k.mold,side:T.DoubleSide})
 const carbon=k.keep(texture(256,256,(c,w,h)=>{
  c.fillStyle='#1f2227';c.fillRect(0,0,w,h)
  for(let i=0;i<w;i+=6)for(let j=0;j<h;j+=6){c.fillStyle=(i+j)%12?'#474748':'#121519';c.fillRect(i,j,4,5)}
  noise(c,w,h,21)
 }))
 carbon.wrapS=carbon.wrapT=T.RepeatWrapping;carbon.repeat.set(10,3)
 const cone=mat(0xffffff,.09,.53,{map:carbon,bumpMap:carbon,bumpScale:.025,side:T.DoubleSide})
 cyl(x,.243,0,1.84,.43,black)
 cyl(x,.54,0,1.84,.19,steel)
 cyl(x,.77,0,1.57,.35,section(dark),root)
 const frame=k.group(0,0,0,root)
 for(let j=0;j<8;j++){
  const g=k.group(x,0,0,frame);g.rotation.y=j*tau/8
  const spoke=box(2.28,1.275,0,2.05,.18,.37,section(dark),.063,g)
  spoke.rotation.z=.641
  const fastener=k.group(0,0,0,g)
  bolt(3.318,2.089,0,.117,fastener)
  fastener.children.forEach(o=>{o.material=section(o.material)})
 }
 ring(x,1.86,0,3.22,.224,section(dark),root)
 ring(x,2.034,0,3.15,.047,section(chrome),root)
 ring(x,2.01,0,2.805,.20,section(soft),root)
 // A matched set of clipped surfaces can be batched by material.
 k.batch(frame)
 const piston=k.group(x,0,0,root)
 cyl(0,1.06,0,.927,.63,dark,piston)
 for(let n=0;n<11;n++)ring(0,.755+n*.054,0,.938,.024,winding,piston)
 const diaphragm=lathe(k,[[.83,1.25],[.95,1.26],[1.4,1.54],[1.94,1.806],[2.42,1.94],[2.72,1.988]],section(cone),0,0,0,piston)
 for(let j=0;j<5;j++)ring(0,1.277+j*.057,0,.97+j*.094,.015,section(soft),piston)
 k.mesh(new T.SphereGeometry(.98,64,28,0,tau,0,Math.PI/2),section(soft),0,1.275,0,piston).scale.y=.61
 const rest=diaphragm.geometry.attributes.position.array.slice()
 packageIC(k,-3.65,-1,1.48,1.53,'DAC','16 BIT',8)
 for(let j=0;j<2;j++)k.tube([[-3.75+j*.32,.21,.08],[-3.97+j*.32,.65,1.56],[-2.68+j*.31,.36,2.08],[-.24+j*.19,.5,.83]],.095,j?0xc4452b:black,undefined,true)
 for(let j=0;j<2;j++)box(-.24+j*.19,.5,.83,.15,.19,.26,k.gold,.022)
 k.cover(-3.71,.19,2.61,3.04,1.042)
 const trace=k.screen(-3.71,.176,2.61,3.03,1.035,384)
 box(-3.71,.066,2.61,3.15,.207,1.17,dark,.04)
 const targets=[['Audio DAC',-3.64,.4,-1],['Voice coil',x-.92,1.36,.38],['Diaphragm',x,1.93,0]]
 return {span:13,pitch:.69,yaw:-.27,y:1.24,targets,update({time,i,v,values,speaker}){
   const phase=speaker?.phase??time*5.22,strength=clamp(values[2]/128,-1,1)
   const motion=speaker?clamp(speaker.x*100,-.31,.31):.28*strength*Math.sin(phase)*ease((time-3)/2)
   const open=speaker?speaker.cut:ease((time-3.1)/1.4)*(1-ease((time-7.5)/1.6))
   slice.constant=lerp(4,-.13,open)
   targets[1]=['Voice coil',x-.27,1.06+motion,.91]
   piston.position.y=motion
   const pos=diaphragm.geometry.attributes.position
   for(let j=0;j<pos.count;j++){
    const r=Math.hypot(rest[3*j],rest[3*j+2])
    pos.setY(j,rest[3*j+1]-motion*ease((r-1)/1.7))
   }
   pos.needsUpdate=true;diaphragm.geometry.computeVertexNormals()
   trace.draw(speaker?phase:strength*100000+Math.floor(time*25),(c,w,h)=>{
    c.fillStyle='#04161a';c.fillRect(0,0,w,h)
    c.beginPath();c.strokeStyle='#6dffd0';c.lineWidth=4
    for(let n=0;n<w;n++)c.lineTo(n,h*.5-Math.sin(phase+(n-w)*.038)*strength*h*.42)
    c.stroke()
   })
   targets[2][2]=1.93+motion
 }}
}
