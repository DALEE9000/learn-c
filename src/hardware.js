import {createIcons,Cpu,X,Play,Pause,RotateCcw,ChevronLeft,ChevronRight,ZoomIn,ZoomOut,Scan,Orbit,Maximize2,Minimize2,CodeXml,ArrowDownToLine} from 'lucide'
import {motionFor} from '../hardware/lab-motion.js'
import {fanBench} from '../hardware/fan.js'
import {program} from '../hardware/program.js'
import {scenes,labs,order} from '../hardware/traces.json'
import {studio} from '../hardware/studio.js'
import {bits,clamp,hex} from '../hardware/kit.js'

const models={
 terminal:['Serial console','A board monitor shows each low byte on the LEDs and OLED. A printable final byte becomes a glyph. The board repeats the byte as a slowed 8N1 serial frame. Watch for the low start bit.'],
 bus:['Peripheral bus','The lamps monitor the current low byte, bit 7 first. The lines repeat this byte at 400 kHz. The 2.2 kΩ pull-ups charge a 120 pF load. Lit traces mark a high level.'],
 led:['GPIO board','D7 through D0 mirror the low byte. A high pin drives current through its series resistor and LED. The glow shows which outputs are high.'],
 cpu:['Processor die','Bars show modeled voltages as lines 0–7 switch between zero and the byte. The outline marks the value modulo eight. This logic view sits over an illustrative exposed die.'],
 gpu:['GPU die','Blue bars show modeled switching on lines 0–31. The outline marks the value modulo 32. This is a C model of GPU work, with no CUDA runtime required.'],
 ram:['Memory module','The overlay uses 32 columns. Step two selects a column modulo 32. Step three shows the result there, bit 7 at the top. Real DRAM cells store charge inside the packages.'],
 disk:['Magnetic disk','The highlighted ring is a target track in a simplified drive. A coil moves the arm through a magnetic field. Real drives choose their own physical layout.'],
 fan:['PWM cooling fan','The indicator follows the timer’s high interval. A motor controller switches current through windings. Magnetic torque accelerates the rotor, with speed and inertia simplified.'],
 speaker:['Dynamic speaker','The result scales a repeating test tone. A converter and amplifier drive coil current inside a magnetic field. The cutaway reveals the moving coil. Excursion is exaggerated.'],
 panel:['RGB display','The driver scans twelve rows of 24 pixels. Dim emitters show a persistence overlay. The outline marks the sample under test on a fixed backdrop. Red, green and blue emitters have weights 4, 2 and 1.']
}
const safe=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const num=x=>String(x).padStart(2,'0')
const svg=n=>'<i data-lucide="'+n+'"></i>'
const action=(id,label,icon,extra='')=>`<button type="button" data-hw="${id}" title="${label}" aria-label="${label}">${svg(icon)}${extra}</button>`
const duration=18
const lineTime=duration/3
const catalog=[...scenes,...order.map(id=>labs[id])]
const options=group=>group.map(s=>`<option value="${catalog.indexOf(s)+1}">${num(s.id)}${s.number?'.'+s.number:''} · ${safe(s.number?s.title:s.chapter)}</option>`).join('')
export {mountBench} from '../hardware/bench.js'
export function mountLab(slot,lesson,progress){
 const home=scenes.length+labs[lesson].order+1
 const popup=document.createElement('dialog')
 popup.id='hw-focus';popup.setAttribute('aria-label','Hardware 3D')
 const d=document.createElement('div')
 d.id='hardware';d.className='hw-tab-view'
 d.innerHTML=`<div class="hw-top">
   <strong>${svg('cpu')}Hardware <b>3D</b></strong>
   <div class="hw-nav">${action('back','Previous experiment','chevron-left')}
    <select aria-label="Experiment"></select>${action('forward','Next experiment','chevron-right')}</div>
   <button data-hw="home">This lesson</button>
   ${action('wide','Expand viewer','maximize-2',svg('minimize-2'))}${action('close','Close hardware viewer','x')}
  </div>
  <div class="hw-grid"><div class="hw-stage">
    <div class="hw-glass"><canvas aria-label="3D hardware model. Drag to orbit or use the zoom controls."></canvas>
      <div class="hw-pin"><i aria-hidden="true"></i><b aria-hidden="true"></b><span></span></div>
      <div class="hw-badge"><i></i><span></span></div>
      <div class="hw-wait">Building the model…</div>
      <div class="hw-flat" hidden><strong>Signal view</strong><span>WebGL 2 is unavailable. Follow the low byte below.</span><div></div></div>
      <div class="hw-orbit">${svg('orbit')} Drag to orbit</div>
      <div class="hw-camera">${action('out','Zoom out','zoom-out')}${action('in','Zoom toward the active component','zoom-in')}${action('reset','Reset camera','scan')}</div>
      <div class="hw-meter"><div></div><b></b></div>
    </div>
    <div class="hw-player">
      ${action('play','Play','play',svg('pause')+svg('rotate-ccw'))}
      <div class="hw-rail"><input type="range" aria-label="Animation time" min="0" max="18" step=".01" value="0"></div>
      <output></output>
      <select aria-label="Playback speed"><option value=".25">¼×</option><option value=".5">½×</option><option value="1" selected>1×</option><option value="1.5">1.5×</option><option value="2">2×</option></select>
    </div>
    <div class="hw-goal"><div aria-live="polite"></div><button data-hw="hint">Hint</button></div>
    <div class="hw-note"></div>
    <button class="hw-match" data-a="matchDevice"></button>
  </div>
  <div class="hw-lesson">
    <div class="hw-kicker"></div><h2></h2>
    <div class="hw-param">
      <label for="hw-input">Change <code></code></label>
      <div>${action('less','Decrease input','chevron-left')}<input type="number" aria-label="Exact input" step="1">${action('more','Increase input','chevron-right')}</div>
      <input type="range" id="hw-input" step="1">
    </div>
    <div class="hw-trace-head">C trace <button data-hw="source">${svg('code-xml')} Edit C</button></div>
    <div class="hw-lines">${[0,1,2].map(j=>`<button data-hw="step${j}"><span>${j+1}</span><code></code><b></b></button>`).join('')}</div>
    <div class="hw-explain" aria-live="polite"><strong></strong><p></p></div>
    <div class="hw-source" hidden>
      <div class="hw-trace-head">Lab editor ${action('hide','Close program','x')}</div>
      <textarea spellcheck="false" autocomplete="off" aria-label="Hardware lab C program"></textarea>
      <pre role="status" hidden></pre>
      <div class="hw-tools">
        <button data-hw="compile">${svg('play')} Run on model</button>
        <button data-hw="restore">Restore</button>
        ${action('download','Save .c file','arrow-down-to-line')}
      </div>
      <p>Print three integers for input, operation and result. Download edits to keep them before changing the input or leaving the lab.</p>
    </div>
  </div></div>`
 slot.replaceChildren(d)
 createIcons({icons:{Cpu,X,Play,Pause,RotateCcw,ChevronLeft,ChevronRight,ZoomIn,ZoomOut,Scan,Orbit,Maximize2,Minimize2,CodeXml,ArrowDownToLine},root:d})
 const $=selector=>d.querySelector(selector),btn=id=>$('[data-hw="'+id+'"]')
 const canvas=$('canvas'),stage=$('.hw-glass'),pin=$('.hw-pin'),pointer=$('.hw-pin span'),plate=$('.hw-badge span')
 const nav=$('.hw-nav select'),speed=$('.hw-player select'),play=btn('play'),seek=$('.hw-rail input'),input=$('#hw-input')
 const code=$('.hw-source textarea'),error=$('.hw-source pre'),goal=$('.hw-goal')
 let visible=false,disposed=false,trial=null,custom=false,hints=0
 const active=()=>!disposed&&(popup.open||visible)
 const exact=$('.hw-param [type=number]')
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 let labMotion,fan,engine,current,values,time=0,playing=false,pending=0,startFrame=0,ready=false,dirty=true,grab=null
 let lastFrame=0,avg=0,frames=0,step=-1,view,lastValue='',compact=false
 const motion=()=>playing||grab!==null
 const resetView=()=>{view={zoom:1,x:0,y:0,auto:!reduced.matches};dirty=true}
 function wake(){
  dirty=true
  if(active()&&!pending&&!document.hidden&&ready)pending=requestAnimationFrame(draw)
 }
 function setPlay(b){
  playing=b
  const status=b?'Pause':time>=duration?'Replay':'Play'
  play.title=status;play.setAttribute('aria-label',status);play.dataset.state=status
  lastFrame=0;frames=0;avg=0
  wake()
 }
 function setTime(t){
  time=clamp(t,0,duration);setPlay(false)
 }
 function target(){
   goal.hidden=current.goal==null&&!custom
   const hit=!custom&&values[2]===current.goal
   if(hit)progress.win(current.lesson)
   goal.classList.toggle('hit',hit)
   const [x,,z]=current.names
   const glyph=current.model==='terminal'&&current.goal>=32&&current.goal<127?' (“'+String.fromCharCode(current.goal)+'”)':''
   let label='Change '+x+' to make '+z+' = '+current.goal+glyph+'.'
   if(!goal.hidden&&progress.solved(current.lesson))label='✓ Solved · '+label
   if(hit)label='✓ Target reached · '+z+' = '+values[2]+glyph
   const hint=btn('hint')
   hint.hidden=custom||hit||hints>=2
   hint.textContent=hints?'Show me':'Hint'
   if(hints&&!hit&&!custom){
     const n=current.min+Math.floor(current.samples.findIndex((v,i)=>i%2===1&&v===current.goal)/2)
     label+=' Try '+(hints===2?x+' = '+n:(n<+input.value?'decreasing ':'increasing ')+x)+'.'
   }
   goal.firstElementChild.textContent=custom?'Your run · '+values.join(' → ')+'. Move the slider to return to the example.':label
 }
 function stopRun(){
   if(!trial)return
   clearTimeout(trial.timer);trial.terminate();trial=null
   code.readOnly=false;btn('compile').disabled=false
 }
 function run(){
   if(trial)return
   trial=new Worker('/runner.js',{type:'module'})
   code.readOnly=true;btn('compile').disabled=true
   const report=message=>{error.hidden=false;error.textContent=message}
   report('Compiling…')
   trial.timer=setTimeout(()=>{stopRun();report('Program timed out. Check that loops terminate.')},12000)
   trial.onerror=()=>{stopRun();report('Could not start the C compiler.')}
   trial.onmessage=({data})=>{
     stopRun()
     const r=data.results?.[0]
     if(!r?.ok)return report(data.error||r?.out||'The program did not finish.')
     const tokens=r.stdout.trim().split(/\s+/)
     if(tokens.length!==3||tokens.some(t=>!/^[-+]?\d+$/.test(t)||+t>2147483647||+t< -2147483648))
       return report('Print exactly three signed 32-bit integers separated by spaces.')
     custom=true;values=tokens.map(Number);step=-1
     for(let i=0;i<3;i++){
        btn('step'+i).querySelector('code').textContent=['Printed input','Printed operation','Printed result'][i]
        btn('step'+i).querySelector('b').textContent=values[i]
     }
     error.hidden=true;btn('hide').click()
     time=lineTime*2+.65;target();setPlay(!reduced.matches)
   }
   trial.postMessage({code:code.value,cases:[['']],trace:true})
 }
 function trace(){
  stopRun();custom=false;error.hidden=true;step=-1
  const n=+input.value,k=(n-current.min)*2
  values=[n,current.samples[k],current.samples[k+1]]
  exact.value=n
  btn('less').disabled=n===current.min;btn('more').disabled=n===current.max
  input.style.setProperty('--value',100*(n-current.min)/(current.max-current.min)+'%')
  current.lines.forEach((line,j)=>{
    const l=line.replace('@',n)
    btn('step'+j).querySelector('code').textContent=l
    btn('step'+j).querySelector('b').textContent=values[j]
  })
  code.value=program(current,n);target()
  wake()
 }
 function change(){
   trace()
   if(time<lineTime*2)time=lineTime*2+.65
   if(fan&&!playing&&!reduced.matches)setPlay(true)
   wake()
 }
 function load(id){
  hints=0;current=catalog[id-1];nav.value=id
  d.dataset.lesson=current.lesson??''
  btn('home').disabled=id===home
  btn('back').disabled=id===scenes.length+1;btn('forward').disabled=id===scenes.length
  $('.hw-kicker').textContent='Chapter '+num(current.id)+'   /   '+(current.project?'Project':current.number?'Lesson '+current.number:'Chapter demo')
  $('.hw-lesson h2').textContent=current.title
  $('.hw-lesson').scrollTop=0
  $('.hw-source').hidden=true
  $('.hw-param code').textContent=current.names[0]
  const [name,desc]=models[current.model]
  plate.textContent=name
  $('.hw-match').textContent='Explore '+name+' in the playground →'
  $('.hw-note').innerHTML='<details><summary>How this model works</summary>'+safe(desc)+' <span>Slow motion · illustrative overlays</span></details>'
  fan=current.model==='fan'?fanBench($('.hw-note'),current.lesson):null
  if(!fan){
   const probe=document.createElement('div')
   probe.className='probe'
   $('.hw-note').prepend(probe)
   labMotion=motionFor(current.model,probe)
  }else labMotion=null
  exact.min=input.min=current.min;exact.max=input.max=current.max;input.value=current.value
  step=-1;time=0;ready=false;grab=null
  d.dataset.ready='loading';d.dataset.model=current.model
  resetView();trace()
  cancelAnimationFrame(startFrame)
  startFrame=requestAnimationFrame(()=>{
    if(disposed)return
    try{
      if(engine===undefined)engine=studio(canvas,fallback)
      engine?.load(current.model,current.id,current.lesson)
    }catch(e){console.warn(e);fallback()}
    ready=true;compact=false;size()
    d.dataset.ready=engine?'3d':'signal'
    setPlay(!reduced.matches)
  })
 }
 function fallback(){
  const old=engine
  engine=null
  old?.dispose()
  $('.hw-flat').hidden=false;pin.hidden=true
  d.dataset.ready='signal'
  wake()
 }
 function size(){
   engine?.size(stage.clientWidth,stage.clientHeight)
   wake()
 }
 function annotate(mark){
   const w=stage.clientWidth,h=stage.clientHeight
   const {x,y,title}=mark
   pin.hidden=x<5||x>w-5||y<5||y>h-5
   if(pin.hidden)return
   if(pointer.textContent!==title)pointer.textContent=title
   const width=pointer.offsetWidth
   const right=x<w*.5?1:-1
   const l=clamp(x+right*Math.min(w*.14,105)-width/2,12,w-width-12)
   const top=clamp(y+(y>h*.47?-1:1)*Math.min(h*.21,100)-15,52,h-86)
   pointer.style.transform='translate('+Math.round(l)+'px,'+Math.round(top)+'px)'
   const dx=l+width/2-x,dy=top+15-y,origin=`translate3d(${x}px,${y}px,0)`
   $('.hw-pin i').style.transform=origin
   $('.hw-pin b').style.transform=origin+` rotate(${Math.atan2(dy,dx)}rad) scaleX(${Math.hypot(dx,dy)/100})`
 }
 function draw(now){
  pending=0
  if(!active()||!ready||document.hidden)return
  const dt=lastFrame?now-lastFrame:0
  lastFrame=now
  if(playing){
    time=Math.min(duration,time+Math.min(100,dt)*+speed.value/1000)
    if(time>=duration&&!fan)setPlay(false)
    if(dt>0&&engine){
      avg+=dt
      if(++frames>=(dt>55?4:time<2?12:45)){
        if(avg/frames>23||avg/frames<17.6)engine.adapt(avg/frames>23)
        frames=0;avg=0
      }
    }
  }
  if(compact!==motion()){compact=motion();engine?.quality(compact)}
  const i=Math.min(2,Math.floor(time/lineTime)),p=time/lineTime-i,v=values[i]
  if(i!==step){
    step=i
    for(let j=0;j<3;j++)btn('step'+j).setAttribute('aria-pressed',i===j)
    $('.hw-explain strong').textContent=['01   /   Input','02   /   Operation','03   /   Result'][i]
    $('.hw-explain p').textContent=!custom&&current.lesson===16&&i===2?'C caps demand at 3 for 90% PWM. Try demand 1 and restrict airflow. At 78 °C a separate thermal controller overrides the C command until the chip cools to 65 °C.':custom?'The model is showing value '+(i+1)+' from your program. Compare its low byte with the meter above the model.':current.captions[i]
  }
  if(lastValue!==v||dirty){
    lastValue=v
    const binary=bits(v).split('').map(n=>'<i class="bit'+n+'"></i>').join('')
    $('.hw-meter div').innerHTML=binary
    $('.hw-meter b').textContent='0x'+hex(v&255)
    $('.hw-meter').title='Low byte of '+v+' = '+bits(v)
    if(!engine)$('.hw-flat div').innerHTML=binary
  }
  fan?.update(values,playing?Math.min(100,dt)*+speed.value/1000:0,custom,reduced.matches&&!playing)
  const frame={values,i,p,v,fan,time:time*12/duration}
  labMotion?.(frame)
  if(engine)annotate(engine.draw(frame,view,!!grab))
  seek.value=time
  seek.style.setProperty('--value',time/duration*100+'%')
  const stamp=fan&&playing&&time>=duration?'LIVE':'0:'+num(Math.floor(time))+' / 0:18'
  if($('.hw-player output').textContent!==stamp)$('.hw-player output').textContent=stamp
  dirty=false
  if(playing&&!pending)pending=requestAnimationFrame(draw)
 }
const observer=new ResizeObserver(size)
 const zoom=amount=>{view.zoom=clamp(view.zoom*amount,.78,2.65);wake()}
 canvas.onpointerdown=e=>{
  if(!ready||e.button!==0)return
  canvas.setPointerCapture(e.pointerId);grab=[e.clientX,e.clientY,view.x,view.y];wake()
 }
 canvas.onpointermove=e=>{
  if(!grab)return
  view.x=grab[2]-(e.clientX-grab[0])*.006;view.y=clamp(grab[3]+(e.clientY-grab[1])*.005,-.73,.77)
  wake()
 }
 canvas.onlostpointercapture=()=>{grab=null;wake()}
 canvas.onwheel=e=>{if(!popup.open)return;e.preventDefault();zoom(Math.exp(-.001*clamp(e.deltaY,-180,180)))}
 canvas.ondblclick=()=>{resetView();wake()}
 nav.onchange=()=>load(+nav.value)
 input.oninput=change
 exact.onchange=()=>{
   if(exact.value===''||!exact.validity.valid){exact.value=input.value;return}
   input.value=exact.value;change()
 }
 exact.onkeydown=e=>{if(e.key==='Enter')exact.blur()}
 seek.oninput=()=>setTime(+seek.value)
 d.onclick=e=>{
   const id=e.target.closest('[data-hw]')?.dataset.hw
   if(!id)return
   if(id==='close')popup.close()
   if(id==='home')load(home)
   if(id==='hint'){hints++;target()}
   if(id==='compile')run()
   if(id==='restore'){trace();code.scrollTop=0}
   if(id==='wide'&&!popup.open){expand();return}
   if(id==='wide'){
     const expanded=d.classList.toggle('hw-wide')
     btn(id).title=expanded?'Restore viewer':'Expand viewer'
     btn(id).setAttribute('aria-label',btn(id).title)
   }
   if(id==='back'||id==='forward')load(+nav.options[nav.selectedIndex+(id==='back'?-1:1)].value)
   if(id==='less'||id==='more'){input.value=+input.value+(id==='more'?1:-1);change()}
   if(id==='in'||id==='out')zoom(id==='in'?1.23:1/1.23)
   if(id==='reset'){resetView();wake()}
   if(id==='air'&&fan){fan.toggle();if(!playing&&!reduced.matches)setPlay(true);wake()}
   if(id==='play'){
    if(!playing&&time>=duration){time=0;fan?.reset()}
    setPlay(!playing)
   }
   if(id.startsWith('step'))setTime(+id.at(-1)*lineTime+lineTime*.74)
   if(id==='source'){
    setPlay(false);$('.hw-source').hidden=false;$('.hw-lesson').scrollTop=0;code.focus({preventScroll:true});code.scrollTop=0
   }
   if(id==='hide'){stopRun();error.hidden=true;$('.hw-source').hidden=true;btn('source').focus()}
   if(id==='download'){
    const a=document.createElement('a')
    a.href=URL.createObjectURL(new Blob([code.value],{type:'text/plain'}));a.download='hardware-'+num(current.id)+(current.number?'-'+current.number:'')+'.c'
    a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
   }
 }
 popup.addEventListener('cancel',e=>{if(!$('.hw-source').hidden){e.preventDefault();btn('hide').click()}})
 d.onkeydown=e=>{
  if((e.ctrlKey||e.metaKey)&&e.key==='Enter'&&e.target===code){e.preventDefault();run();return}
  if(e.key==='Escape'&&!popup.open&&!$('.hw-source').hidden)btn('hide').click()
  if(e.target.matches('input,select')||!$('.hw-source').hidden)return
  if(e.code==='Space'&&!e.target.matches('button')){e.preventDefault();play.click()}
  if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();setTime(time+(e.key==='ArrowRight'?1:-1))}
 }
 function visibility(){
   if(document.hidden){cancelAnimationFrame(pending);pending=0}
   else{lastFrame=0;wake()}
 }
 document.addEventListener('visibilitychange',visibility)
 const observerView=new IntersectionObserver(entries=>{
   visible=entries.at(-1).isIntersecting
   lastFrame=0;wake()
 })
 let opener
 function expand(){
   if(popup.open||disposed)return
   opener=document.activeElement
   slot.style.height=slot.offsetHeight+'px'
   document.body.append(popup);popup.append(d);d.className=''
   popup.showModal();lastFrame=0;size()
 }
 popup.onclose=()=>{
   if(disposed)return
   d.className='hw-tab-view';slot.replaceChildren(d);slot.style.height='';popup.remove()
   btn('wide').title='Expand viewer';btn('wide').setAttribute('aria-label',btn('wide').title)
   lastFrame=0;size()
   opener?.focus({preventScroll:true})
 }
 function dispose(){
  disposed=true;stopRun()
  document.removeEventListener('visibilitychange',visibility)
  cancelAnimationFrame(pending);cancelAnimationFrame(startFrame)
  observerView.disconnect();observer.disconnect();engine?.dispose()
  if(popup.open)popup.close()
  popup.remove();d.remove()
 }
 nav.innerHTML='<optgroup label="Lesson labs">'+options(catalog.slice(scenes.length))+'</optgroup><optgroup label="Chapter demos">'+options(scenes)+'</optgroup>'
 observer.observe(stage);observerView.observe(slot);load(home)
 return {dispose}
}
