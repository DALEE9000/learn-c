import fs from 'node:fs'
import {createCompiler} from '@live-codes/clang-wasm'
import {briefs,synthesize} from '../course/builds.mjs'
const projects=[]
const cc=await createCompiler('c')
for(const path of fs.readdirSync('course/projects').sort()){
 if(!path.endsWith('.lab'))continue
 const [header,...lines]=fs.readFileSync('course/projects/'+path,'utf8').replace(/^\uFEFF/,'').trim().split(/\r?\n/)
 const [name,depends,context]=header.slice(1).split('¦')
 const p={name,depends:depends.split(',').map(Number),context,chapters:[],tests:[],file:path.replace('.lab','.c')}
 let c,l,code=[],sample=[]
 for(const line of lines){
  const [a,b,d,e]=line.slice(1).split('¦')
  if(line.startsWith('>'))sample.push([a.replaceAll('§','\n'),b])
  else if(line.startsWith('# ')){
   c={name:a.trim(),body:b,cheer:d,items:[]}
   p.chapters.push(c)
  }else if(line.startsWith('?')){
   if(l||!e||!b||!d)throw Error(path+' '+line)
   l={title:a,body:b,task:d,method:e}
  }else{
   if(line.includes('«')){
    const [full,demo,answer]=line.match(/«(.*?)↦(.*?)»/)
    const convert=s=>s.replaceAll('§','\n')
    const idx=code.join('\n').length+1+line.indexOf(full)
    Object.assign(l,{start:idx,demo:convert(demo),answer:convert(answer)})
    c.items.push(l);l=null
    code.push(line.replace(full,()=>convert(answer)))
   }else code.push(line)
  }
 }
 if(l||sample.length<3||p.chapters.some(c=>c.items.length<2||!c.cheer))throw Error(path+' missing data')
 p.program=code.join('\n')+'\n'
 for(const [input,expected] of sample){
   const r=await cc.run(p.program,input)
   if(r.exitCode!==0)throw Error(path+' '+r.errors.join('\n')+r.output)
   const want=r.stdout.trimEnd()
   if(expected!=null&&want!==expected.replaceAll('§','\n'))throw Error(path+' sample '+expected+' got '+want)
   p.tests.push([input,want])
 }
 console.log(path,p.chapters.length,code.length,p.tests.map(t=>t[1].slice(0,75)))
 projects.push(p)
}
let end=16
for (const p of projects){
 end+=p.chapters.length
 briefs.push(synthesize(p,end))
}
for(const b of briefs){
 const cases=[]
 for(const input of b.tests){
  const r=await cc.run(b.answer,input)
  if(r.exitCode!==0)throw Error(b.title+' '+r.errors.join('\n')+r.output)
  cases.push([input,r.stdout.trimEnd()])
 }
 b.tests=cases
}
fs.writeFileSync('course/projects.json',JSON.stringify({projects,briefs},null,2)+'\n')
