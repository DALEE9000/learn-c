// Analytic waveforms. Evaluate at physical time, so no numerical
// time step has to resolve picosecond edges in a seconds-long animation.
export const digitalDefaults={
 terminal:{byte:65,baud:9600,offset:0},
 bus:{byte:165,kHz:400,pull:2200,pf:120},
 cpu:{byte:173,volts:1,mhz:800,ff:50,ohms:1500},
 gpu:{byte:85,volts:.9,mhz:900,ff:65,ohms:1600},
 ram:{byte:165,slot:13,ff:25,line:210,age:16,retention:80},
 panel:{color:6,row:6,col:12,hz:100,duty:80,ma:12}
}
const count=n=>((n>>>0).toString(2).match(/1/g)||[]).length
const bit=(n,i)=>(n>>>i)&1
function serial(s,p){
 const bt=1/p.baud
 const frame=[0,...Array.from({length:8},(_,i)=>bit(p.byte,i)),1,1,1]
 const at=i=>frame[Math.floor(i)]??1
 const pos=s.t/bt%12
 s.index=Math.floor(pos);s.signal=at(pos);s.volts=3.3*s.signal
 s.byte=p.byte;s.rx=0
 const rate=1+p.offset/100
 for(let k=0;k<8;k++)s.rx|=at((1.5+k)/rate)<<k
 s.valid=at(9.5/rate)===1
 s.symbol=s.index===0?'Start':s.index<9?'Data bit '+(s.index-1):s.index===9?'Stop':'Idle'
 s.sample=pos*rate%1
 s.progress=pos%1
}
function bus(s,p){
 const period=.001/p.kHz,tau=p.pull*p.pf*1e-12
 const pos=(s.t/period)%8
 s.index=Math.floor(pos);s.progress=pos%1
 // A low level is held by a strong sink. The pull-up charges the
 // capacitance from the last released low through consecutive high bits.
 const high=j=>bit(p.byte,7-(j&7))
 const data=(j,f)=>{
  if(!high(j))return 0
  let prev=0
  while(prev<8&&high(j-prev-1))prev++
  return prev===8?3.3:3.3*(1-Math.exp(-(prev+f)*period/tau))
 }
 s.signal=data(s.index,s.progress)
 s.clock=s.progress<.5?0:3.3*(1-Math.exp(-period*(s.progress-.5)/tau))
 s.rise=Math.log(7/3)*tau*1e9
 s.margin=period*.5+tau*Math.log(.3)
 s.byte=p.byte
 s.rx=0
 for(let k=0;k<8;k++)s.rx=(s.rx<<1)|Number(data(k,.75)>=2.31)
}
function logic(s,p,n){
 const f=p.mhz*1e6,C=p.ff*1e-15,R=p.ohms
 const word=n===8?p.byte&255:(p.word??(p.byte*0x01010101))>>>0
 const half=.5/f,u=s.t/half%2
 // Exact steady-periodic RC solution, including incomplete settling.
 const a=Math.exp(-half/(R*C)),e=Math.exp(-(u%1)*half/(R*C))/(1+a)
 s.level=u<1?1-e:e
 s.progress=u%1;s.high=u<1;s.word=word;s.active=count(word)
 s.volts=s.level*p.volts
 s.power=s.active*f*C*p.volts*p.volts*(1-a)/(1+a)*1e3
 s.delay=-R*C*Math.log(.3*(1+a))*1e12
 s.margin=(half+R*C*Math.log(.3*(1+a)))*1e12
}
function dram(s,p){
 const u=s.t/50e-9%1,rail=1.2,mid=.6
 const contrast=Math.exp(-p.age/p.retention)
 const delta=mid*contrast*p.ff/(p.ff+p.line)
 s.slot=p.slot;s.byte=p.byte;s.progress=u
 s.margin=delta*1000
 s.stage=u<.2?'Precharge':u<.4?'Charge sharing':u<.76?'Sense & restore':'Close row'
 const z=u<.2?0:u<.4?delta*(1-Math.exp(-(u-.2)*32)):u<.76?
  mid-(mid-delta*(1-Math.exp(-6.4)))*Math.exp(-(u-.4)*22):mid*Math.exp(-(u-.76)*30)
 s.diff=z
 const sign=bit(p.byte,7)?1:-1
 s.line=mid+sign*z
 s.cell=u<.2?mid+sign*mid*contrast:u<.4?mid+sign*(delta+(mid*contrast-delta)*Math.exp(-(u-.2)*32)):u<.76?s.line:rail*bit(p.byte,7)
 s.charge=p.ff*s.cell
}
function panel(s,p){
 const scan=(s.t*p.hz*12)%12
 s.line=Math.floor(scan);s.progress=scan%1;s.row=p.row;s.col=p.col;s.color=p.color
 s.on=s.progress<p.duty/100
 s.current=s.line===p.row&&s.on?count(p.color)*p.ma:0
 s.avg=count(p.color)*p.ma*p.duty/1200
 s.brightness=Math.sqrt(p.ma/20)
}
export const digital={terminal:serial,bus,cpu:(s,p)=>logic(s,p,8),gpu:(s,p)=>logic(s,p,32),ram:dram,panel}
export const clocks={terminal:.00048,bus:1.4e-6,cpu:9e-10,gpu:9e-10,ram:12.5e-9,panel:.0025}
export function configFor(model,values,i,v,loc){
 const p={...digitalDefaults[model],byte:v&255}
 if(model==='gpu')p.word=v>>>0
 if(model==='ram')p.slot=(i?values[1]:v)&31
 if(model==='panel'){p.color=i===2?values[2]&7:0;Object.assign(p,loc)}
 return p
}
