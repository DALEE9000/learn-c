import {glossary} from './vocabulary.js'
import field from '../course/field.lab'
import outputs from '../course/walkthroughs.json'
const rows=field.trim().split(/\r?\n/).map((line,n)=>{
 const [id,example,question,correct,other,explanation]=line.split('¦')
 if(Number(id)!==n||!explanation)throw Error('Missing lesson material at '+n)
 const key=[...question].reduce((acc,c)=>Math.imul(acc^c.charCodeAt(0),16777619),n)
 return {example,question,correct,other,explanation,first:(key>>>8)&1}
})

export function lessonParts({b,text,esc,icon}){
 function choices(l,selected){
   const r=rows[l.id],answers=r.first?[r.other,r.correct]:[r.correct,r.other]
   const chosen=selected===0||selected===1,ok=selected===r.first
   return `<div class="lp-answers">${answers.map((a,i)=>b('predict'+i,`<span>${i?'B':'A'}</span>${esc(a)}`,chosen&&selected===i?(ok?'lp-yes':'lp-no'):'',esc(a))).join('')}</div>
   <div aria-live="polite">${chosen?`<div class="lp-response ${ok?'lp-ok':''}"><strong>${ok?'Exactly.':'Consider this.'}</strong> ${esc(r.explanation)} ${ok?'':"Try again when you’re ready."}</div>`:''}</div>`
 }
 function predict(l,known){
   const r=rows[l.id]
   return `<div id="lp-predict">${text(r.example)}<div class="check-question">${text(r.question)}</div><div id="lp-choice">${choices(l,known?r.first:undefined)}</div></div>`
 }
 function excerpt(l){
   const lines=l.demo.trimEnd().split('\n')
   const target=l.starter.slice(0,l.starter.indexOf('/* TODO */')).split('\n').length-1
   const count=l.demo.length-l.starter.length+10
   const offset=l.starter.indexOf('/* TODO */')
   const last=target+l.demo.slice(offset,offset+count).split('\n').length-1
   const start=lines.length>12?Math.max(0,target-3):0,end=lines.length>12?Math.min(lines.length,last+4):lines.length
   return `<div class="lp-excerpt"><div>${icon('file-code-2')}${esc(l.filename||'main.c')}<small>Original example</small></div><pre>${lines.slice(start,end).map((line,i)=>{
     const no=i+start
     return `<span class="${no>=target&&no<=last?'lp-here':''}"><i>${no+1}</i>${esc(line)}</span>`
   }).join('')}</pre></div>`
 }
 const block=(title,data)=>`<div><small>${title}</small><pre>${esc(data||'No output')}</pre></div>`
 function trace(l){
   const demo=outputs[l.id]?.[1]
   const [input,goal]=l.tests[0]
   const compare=demo===goal
   const sample=input?block('Standard input',input):''
   let body
   if(l.project){
    body=`<p>Follow the first input from left to right. Where could you check an intermediate result? You’ll build one component per page. While you work, the compiler supplies the unfinished components for each test.</p>`
   }else{
    const why=compare?
     'The original and the target produce the same text here. Use the quick check to identify the assumption this run leaves untested. The challenge also checks your implementation.':
     'Read the highlighted statement in context. Predict the original output, then compare it with what the challenge will ask you to produce.'
    body=`${excerpt(l)}<p>${why}</p>`
   }
   const cases=l.tests.slice(1).map(([data,want],index)=>`<details><summary>Case ${index+2}</summary><div class="lp-samples">${data?block('Standard input',data):''}${block('Target output',want)}</div></details>`).join('')
   return `<section id="lp-trace">
    ${body}<div class="lp-results"><details ${l.project?'open':''}><summary>${l.project?'Case 1':'Reveal the original run and compare'}</summary>
    <div class="lp-samples">${sample}${l.project?'':block('Original output',demo)}${block('Target output',goal)}</div>
    ${l.project?'':`<p>${compare?'Matching output on this case.':firstChange(demo,goal)} ${input?'Use the input shown above to reproduce this run.':'This example needs no typed input.'} The editor keeps your own changes separately.</p>`}</details>${cases}</div></section>`
 }
 function firstChange(demo,goal){
  const a=demo.split('\n'),b=goal.split('\n')
  const diff=Array.from({length:Math.max(a.length,b.length)},(_,i)=>i).find(i=>a[i]!==b[i])
  const col=Array.from({length:Math.max((a[diff]||'').length,(b[diff]||'').length)},(_,i)=>i).find(i=>a[diff]?.[i]!==b[diff]?.[i])
  return 'The first difference is on output line '+(diff+1)+(col!=null?', column '+(col+1):'')+'.'
 }
 return {terms:l=>glossary(l,rows[l.id].example),predict,trace,excerpt,choices,answer:id=>rows[id].first}
}
