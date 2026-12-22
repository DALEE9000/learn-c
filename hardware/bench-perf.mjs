import {build} from 'esbuild'
import {readFileSync} from 'node:fs'
import {chromium} from 'playwright'
const b=await build({entryPoints:['hardware/bench.js'],bundle:true,write:false,format:'iife',globalName:'hw'})
const browser=await chromium.launch({channel:'chrome'})
try{
 const page=await browser.newPage({viewport:{width:1440,height:932}})
 page.on('console',msg=>console.log(msg.text().slice(0,220)))
 page.on('pageerror',console.error)
 await page.route('http://course.test/**',r=>{
   const url=new URL(r.request().url())
   if(['/mono.woff2','/inter.woff2'].includes(url.pathname))
    return r.fulfill({contentType:'font/woff2',body:readFileSync('public'+url.pathname)})
   return r.fulfill({contentType:'text/html',body:'<html></html>'})
 })
 await page.goto('http://course.test/')
 await page.setContent('<style>'+['style','print'].map(x=>readFileSync('public/'+x+'.css','utf-8')).join('\n')+'</style><body data-page="4"><main class="full"><article></article></main></body>')
 await page.addScriptTag({content:b.outputFiles[0].text})
 await page.evaluate(()=>{
   const stats=window.stats={calls:0,binds:0,frames:0,ms:0}
   for(const method of ['drawElements','drawArrays','bindFramebuffer']){
    const orig=WebGL2RenderingContext.prototype[method]
    WebGL2RenderingContext.prototype[method]=function(...args){ stats[method==='bindFramebuffer'?'binds':'calls']++;return orig.apply(this,args)}
   }
   const request=window.requestAnimationFrame
   window.requestAnimationFrame=fn=>request(t=>{
    const start=performance.now()
    fn(t)
    if(fn.name==='frame'){stats.frames++;stats.ms+=performance.now()-start}
   })
   window.app=hw.mountBench(document.querySelector('article'))
 })
 for(const type of process.argv.length>2?process.argv.slice(2):['fan','speaker','led','disk','terminal','bus','cpu','panel','gpu','ram']){
    console.log(type,await page.evaluate(async type=>{
      const t=performance.now()
      document.querySelector('[data-bench="'+type+'"]').click()
      const init=Math.round(performance.now()-t)
      const groups=[]
      for(let j=0;j<3;j++){
       Object.keys(stats).forEach(key=>stats[key]=0)
       let prev=performance.now()
       for(let n=0;n<30;n++)await new Promise(requestAnimationFrame)
       groups.push({rate:Math.round(30000/(performance.now()-prev)),cpu:Math.round(stats.ms/30),frames:stats.frames,draws:Math.round(stats.calls/30),binds:stats.binds,width:document.querySelector('canvas').width})
      }
      document.querySelector('[data-bench=pause]').click()
      return {init,groups}
   },type))
 }
}finally{await browser.close()}
