import {glossary} from '../src/vocabulary.js'
import {readFileSync} from 'node:fs'
import walkthroughs from '../course/walkthroughs.json' with {type:'json'}
import {lessons,chapters,sequence} from '../course/course.mjs'
import {createCompiler} from '@live-codes/clang-wasm'
import {checkMethod,casesFor} from '../src/grade.mjs'
import assert from 'node:assert/strict'
const reading=readFileSync('course/field.lab','utf8').trim().split(/\r?\n/)
assert.equal(reading.length,lessons.length)
assert.equal(walkthroughs.length,lessons.filter(l=>!l.project).length)
for(const l of lessons){
 const fields=reading[l.id].split('¦')
 assert.ok(fields.length===6&&Number(fields[0])===l.id&&fields.every(Boolean)&&fields[3]!==fields[4],l.title)
 assert.ok(glossary(l,fields[1]),l.title)
 if(!l.project)assert.equal(walkthroughs[l.id][0],l.title)
}
const c=await createCompiler("c")
let failed=0, checks=0
const seen=new Set()
assert.equal(chapters.length,101)
assert.equal(sequence.length,lessons.length)
assert.equal(new Set(sequence).size,lessons.length)
let last=-1
for(const chapter of chapters){
 assert.ok(chapter.cheer && chapter.items.length>=2)
 assert.ok(chapter.links.every(id=>id>=0&&id<chapter.id))
 if(chapter.items.at(-1).project){
   assert.ok(chapter.id-last>=2&&chapter.id-last<=6)
   last=chapter.id
 }
}
assert.equal(last,chapters.length-1)
assert.equal(lessons[136].title,'Launch a CUDA kernel')
assert.equal(lessons.filter(l=>l.project).length,20)
for(const [id,shortcut] of [[2,'15'],[2,'15 /* rows * cols */'],[8,'3.5'],[31,'2'],[34,'4'],[45,'3'],[87,'7'],[125,'101'],[126,'4']]){
 const l=lessons[id]
 assert.ok(checkMethod(l,l.starter.replace('/* TODO */',shortcut)),l.title)
}
const expected=new Map([[305,'valid=3 high=2 lost=1\nduty=66.7%'],[311,'1 n=2 mean=19.5 max=23\n2 n=1 mean=17.0 max=17\nrejected=1'],[314,'cost=7 0 2 1 3'],[315,'14'],[322,'8 16 24 42 faults=5 writes=1'],[324,'errors=0 sum=27 loads=96 stores=12 phases=12']])
for(const [id,output] of expected)assert.equal(lessons[id].tests[0][1],output)
const opening=lessons[0]
assert.match(opening.starter,/printf\("\/\* TODO \*\/\\n"\)/)
assert.match(checkMethod(opening,opening.starter.replace('/* TODO */','System online ')),/extra space/)
assert.equal(checkMethod(opening,opening.starter.replace('/* TODO */','System online')),null)
const division=lessons[3]
for(const expression of ['2.5','2.50 /* 5.0 / 2 */','2.5 + 0 * (5.0 / 2)','5 / 2','(5. / 2) * 0 + 2.5','10.0 / 4','2.5; // /']){
 assert.ok(checkMethod(division,division.starter.replace('/* TODO */',expression)),expression)
}
for(const expression of ['5.0 / 2','(double)5 / 2','5 / (2.0)','5.f / 2','5 / (float)2']){
 assert.equal(checkMethod(division,division.starter.replace('/* TODO */',expression)),null,expression)
}
for(const l of lessons){
 assert.ok(checkMethod(l,l.starter),l.title+' incomplete submission')
 if(l.project){
  assert.ok(l.parts.length>=4)
  const completed=l.parts.reduce((src,p,i)=>src.replace('/* TODO '+(i+1)+' */',()=>p.code),l.starter)
  assert.equal(completed.replace(/^[ ]+/gm,""),l.answer.replace(/^[ ]+/gm,"")); assert.equal(checkMethod(l,completed),null)
 }
 const issue=checkMethod(l,l.answer)
 if(issue){console.log('method',l.id,l.title,issue);failed++}
 assert.ok(checkMethod(l,'int main(void){puts("ready");}'),l.title)
 assert.ok(l.skill && l.detail,l.title)
 for(let [code,cases] of [...(l.project?[]:[[l.demo,[[l.tests[0][0]]]]]), [l.answer,casesFor(l,l.answer)]]){
 if(!l.project&&l.extended&&code===l.answer&&seen.has(l.filename)) continue
 if(l.extended&&code===l.answer)seen.add(l.filename)
 for(let [input,want,variant] of cases){
 try{
 checks++
 let r=await c.run(variant??code,input)
 if(!l.project&&code===l.demo&&want===undefined)assert.equal(walkthroughs[l.id][1],r.stdout.trimEnd(),l.title)
 if(r.exitCode!==0||want!=null&&r.stdout.trimEnd()!==want){console.log(l.title,r.exitCode,r.errors.slice(0,2),r.output.slice(-150),want);failed++}
 }catch(e){console.log(l.title,e.message);failed++}
 }
 }
}
console.log(lessons.length,'lessons',checks,'compiler runs',failed,'failures')
process.exitCode=failed?1:0
