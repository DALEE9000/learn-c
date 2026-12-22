import {amber,teal} from './kit.js'
import {board,populate,packageIC,lane} from './board.js'

// A magnified LED panel with RGB emitters behind a perforated black mask.
export function panel(k,id,lesson){
 const {box,bolt,shadow,screen,label,gold,dark,steel,root,glow,mat}=k
 board(k,'#113c39')
 populate(k,(x,z)=>Math.abs(x)<5.4&&Math.abs(z)<3.15,12,17,13,220)
 packageIC(k,-4.14,-.8,1.52,1.95,'RGB','SCAN',9)
 for(let n=0;n<12;n++){
   const z=(n-5.5)*.34
   box(-2.66,.105,z,.64,.076,.091,gold)
   box(4.94,.105,z,.52,.076,.091,steel)
 }
 const x=1.04,z=-.04
 shadow(x,0,z,8.8,6)
 box(x,.168,z,7.84,.28,4.82,steel,.119)
 box(x,.34,z,7.72,.23,4.69,dark,.083)
 box(x,.459,z,7.53,.08,4.42,0x080c0f,.035)
 // The black matrix separates adjacent cells above the subpixel plane.
 for(let n=0;n<=24;n++)box(x-3.6+.3*n,.523,z,.017,.032,3.6,k.black)
 for(let n=0;n<=12;n++)box(x,.522,z-1.8+.3*n,7.2,.032,.017,k.black)
 k.cover(x,.551,z,7.281,3.693)
 for(const s of [-1,1]){
  box(x+3.681*s,.507,z,.061,.043,3.64,steel,.015)
  box(x,.507,z-1.88*s,7.39,.043,.03,dark,.008)
 }
 const panel=screen(x,.505,z,7.2,3.6,1440)
 label(x,.505,1.966,'24 × 12    /    RGB ARRAY',2.62)
 for(const a of [-1,1])for(const b of [-1,1])bolt(x+a*3.64,.505,z+b*2,.088)
 const row=lane(k,[[-4.1,.1,.51],[-4.1,.1,1.69],[-3.7,.1,2.09],[-3.21,.12,2.09],[-2.76,.38,1.73]],amber)
 const beacon=glow(0,.551,0,.86,teal)
 const targets=[['Row driver',-4.1,.41,-.8],['Scan line',0,.531,0],['RGB emitters',0,.531,0]]
 return {span:12.37,y:.3,pitch:1.07,yaw:-.14,targets,update({values,i,p,time,panel:scan}){
  // A coordinate can come from the slider, a computed offset or a clamped endpoint.
  const index=lesson==null?id===90:lesson===281
  const computed=lesson==null?id===94:[290,292].includes(lesson)
  const direct=lesson==null?id===91||id===92:lesson>=283&&lesson<=286
  const col=scan?.col??(index||computed?(values[1]>>>0)%24:direct?(values[0]>>>0)%24:12)
  const line=scan?.row??(index?Math.floor((values[1]>>>0)%288/24):6)
  row(scan?.progress??(time*.65)%1,scan?scan.on:i!==0)
  const X=x+(col-11.5)*.3,Z=z+(line-5.5)*.3
  beacon.position.set(X,.58,Z);beacon.material.opacity=i===2&&values[2]!==0&&(!scan||scan.current>0)?.72:.04
  targets[1]=['Row '+line,X,.54,Z];targets[2]=['Pixel '+col+', '+line,X,.547,Z]
  const end=i===2?288:i===0?0:Math.floor(p*288)
  panel.draw([values.join(),end,i,line,col,scan?.line,scan?.on,scan?.brightness].join(),(c,w,h)=>{
    c.fillStyle='#070a0d';c.fillRect(0,0,w,h)
    for(let r=0;r<12;r++)for(let t=0;t<24;t++){
      const dx=t*60,dz=r*60,selected=r===line&&t===col
      const on=selected&&i===2
      const inside=t>=4+r/2&&t<=20-r/2
      const color=on?values[2]:r*24+t<end&&inside?3:0
      c.fillStyle='#12171b';c.fillRect(dx+2,dz+2,56,56)
      for(let l=0;l<3;l++){
       const lit=(color>>(2-l))&1
       c.fillStyle=lit?['#ff5c43','#46ffc1','#5caeff'][l]:['#2b191a','#0d2721','#112237'][l]
       if(lit){c.globalAlpha=scan?(scan.line===r&&scan.on?scan.brightness:.14*scan.brightness):1;c.shadowBlur=12;c.shadowColor=c.fillStyle}
       c.beginPath();c.roundRect(dx+7+16*l,dz+10,13,40,6);c.fill();c.shadowBlur=0;c.globalAlpha=1
      }
      if(scan?.line===r&&scan.on){c.fillStyle='#ffcf7780';c.fillRect(dx,dz,60,2)}
      if(selected){c.strokeStyle='#fff1b9';c.lineWidth=4;c.strokeRect(dx+1,dz+1,58,58)}
    }
  })
 }}
}
