import {build} from 'esbuild'
import {copyFileSync,cpSync} from 'node:fs'
import {makeDrills} from '../course/drills.mjs'
import {program} from '../hardware/program.js'
import data from '../hardware/traces.json' with {type:'json'}
// Publish only the two worked rows in the reader. Load WebGL and the full
// input sweep when the reader visits Hardware.
const examples=data.labs.map(s=>{
 const row=x=>[x,...s.samples.slice(2*(x-s.min),2*(x-s.min)+2)]
 const first=row(s.value)
 const other=Array.from({length:s.max-s.min+1},(_,i)=>i+s.min)
   .sort((a,b)=>Math.abs(a-s.value)-Math.abs(b-s.value))
   .find(n=>row(n)[2]!==first[2]&&row(n)[2]!==s.goal)
 const second=other??s.min+Math.floor(s.samples.findIndex((n,k)=>k%2&&n===s.goal)/2)
 return {captions:s.captions,names:s.names,rows:[first,row(second)],lines:program(s,s.value)}
})
writeFileSync('course/examples.json',JSON.stringify(examples))
writeFileSync('course/drills.json',JSON.stringify(makeDrills(data.labs)))
await build({entryPoints:['src/app.js','src/runner.js','src/hardware.js'],bundle:true,loader:{'.lab':'text'},outdir:'public',format:'esm',minify:true,external:['node:*','/hardware.js']})
cpSync('node_modules/@live-codes/clang-wasm/assets','public/clang',{recursive:true,filter:p=>!p.includes('objective-c')})
copyFileSync('node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2','public/inter.woff2')
copyFileSync('node_modules/@fontsource/jetbrains-mono/files/jetbrains-mono-latin-400-normal.woff2','public/mono.woff2')
import {readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
// Rebuilding identical assets must not reset a learner. Hash the published edition.
const digest=createHash('sha256')
for(const file of ['app.js','hardware.js','runner.js','style.css','print.css','hardware.css']){
 digest.update(readFileSync('public/'+file))
}
const edition=digest.digest('hex').slice(0,20)
const html=readFileSync('public/index.html','utf8')
writeFileSync('public/index.html',html.replace(/<meta name="edition"[^>]*>/,'<meta name="edition" content="'+edition+'" data-keep="'+process.argv.includes('--keep-progress')+'">'))
