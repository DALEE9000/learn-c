// SI units unless the control says otherwise. These are representative parts,
// not fitted curves for a particular manufacturer's product.
import {digitalDefaults,digital} from './digital.js'
const turn=2*Math.PI,clip=(x,l,h)=>Math.min(h,Math.max(l,x))
export const defaults={
 ...digitalDefaults,
 fan:{pwm:30,watts:48,room:24,block:0,contact:.22,protect:1},
 speaker:{hz:74,volts:1.2,mass:12,spring:2600,loss:1.4,cut:1},
 led:{pins:165,volts:3.3,ohms:330,pwm:75,hz:1000},
 disk:{track:52,rpm:7200,drive:1,damping:.78}
}
export function initial(model,p=defaults[model]){
 if(model==='fan')return {spin:0,angle:0,phase:0,heat:p.room+18,sink:p.room+9,boost:false,flow:0,pressure:0,t:0}
 if(model==='speaker')return {phase:0,x:0,v:0,i:0,t:0}
 if(model==='disk')return {angle:armAngle(5),velocity:0,platter:0,elapsed:0,settled:0,t:0}
 return {phase:0,t:0}
}
const W=2400*turn/60
function airflow(s,p){
 // Δp_fan = 32 (n² - (Q/Q0)²) Pa. Δp_duct = 32 K (Q/Q0)².
 const opening=1-p.block/100,K=.36/(opening*opening)
 s.flow=s.spin/Math.sqrt(1+K)
 s.pressure=32*(s.spin**2-s.flow**2)
 // Q0 = 0.032 m³/s. Effective heat sink conductance in W/K.
 return .58+4.1*Math.pow(s.flow,.77)
}
function control(s,p){
 if(!p.protect||s.heat<=65)s.boost=false
 else if(s.heat>=78)s.boost=true
 s.duty=s.boost?1:clip(p.pwm/100,0,1)
 s.high=s.phase<s.duty
}
// Single step of the fan model. The introductory lab accelerates the thermal
// clock separately. The playground integrates all variables on one timebase.
export function cool(s,p,h,thermal=1){
 control(s,p)
 // Approximate closed-loop BLDC drive, with finite torque and viscous/air losses.
 const w=W*s.spin,ref=s.duty*W,J=.000012
 const loss=w=>.000002*w+.000000068*w*w
 const drive=clip(loss(ref)+.000041*(ref-w),0,.011)
 const next=Math.max(0,w+h*(drive-loss(w))/J)
 s.spin=next/W
 s.angle+=(next+w)*h/2
 s.phase=(s.phase+h*25000)%1
 const g=airflow(s,p)
 const q=(s.heat-s.sink)/p.contact
 s.heat+=h*thermal*(p.watts-q)/3
 s.sink+=h*thermal*(q-g*(s.sink-p.room))/24
 s.t+=h
}
export function steady(s,p){
 s.spin=p.pwm/100
 s.sink=p.room+p.watts/airflow(s,p);s.heat=s.sink+p.watts*p.contact
 control(s,p)
 if(s.boost){
  s.spin=1
  s.sink=p.room+p.watts/airflow(s,p);s.heat=s.sink+p.watts*p.contact
 }
}
// Current, cone velocity and displacement are coupled by back EMF and force.
// Explicit midpoint at <=10 µs resolves the 0.35 mH coil and suspension.
function cone(s,p,h){
 const B=4.5,m=p.mass/1000,w=turn*p.hz,L=.00035,R=6
 const v=s.v+h*.5*(B*s.i-p.loss*s.v-p.spring*s.x)/m
 const i=s.i+h*.5*(p.volts*Math.sin(s.phase)-R*s.i-B*s.v)/L
 const x=s.x+h*.5*s.v
 s.i+=h*(p.volts*Math.sin(s.phase+w*h/2)-R*i-B*v)/L
 s.v+=h*(B*i-p.loss*v-p.spring*x)/m
 s.x+=h*v
 s.t+=h;s.phase=(s.phase+w*h)%turn
}
// Each LED is a junction in series with the chosen resistor and 20 Ω
// output resistance. Vref is measured at a nominal 10 mA for this model.
export function branch(v,r,ref){
 let a=0,b=v/(r+20)
 for(let k=0;k<38;k++){
  const i=(a+b)/2
  if(i*(r+20)+ref+.055*Math.log(i/.01)>v)b=i
  else a=i
 }
 return (a+b)/2
}
function circuit(s,p,h){
 if(s.volts!==p.volts||s.ohms!==p.ohms){
  s.volts=p.volts;s.ohms=p.ohms
  s.currents=[branch(p.volts,p.ohms,2),branch(p.volts,p.ohms,2.9)]
 }
 s.phase=(s.phase+p.hz*h)%1;s.t+=h
 s.levels=[];s.peak=0;s.dissipation=0
 for(let j=0;j<8;j++){
  const i=(p.pins>>(7-j)&1)*s.currents[j%2]
  s.peak+=i
  s.dissipation+=i*i*p.ohms*p.pwm/100
  s.levels.push(s.phase<p.pwm/100?clip(Math.sqrt(i/.012),0,1):0)
 }
 s.average=s.peak*p.pwm/100
 s.instant=s.phase<p.pwm/100?s.peak:0
}
const span=Math.hypot(3.35+1.18,1.49),arm=3.84,pivot=Math.atan2(1.49,4.53)
const arc=track=>1.28+track/63*1.97
export const armAngle=track=>Math.acos((span*span+arm*arm-arc(track)**2)/(2*span*arm))-pivot
function seek(s,p,h){
 if(s.track!==p.track){s.track=p.track;s.elapsed=0;s.settled=0;s.arrived=null}
 const err=armAngle(p.track)-s.angle
 const accel=clip(1100**2*err-2*p.damping*1100*s.velocity,-27000*p.drive,27000*p.drive)
 s.velocity+=h*accel
 s.angle+=h*s.velocity
 s.t+=h;s.elapsed+=h;s.platter=(s.platter+h*p.rpm*turn/60)%turn
 s.position=(Math.sqrt(span*span+arm*arm-2*span*arm*Math.cos(s.angle+pivot))-1.28)*63/1.97
 const near=Math.abs(s.position-p.track)<.08&&Math.abs(s.velocity)<.5
 s.settled=near?s.settled+h:0
 if(!near)s.arrived=null
 if(s.settled>=.0003&&s.arrived==null)s.arrived=s.elapsed
}
const integrate={speaker:cone,fan:cool,led:circuit,disk:seek}
export function advance(model,s,p,dt){
 if(digital[model]){s.t+=dt;digital[model](s,p);return s}
 const n=Math.max(1,Math.ceil(dt/({speaker:.00001,fan:.005,led:1,disk:.00001}[model])))
 for(let j=0;j<n;j++)integrate[model](s,p,dt/n)
 return s
}
