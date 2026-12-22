import { build } from 'esbuild'
import { chromium } from 'playwright'
import fs from 'node:fs'
import {initial, cool, steady, defaults} from '../hardware/physics.js'
const preview=process.argv.includes('--preview'), only=process.argv.find(s=>s.startsWith('--only='))?.slice(7).split(',')
const bundle=await build({entryPoints:['hardware/studio.js'],bundle:true,write:false,format:'iife',globalName:'hw',
 plugins:[{name:'cinema',setup(b){
  b.onLoad({filter:/studio\.js$/},({path})=>({contents:fs.readFileSync(path,'utf8')
    .replace('const center=vec(target.x*follow,model.y+(target.y-model.y)*follow,target.z*follow)','const center=vec(...view.center)')
    .replace('const focus=d-.08','cam.setViewOffset(width,height,0,-view.drop*height,width,height); const focus=d-.08')}))
 }}]})
const browser=await chromium.launch({channel:'chrome',args:['--no-sandbox','--disable-background-timer-throttling']})
const frames='reel/'+(preview?'proofs':'frames')
fs.mkdirSync(frames,{recursive:true})
const fans=[],s=initial('fan'),cfg={...defaults.fan,pwm:30}
steady(s,cfg)
for(let j=0;j<105;j++){
 if(j===7)cfg.block=99
 for(let x=0;x<18;x++)cool(s,cfg,1/540,12)
 fans.push({...s,rotorAngle:s.angle/16,high:(s.t*.95%1)<s.duty})
}
fs.writeFileSync('reel/heat.json',JSON.stringify(fans))
function shot(key,j,N){
 let t=j/30,u=j/(N-1),v=67,slot=0,values=[1,2,67],p=t*.86%1
 const camera=(zoom,x,y,center,drop)=>({zoom,x,y,center,drop,auto:false})
 let cam
 switch(key){
 case 'hero':
   cam=camera(2.38-.82*u+.23*(1-u)**5,-.66+.53*u,-.38+.37*u,[.2,.6,.25],.169)
   v=[0x96,0x97,0x9b,0x98,0xb4,0xa4,0xb2,0x85][Math.floor(j/7.5)]
   break
 case 'terminal':
   v='READY'.charCodeAt(Math.floor(j/15))
   values=[Math.floor(j/15),5,v]
   cam=camera(1.63+.37*u,-.16+.47*u,.12+.13*u,[1.05+u*.84,.39,.17],-.009)
   break
 case 'fan':
   cam=camera(1.43+.18*u-.075*Math.sin(u*3.14),.57-.70*u,-.13+.23*u,[.64+.46*u,1.2,0],-.025)
   break
 case 'cpu':
   cam=camera(1.42+.38*u,.23-.55*u,.17-.36*u,[0,.61,.16],.019)
   v=[0x23,0x2a,0x32,0x0a,0x44,0x35,0x61,0x15][Math.floor(j/7.5)]
   break
 case 'ram':
   slot=6+Math.floor(u*18.9)
   v=(137*slot+3)&255;values=[v,slot,v]
   cam=camera(2.18-.38*u,-.24+.19*u,.18-.18*u,[-2.29+4.82*u,.36,-.1],.04)
   break
 case 'gpu':
   cam=camera(1.43+.54*u,-.54+.59*u,-.14+.36*u,[.15,.66,.18],.047)
   v=[0x71,0xff,0x100f,0xc526,0x8b3f,0xffff,0xaaaab,0xffffff][Math.floor(j/7.5)]
   break
 }
 return {state:{time:8+t,i:2,v,values,p,fan:key==='fan'?fans[j]:null},view:cam}
}
try{
 const page=await browser.newPage()
 const side=preview?560:1080
 await page.setContent('<style>@font-face{font-family:Mono;src:url(data:font/woff2;base64,'+fs.readFileSync('public/mono.woff2').toString('base64')+')}body{margin:0;font-family:Mono}</style><canvas></canvas>0')
 await page.addScriptTag({content:bundle.outputFiles[0].text})
 console.log(await page.evaluate(async side=>{
    await document.fonts.ready
    const canvas=document.querySelector('canvas')
    const gl=canvas.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'high-performance'})
    const dbg=gl.getExtension('WEBGL_debug_renderer_info')
    window.st=hw.studio(canvas,()=>{})
    st.size(side/1.35,side/1.35)
    return [gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL),canvas.width]
 },side))
 for(const [key,n] of Object.entries({hero:60,terminal:75,fan:105,cpu:60,ram:60,gpu:60})){
   if(only&&!only.includes(key))continue
   await page.evaluate(k=>st.load(k==='hero'?'cpu':k,90),key)
   const start=Date.now()
   for(let j=0;j<n;j++){
     if(preview&&j!==0&&j!==n-1&&j!==Math.floor(n/2))continue
     const jpg=await page.evaluate(({state,view})=>{
       st.draw(state,view)
       return document.querySelector('canvas').toDataURL('image/jpeg',.978).split(',')[1]
     },shot(key,j,n))
     fs.writeFileSync(frames+'/'+key+j+'.jpg',Buffer.from(jpg,'base64'))
   }
   console.log(key,Date.now()-start,'ms')
 }
}finally{await browser.close()}
