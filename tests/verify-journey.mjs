import {build} from 'esbuild'
import assert from 'node:assert/strict'
import {lessons} from '../course/course.mjs'
// Use the same .lab text loader as the browser bundle.
const bundle=await build({entryPoints:['src/journey.js'],write:false,bundle:true,format:'esm',loader:{'.lab':'text'}})
const {journey,locate,draftKey,remaining}=await import('data:text/javascript;base64,'+Buffer.from(bundle.outputFiles[0].contents).toString('base64'))
let pages=0,coding=0,projects=0,parts=0
for(const l of lessons){
 const list=journey(l)
 const tasks=list.filter(p=>p.slot>0)
 const state={id:l.id,steps:{},checks:{}}
 const keys=list.map(p=>p.key)
 assert.equal(new Set(keys).size,list.length)
 assert.equal(list[0].key,'intro')
 assert.ok(keys.includes('predict')&&keys.includes('paper'))
 assert.equal(list.at(-1),tasks.at(-1))
 for(const [i,p] of list.entries()){
   assert.ok(p.name?.trim(),l.id+' '+p.key)
   if(!['predict','paper','demo','cases'].includes(p.key))assert.ok(p.body?.trim(),l.id+' '+p.key)
   state.steps[l.id]=p.key
   assert.equal(locate(l,list,state),i)
 }
 if(l.project){
   projects++
   parts+=l.parts.length
   assert.equal(tasks.length,l.parts.length+1)
   assert.equal(new Set(tasks.map(p=>draftKey(l,p))).size,1)
   assert.equal(tasks.at(-1).key,'challenge')
 }else{
   coding+=tasks.length
   assert.equal(tasks.length,2)
   assert.equal(new Set(list.filter(p=>p.edit).map(p=>draftKey(l,p))).size,3)
   assert.equal(tasks[0].label,'Challenge 1 of 2')
   assert.ok(list.indexOf(tasks[1])-list.indexOf(tasks[0])>1)
 }
 for(const t of tasks.toReversed()){
   assert.ok(remaining(list,state,l))
   assert.ok(t.edit.starter.includes('/* TODO'))
   state.checks[l.id+'-'+t.key]=true
 }
 assert.equal(remaining(list,state,l),undefined)
 pages+=list.length
}
console.log('PASS',pages,'steps,',coding,'coding challenges,',projects,'projects with',parts,'component checks')
