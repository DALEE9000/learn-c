import fs from 'node:fs'
import assert from 'node:assert/strict'
import {chromium} from 'playwright'
import {lessons} from '../course/course.mjs'
import drills from '../course/drills.json' with {type:'json'}
process.env.LEARN_C_PORT='4386'
await import('../scripts/server.mjs')
const browser=await chromium.launch({channel:'chrome',args:['--no-sandbox']})
try{
 const p=await browser.newPage({viewport:{width:560,height:560},deviceScaleFactor:4.25})
 p.on('pageerror',e=>console.log(e))
 await p.goto('http://127.0.0.1:4386')
 await p.waitForSelector('.lesson-sheet')
 await p.evaluate(answer=>{
   const k='circuit-course-v1', s=JSON.parse(localStorage.getItem(k))
   s.steps={0:'practice'};s.checks={'0-challenge':true};s.draft={'0-1':answer};s.practice={'0':true}
   localStorage.setItem(k,JSON.stringify(s))
 },lessons[0].answer)
 await p.reload()
 await p.waitForSelector('[data-step=practice]')
 // Reflow the same course UI for a square capture.
 await p.addStyleTag({content:`
 header,.goal-line,.console,.step-tools [data-a=mark],.step-tools .position,.tools [data-a=focus]{display:none!important}
 body[data-page="0"] main{padding:14px 5% 0!important}
 body[data-page="0"] .hero{margin-bottom:10px;min-height:63px}
 body[data-page="0"] .hero h1{font-size:35px;margin:6px 0 0}
 .step-content{padding-top:5px}.step-content p{font-size:16px;line-height:1.34}
 .step-content .cm-scroller{font-size:16px;max-height:210px}
 .step-tools{padding-top:10px}.step-kind{color:var(--mint);font-size:12px;font-weight:600}
 .step-title{font-size:24px;margin-bottom:6px}
 .cm-line{line-height:1.37!important}
 .step-content .panel{margin-top:12px}
 .step-actions{padding:11px 0 12px}
 .cm-cursorLayer{animation:none!important}
 dialog{width:386px!important;padding:26px!important}
 dialog::backdrop{background:#081419a8;backdrop-filter:blur(2px)}
 dialog h2{font-size:29px!important}
 dialog p{font-size:18px}
 `})
 await p.evaluate(()=>document.fonts.ready)
 fs.mkdirSync('reel/ui',{recursive:true})
 const snap=async id=>p.screenshot({path:'reel/ui/'+id+'.png',caret:'initial'})
 const stage=async j=>{
   if(!process.argv.includes('--proof')||j===0||j===18)await snap(j)
 }
 await p.evaluate(()=>{document.querySelector('.cm-content').focus({preventScroll:true});scrollTo(0,0)})
 const typed=drills[0].fill
 console.log('fill',typed,typed.length)
 await stage(0)
 for(let i=0;i<typed.length;i++){
   await p.keyboard.insertText(typed[i])
   if(i===typed.length-1)await snap(i+1)
   else await stage(i+1)
 }
 const submit=p.locator('[data-a=submit]')
 const bounds=await submit.boundingBox()
 console.log('check',bounds,'bottom',await p.locator('.lesson-sheet').boundingBox())
 fs.writeFileSync('reel/check.json',JSON.stringify({bounds,typed}))
 await submit.hover()
 await snap('hover')
 await p.evaluate(()=>{
   const start=Element.prototype.animate
   window.bits=[]
   Element.prototype.animate=function(...args){
     const a=start.apply(this,args)
     if(this.closest('dialog')){a.pause();a.currentTime=0;bits.push(a)}
     return a
   }
 })
 await submit.click()
 await p.waitForSelector('dialog[open]')
 assert.match(await p.innerText('dialog'),/25 XP/)
 await p.mouse.move(0,0)
 for(let i=0;i<45;i++){
   if(process.argv.includes('--type'))break
   if(process.argv.includes('--proof')&&i!==8)continue
   await p.evaluate(i=>{for(const a of window.bits)a.currentTime=i/30*1000},i)
   await snap('win'+i)
 }
 console.log('captured')
}catch(e){console.error(e);process.exitCode=1}finally{await browser.close();process.exit(process.exitCode||0)}
