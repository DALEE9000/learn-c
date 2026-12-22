import {basicSetup,EditorView} from 'codemirror'
import {cpp} from '@codemirror/lang-cpp'
import {oneDark} from '@codemirror/theme-one-dark'
import {indentWithTab} from '@codemirror/commands'
import {keymap} from '@codemirror/view'
import {createIcons,Cpu,Sun,Moon,BookOpen,Network,Layers,Terminal,Flame,Zap,CloudCheck,ChevronDown,ChevronRight,ChevronLeft,ChevronUp,Check,Play,RotateCcw,ArrowRight,ArrowLeft,Lightbulb,CodeXml,Menu,X,Save,Download,Upload,Target,Copy,CheckCheck,Trophy,Search,FileCode2,Bookmark,MapPin,SquareTerminal,PartyPopper,Eye,Clock3,BookMarked,FolderOpen} from 'lucide'
import {checkMethod,casesFor} from './grade.mjs'
import {lessons as L,chapters as C,tracks,sequence} from '../course/course.mjs'
import {lessonParts} from './lesson-parts.js'
import {plate,reading,calculation} from './reading.js'
import {journey,locate,draftKey,passed,remaining} from './journey.js'
import {chimeEnabled, toggleChime, prepareChime, playChime} from './chime.js'
let icons={Cpu,Sun,Moon,BookOpen,Network,Layers,Terminal,Flame,Zap,CloudCheck,ChevronDown,ChevronRight,ChevronLeft,ChevronUp,Check,Play,RotateCcw,ArrowRight,ArrowLeft,Lightbulb,CodeXml,Menu,X,Save,Download,Upload,Target,Copy,CheckCheck,Trophy,Search,FileCode2,Bookmark,MapPin,SquareTerminal,PartyPopper,Eye,Clock3,BookMarked,FolderOpen}
const $=s=>document.querySelector(s), esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;'),icon=n=>'<i data-lucide="'+n+'"></i>',num=n=>String(n+1).padStart(2,'0'),paint=()=>createIcons({icons})
const key='circuit-course-v1',fresh=()=>({id:0,mode:0,done:[],days:[],draft:{},inputs:{},stars:[],cards:[]})
const edition=document.querySelector('meta[name=edition]')
const editionKey=key+'-edition'
if(edition&&localStorage.getItem(editionKey)!==edition.content){
 if(edition.dataset.keep!=='true'){
  const old=JSON.parse(localStorage.getItem(key)||'null')
  const next=fresh()
  for(const group of ['draft','inputs'])if(typeof old?.[group]?.sandbox==='string')next[group].sandbox=old[group].sandbox
  localStorage.setItem(key,JSON.stringify(next))
  localStorage.removeItem(key+'-before-reset')
 }
 localStorage.setItem(editionKey,edition.content)
}
let s=JSON.parse(localStorage.getItem(key)||'null')||fresh(),page=0,opened=new Set([L[s.id].c]),editor,worker,timer,card=s.id,flip=false,busy=false
let save=()=>{if(localStorage.getItem(editionKey)===edition?.content)localStorage.setItem(key,JSON.stringify(s))},done=i=>s.done.includes(i),count=c=>c.items.filter(l=>done(l.id)).length
let date=n=>{let d=new Date();d.setDate(d.getDate()-n);return d.toDateString()}
function streak(){let i=s.days.includes(date(0))?0:1,n=0;while(s.days.includes(date(i++)))n++;return n}
const attr=v=>String(v).replaceAll('"','&quot;')
const b=(a,t,k='',title='')=>`<button data-a="${a}" class="${k}" title="${attr(title)}" aria-label="${attr(title||t.replace(/<[^>]+>/g,'').trim())}">${t}</button>`
const bar=(n,m)=>`<div class="bar"><div style="width:${100*n/m}%"></div></div>`
let nav=['Course','Idea map','Flashcards','Playground','Hardware'],sym=['book-open','network','layers','terminal','cpu']
function stats(){return `<span class="fire" title="Consecutive practice days">${icon('flame')}${streak()}<em> day${streak()==1?'':'s'}</em></span><span class="xp">${icon('zap')}${s.done.length*25} XP</span>`}
function recap(c,headline='',feedback=''){
 const complete=count(c)===c.items.length
 const next=c.items.find(l=>!done(l.id))||sequence.find(l=>l.c>c.id&&!done(l.id))||sequence.find(l=>!done(l.id))
 const items=c.items.map(l=>b('go'+l.id,icon(done(l.id)?'check-check':'chevron-right')+esc(l.skill),done(l.id)?'mastered':'')).join('')
 modal(icon(complete?'trophy':'book-open')+(headline||'Chapter '+num(c.id)+' recap'),
   '<div class="recap"><div class="eyebrow">'+num(c.id)+' / '+esc(c.name)+'</div>'+feedback+
   '<p>'+count(c)+' of '+c.items.length+' lessons · '+count(c)*25+' XP earned · '+c.items.filter(l=>s.labWins?.[l.id]===true).length+' of '+c.items.length+' hardware targets</p>'+bar(count(c),c.items.length)+
   '<h3>'+(complete?'What you learned':'Chapter skills')+'</h3>'+items+
   '<p class="cheer">'+(complete?esc(c.cheer):'You’re making progress. Choose any skill to revisit its example or pick up the first unfinished challenge.')+'</p></div>'+
   (next?b('go'+next.id,(complete?'Next · ':'Continue · ')+esc(next.title)+icon('arrow-right'),'primary'):b('page2','Review flashcards','primary')))
 dialog.scrollTop=0
}
function list(query=''){
 const q=query.toLowerCase().trim()
 if(q)return L.filter(l=>(C[l.c].track.name+' '+num(l.c)+' '+C[l.c].name+' '+l.title+' '+l.skill).toLowerCase().includes(q)).map(l=>b('go'+l.id,'<small>'+num(l.c)+' · '+esc(C[l.c].name)+'</small>'+esc(l.title),'found')).join('')||'<p class="instruction">No matching lessons</p>'
 return C.map(c=>`${c.track.start===c.id?'<div class="track">'+esc(c.track.name)+'</div>':''}<section>${b('ch'+c.id,`<span class="number ${count(c)==c.items.length?'green':''}">${count(c)==c.items.length?icon('check'):num(c.id)}</span><strong>${c.name}</strong>${icon(opened.has(c.id)?'chevron-up':'chevron-down')}`,'chapter '+(opened.has(c.id)?'opened':''))}${opened.has(c.id)?'<div class="parts">'+c.items.map(l=>b('go'+l.id,`<span class="dot ${done(l.id)?'checked':''}">${done(l.id)?icon('check'):''}</span>${esc(l.title)}${s.stars.includes(l.id)?icon('bookmark'):''}`,(l.id===s.id?'current ':'')+(l.project?'buildLink':''))).join('')+b('recap'+c.id,icon('book-marked')+'Chapter recap','summary')+'</div>':''}</section>`).join('')
}
function sidebar(){return `<aside id="chapters" aria-label="Chapters"><div class="progress"><div>Course progress <strong>${Math.round(s.done.length/L.length*100)}%</strong></div>${bar(s.done.length,L.length)}<small>${s.done.length} of ${L.length} lessons completed</small><input id="find" type="search" aria-label="Find a lesson" placeholder="Search ${C.length} chapters…"></div><div class="outline">${list()}</div></aside>`}
const dark=()=>document.documentElement.dataset.theme==='dark'
const themeLabel=()=>dark()?'Switch to light mode':'Switch to dark mode'
function header(){return `<header>${!page?'<button data-a="menu" aria-label="Chapters" title="Chapters" aria-controls="chapters" aria-expanded="false">'+icon('menu')+'</button>':''}${b('page0','<span>Learn <b>C</b></span>','logo')}<nav>${nav.map((n,i)=>b(i===4?'hardware':'page'+i,icon(sym[i])+n,page===i?'selected':'')).join('')}</nav><div class="stats">${stats()}</div>${b('theme',icon(dark()?'sun':'moon'),'theme',themeLabel())}${b('save',icon('cloud-check'),'saved','Saved locally · Manage progress')}</header>`}
function text(t){return esc(t).replace(/\|([^|]+)\|/g,'<code>$1</code>').split('¶').map(p=>'<p>'+p+'</p>').join('')}
const study=lessonParts({b,text,esc,icon})
let expanded=[],mounted,bench=false,lastScroll=0,lastPage=0,device='fan'
function hardwarePage(){
 return `<div class="hardware-bar"><div>${b('labTab','Lesson labs',bench?'':'chosen')+b('benchTab','Physics playground',bench?'chosen':'')}</div>
  ${b('leaveLab',icon('arrow-left')+'Return','back-study')}</div><div id="hardware-mount" aria-live="off">Loading hardware…</div>`
}
async function attachLab(l){
 const slot=$('#hardware-mount')
 try{
  const m=await import('/hardware.js')
  if(!slot.isConnected)return
  mounted=bench?m.mountBench(slot,device):m.mountLab(slot,l.id,{
   solved:id=>s.labWins?.[id]===true,
   win(id){
    if(!s.labWins||typeof s.labWins!=='object'||Array.isArray(s.labWins))s.labWins={}
    if(s.labWins[id]===true)return
    s.labWins[id]=true;save();prepareChime();playChime()
   }
  })
 }catch(e){
  console.error(e)
  if(slot.isConnected)slot.innerHTML=b(bench?'benchTab':'labTab','Retry hardware','pill')
 }
}

let pages=[],step,index=0
function openStep(key){
 const target=pages.find(p=>p.key===key)
 if(!target)return
 ;(s.steps??={})[s.id]=key
 s.mode=target.slot>0?1:0
 render()
 document.querySelector('.step-title')?.focus({preventScroll:true})
}
function navigate(delta){
 if(!pages[index+delta])return
 openStep(pages[index+delta].key)
}
function stepMenu(l){
 const links=pages.map((p,i)=>{
  const solved=passed(s,l,p)
  const label=(p.label?p.label+' · ':'')+p.name.replaceAll('|','')
  return b('jump'+i,'<small>'+num(i)+'</small><span>'+esc(label)+'</span>'+(solved?icon('check'):i===index?icon('map-pin'):''),i===index?'here':'')
 }).join('')
 modal(esc(l.title),'<div class="step-list">'+links+'</div>')
 dialog.scrollTop=0
}
function footer(l){
 const checked=passed(s,l,step)
 const final=index===pages.length-1
 let forward=b('advance','Next '+icon('arrow-right'),'primary')
 if(step.key==='predict'&&!checked)forward='<button class="primary" disabled>Next '+icon('arrow-right')+'</button>'
 if(step.slot>0&&!checked)forward=b('submit',(final&&l.project?'Check build':step.part!=null?'Check part':'Check answer')+' '+icon('check'),'primary')
 else if(final){
  const missing=remaining(pages,s,l)
  forward=missing&&!done(l.id)?b('resume','Finish challenges '+icon('arrow-right'),'primary'):b('next','Next lesson '+icon('arrow-right'),'primary')
 }
 const back=index?b('retreat',icon('arrow-left')+'Back'):l.order?b('prev',icon('arrow-left')+'Previous lesson'):''
 let help=''
 if(step.slot>0)help=b('hint',icon('lightbulb')+'Hint')+(checked?b('submit','Recheck'):'')+(l.project&&final?b('progress','Test progress'):'')
 else if(step.key==='paper'&&l.id!==0)help=b('calculation','See the C code')
 else if(step.key==='walk')help=b('compare','Compare output')
 else if(step.key==='intro')help=b('terms','Key terms')
 return '<div class="step-actions">'+back+help+forward+'</div>'
}
function panel(l){
 const project=l.project,hasLine=l.extended||l.fill
 return `<div class="panel ${hasLine?'long':''}"><div class="tools"><strong>${icon('file-code-2')} ${l.filename||'main.c'}</strong><span></span>${hasLine?b('focus',icon('map-pin')+(project?'TODO':'L'+(l.starter.slice(0,l.offset??l.starter.indexOf('/* TODO */')).split('\n').length)),'focus','Jump to the exercise line'):''}${project?b('source',icon('download'),'','Save your .c file'):''}${b('copy',icon('copy'),'','Copy code')}${b('reset',icon('rotate-ccw'),'','Reset code')}${b('run',icon('play')+'Run code','run','Run code (Ctrl + Enter)')}</div><div id="editor"></div><div class="console"><div>${icon('square-terminal')} Output ${b('stdin','Input '+icon('chevron-down'),'','Edit standard input')}</div><textarea hidden id="stdin" aria-label="Standard input" placeholder="Type standard input here"></textarea><pre id="out" aria-live="polite"></pre></div></div>`
}
function stepBody(l){
 const ex=step.edit
 switch(step.key){
 case 'predict':return study.predict(l,passed(s,l,step))
 case 'paper':return reading(l)+b('hardware',(l.id===0?'Optional · Send letters to a display':'Try this in Hardware')+' '+icon('arrow-right'),'open-reading')
 case 'cases':return study.trace(l)
 case 'walk':return text(step.body)+study.excerpt(l)
 case 'demo':{
  const lead=l.id===0?'Run this once. Then change the words inside the quotes and run it again. |\\n| starts a new line.':l.extended?'Start at the highlighted line. This version has one deliberate change. Run it and look for the effect in the output.':'Predict what you’ll see. Run the example, change one value, and run it again.'
  return text(lead)+panel(l)
 }
 }
 if(!ex)return text(step.body)
 const solved=passed(s,l,step)
 const tip=ex.project?(step.part!=null?'Edit TODO '+(step.part+1)+'. We supply the other unfinished parts for this test.':'Keep the Part comments. Run all tests using your own code.'):'Replace '+(ex.id===83?'both TODOs':'the TODO')+'.'
 const sample=ex.tests[0][1]
 const task=ex.project&&step.part==null?'Bring the components together. Check the complete program against all '+ex.tests.length+' test cases.':step.body
 return text(task)+'<div class="goal-line"><span>'+tip+'</span>'+
 (ex.project?b('compare','Test cases'):sample.length>54||sample.includes('\n')?b('expected','Expected output'):('<span>Expected <code>'+esc(sample||'(empty)')+'</code></span>'))+
 '</div>'+panel(ex)+'<div id="result" role="status">'+(solved?'<span class="passed">✓ Passed</span>':'')+'</div>'
}
function lesson(l){
 pages=journey(l)
 index=locate(l,pages,s)
 step=pages[index]
 s.mode=step.slot>0?1:0
 const marked=s.stars.includes(s.id)
 const title=step.slot>0&&!l.project&&step.key==='challenge'?step.label:step.name
 const kind=step.label&&title!==step.label?'<span class="step-kind">'+step.label+'</span>':''
 const rail=pages.map((p,i)=>'<i class="'+(i===index?'active':passed(s,l,p)?'passed':i<index?'read':'')+'"></i>').join('')
 const name=esc(title).replace(/\|([^|]+)\|/g,'<code>$1</code>')
 return `<div class="hero"><div><div class="eyebrow">Chapter ${num(l.c)} <span>/</span> ${l.project?'Project':'Lesson '+num(l.n)}</div>
 <h1>${esc(l.title)}</h1></div>${plate(l.c)}</div>
 <section class="lesson-sheet" data-step="${step.key}">
 <div class="step-track" aria-hidden="true">${rail}</div>
 <div class="step-tools">${b('steps','Step '+(index+1)+' of '+pages.length+icon('chevron-down'),'position','Step '+(index+1)+' of '+pages.length+' · View lesson steps')}${kind}
 ${b('mark',icon('bookmark'),marked?'marked':'',marked?'Remove bookmark':'Bookmark lesson')}</div>
 <div class="step-content"><h2 tabindex="-1" class="step-title">${name}</h2>${stepBody(l)}</div>
 ${footer(l)}</section>`
}
function refreshActions(){
 document.querySelector('.step-actions').outerHTML=footer(L[s.id])
 createIcons({icons,root:document.querySelector('.step-actions')})
}
function testMessage(l){
 if(!l.project){
  const [input,output]=l.tests[0]
  modal('Expected output',(input?'<p>Input</p><pre>'+esc(input)+'</pre>':'')+'<pre>'+esc(output||'(empty)')+'</pre>')
 }else modal('Integration tests',study.trace(l))
}

function map(start=L[s.id].c<17?0:C[L[s.id].c].track.start){
 const group=start===0?C.slice(0,17):C.slice(start,start+6)
 const origin=group[0]
 const xy=i=>[49+[0,1,2,2,1,0][(i-start)%6]*278,26+Math.floor((i-start)/3)*132]
 const lines=group.map(c=>c.links.filter(j=>j>=start).map(j=>{
  const [x,y]=xy(j),[a,d]=xy(c.id)
  return `<path d="M${x+108} ${y+37} C${x+108} ${(d+y)/2+37} ${a+108} ${(d+y)/2+37} ${a+108} ${d+37}" fill="none" stroke="${count(C[j])?'#58dfad':'#496268'}" stroke-width="2"/>`
 }).join('')).join('')
 const picker='<select aria-label="Explore a course track" id="trackPick">'+tracks.filter(t=>t.start!==9).map(t=>'<option value="'+t.start+'" '+(t.start===start?'selected':'')+'>'+num(t.start)+'–'+(t.start?t.start+6:17)+' · '+esc(t.start?t.name:'Foundations & systems')+'</option>').join('')+'</select>'
 const pre=start?'<h3>Builds on</h3>'+origin.links.map(j=>b('topic'+j,num(j)+' · '+C[j].name,'pill')).join(''):''
 const work=group.flatMap(c=>c.items.filter(l=>l.project))
 return '<h1>Idea map</h1><p>Choose a track to explore its chapters and prerequisite skills.</p>'+picker+pre+
 '<div class="scroll"><div class="map" style="height:'+Math.ceil(group.length/3)*132+'px"><svg width="850" height="100%">'+lines+'</svg>'+group.map(c=>{
  const [x,y]=xy(c.id)
  return `<div style="left:${x}px;top:${y}px">${b('topic'+c.id,num(c.id)+' · '+c.name+bar(count(c),c.items.length),c.id===L[s.id].c?'active':'')}</div>`
 }).join('')+'</div></div><h3>Integration projects</h3><div class="mapBuilds">'+work.map(l=>b('go'+l.id,icon(done(l.id)?'check-check':'layers')+esc(l.title),'pill')).join('')+'</div>'
}
document.addEventListener('change',e=>{
 if(e.target.id==='trackPick'){$('article').innerHTML=map(+e.target.value);paint()}
})
function cards(){
 let l=L[card]
 return `<h1>Flashcards</h1><p>${s.cards.length} of ${L.length} recalled · Chapter ${num(l.c)} / ${C[l.c].name}</p><div class="card"><div class="eyebrow">${l.title}</div><h2>${esc(l.task)}</h2><pre>${esc((flip?l.answer:l.starter).split('\n').slice(l.extended&&!l.project?Math.max(0,l.starter.slice(0,l.offset).split('\n').length-7):0,l.extended&&!l.project?l.starter.slice(0,l.offset).split('\n').length+8:undefined).join('\n'))}</pre>${flip?text(l.body):''}</div><div class="actions">${b('back','Previous')}${flip?b('again','Review again')+b('know','Got it '+icon('check'),'primary'):b('skip','Skip')+b('flip','Reveal answer','primary')}</div>`
}
function stop(){clearTimeout(timer);worker?.terminate();worker=null;busy=false}
function focusExercise(part){
 const l=step?.edit||L[s.id], code=editor.state.doc.toString()
 if(l.project){
  const next=part??step.part??l.parts.findIndex((p,i)=>code.includes('/* TODO '+(i+1)+' */'))
  const slot=Math.max(0,next)+1, marker='/* TODO '+slot+' */'
  const at=code.indexOf(marker), start=at<0?Math.max(0,code.indexOf('/* Part '+slot+' */')):at
  editor.dispatch({selection:{anchor:start,head:at<0?start:start+marker.length},effects:EditorView.scrollIntoView(start,{y:'center'})})
  return
 }
 let start=s.mode?code.indexOf('/* TODO */'):-1
 if(start<0)start=Math.min(l.offset??l.starter.indexOf('/* TODO */'),code.length)
 const end=s.mode && code.slice(start).startsWith('/* TODO */')?start+10:start
 editor.dispatch({selection:{anchor:start,head:end},effects:EditorView.scrollIntoView(start,{y:'center'})})
}
function render(){
 mounted?.dispose();mounted=null
 document.body.dataset.page=page
 if(busy)stop()
 editor?.destroy();editor=null
 let l=page===3?L[0]:L[s.id]
 $('#app').innerHTML=header()+(!page?sidebar():'')+'<main class="'+(page?'full':'')+'"><article>'+[()=>lesson(l),map,cards,()=>'<h1>Playground</h1><p>Experiment with C23 in an isolated WebAssembly environment. Your scratch code saves automatically.</p>'+panel(l),hardwarePage][page]()+'</article></main>'
 paint()

 if($('#editor')){
 let id=page===3?'sandbox':draftKey(l,step)
 if(page===0)l=step.edit
 let input=$('#stdin')
 input.value=s.inputs[id]??(page===3?'':l.tests[0][0])
 input.hidden=!input.value
 input.oninput=()=>{s.inputs[id]=input.value;save()}
 editor=new EditorView({parent:$('#editor'),doc:s.draft[id]??(page===3?L[0].demo:s.mode?l.starter:l.demo),extensions:[basicSetup,keymap.of([indentWithTab]),cpp(),oneDark,EditorView.lineWrapping,EditorView.updateListener.of(v=>{if(v.docChanged){s.draft[id]=v.state.doc.toString();if(page===0&&step.slot>0&&s.checks){
  const checked=passed(s,L[s.id],step)
  delete s.checks[s.id+'-'+step.key]
  if(step.part!=null)delete s.checks[s.id+'-challenge']
  if(checked)refreshActions()
 }save();if($('#result'))$('#result').innerHTML='';$('#out').textContent=''}})]})
 }
 if(page===0&&(l.extended||l.fill||s.mode)&&$('#editor'))focusExercise()
 $('.current')?.scrollIntoView({block:'nearest'})
 window.scrollTo(0,0)
 if(page===4)attachLab(l)
 save()
}
let dialog=$('dialog')
function modal(title,body){
 dialog.innerHTML=b('close',icon('x'),'close','Close')+'<h2>'+title+'</h2>'+body
 paint();dialog.showModal()
 if(title.includes('trophy')&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
 for(let i=0;i<38;i++){
 let bit=document.createElement('span')
 bit.style.cssText='position:absolute;pointer-events:none;left:50%;top:32%;width:6px;height:9px;background:'+['#72ffc0','#fcc965','#a997ff','#69cfff'][i%4]
 dialog.append(bit)
 let x=Math.random()*dialog.clientWidth*.7-dialog.clientWidth*.35
 bit.animate([{opacity:1},{transform:'translate('+x+'px,-'+(30+Math.random()*48)+'px) rotate(220deg)',offset:.4},{transform:'translate('+x*1.3+'px,130px) rotate(560deg)',opacity:0}],{duration:950+Math.random()*450,easing:'ease-out'}).onfinish=()=>bit.remove()
 }
 }
}
function chapters(open){
 const control=$('[data-a=menu]')
 if(!control)return
 control.setAttribute('aria-expanded',String(open))
 $('aside').classList.toggle('show',open)
 if(open){
  $('.current')?.scrollIntoView({block:'nearest'})
  $('#find').focus({preventScroll:true})
 }else control.focus({preventScroll:true})
}
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&$('aside.show')&&!dialog.open)chapters(false)
})
document.addEventListener('pointerdown',e=>{
 if($('aside.show')&&!e.target.closest('aside,[data-a=menu],dialog'))chapters(false)
})
document.addEventListener('focusin',e=>{
 if($('aside.show')&&!e.target.closest('aside,[data-a=menu],dialog')){
   $('aside').classList.remove('show')
   $('[data-a=menu]').setAttribute('aria-expanded','false')
 }
})
function go(i,mode=0){page=0;s.id=i;s.mode=mode;opened=new Set([L[i].c]);render()}
function run(test,partial=false){
 if(busy)return
 const lesson=L[s.id],part=page===0?step.part:null
 let l=page===0?step.edit:lesson,draft=editor.state.doc.toString(),code=draft,out=$('#out'),filled=0
 if(part!=null){
  if(draft.includes('/* TODO '+(part+1)+' */')){
   out.textContent='Fill TODO '+(part+1)+' before testing this part.';out.scrollIntoView({block:'nearest'});return
  }
  partial=true
 }
 if(partial&&l.project){
  for(const [i,p] of l.parts.entries()){
   const marker='/* TODO '+(i+1)+' */'
   if(code.includes(marker))code=code.replace(marker,()=>p.code)
   else filled++
  }
  if(!filled){out.textContent='Complete one component first. Leave the other numbered TODOs in place.';out.scrollIntoView({block:'nearest'});return}
 }
 if(test){
  const issue=checkMethod(l,code)
  if(issue){out.textContent=issue;$('#result').innerHTML='';out.scrollIntoView({block:'nearest'});return}
 }
 let cases
 try{cases=test?casesFor(l,code):[[$('#stdin').value]]}catch(error){out.textContent=error.message;return}
 if(test)prepareChime()
 busy=true
 out.textContent='Compiling…'
 worker??=new Worker('/runner.js',{type:'module'})
 timer=setTimeout(()=>{stop();out.textContent='Time limit reached. Check for an infinite loop and run again.'},20000)
 worker.onerror=e=>{stop();out.textContent=e.message||'Compiler failed to load.'}
 worker.onmessage=({data:{results,error}})=>{
 clearTimeout(timer);busy=false
 if(editor.state.doc.toString()!==draft)return
 if(error){out.textContent=error;out.scrollIntoView({block:'nearest'});return}
 let r=results.at(-1)
 out.textContent=test?results.map((r,i)=>(r.ok?'✓':'×')+' Test '+(i+1)+(r.label?' · '+r.label:'')+(r.input?' · input '+r.input:'')+'\n'+(r.ok?r.out:'Expected '+JSON.stringify(r.want)+'\nReceived '+(r.out||'(empty)'))).join('\n'):r.out||'(no output)'
 if(!test){out.scrollIntoView({block:'nearest'});return}
 if(!r.ok){$('#result').innerHTML='<p>Try again. '+esc(l.project?'Compare the first failing input with your trace. Open Hint for component-level help.':l.hint)+'</p>';out.scrollIntoView({block:'nearest'});return}
 if(r.ok)out.textContent=results[0].out||'(no output)'
 if(partial&&part==null){
  out.textContent=filled+' of '+l.parts.length+' components supplied by you. '+results.length+' tests passed. '+(filled===l.parts.length?'Choose Check build to finish.':'Reference code covered the remaining slots.')+'\n\n'+out.textContent
  out.scrollIntoView({block:'nearest'})
  playChime()
  return
 }
 playChime()
 l=lesson
 ;(s.checks??={})[s.id+'-'+step.key]=true
 if(l.project&&part==null)for(const item of pages)if(item.part!=null)s.checks[s.id+'-'+item.key]=true
 save()
 refreshActions()
 const missing=remaining(pages,s,l)
 const message=(step.part==null?'':'Part '+(step.part+1)+' complete · ')+results.length+(results.length===1?' test passed':' tests passed')
 $('#result').innerHTML='<span class="passed">✓ '+message+'</span>'
 if(missing){
   const last=index===pages.length-1
   if(last&&!done(l.id))$('#result').innerHTML+=' · Complete the earlier challenge to earn XP.'
   $('.step-actions').scrollIntoView({block:'nearest'})
   return
 }
 let earned=!done(l.id)
 if(earned)s.done.push(l.id)
 if(!s.days.includes(date(0)))s.days.push(date(0))
 save()
 $('.stats').innerHTML=stats()
 $('aside').outerHTML=sidebar()
 $('.current')?.scrollIntoView({block:'nearest'})
 let c=C[l.c]
 if(count(c)===c.items.length||l===c.items.at(-1)){
  recap(c,s.done.length===L.length?'Course complete!':count(c)===c.items.length?'Chapter complete!':'Chapter recap','<p>'+results.length+(results.length===1?' test passed · ':' tests passed · ')+(earned?'+25 XP':'Already mastered')+'</p>')
  return
 }
 modal(icon('trophy')+(s.done.length===L.length?'Course complete!':count(c)===c.items.length?'Chapter complete!':'Challenge complete!'),'<p>'+results.length+' of '+results.length+(results.length===1?' test passed · ':' tests passed · ')+(earned?'+25 XP':'Already mastered')+'</p>'+bar(count(c),c.items.length)+'<p>'+count(c)+' / '+c.items.length+' in '+c.name+'</p>'+(l.lab?'<p><a download href="/labs/'+l.lab+'">Download the companion project ↓</a></p>':'')+b('next',s.done.length===L.length?'Review cards':'Continue '+icon('arrow-right'),'primary'))
 }
 worker.postMessage({code,cases})
}
function toggle(arr,id){if(arr.includes(id))arr.splice(arr.indexOf(id),1);else arr.push(id)}
function soundLabel(){return 'Success chime · '+(chimeEnabled()?'On':'Off')}
function downloadFile(blob,filename){
 const link=document.createElement('a')
 link.href=URL.createObjectURL(blob)
 link.download=filename
 link.click()
 setTimeout(()=>URL.revokeObjectURL(link.href),30000)
}
document.addEventListener('input',e=>{
 if(e.target.id==='find'){$('.outline').innerHTML=list(e.target.value);$('.outline').scrollTop=0;paint()}
})
document.addEventListener('click',async e=>{
 const lab=e.target.closest('a[download][href^="/labs/"]')
 if(lab && location.hostname==='learn-c.example'){
  // WebView2 maps virtual files for fetch, but downloads need a blob URL.
  e.preventDefault()
  try{
   const response=await fetch(lab.href)
   if(!response.ok)throw Error()
   downloadFile(await response.blob(),lab.pathname.split('/').pop())
  }catch{modal('Download failed','Reopen Learn C and try the lab again.')}
  return
 }
 let el=e.target.closest('[data-a]');if(!el)return
 let a=el.dataset.a,i=Number(a.match(/\d+$/)?.[0]),l=L[s.id],ex=step?.edit||l
 if(/^predict[01]$/.test(a)){
  const correct=study.answer(l.id)===i
  if(correct){
   prepareChime()
   if(!s.practice||typeof s.practice!=='object')s.practice={}
   if(!s.practice[l.id])playChime()
   s.practice[l.id]=true;save()
  }
  $('#lp-choice').innerHTML=study.choices(l,i);refreshActions()
  $('[data-a="'+a+'"]').focus({preventScroll:true})
  $('.lp-response').scrollIntoView({block:'nearest'})
  return
 }
 if(a==='theme'){
  const value=dark()?'light':'dark'
  document.documentElement.dataset.theme=value
  localStorage.setItem('learn-c-theme',value)
  el.title=themeLabel();el.setAttribute('aria-label',el.title)
  el.innerHTML=icon(dark()?'sun':'moon');createIcons({icons:{Sun,Moon},root:el})
  return
 }
 if(a==='sound'){
  toggleChime()
  el.textContent=soundLabel()
  if(chimeEnabled()){prepareChime();playChime()}
  return
 }
 if(dialog.open)dialog.close()
 if(a.startsWith('page')){page=i;if(i===2){card=s.done.find(j=>!s.cards.includes(j))??s.id;flip=false}render()}
 else if(a.startsWith('ch')&&Number.isInteger(i)){opened.has(i)?opened.delete(i):opened.add(i);$('.outline').innerHTML=list();paint()}
 else if(a.startsWith('jump'))openStep(pages[i].key)
 else if(a.startsWith('recap'))recap(C[i])
 else if(a.startsWith('go'))go(i)
 else if(a.startsWith('topic')){
 let c=C[i],next=c.items.find(x=>!done(x.id))||c.items[0]
 modal(c.name,(c.intro?text(c.intro):'')+'<p>'+count(c)+' of '+c.items.length+' complete</p>'+ (c.links.length?'<p>Builds on</p>'+c.links.map(j=>b('go'+C[j].items[0].id,C[j].name,'pill')).join(''):'')+'<p>Next lesson</p>'+b('go'+next.id,next.title+icon('arrow-right'),'primary'))
 }
 else switch(a){
 case 'hardware':
  if(page!==4){expanded=[...document.querySelectorAll('main details')].map(el=>el.open)
   lastScroll=scrollY;lastPage=page;bench=false;page=4;render()}
  break
 case 'benchTab':case 'labTab':
  if(bench!==(a==='benchTab')){
   if(bench)device=$('.devices [aria-pressed=true]')?.dataset.bench||'fan'
   bench=!bench;render()
  }
  break
 case 'matchDevice':device=$('#hardware').dataset.model;bench=true;render();break
 case 'leaveLab':page=lastPage;render()
  document.querySelectorAll('main details').forEach((el,i)=>{el.open=!!expanded[i]})
  scrollTo(0,lastScroll);break
 case 'steps':stepMenu(l);break
 case 'terms':modal('Key terms',study.terms(l));$('dialog details').open=true;break
 case 'expected':testMessage(ex);break
 case 'calculation':modal('Follow the C code',calculation(l));break
 case 'compare':modal(l.project?'Integration tests':'Compare the two runs',study.trace(l));break
 case 'advance':navigate(1);break
 case 'retreat':navigate(-1);break
 case 'resume':openStep(remaining(pages,s,l)?.key);break
 case 'focus':focusExercise();editor.focus();break
 case 'menu':chapters(!$('aside.show'));break
 case 'mark':{
  toggle(s.stars,s.id);save()
  const marked=s.stars.includes(s.id)
  el.classList.toggle('marked',marked)
  el.title=marked?'Remove bookmark':l.project?'Bookmark project':'Bookmark lesson'
  el.setAttribute('aria-label',el.title)
  $('.outline').innerHTML=list();paint()
  break
 }
 case 'prev':go(sequence[l.order-1].id);break
 case 'next':if(s.done.length===L.length){page=2;render()}else go(sequence[l.order+1]?.id??sequence.find(x=>!done(x.id)).id);break
 case 'stdin':$('#stdin').hidden=!$('#stdin').hidden;break
 case 'run':run(false);break
 case 'submit':run(true);break
 case 'progress':run(true,true);break
 case 'source':downloadFile(new Blob([editor.state.doc.toString()],{type:'text/plain'}),'learn-c-'+num(l.c)+'.c');break
 case 'hint':if(l.project&&step.part!=null){
 const p=l.parts[step.part]
 modal(esc(p.label),'<p>'+esc(p.hint)+'</p><details><summary>One solution</summary><pre>'+esc(p.code)+'</pre></details>')
 break}
 if(l.project){
 const i=Math.max(0,l.parts.findIndex((_,n)=>editor.state.doc.toString().includes('/* TODO '+(n+1)+' */')))
 modal('Component hints',l.parts.map((p,n)=>'<details '+(i===n?'open':'')+'><summary>'+esc(p.label)+'</summary><p>'+esc(p.hint)+'</p><details><summary>One solution</summary><pre>'+esc(p.code)+'</pre></details></details>').join(''))
 break}
 modal('A small hint','<p>'+esc(ex.hint)+'</p>'+b('answer',icon('eye')+'Show solution','pill'));break
 case 'answer':modal('One solution','<pre>'+esc(ex.fill||(l.extended?l.answer.slice(l.offset,l.offset+l.answer.length-l.starter.length+10):l.answer))+'</pre>'+b('close','Try it yourself','primary'));break
 case 'reset':modal('Reset this editor?',(page===0&&l.project?'<p>This resets all components in the shared project file and restores the sample input. Your earned XP stays the same.</p>':s.mode&&page===0?'<p>Restore the original TODOs and sample input for this challenge. Your earned XP stays the same.</p>':'<p>Restore the original example and its input for this editor.</p>')+b('confirm','Reset code','primary'));break
 case 'resetCourse':
  modal('Start the course over?', '<p>Return to the first tutorial with 0 XP. Clear the streak, completions, flashcards, quick checks, hardware targets, and every challenge and project draft, including edited challenge inputs.</p><p>Tutorial edits, Playground, bookmarks and sound settings stay. You can undo this reset from Saved until the next reset.</p>'+b('confirmCourse','Reset progress and TODOs','primary')+b('close','Cancel','pill'))
  break
 case 'confirmCourse':{
  const next={...fresh(),stars:s.stars}
  for(const group of ['draft','inputs'])next[group]=Object.fromEntries(Object.entries(s[group]).filter(([id])=>!/^\d+-[12]$/.test(id)))
  try{localStorage.setItem(key+'-before-reset',JSON.stringify(s));localStorage.setItem(key,JSON.stringify(next))}
  catch{modal('Reset cancelled','<p>Could not save a recovery copy. Your progress is unchanged.</p>');break}
  s=next;card=0;flip=false;go(0);break
 }
 case 'undoReset':{
   const backup=localStorage.getItem(key+'-before-reset')
   if(backup&&confirm('Replace current progress and drafts with the save from before your last reset?')){
    s=JSON.parse(backup);card=s.id;flip=false;go(s.id,s.mode)
   }
   break
 }
 case 'confirm':{
  const id=page===3?'sandbox':draftKey(l,step)
  delete s.draft[id];delete s.inputs[id]
  if(page===0&&step.slot>0&&s.checks)for(const p of pages)if(p.slot===step.slot)delete s.checks[s.id+'-'+p.key]
  render();break
 }
 case 'copy':await navigator.clipboard.writeText(editor.state.doc.toString());el.innerHTML=icon('check');paint();break
 case 'flip':flip=true;render();break
 case 'know':case 'again':case 'skip':case 'back':
 if(a==='know'){prepareChime();playChime()}
 if(a==='know'&&!s.cards.includes(card)||a==='again'&&s.cards.includes(card))toggle(s.cards,card)
 card=sequence[(L[card].order+(a==='back'?-1:1)+L.length)%L.length].id;flip=false;render();break
 case 'save':modal('Your progress','<p>Level '+(1+Math.floor(s.done.length/5))+' · '+s.done.length*25+' XP · '+s.done.length+' lessons complete · '+L.filter(l=>s.practice?.[l.id]===true).length+' quick checks solved · '+L.filter(l=>s.labWins?.[l.id]===true).length+' hardware targets reached</p>'+bar(s.done.length,L.length)+(location.hostname==='learn-c.example'?'<p>This app saves your progress and drafts on this PC. To bring over browser progress, export your save in the browser and restore it here.</p>':'<p>Progress and drafts save automatically in this browser. Export a backup before clearing browser data or changing devices.</p>')+b('export',icon('download')+'Export save','primary')+b('import',icon('upload')+'Restore backup','pill')+b('sound',soundLabel(),'pill')+b('resetCourse','Reset course progress','pill')+(localStorage.getItem(key+'-before-reset')?b('undoReset','Undo last reset','pill'):'')+'<p>Progress saves between sessions. A new course edition clears course progress on first opening. Playground code stays.</p><h3>Companion labs</h3><p><a href="/labs/unix.zip" download>Unix</a> · <a href="/labs/pico.zip" download>Pico</a> · <a href="/labs/kernel.zip" download>Kernel</a> · <a href="/labs/cuda.zip" download>CUDA</a></p><h3>Bookmarks</h3>'+(s.stars.map(j=>b('go'+j,L[j].title,'pill')).join('')||'Bookmark a lesson to find it here.'));break
 case 'export':downloadFile(new Blob([JSON.stringify(s)],{type:'application/json'}),'learn-c-save.json');break
 case 'import':{let f=document.createElement('input');f.type='file';f.accept='.json';f.onchange=async()=>{try{let t=JSON.parse(await f.files[0].text());if(!Number.isInteger(t.id)||!L[t.id]||![0,1].includes(t.mode)||!['stars','cards','done'].every(k=>Array.isArray(t[k])&&t[k].every(j=>Number.isInteger(j)&&L[j])&&new Set(t[k]).size===t[k].length)||!Array.isArray(t.days)||!['draft','inputs'].every(k=>t[k]&&typeof t[k]==='object'&&Object.values(t[k]).every(v=>typeof v==='string')))throw Error();if(t.steps&&Object.values(t.steps).some(v=>typeof v!=='string'))throw Error()
 if(t.checks&&Object.values(t.checks).some(v=>v!==true))throw Error()
 if(confirm('Replace current progress with this backup?')){s=t;go(t.id,t.mode)}}catch{modal('Invalid backup','Select a Learn C save file.')}};f.click();break}
 }
})
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key==='Enter'&&$('#editor')&&!dialog.open&&!$('#hw-focus[open]')&&!e.target.closest('#hardware')){e.preventDefault();run(false)}})
render()
