import {program} from './program.js'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {createCompiler} from '@live-codes/clang-wasm'
import {chapters,lessons,sequence} from '../course/course.mjs'

const here=file=>new URL(file,import.meta.url)
const read=file=>fs.readFileSync(here(file),'utf8').trim().split(/\r?\n/).filter(Boolean)
const models='bus cpu disk fan gpu led panel ram speaker terminal'.split(' ')
function example(id,model,title,input,parts){
 const [a,b,c0,c1,c2,setup='',helper='',...extra]=parts
 assert.ok(!extra.length&&a&&b&&c0&&c1&&c2&&title&&models.includes(model),title)
 const [name,lo,hi,val,goal]=input.split(' ')
 const min=+lo,max=+hi,value=+val
 assert.ok(min<=value&&value<=max&&max>min,title)
 const lines=[name+' = @',a,b].map(x=>'int '+x.replace(/^(\w+)\s*=\s*/,'$1 = ')+';')
 const names=lines.map(line=>line.split(' ')[1])
 assert.equal(new Set(names).size,3,title)
 return {id,chapter:chapters[id-1].name,model,title,min,max,value,lines,names,captions:[c0,c1,c2],setup:setup.replaceAll('§','\n'),helper:helper.replaceAll('§','\n'),goalInput:goal==null?null:+goal}
}
const scenes=read('chapters.txt').map((row,i)=>{
 const [id,model,title,input,...parts]=row.trim().split('¦')
 assert.equal(+id,i+1)
 return example(+id,model,title,input,parts)
})
assert.equal(scenes.length,chapters.length)
// Lookup by permanent save ID. Navigation uses course order, including interleaved builds.
const labs=read('lessons.txt').map((row,i)=>{
 const [head,...parts]=row.trim().split('¦')
 const [key,model,...input]=head.split(' ')
 const l=lessons[i]
 assert.equal(+key,l.id,row)
 assert.equal(input.length,5,row)
 return {...example(l.c+1,model,l.title,input.join(' '),parts),lesson:l.id,number:l.n+1,order:l.order,project:!!l.project}
})
assert.equal(labs.length,lessons.length)
assert.equal(new Set(labs.map(l=>l.lines.slice(1).join()+l.setup+l.helper)).size,labs.length,'Duplicate program')
assert.equal(new Set(labs.map(l=>l.captions.join())).size,labs.length)
const cc=await createCompiler('c')
const includes=['stdio','stdint','stddef','string','limits','stdlib','stdatomic','ctype','stdarg','stdbool','math','assert'].map(x=>'#include <'+x+'.h>').join('\n')
let total=0
const all=[...scenes,...labs]
for(let first=0;first<all.length;first+=12){
 const group=all.slice(first,first+12)
 let src=includes+'\n'+group.map(s=>s.helper).join('\n')+'\nint main(void){\n'
 for(const s of group){
  src+='for (int counter = '+s.min+'; counter <= '+s.max+'; ++counter) {\n'+s.lines[0].replace('@','counter')+'\n'+s.setup+'\n'+s.lines.slice(1).join('\n')+'\nprintf("%d %d %d\\n", '+s.names.join(', ')+');\n}\n'
 }
 const result=await cc.run(src+'return 0;\n}\n','')
 if(result.exitCode!==0||!result.stdout?.trim())throw Error(group.map(s=>s.title).join(', ')+': '+result.errors.join('\n')+result.output)
 const traces=result.stdout.trim().split(/\r?\n/)
 for(const s of group){
  s.samples=[]
  for(let n=s.min;n<=s.max;n++){
   const [x,y,z]=traces.shift().split(' ').map(Number)
   assert.ok(x===n&&Number.isInteger(y)&&Number.isInteger(z),s.title)
   const range={fan:[0,100],speaker:[-128,128],disk:[0,63],panel:[0,7]}[s.model]
   if(range)assert.ok(z>=range[0]&&z<=range[1],s.title+' '+z)
   s.samples.push(y,z)
   total++
  }
  if(s.goalInput!==null){
   s.goal=s.samples[2*(s.goalInput-s.min)+1]
   assert.ok(Number.isInteger(s.goal)&&s.goal!==s.samples[2*(s.value-s.min)+1],'Invalid target '+s.lesson+' '+s.title)
  }
  delete s.goalInput
 }
 assert.equal(traces.length,0)
}
// Compile each downloadable C file independently to catch missing includes or hidden dependencies.
if(process.argv.includes('--standalone')){
 for(const s of all){
  const src=program(s,s.value)
  const {stdout,errors,exitCode}=await cc.run(src,'')
  const k=2*(s.value-s.min)
  assert.equal(exitCode,0,s.title+'\n'+src+'\n'+errors.join('\n'))
  assert.equal(stdout.trim(),[s.value,s.samples[k],s.samples[k+1]].join(' '),s.title)
 }
 console.log('Verified all '+all.length+' standalone C programs.')
}
fs.writeFileSync(here('traces.json'),JSON.stringify({scenes,labs,order:sequence.map(l=>l.id)}))
console.log('Verified '+labs.length+' lesson labs, '+scenes.length+' chapter demos and '+total+' Clang traces.')
