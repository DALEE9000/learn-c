import assert from 'node:assert/strict'
import {initial,defaults,advance,branch} from './physics.js'
import {motionFor} from './lab-motion.js'
import data from './traces.json' with {type:'json'}
import {readFileSync} from 'node:fs'
import {createCompiler} from '@live-codes/clang-wasm'
import {cases} from './bench.js'

const close=(a,b,tol=1e-6)=>assert.ok(Math.abs(a-b)<tol,a+' expected '+b)
const trial=(name,p,t=0)=>advance(name,initial(name),{...defaults[name],...p},t)
const cold=trial('fan',{},120)
close(cold.spin,.3)
close((cold.heat-cold.sink)/.22,48,.002)
close(cold.pressure,32*.36*cold.flow**2)
const warm=advance('fan',cold,{...defaults.fan,block:99},40)
assert.ok(warm.boost&&warm.heat>78&&warm.flow<.02)
advance('fan',warm,defaults.fan,40)
assert.ok(!warm.boost&&warm.heat<65)
const heat=trial('fan',{watts:0,pwm:0},300)
close(heat.heat,24,.1)
for(const v of [1.5,3.3,5]){
 const j=branch(v,330,2)
 close(j*350+2+.055*Math.log(j/.01),v)
}
const leds=trial('led',{pins:255,pwm:50})
close(leds.peak,leds.average*2)
close(trial('led',{pins:0}).peak,0)
for(const hz of [27,74,194]){
 // Independent sinusoidal solution using the complex mechanical impedance.
 const w=2*Math.PI*hz,react=w*.012-2600/w
 const real=6*1.4-w*.00035*react+4.5**2,imag=6*react+w*.00035*1.4
 const amplitude=1.2*4.5/(w*Math.hypot(real,imag))
 let peak=0
 const s=trial('speaker',{hz},.3)
 for(let n=0;n<240;n++)peak=Math.max(peak,Math.abs(advance('speaker',s,{...defaults.speaker,hz},1/hz/240).x))
 close(peak/amplitude,1,.001)
}
for(let track=0;track<64;track++){
 const s=trial('disk',{track},.08)
 close(s.position,track,.001)
 assert.ok(s.arrived>0&&s.arrived<.08)
}
for(let byte=0;byte<256;byte++){
 assert.equal(trial('terminal',{byte}).rx,byte)
 assert.equal(trial('bus',{byte}).rx,byte)
 assert.equal(trial('cpu',{byte}).active,byte.toString(2).split('1').length-1)
 assert.equal(trial('gpu',{byte}).active,4*trial('cpu',{byte}).active)
}
assert.notEqual(trial('terminal',{byte:85,offset:10}).rx,85)
assert.ok(trial('bus',{pf:500,pull:10000}).margin<0)
close(trial('cpu',{volts:1.2}).power,4*trial('cpu',{volts:.6}).power)
close(trial('ram',{age:0}).margin,600*25/235)
assert.ok(trial('ram',{age:60}).margin<trial('ram',{age:0}).margin)
let sum=0
for(let j=0;j<1200;j++)sum+=trial('panel',{},(j+.5)/120000).current
close(sum/1200,trial('panel',{}).avg)
const stories=readFileSync('course/readings.lab','utf8').trim().split(/\r?\n/)
const examples=JSON.parse(readFileSync('course/examples.json'))
assert.equal(stories.length,data.labs.length)
for(const [i,r] of stories.entries()){
 const [key,title,...story]=r.split('¦')
 assert.equal(+key,i)
 assert.ok(title&&story.join('').length>95,title)
 const {rows}=examples[i]
 assert.notEqual(rows[0][2],rows[1][2])
 for(const [x,y,z] of rows){
  const lab=data.labs[i],k=(x-lab.min)*2
  assert.deepEqual([y,z],lab.samples.slice(k,k+2))
 }
}
for(const lab of [...data.scenes,...data.labs]){
 if(lab.model==='fan')continue
 const label={}
 const motion=motionFor(lab.model,label)
 for(const x of [lab.min,lab.value,lab.max]){
  const k=(x-lab.min)*2,values=[x,...lab.samples.slice(k,k+2)]
  for(let i=0;i<3;i++){
   const f={values,i,v:values[i],time:i*4+3}
   motion(f)
   assert.ok(label.textContent&&!/NaN|undefined|Infinity/.test(label.textContent),lab.title)
   for(const v of Object.values(f[lab.model]))if(typeof v==='number')assert.ok(Number.isFinite(v))
  }
 }
}
const cc=await createCompiler('c')
for(const info of Object.values(cases)){
 const src='#include <stdio.h>\n#include <stdint.h>\nint command(void){\n'+info.example+'\n}\nint main(void){printf("%d", command());return 0;}'
 const {exitCode,stdout}=await cc.run(src,'')
 assert.equal(exitCode,0,info.title)
 assert.ok(+stdout>=info.controls[0][2]&&+stdout<=info.controls[0][3])
}
console.log('PASS physical invariants, signal timing, solver accuracy, 426 lab mappings, 325 readings, 10 C controls')
