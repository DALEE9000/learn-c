import * as T from 'three'
import {rng,noise,texture,teal,amber,blue,clamp,ease,lerp,tau,vec,bits,hex} from './kit.js'

export function board(k,color='#0e5043',w=20,d=13,detail=1){
 const {keep,mat,box,plane,metal,steel,gold,black,resin,shadow,ceramic,bolt,cyl,ring}=k
 const rand=rng()
 const map=keep(texture(2048,Math.round(2048*d/w),(c,W,H)=>{
  c.fillStyle=color;c.fillRect(0,0,W,H)
  c.lineCap=c.lineJoin='round'
  // Fine copper routes, paired vias and silkscreen footprints below solder mask.
  function via(x,y){
   c.fillStyle='#050e16';c.beginPath();c.arc(x,y,4,0,tau);c.fill()
   c.strokeStyle='#9eac8e88';c.lineWidth=1.7;c.stroke()
  }
  for(let i=0;i<27*detail;i++){
   c.save()
   c.translate(rand()*W,rand()*H);c.rotate(Math.floor(rand()*8)*Math.PI/4)
   const len=45+rand()*290,delta=20+rand()*94
   const n=2+Math.floor(rand()*10)
   for(let j=0;j<n;j++){
    const y=j*9,x=len+j*4
    c.beginPath();c.moveTo(-94,y);c.lineTo(x,y);c.lineTo(x+delta,y+delta);c.lineTo(x+delta+len*.6,y+delta)
    c.lineWidth=6;c.strokeStyle='#030c144f';c.stroke()
    c.lineWidth=3.6;c.strokeStyle='#86d9a429';c.stroke()
    if(j%2===0){via(-94,y);via(x+delta+len*.6,y+delta)}
   }
   c.restore()
  }
  for(let i=0;i<150*detail;i++){
   const x=rand()*W,y=rand()*H
   if(i%17===0){
    c.strokeStyle='#e1ebdb77';c.lineWidth=1.6;c.strokeRect(x,y,70,35)
    c.fillStyle='#e1ebdbb0';c.font='14px Mono,monospace';c.fillText(['TP','C','R','D','U'][i%7%5]+i,x,y-6)
   }
   via(x,y)
  }
  c.strokeStyle='#e3e5d8b0';c.lineWidth=3;c.strokeRect(19,19,W-38,H-38)
  // Parallel escape routes fan away from actual pad rows. A highlight
  // along one edge shows the height of the copper under the solder mask.
  const unit=W/w
  c.save()
  c.translate(W/2,H/2);c.scale(unit,unit)
  for(let edge=0;edge<4;edge++){
   c.rotate(Math.PI/2)
   for(const side of [-1,1])for(let j=0;j<12;j++){
    const a=side*(.1+j*.117),b=side*(2.3+j*.09)
    c.beginPath()
    c.moveTo(a,1.03);c.lineTo(a,2.84-j*.075)
    c.lineTo(b,2.84-j*.075+Math.abs(b-a));c.lineTo(b,5.7)
    c.lineWidth=.054;c.strokeStyle='#03150e85';c.stroke()
    c.lineWidth=.035;c.strokeStyle='#93dfa536';c.stroke()
   }
  }
  c.restore()
  noise(c,W,H,14)
 }))
 box(0,-.135,0,w,.25,d,mat(0x194136,.16,.66),.065)
 const m=mat(0xe8efe9,.23,.43,{map,bumpMap:map,bumpScale:.022})
 plane(0,0,0,w-.045,d-.045,m)
 for(let i=0;i<4;i++){
  const x=(w/2-.4)*(i%2?1:-1),z=(d/2-.4)*(i<2?-1:1)
  cyl(x,.01,z,.26,.04,gold)
  bolt(x,.073,z,.19)
 }
}
export function populate(k,avoid,seed=4,w=14,d=10,n=110){
 const r=rng(seed)
 const {box,group,steel,ceramic,resin,cyl,black,gold}=k
 const used=[]
 for(let i=0;i<n;i++){
   const x=(r()-.5)*w,z=(r()-.5)*d
   if(avoid(x,z)||used.some(([a,b])=>Math.hypot(a-x,b-z)<.44))continue
   used.push([x,z])
   const g=group(x,.012,z);g.rotation.y=r()>.45?0:1.570796
   const sz=r()*.13+.15
   const type=r()
   if(type<.09){
    cyl(0,.09,0,.14,.18,black,g,16)
    cyl(0,.18,0,.129,.02,steel,g,16)
    box(0,.197,-.07,.16,.01,.045,resin,0,g)
   }else if(type<.18){
    for(let j=-1;j<=1;j++)box(j*.115,.018,0,.071,.03,.17,gold,0,g)
   }else{
    box(0,.06,0,sz,.105,sz*.6,type<.55?ceramic:resin,.014,g)
    for(let j of [-1,1]){
     box(j*sz/2,.06,0,.055,.112,sz*.62,steel,.011,g)
     box(j*(sz/2+.021),.012,0,.112,.036,sz*.71,steel,.014,g)
    }
    if(type>=.55)box(.02,.114,0,.008,.005,sz*.42,0xb2b3aa,0,g)
   }
 }
}
export function packageIC(k,x,z,w,d,name,number='LC32 • M4',pins=14,base=0,quad=true){
 const {group,box,cyl,resin,steel,dark,label,shadow,mat,plane,keep}=k
 const g=group(x,base,z)
 const h=quad?.32:.24
 shadow(0,.003,0,w*1.15,d*1.18,g)
 const t=keep(texture(512,512,(ctx,w,h)=>{
  ctx.fillStyle='#28292c';ctx.fillRect(0,0,w,h)
  ctx.fillStyle='#a0a298';ctx.font='22px monospace'
  ctx.fillText('L32 '+String(pins*4)+'   24W16',89,440)
  const random=rng(pins)
  for(let a=0;a<11;a++)for(let b=0;b<11;b++)
   if(!a||b===10||random()>.5)ctx.fillRect(396+5*a,393+5*b,4,4)
  noise(ctx,w,h,23)
 }))
 box(0,h*.57,0,w,h,d,mat(0xffffff,.07,.64,{map:t,bumpMap:t,bumpScale:.009}),.052,g)
 cyl(-w*.39,h*1.073,-d*.36,.07,.004,dark,g)
 label(0,h*1.08,-d*.115,name,w*.6,'#bcc3bb',g)
 label(0,h*1.08,d*.108,number,w*.54,'#949990',g)
 // A stamped gull-wing lead has a shoulder, two bends and a soldered foot.
 const outline=new T.Shape()
 const top=h*.5
 outline.moveTo(-.01,top);outline.lineTo(.115,top)
 outline.quadraticCurveTo(.18,top,.187,top-.047)
 outline.lineTo(.215,.079);outline.quadraticCurveTo(.22,.062,.244,.062)
 outline.lineTo(.353,.062);outline.lineTo(.353,.031);outline.lineTo(.235,.031)
 outline.quadraticCurveTo(.19,.031,.181,.069)
 outline.lineTo(.152,top-.053);outline.quadraticCurveTo(.148,top-.032,.113,top-.032)
 outline.lineTo(-.01,top-.032);outline.closePath()
 const lead=keep(new T.ExtrudeGeometry(outline,{depth:1,bevelEnabled:false,curveSegments:4}))
 lead.translate(0,0,-.5);lead.rotateY(-Math.PI/2)
 const mask=mat(0x225f50,.29,.48)
 for(let side=0;side<4;side++){
  if(!quad&&side%2)continue
  const rail=group(0,0,0,g)
  rail.rotation.y=side*Math.PI/2
  const edge=side%2?w/2:d/2
  const pitch=(side%2?d:w)*.9/pins
  for(let i=0;i<pins;i++){
    const a=(i-(pins-1)*.5)*pitch,p=pitch*.51
    k.mesh(lead,steel,a,0,edge,rail).scale.x=p
    box(a,.019,edge+.295,p*1.42,.037,.232,steel,.016,rail)
    const joint=box(a,.046,edge+.355,p*1.24,.043,.078,k.chrome,.018,rail)
    joint.rotation.x=.36
    if(i%5!==2){
     const len=.14+(i%4)*.062
     box(a,.002,edge+.41+len*.5,p*.43,.006,len,mask,0,rail)
     cyl(a,.004,edge+.41+len,p*.48,.007,mask,rail,12)
     cyl(a,.008,edge+.41+len,p*.23,.008,k.black,rail,12)
    }
  }
 }
 return g
}

export function indicator(k,x,z,r=.18,color=teal,y=0){
 const {cyl,ring,box,mesh,steel,black,mat,gold,glow}=k
 for(const dx of [-.57,.57]){
   box(x+r*dx,y+.09,z,.048,.18,.055,steel)
   cyl(x+r*dx,y+.016,z,.085,.032,gold,undefined,16)
 }
 cyl(x,y+.16,z,r*1.14,.09,black)
 // A tinted encapsulant over a polished reflector, a bond wire and a die.
 const tint=new T.Color(color)
 const shell=mat(tint.clone().multiplyScalar(.36),.12,.15,{transparent:true,opacity:.39,depthWrite:false,envMapIntensity:1.5})
 const die=mat(tint.clone().multiplyScalar(.12),.14,.29,{emissive:color,emissiveIntensity:0})
 const dome=mesh(new T.SphereGeometry(r,32,14,0,tau,0,Math.PI/2),shell,x,y+.235,z,k.root)
 dome.renderOrder=2;dome.castShadow=false
 cyl(x,y+.218,z,r,.05,shell,k.root)
 ring(x,y+.214,z,r*.8,r*.088,k.chrome)
 cyl(x,y+.23,z,r*.73,.04,die,k.root,32,r*.69)
 box(x,y+.26,z,r*.74,r*.119,r*.74,die,.013,k.root)
 k.tube([[x-.68*r,y+.24,z],[x-.48*r,y+.26+.38*r,z],[x,y+.268,z]],.007,gold,undefined,true)
 const flare=glow(x,y+.22+r,z,r*6,color)
 const spill=planeSpill(k,x,y+.009,z,r,color)
 return val=>{
  die.emissiveIntensity=val*5
  shell.emissive.copy(tint);shell.emissiveIntensity=val*1.32
  flare.material.opacity=val*.68
  spill.opacity=val*.49
 }
}
function planeSpill(k,x,y,z,r,color){
 const m=k.basic(color,{map:k.soft,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false})
 k.plane(x,y,z,r*7,r*7,m,k.root)
 return m
}
export function lane(k,points,color=teal,width=.022){
 const line=new T.CurvePath()
 for(let i=1;i<points.length;i++)line.add(new T.LineCurve3(vec(...points[i-1]),vec(...points[i])))
 const material=k.basic(color,{transparent:true,opacity:.3})
 k.tube(points,width,material,k.root)
 const ball=k.mesh(new T.SphereGeometry(width*2.1,10,8),k.basic(0xf6ffee),0,0,0,k.root)
 const flare=k.glow(0,0,0,width*20,color)
 return (progress,on=true)=>{
  material.opacity=on?.81:.11
  ball.visible=flare.visible=on
  if(on){line.getPointAt(clamp(progress),ball.position);flare.position.copy(ball.position)}
 }
}

export function instrument(k,type){
 const {box,cyl,ring,plane,root,screen,steel,black,resin,gold,mat,bolt,label,shadow}=k
 const terminal=type==='terminal',bus=type==='bus'
 board(k,bus?'#132f56':'#104f43')
 const x=-2.34,z=-.35
 packageIC(k,x,z,2.61,2.61,'MCU 32','CORTEX • M',16)
 label(x, .013,-2.54,'U1   /   CONTROL',2)
 populate(k,(x,z)=>Math.abs(x)<4.7&&Math.abs(z)<3.25,6,16,10,230)
 const lamps=[]
 if(terminal||bus){
  for(let i=0;i<8;i++){
    const px=(i-3.5)*.86
    lamps.push(indicator(k,px,2.34,.20,teal))
    label(px,.022,2.83,''+(7-i),.29)
  }
 }
 let disp,leds=[]
 if(terminal){
  shadow(2.18,0,-.44,4.3,3.3)
  box(2.18,.17,-.44,4.42,.3,3.13,0x141c25,.12)
  box(2.18,.31,-.44,4.23,.15,2.94,steel,.061)
  box(2.18,.4,-.44,4.16,.11,2.87,black,.048)
  disp=screen(2.18,.46,-.48,3.72,2.28,560)
  k.cover(2.18,.472,-.48,3.8,2.37)
  for(let j=0;j<2;j++){
   const a=j?4.08:.28
   box(a,.459,.79,.12,.017,.048,gold)
  }
  label(2.18,.46,.81,'SERIAL   /   OLED',1.42)
  box(2.19,.063,1.21,2.91,.086,.41,0x97461a,.022)
  for(let i=0;i<15;i++){
   box(.86+.19*i,.11,1.22,.079,.022,.384,gold)
   box(.86+.19*i,.066,1.44,.094,.115,.076,steel,.017)
  }
 }else if(bus){
  packageIC(k,2.93,-.4,1.91,2.15,'I / O','BUS  •  48',8)
  for(const a of [-1,1]){
    box(1.12,.08,a*.95-.4,.43,.138,.21,black,.024)
    for(let i of [-1,1])box(1.12+i*.22,.08,a*.95-.4,.1,.14,.21,steel)
  }
  label(.55,.014,-1.45,'CLK',.6)
  label(.55,.014,.77,'DATA',.76)
  label(2.95,.013,-2.4,'U2   /   DEVICE',2)
 }else{
  for(let i=0;i<8;i++){
    const px=.72+(i%4)*1.14,pz=i<4?-1.32:.99
    leds.push(indicator(k,px,pz,.41,i%2===0?amber:teal))
    label(px,.012,pz+.67,'D'+(7-i),.48)
    box(px,.08,pz-.76,.4,.145,.18,black,.028)
    for(let a of [-1,1])box(px+a*.2,.076,pz-.76,.098,.15,.2,steel)
    label(px,.159,pz-.76,k.variableResistors?'R':'331',.26)
  }
  for(let i=0;i<10;i++){
   const a=i*.35-3.92
   box(a,.14,1.9,.347,.27,.42,resin,.02)
   box(a,.45,1.9,.109,.86,.109,gold,.014)
  }
 }
 for(let i=0;i<4;i++){
  const px=i<2?-4.93:4.93,pz=i%2?-2.87:2.87
  cyl(px,.02,pz,.3,.04,gold)
  bolt(px,.084,pz,.23)
 }
 label(-2.45,.011,-3.17,'L C  •  E V K      /      R E V   0 3',2.92)
 const clock=lane(k,[[-.7,.074,-.71],[-.23,.074,-.71],[.06,.074,-1],[bus?1.8:.08,.074,-1]],amber,.026)
 const data=lane(k,[[-.7,.072,-.14],[-.34,.072,-.14],[-.04,.072,.16],[bus?1.8:.12,.072,.16]],teal,.026)
 const load=lane(k,[[-2.03,.07,1.27],[-2.03,.07,1.53],[-1.77,.07,1.79],[2.98,.07,1.79]],teal,.016)
 return {span:12.4,y:.2,pitch:.84,yaw:-.23,
  targets:[['MCU',-2.3,.41,-.44],[bus?'Data line':'Output pins',-.33,.12,-.14],
    terminal?['OLED panel',2.14,.5,-.41]:bus?['Peripheral',2.97,.38,-.41]:['LED bank',2.43,.5,.94]],
  update({i,v,p,time,values,led,terminal:uart,bus:wire}){
   const mask=v&255
   clock(wire?.progress??time*1.1%1,wire?wire.clock>=2.31:i===1&&p<.97)
   data(wire?.progress??uart?.progress??time*.9%1,wire?wire.signal>=2.31:uart?!!uart.signal:i!==0&&p<.97)
   load(time*.42%1,i===2&&p<.97&&!!lamps.length)
   ;(lamps.length?lamps:leds).forEach((set,j)=>set(led?led.levels[j]:(mask>>(7-j))&1))
   const rx=uart?.rx??mask
   if(terminal)disp.draw([i,mask,rx,uart?.symbol,uart?.valid].join(),(c,w,h)=>{
     c.fillStyle='#030f1b';c.fillRect(0,0,w,h)
     c.fillStyle='#4db1ac';c.font='bold 28px Mono';c.fillText(uart?uart.symbol.toUpperCase():['00  INPUT','01  BUFFER','02  OUTPUT'][i],28,55)
     c.strokeStyle='#22655c';c.beginPath();c.moveTo(28,78);c.lineTo(w-28,78);c.stroke()
     c.shadowColor='#24fbcc';c.shadowBlur=16;c.fillStyle='#78ffe5';c.font='bold 105px Mono'
     c.fillText(uart&&!uart.valid?'ERR':i===2&&rx>=32&&rx<=126?'> '+String.fromCharCode(rx):'0x'+hex(rx),24,217)
     c.shadowBlur=0;c.font='40px Mono';c.fillStyle='#67d7ec';c.fillText(bits(rx),28,303)
     c.fillStyle='#09141744';for(let y=0;y<h;y+=4)c.fillRect(0,y,w,1)
   })
  }}
}
