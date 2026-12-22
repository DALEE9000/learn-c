import {digitalCases} from './digital-cases.js'
import {defaults,initial,advance} from './physics.js'
import {studio} from './studio.js'
import {clamp} from './kit.js'

export const cases={
 fan:{
  title:'Cooling fan',question:'Why can a chip get hotter while its fan speeds up?',
  speed:4,clock:'4× time · rotor slowed 60×',step:.25,unit:'s',channel:'pwm',example:'int demand = 6;\nreturn (demand > 3 ? 3 : demand) * 30;',
  controls:[['pwm','PWM request',0,100,1,'%'],['watts','Chip power',0,75,1,'W'],['block','Vent obstruction',0,100,1,'%'],['room','Ambient air',5,45,1,'°C'],['contact','Contact resistance',.08,.8,.02,'K/W'],['protect','Thermal override',0,1,1,'']],
  presets:[['Restrict airflow',{block:99}],['Open vents',{block:0}],['Poor contact',{contact:.78}]],
  meters:[['Junction','°C',s=>s.heat,1],['Heat sink','°C',s=>s.sink,1],['Speed','RPM',s=>2400*s.spin,0],['Airflow','L/s',s=>32*s.flow,2]],
  status:s=>s.boost?'Override active · 100% drive':s.heat>=78?'Hot junction':'Drive '+Math.round(s.duty*100)+'% · '+s.pressure.toFixed(1)+' Pa',
  why:'Pin the readings, then restrict the vent. Watch the airflow drop first. Heat still has to travel through the interface into the metal fins, so the two temperatures change at different rates. At 78 °C the controller can take over. Open the vents and watch it wait for 65 °C before handing control back.',
  model:'The motor balances a torque-limited speed controller against bearing drag and a quadratic load. Airflow comes from the intersection of a parabolic fan curve (32 Pa shutoff, 32 L/s free flow at 2,400 RPM) and a duct curve. Two thermal masses, 3 and 24 J/K, exchange heat through the interface. The sink loses heat at (0.58 + 4.1 × flow fraction⁰·⁷⁷) W/K. The ring is a temperature overlay. The 25 kHz command is averaged for torque and slowed for the indicator. No damage or processor throttling is modeled.'
 },
 speaker:{
  title:'Loudspeaker',question:'Why does a quiet signal move the cone so far?',
  speed:.0125,clock:'80× slower · travel magnified',step:.0005,unit:'ms',channel:'hz',example:'int sample_rate = 48000;\nint samples_per_cycle = 640;\nreturn sample_rate / samples_per_cycle;',
  controls:[['hz','Tone frequency',20,220,1,'Hz'],['volts','Peak voltage',0,3,.1,'V'],['mass','Moving mass',6,32,1,'g'],['spring','Suspension stiffness',1000,5000,100,'N/m'],['loss','Mechanical damping',.6,5,.1,'N·s/m'],['cut','Cutaway',0,1,1,'']],
  presets:[['At resonance',p=>({hz:Math.round(resonance(p))})],['High tone',{hz:190}],['Cut power',{volts:0}]],
  meters:[['Cone travel','mm',s=>s.x*1000,3],['Coil current','mA',s=>s.i*1000,1],['Back EMF','V',s=>4.5*s.v,2],['Natural freq.','Hz',(s,p)=>resonance(p),1]],
  status:s=>Math.abs(s.x)>.002?'Outside small-signal range':'Instantaneous displacement · signed',
  why:'The spring wants the cone back at the center. Inertia carries it straight through. Time each push to help that motion and even a modest voltage can give a large excursion. Double the moving mass and try At resonance again. Notice what happens to the timing.',
  model:'The coil obeys L di/dt = V − Ri − Bl·v. The moving parts obey m dv/dt = Bl·i − kx − bv. A 6 Ω coil, 0.35 mH inductance and 4.5 N/A force factor couple the equations. Natural frequency is √(k/m)/(2π), before damping. A midpoint solver steps at most 10 µs. The model omits the enclosure, room acoustics, end stops and nonlinear suspension. The cone display clips beyond ±3.1 mm.'
 },
 led:{
  title:'LED bank',question:'Does half brightness mean half the current?',
  speed:.0008,clock:'1,250× slower · PWM pulses',step:.00005,unit:'ms',channel:'pins',example:'unsigned bank = 2;\nreturn 3u << (bank * 2);',
  controls:[['pins','Port value',0,255,1,''],['volts','Supply',1.5,5,.1,'V'],['ohms','Series resistance',100,1500,10,'Ω'],['pwm','PWM duty',0,100,1,'%'],['hz','PWM rate',100,2000,50,'Hz']],
  presets:[['All high',{pins:255,pwm:100}],['Half duty',{pwm:50}],['One pair',{pins:3}]],
  meters:[['Port current','mA',s=>s.instant*1000,2],['Cycle mean','mA',s=>s.average*1000,2],['On current','mA',s=>s.peak*1000,2],['Resistor loss','mW',s=>s.dissipation*1000,1]],
  status:(s,p)=>'D7 … D0  ·  '+p.pins.toString(2).padStart(8,'0')+'  ·  0x'+p.pins.toString(16).toUpperCase().padStart(2,'0'),
  why:'Set every bit high, then halve the duty. Each pulse is just as tall, but it occupies half as much time. Now raise the resistance. You have changed the height of the pulses themselves. Pick a pair of lamps and compare how soon each color turns on as you raise the voltage.',
  model:'For each enabled branch we solve V = I(R + 20 Ω) + Vref + 0.055 ln(I / 10 mA) at fixed temperature. The amber and green reference drops are 2.0 and 2.9 V at 10 mA. The meter sums all eight branches. The glow is compressed for display. Supply sag, thermal drift and protection limits are omitted. This is a simulation, not a wiring specification.'
 },
 disk:{
  title:'Disk actuator',question:'When has the head actually arrived?',
  speed:.005,clock:'200× slower · 64 track bands',step:.0001,unit:'ms',channel:'track',example:'int block = 995;\nreturn (block / 16) % 64;',
  controls:[['track','Target band',0,63,1,''],['rpm','Spindle speed',3600,12000,300,'RPM'],['drive','Torque limit',.3,1.5,.1,'×'],['damping','Damping ratio',.15,1.5,.05,'']],
  presets:[['Inner track',{track:2}],['Outer track',{track:60}],['Light damping',p=>({damping:.22,track:p.track>31?4:59})]],
  meters:[['Head position','band',s=>s.position,2],['Track error','band',(s,p)=>p.track-s.position,2],['Seek time','ms',s=>(s.arrived??s.elapsed)*1000,2],['One turn','ms',(s,p)=>60000/p.rpm,2]],
  status:s=>s.arrived==null?'Seeking · data unavailable':'Settled · waiting for the sector',
  why:'Try Light damping. The head can cross the requested track at considerable speed. At that instant its position error is zero, yet a read would be premature. Now change the spindle speed. That shortens the wait for a sector without making the arm any quicker.',
  model:'A rigid arm pivots along a circular arc. An acceleration-limited feedback servo uses angular error and velocity with a natural frequency of 1,100 rad/s. At 1× the limit is 27,000 rad/s². The seek ends after 0.3 ms within 0.08 band and below 0.5 rad/s. Track bands exaggerate real spacing. The model excludes firmware scheduling, sector mapping and vibration.'
 }
}
Object.assign(cases,digitalCases)
const resonance=p=>Math.sqrt(p.spring/(p.mass*.001))/(2*Math.PI)
const button=(id,s)=>`<button type="button" data-bench="${id}">${s}</button>`
const write=(node,t)=>{if(node.textContent!==t)node.textContent=t}
export function mountBench(slot,start='fan'){
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 const types=Object.keys(cases)
 let model,info,p,s,engine,raf=0,playing=false,drag=null,previous=0,view
 let frameCount=0,cost=0,baseline,selected,history=[],meterNodes,worker,deadline,visible=false,closed=false,sample=0
 slot.innerHTML=`<div id="bench-ui">
  <div class="devices">${types.map(id=>button(id,cases[id].title)).join('')}</div>
  <div class="bench-grid">
   <div class="instruments">
    <div class="instrument-view"><canvas aria-label="Interactive model. Drag to orbit."></canvas>
     <div class="instrument-label"></div>
     <div class="camera-tools">${button('out','−')+button('in','+')+button('center','Center')}</div>
     <div class="no-gl" hidden>3D is unavailable. The simulation and meters are running.</div>
    </div>
    <div class="transport">${button('pause','Pause')+button('step','Step')+button('restart','Reset')}<span></span></div>
    <div class="instruments-data"></div>
    <div class="scope-title"><span></span>${button('pin','Pin readings')}</div>
    <canvas class="scope" aria-label="Selected measurement history"></canvas>
   </div>
   <div class="settings"></div>
  </div>
  <div class="bench-guide"></div>
 </div>`
 const q=sel=>slot.querySelector(sel),act=id=>q('[data-bench="'+id+'"]')
 const glass=q('.instrument-view'),canvas=q('.instrument-view canvas'),graph=q('.scope')
 const ctx=graph.getContext('2d')
 const resetCamera=()=>{view={zoom:1,x:0,y:0,auto:false}}
 function fallback(){q('.no-gl').hidden=false;const old=engine;engine=null;old?.dispose()}
 try{engine=studio(canvas,fallback)}catch{fallback()}
 function stopCompiler(){clearTimeout(deadline);worker?.terminate();worker=null}
 function inputControls(){
  for(const [name,,min,max,,unit] of info.controls){
   const slider=q('#param-'+name)
   slider.value=p[name]
   slider.style.setProperty('--value',100*(p[name]-min)/(max-min)+'%')
   write(slider.previousElementSibling.querySelector('output'),max===1&&min===0?(p[name]?'On':'Off'):p[name]+' '+unit)
  }
 }
 function change(next){
  stopCompiler();model=next;info=cases[next];selected=0;baseline=null;resetCamera()
  for(const id of types)act(id).setAttribute('aria-pressed',id===model)
  q('.settings').innerHTML=`<div class="eyebrow">Experiment ${String(types.indexOf(next)+1).padStart(2,'0')}</div>
   <h2>${info.question}</h2>
   <div class="presets">${info.presets.map(([label],i)=>button('preset'+i,label)).join('')}</div>
   <div class="sliders">${info.controls.map(([key,label,min,max,step])=>`<label><span>${label}<output></output></span><input aria-label="${label}" id="param-${key}" type="range" min="${min}" max="${max}" step="${step}"></label>`).join('')}</div>
   <details class="drive"><summary>Drive with C</summary><p>Return a whole number for ${info.controls[0][1].toLowerCase()} between ${info.controls[0][2]} and ${info.controls[0][3]}. Edit the body of <code>int command(void)</code>.</p>
   <textarea aria-label="C command" spellcheck="false"></textarea>${button('run','Compile & apply')}<pre role="status"></pre></details>`
  q('.drive textarea').value=localStorage.getItem('bench-source-'+model)??info.example
  q('.drive textarea').oninput=e=>{stopCompiler();localStorage.setItem('bench-source-'+model,e.target.value);write(q('.drive pre'),'')}
  q('.bench-guide').innerHTML=`<div><h3>Try this</h3><p>${info.why}</p></div><div><h3>How the model works</h3><p>${info.model}</p></div>`
  q('.instruments-data').innerHTML=info.meters.map(([label,unit],i)=>button('meter'+i,`<span>${label}</span><b></b> ${unit}<small></small>`)).join('')
  meterNodes=info.meters.map((_,i)=>[act('meter'+i),act('meter'+i).querySelector('b'),act('meter'+i).querySelector('small')])
  try{engine?.load(model,0,'bench')}catch{fallback()}
  write(q('.transport span'),info.clock)
  act('step').title='Advance '+Number((info.step*({s:1,ms:1000,'µs':1e6,ns:1e9}[info.unit])).toPrecision(3))+' '+info.unit
  act('in').setAttribute('aria-label','Zoom in')
  act('out').setAttribute('aria-label','Zoom out')
  restart()
 }
 function restart(){
  p={...defaults[model]};s=initial(model,p);history=[];sample=0
  baseline=null;write(act('pin'),'Pin readings');inputControls();setRunning(!reduced)
 }
 function setRunning(value){
  playing=value;previous=0;frameCount=0;cost=0;engine?.quality(playing)
  write(act('pause'),playing?'Pause':'Play')
  wake()
 }
 function wake(){
  if(!raf&&visible&&!closed&&!document.hidden)raf=requestAnimationFrame(frame)
 }
 function resize(){
  engine?.size(glass.clientWidth,glass.clientHeight)
  graph.width=Math.max(1,Math.round(graph.clientWidth*1.5));graph.height=148
  wake()
 }
 function plot(){
  const w=graph.width,h=graph.height
  ctx.clearRect(0,0,w,h)
  const curve=history.map(a=>a[selected])
  let lo=Math.min(...curve),hi=Math.max(...curve)
  if(baseline){lo=Math.min(lo,baseline[selected]);hi=Math.max(hi,baseline[selected])}
  if(lo===hi){lo--;hi++}
  const y=x=>h-12-(x-lo)*(h-24)/(hi-lo)
  ctx.strokeStyle='#303c45';ctx.lineWidth=1;ctx.beginPath()
  for(let i=0;i<=10;i++){ctx.moveTo(i*w/10,0);ctx.lineTo(i*w/10,h)}
  for(let i=0;i<=4;i++){ctx.moveTo(0,i*h/4);ctx.lineTo(w,i*h/4)}
  ctx.stroke()
  if(baseline){ctx.strokeStyle='#ffbc80';ctx.setLineDash([7,6]);ctx.beginPath();ctx.moveTo(0,y(baseline[selected]));ctx.lineTo(w,y(baseline[selected]));ctx.stroke();ctx.setLineDash([])}
  ctx.strokeStyle='#85e7d4';ctx.lineWidth=2.3;ctx.beginPath()
  const span=Math.max(history.at(-1).at(-1)-history[0].at(-1),interval())
  curve.forEach((v,i)=>ctx.lineTo(w*(history[i].at(-1)-history[0].at(-1))/span,y(v)))
  ctx.stroke()
  const [name,unit,,places]=info.meters[selected]
  write(q('.scope-title span'),name+'   '+lo.toFixed(places)+' – '+hi.toFixed(places)+' '+unit+'   /   '+((history.at(-1).at(-1)-history[0].at(-1))*({s:1,ms:1e3,'µs':1e6,ns:1e9}[info.unit])).toFixed(1)+' '+info.unit)
 }
 function read(){return [...info.meters.map(([,,f])=>f(s,p)),s.t]}
 const interval=()=>info.speed/40
 function frame(now){
  raf=0
  if(closed||!visible||document.hidden)return
  const dt=previous?Math.min((now-previous)/1000,.1):0;previous=now
  if(playing&&dt>0){
   let left=dt*info.speed
   while(left>0){
    const h=Math.min(interval()-sample,left)
    advance(model,s,p,h);sample+=h;left-=h
    if(sample>=interval()*(1-1e-9)){sample=0;history.push(read());if(history.length>240)history.shift()}
   }
   cost+=dt
   if(++frameCount>=(dt>.055?8:28)){
    if(cost/frameCount>.03)engine?.adapt(true)
    frameCount=0;cost=0
   }
  }else advance(model,s,p,0)
  const values=read()
  if(!history.length)history.push(values)
  else if(!playing&&s.t===history.at(-1).at(-1))history[history.length-1]=values
  meterNodes.forEach(([node,num,delta],j)=>{
   const places=info.meters[j][3]
   write(num,values[j].toFixed(places));node.setAttribute('aria-pressed',j===selected)
   const diff=baseline?values[j]-baseline[j]:0
   write(delta,baseline?'Δ '+(diff>0?'+':'')+diff.toFixed(places):'')
  })
  write(q('.instrument-label'),info.status(s,p))
  plot()
  const state={i:2,p:1,time:s.t,v:0,values:[0,0,0],[model]:s}
  if(model==='fan'){s.rotorAngle=s.angle/60;s.high=(s.t/4)%1<s.duty}
  if(model==='speaker'){s.cut=p.cut;state.values[2]=128*p.volts/3}
  if(model==='disk')state.values[2]=p.track
  if(model==='led')state.v=p.pins
  if(model in digitalCases){
   state.v=p.byte??p.color
   state.values=[state.v,p.slot??0,state.v]
   state.p=s.progress??s.sample??0
   state.time=s.t/info.speed
  }
  engine?.draw(state,view,!!drag)
  if(playing)wake()
 }
 function runCode(){
  stopCompiler()
  const out=q('.drive pre'),[key,label,min,max]=info.controls[0]
  const code='#include <stdio.h>\n#include <stdint.h>\n#include <math.h>\nint command(void){\n'+q('.drive textarea').value+'\n}\nint main(void){ printf("%d\\n", command());return 0;}\n'
  write(out,'Compiling…')
  worker=new Worker('/runner.js',{type:'module'})
  deadline=setTimeout(()=>{stopCompiler();write(out,'The program timed out.')},12000)
  worker.onerror=()=>{stopCompiler();write(out,'Compiler unavailable.')}
  worker.onmessage=({data})=>{
   stopCompiler()
   const r=data.results?.[0]
   if(!r?.ok){write(out,data.error||r?.out||'Check your command.');return}
   const value=Number(r.stdout)
   if(!/^-?\d+$/.test(r.stdout.trim())||value<min||value>max){write(out,'Return a value from '+min+' through '+max+'.');return}
   write(out,label+' set to '+value+'.')
   p[key]=value;inputControls();wake()
  }
  worker.postMessage({code,trace:true,cases:[['']]})
 }
 slot.onclick=e=>{
  const a=e.target.closest('[data-bench]')?.dataset.bench
  if(!a)return
  if(types.includes(a))change(a)
  if(a==='pause')setRunning(!playing)
  if(a==='restart'){stopCompiler();write(q('.drive pre'),'');resetCamera();restart()}
  if(a==='step'){
   setRunning(false);advance(model,s,p,info.step)
   history.push(read());if(history.length>240)history.shift()
  }
  if(a==='run')runCode()
  if(a==='pin'){advance(model,s,p,0);baseline=baseline?null:read();write(act('pin'),baseline?'Clear pin':'Pin readings')}
  if(a.startsWith('meter'))selected=+a.at(-1)
  if(a.startsWith('preset')){
   const preset=info.presets[+a.at(-1)][1]
   Object.assign(p,typeof preset==='function'?preset(p):preset)
   inputControls()
  }
  if(a==='center')resetCamera()
  if(a==='in'||a==='out')view.zoom=clamp(view.zoom*(a==='in'?1.2:1/1.2),.75,2.6)
  wake()
 }
 slot.oninput=e=>{
  if(e.target.type!=='range')return
  p[e.target.id.slice(6)]=+e.target.value;inputControls();wake()
 }
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,view.x,view.y]}
 canvas.onpointermove=e=>{
  if(!drag)return
  view.x=drag[2]-(e.clientX-drag[0])*.006;view.y=clamp(drag[3]+(e.clientY-drag[1])*.005,-.73,.77);wake()
 }
 canvas.onlostpointercapture=()=>{drag=null;wake()}
 const io=new IntersectionObserver(entries=>{visible=entries.at(-1).isIntersecting;previous=0;wake()})
 const ro=new ResizeObserver(resize)
 const visibility=()=>{previous=0;wake()}
 document.addEventListener('visibilitychange',visibility)
 change(start);resize();ro.observe(glass);io.observe(q('.instruments'))
 return {dispose(){
   closed=true;stopCompiler();cancelAnimationFrame(raf);io.disconnect();ro.disconnect()
   document.removeEventListener('visibilitychange',visibility)
   slot.oninput=slot.onclick=null;engine?.dispose()
 }}
}
