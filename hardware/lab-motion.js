import {initial,defaults,advance} from './physics.js'
import {clocks,configFor} from './digital.js'
const sample={
 led:s=>'GPIO · '+(s.peak*1000).toFixed(2)+' mA total',
 disk:s=>'Head at '+s.position.toFixed(1)+' · '+(s.arrived==null?'seeking':(1000*s.arrived).toFixed(1)+' ms seek'),
 speaker:s=>'Cone '+(1000*s.x).toFixed(2)+' mm · coil '+(1000*s.i).toFixed(0)+' mA',
 terminal:s=>s.symbol+' · '+s.volts.toFixed(1)+' V · 9600 baud',
 panel:s=>'Scan row '+s.line+' · '+s.current+' mA at probe',
 ram:s=>s.stage+' · D7 line '+s.line.toFixed(3)+' V',
 bus:s=>'CLK '+s.clock.toFixed(2)+' V · DATA '+s.signal.toFixed(2)+' V',
 cpu:s=>s.active+' lines · '+s.power.toFixed(3)+' mW switching',
 gpu:s=>s.active+' lines · '+s.power.toFixed(3)+' mW switching'
}
export function motionFor(type,el){
 let s=initial(type),prev=0,last
 return frame=>{
  const {i,v,values,time}=frame
  if(type==='speaker'||type==='disk'){
   const delta=time- prev
   const t=Math.max(0,time-3.05)*(type==='disk'?.006:.008)
   if(delta<0||last!==values[2])s=initial(type)
   const p=type==='disk'?{...defaults.disk,track:(values[2]>>>0)%64}:
    {...defaults.speaker,volts:Math.max(-1,Math.min(1,values[2]/128))*2.4}
   advance(type,s,p,Math.max(0,t-s.t))
   if(type==='speaker')s.cut=Math.max(0,Math.min(1,(time-3.1)/1.4,(9-time)/1.5))
   prev=time;last=values[2]
  }else if(type==='led')advance(type,s,{...defaults.led,pins:v&255,pwm:100},0)
  else{
   const p=configFor(type,values,i,v)
   s.t=clocks[type]*time
   advance(type,s,p,0)
   if(type==='panel'){s.col=undefined;s.row=undefined}
  }
  frame[type]=s
  const label=sample[type](s)
  if(el.textContent!==label)el.textContent=label
 }
}
