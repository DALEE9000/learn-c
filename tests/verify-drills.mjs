import {createCompiler} from '@live-codes/clang-wasm'
import {makeDrills} from '../course/drills.mjs'
import data from '../hardware/traces.json' with {type:'json'}
import {casesFor,checkMethod} from '../src/grade.mjs'
import {lessons} from '../course/course.mjs'
import assert from 'node:assert/strict'

const drills=Object.values(makeDrills(data.labs))
assert.equal(drills.length,lessons.filter(l=>!l.project).length)
const compiler=await createCompiler('c')
let runs=0,failed=0
for(const d of drills){
 assert.ok(d.fill && d.task && d.hint && d.starter.includes('/* TODO */'))
 assert.equal(checkMethod(d,d.answer),null,d.id)
 assert.ok(checkMethod(d,d.starter),d.id)
 assert.ok(checkMethod(d,'int main(void){return 0;}'),d.id)
 if(!d.after)assert.ok(checkMethod(d,d.starter.replace('/* TODO */','0')),d.id)
 if(d.id==='drill3')for(const bad of ['3.5','supply / 2','2.5 /* supply / 2 */'])assert.ok(checkMethod(d,d.starter.replace('/* TODO */',bad)))
 for(const [input,want,variant] of casesFor(d,d.answer)){
   const r=await compiler.run(variant??d.answer,input)
   if(r.exitCode||r.stdout.trimEnd()!==want){
    console.error(d.id,variant||d.answer,input,want,r.stdout,r.errors.slice(0,2));failed++
   }
   runs++
 }
}
const projects=lessons.filter(l=>l.project)
for(const p of projects){
 let code=p.starter
 for(const [i,part] of p.parts.entries()){
  code=code.replace('/* TODO '+(i+1)+' */',()=>part.code)
  const filled=p.parts.reduce((s,part,j)=>s.replace('/* TODO '+(j+1)+' */',()=>part.code),code)
  assert.equal(checkMethod(p,filled),null,p.title)
 }
}
console.log(drills.length,'extra challenges,',runs,'compiler runs,',failed,'failures')
assert.equal(failed,0)
