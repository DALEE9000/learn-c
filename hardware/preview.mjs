import {build} from 'esbuild'
import {chromium} from 'playwright'
import {fileURLToPath} from 'node:url'
const b=await build({entryPoints:['hardware/studio.js'],bundle:true,write:false,format:'iife',globalName:'hw'})
const browser=await chromium.launch({channel:'chrome'})
try{
 const page=await browser.newPage({viewport:{width:884,height:612}})
 page.on('console',msg=>console.log(msg.text().slice(0,300)))
 page.on('pageerror',console.error)
 await page.setContent('<style>body{margin:0}canvas{width:884px;height:612px}</style><canvas></canvas>')
 await page.addScriptTag({content:b.outputFiles[0].text})
 await page.evaluate(()=>{window.r=hw.studio(document.querySelector('canvas'),()=>{});r.size(884,612);r.quality(false)})
 for(const type of process.argv.length>2?process.argv.slice(2):['terminal','disk','speaker','fan','ram','gpu','cpu','bus','panel','led']){
   console.log(type,await page.evaluate(async type=>{
     const start=performance.now();r.quality(true)
     const values=type==='panel'?[135,135,4]:[5,12,67]
     r.load(type,90)
     function render(time){r.draw({time,i:2,p:.6,v:values[2],values},{x:0,y:0,zoom:1,auto:false})}
     render(10)
     const ms=performance.now()-start
     const times=[]
     for(let j=0;j<28;j++){await new Promise(requestAnimationFrame);render(9+j*.04);times.push(performance.now())}
     r.quality(false);render(10);return [Math.round(ms),Math.round(20000/(times[27]-times[7]))+'fps']
   },type))
   await page.screenshot({path:'screen-'+type+'.png'})
 }
}finally{await browser.close()}
