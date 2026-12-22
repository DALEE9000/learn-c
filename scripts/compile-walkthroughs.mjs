import {lessons} from '../course/course.mjs'
import {createCompiler} from '@live-codes/clang-wasm'
import {writeFileSync} from 'node:fs'
const cc=await createCompiler('c')
const results=[]
for(const l of lessons){
 if(l.id%25===0)console.log(l.id)
 if(l.project)continue
 const [stdin,goal]=l.tests[0]
 const r=await cc.run(l.demo,stdin)
 if(r.exitCode!==0)throw Error(l.title+' '+r.errors.join('\n'))
 const got=r.stdout.trimEnd()
 results.push([l.title,got])
}
writeFileSync('course/walkthroughs.json',JSON.stringify(results,null,1)+'\n')
console.log(results.length+' tutorial outputs')
