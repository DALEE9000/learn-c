import * as T from 'three'
import {board,populate,packageIC,lane} from './board.js'
import {clamp,tau,lerp,ease,vec,texture,rng,noise,teal,amber,blue,bits,hex} from './kit.js'

function dieTexture(gpu){
 let rand=rng(gpu?188:319)
 return texture(1024,1024,(c,w,h)=>{
  c.fillStyle='#1a272f';c.fillRect(0,0,w,h)
  c.lineWidth=1
  const palette=gpu?['#445e77','#29658a','#316e78','#6c5e93','#3f4857','#586f7e']:['#536e79','#906147','#387979','#986037','#8a7960','#665178']
  function block(x,y,w,h,d){
   if(d>0 && Math.min(w,h)>21){
    const cut=.28+rand()*.45
    if(w>h){
      block(x,y,w*cut-1.5,h,d-1);block(x+w*cut+1.5,y,w*(1-cut)-1.5,h,d-1)
    }else{
      block(x,y,w,h*cut-1.5,d-1);block(x,y+h*cut+1.5,w,h*(1-cut)-1.5,d-1)
    }
    return
   }
   c.fillStyle=palette[Math.floor(rand()*palette.length)]
   c.fillRect(x,y,w,h)
   c.strokeStyle='#d6ede675';c.strokeRect(x,y,w,h)
   // Regular memory arrays and less regular logic share a routing grid.
   const bank=w>31&&h>30
   c.fillStyle=bank?'#0c131aab':'#0116'
   for(let a=2;a<w-2;a+=bank?2.2:4)c.fillRect(x+a,y+2,1,h-4)
   if(bank){
    for(let t=8;t<h;t+=14){
     c.fillStyle='#dac9a295';c.fillRect(x+1,y+t,w-2,1.4)
     c.fillStyle='#0d101b';c.fillRect(x+1,y+t+1.5,w-2,1)
    }
   }
   c.fillStyle='#fff3';for(let a=3;a<h-2;a+=7)c.fillRect(x+2,y+a,w-4,1)
  }
  const cols=gpu?8:4,rows=gpu?4:2
  for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
   const dx=960/cols,dy=936/rows,x=32+i*dx,y=44+j*dy
   rand=rng(gpu?188:319+j)
   block(x+4,y+4,dx-8,dy*.68-6,6)
   block(x+4,y+dy*.68+3,dx-8,dy*.32-7,3)
   c.strokeStyle=gpu?'#60a6c6':'#c4a368';c.strokeRect(x,y,dx-2,dy-2)
  }
  for(let i=0;i<4;i++){
    c.save();c.translate(512,512);c.rotate(i*tau/4)
    for(let j=-470;j<470;j+=6){
      c.fillStyle='#d0b77c';c.fillRect(j,-509,2,22)
      c.fillStyle='#bad3c7';c.fillRect(j,-484,2,5)
    }
    c.restore()
  }
  // Interconnect bands across the mirrored core clusters.
  for(let j=1;j<rows;j++){
   const y=44+j*936/rows
   c.fillStyle='#0d1114';c.fillRect(32,y-4,960,8)
   for(let t=0;t<4;t++){
    c.fillStyle=t===2?'#afb2a2':'#866342'
    c.fillRect(32,y-3+t*2,960,.95)
   }
  }
  noise(c,1024,1024,14)
 })
}
export function die(k,gpu){
 const {box,plane,mat,basic,label,steel,gold,dark,resin,cyl,bolt,root,shadow,glow}=k
 board(k,gpu?'#101924':'#223237')
 populate(k,(x,z)=>Math.abs(x)<5.45&&Math.abs(z)<3.62,11,17,11,190)
 const w=gpu?6.24:5.4,d=4.28,cols=gpu?8:4,rows=gpu?4:2
 shadow(0,0,0,w+2,d+2)
 box(0,.15,0,w+1.93,.28,d+1.94,dark,.11)
 box(0,.333,0,w+1.68,.145,d+1.75,mat(0x09523f,.22,.52,k.mold),.055)
 box(0,.42,0,w+.19,.1,d+.19,resin,.035)
 box(0,.502,0,w+.038,.116,d+.038,steel,.035)
 const map=k.keep(dieTexture(gpu))
 const wafer=k.keep(new T.MeshPhysicalMaterial({
  map,metalness:.67,roughness:.24,bumpMap:map,bumpScale:.007,
  clearcoat:.35,clearcoatRoughness:.14,iridescence:.46,iridescenceIOR:1.6,
  iridescenceThicknessRange:[180,460],iridescenceThicknessMap:map
 }))
 plane(0,.565,0,w,d,wafer)
 for(let i=0;i<4;i++){
  const side=k.group(0,.41,0)
  side.rotation.y=Math.PI/2*i
  const edge=(i%2?w:d)*.5,len=i%2?d:w
  for(let j=0;j<24;j++){
    const x=(j-11.5)*len/24
    if(j%6!==0){
      box(x,.055,edge+.34,.114,.105,.243,j%4?dark:k.ceramic,.012,side)
      for(let t of [-1,1])box(x,.055,edge+.34+t*.111,.124,.116,.071,steel,.012,side)
    }
    box(x,.014,edge+.605,.077,.02,.071,gold,.009,side)
    box(x,.007,edge+.532,.027,.007,.107,0x42806a,0,side)
    if(j%6===0)for(let m=0;m<3;m++)cyl(x,.012,edge+.197+.103*m,.038,.01,gold,side,16)
  }
  const px=(w+.98)/2*(i<2?-1:1),pz=(i%2?-1:1)*(d+1.25)/2
  bolt(px,.452,pz,.142)
  const vram=box((w/2+2.04)*(i<2?-1:1),.144,(i%2?-1:1)*1.34,1.57,.28,2.17,resin,.065)
  const a=vram.position
  shadow(a.x,0,a.z,1.8,2.55)
  cyl(a.x-.555,.294,a.z-.853,.058,.008,dark)
  for(let j=0;j<12;j++)for(const s of [-1,1])box(a.x+(j-5.5)*.11,.061,a.z+s*1.085,.067,.098,.098,steel,.014)
  label(a.x,.294,a.z,gpu?'GDDR':'DRAM',1.03,'#9da5ae')
  label(a.x,.294,a.z+.37,'K4  •  020',.89,'#747985')
 }
 label(0,.014,3.49,gpu?'G P U    /    C O M P U T E':'C P U    /    L O G I C',3.95)
 const dx=w*.938/cols,dz=d*.915/rows
 const outline=basic(gpu?blue:amber,{transparent:true,opacity:.9})
 const unit=k.group(0,.584,0,root)
 for(let n of [-1,1]){
  box(0,.004,n*dz*.489,dx,.014,.025,outline,0,unit)
  box(n*dx*.485,.004,0,.025,.014,dz,outline,0,unit)
 }
 const overlay=basic(teal,{transparent:true,opacity:.17})
 plane(0,.007,0,dx*.95,dz*.96,overlay,unit)
 const pulse=glow(0,.32,0,1.45,teal,unit)
 const port=lane(k,[[-w/2-1.28,.33,.15],[-w*.5-.51,.54,.15],[-w*.5,.58,.15],[w*.49,.59,.15]],teal,.018)
 const bar=lane(k,[[w*.5+1.32,.33,-.6],[w*.5+.58,.54,-.6],[w*.5,.6,-.6],[w*.38,.6,.01],[-w*.49,.6,.01]],amber,.019)
 const markers=[]
 for(let n=0;n<(gpu?32:8);n++){
  const x=(n%cols-(cols-1)/2)*dx,z=(Math.floor(n/cols)-(rows-1)/2)*dz
  const m=basic(gpu?blue:teal,{transparent:true})
  plane(x,.607,z+dz*.37,dx*.7,.069,m,root)
  markers.push(m)
 }
 const targets=[[gpu?'Device memory':'Memory interface',-w/2-2,.32,1.42],['Logic overlay',0,.65,0],[gpu?'Lane mask':'Register bits',.5,.65,.18]]
 return {span:gpu?12.95:11.82,y:.4,pitch:.94,yaw:.18,targets,
  update({v,i,p,time,cpu,gpu:parallel}){
   const logic=cpu??parallel
   const word=logic?.word??v
   const n=(word>>>0)%markers.length
   const x=(n%cols-(cols-1)/2)*dx,z=(Math.floor(n/cols)-(rows-1)/2)*dz
   unit.position.x=x;unit.position.z=z
   markers.forEach((m,j)=>m.opacity=((word>>>j)&1)?.1+.9*(logic?.level??1):.06)
   overlay.opacity=.12+.08*Math.sin(time*4)
   pulse.material.opacity=.37+.14*Math.sin(time*4)
   port(logic?.progress??p*2%1,logic?logic.high:i<2&&p<.98)
   bar(logic?.progress??p*2%1,logic?!logic.high:i===2&&p<.98)
   targets[1]=[gpu?'Tile '+n:'Region '+n,x,.63,z]
   targets[2]=[gpu?'32-bit mask':'Low byte',x,.65,z+dz*.37]
  }}
}

export function memory(k){
 const {box,plane,mat,basic,steel,gold,dark,resin,cyl,bolt,root,shadow,glow,label}=k
 board(k,'#10523a',15,5.95,.65)
 populate(k,(x,z)=>Math.abs(z)<1.87||z>2.22,14,14,5,114)
 box(0,-.49,0,26,.08,22,0x0e161b)
 for(let j=0;j<82;j++){
   if(j===48||j===49)continue
   const x=(j-40.5)*.17
   box(x,.01,2.64,.138,.028,.637,gold,.012)
   const end=1.45+.082*(j%6)
   box(x,.004,(2.31+end)/2,.039,.007,2.31-end,0x27754f)
   cyl(x,.007,end,.046,.009,0x388355,undefined,12)
   cyl(x,.012,end,.023,.009,dark,undefined,12)
 }
 box(1.36,.021,2.89,.21,.024,.3,blackColor())
 for(let j=0;j<3;j++){
  const x=(j-1)*2.64
  for(let i=0;i<5;i++){
   const z=-1.52+i*.537
   box(x,.089,z,.114,.143,.207,k.ceramic,.02)
   for(const side of [-1,1])box(x,.081,z+.108*side,.121,.16,.07,steel,.011)
  }
 }
 label(-5.338,.02,1.503,'1',.133)
 label(-6.239,.02,-1.498,'LC • DIMM',1.138)
 for(let i=0;i<4;i++){
  const x=(i-1.5)*2.64
  shadow(x,0,-.36,2.67,3.41)
  box(x,.18,-.36,2.31,.33,3.01,resin,.06)
  cyl(x-.92,.35,-1.64,.07,.018,dark)
  label(x,.353,-1.58,'SDRAM   0'+i,1.29,'#c7c8c5')
  label(x,.353,.81,'LC  32M   •   16',1.26,'#9fa5aa')
  for(let a of [-1,1])for(let j=0;j<12;j++)
   box(x+1.164*a,.069,(j-5.5)*.216-.36,.129,.11,.095,steel,0)
 }
 const grid=k.screen(0,.357,-.373,10.36,1.91,1272,root)
 // Only draw over the package tops, leaving physical gaps between chips.
 grid.o.material.transparent=true;grid.o.material.alphaTest=.14;grid.o.material.opacity=.84
 const cursor=k.group(0,.362,0,root)
 const rail=basic(teal,{transparent:true,opacity:.7})
 plane(0,0,0,.037,1.86,rail,cursor)
 const beam=glow(0,.03,0,.8,teal,cursor)
 const targets=[['Gold contacts',1,.08,2.53],['Address',0,.42,.44],['Cell overlay',0,.42,.44]]
 return {span:13.25,pitch:.82,yaw:-.23,y:.16,targets,
  update({v,i,p,time,values,ram}){
    const slot=ram?.slot??((i?values[1]:v)&31),idx=Math.floor(slot/8)
    const x=(idx-1.5)*2.64+(slot%8-3.5)*.256
    cursor.position.x=x
    targets[1]=['Column '+slot,x,.395,-.34]
    targets[2]=[ram?ram.stage:'Bits 7–0',x,.392,-.32]
    beam.material.opacity=ram?.diff??.35
    grid.draw([v,slot,Math.round(100*(ram?.diff??0))].join(),(ctx,W,H)=>{
      ctx.clearRect(0,0,W,H)
      for(let j=0;j<32;j++){
        const dx=W/2+((Math.floor(j/8)-1.5)*2.64+(j%8-3.5)*.256)*W/10.36
        for(let k=0;k<8;k++){
         ctx.globalAlpha=slot===j&&ram?(.25+1.25*ram.diff):1
         ctx.fillStyle=slot===j?((v>>7-k)&1?'#8affe0':'#186655'):((j*7+k*5)%13<4?'#425664':'#253440')
         ctx.fillRect(dx-13,k*H/8+2,26,H/8-5)
        }
      }
    })
  }}
}
function blackColor(){return 0x0a131a}
