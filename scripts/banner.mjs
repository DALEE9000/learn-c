// Capture the course's existing 3D CPU and wordmark at GitHub's wide aspect ratio.
import {build} from 'esbuild'
import {chromium} from 'playwright'
import {readFileSync} from 'node:fs'
const studio = await build({entryPoints:['hardware/studio.js'],bundle:true,write:false,format:'iife',globalName:'hw'})
const chrome = await chromium.launch({channel:'chrome'})
try {
  const page = await chrome.newPage({viewport:{width:1680,height:460}})
  const font = readFileSync('public/mono.woff2').toString('base64')
  await page.setContent(`<style>
    @font-face{font-family:Mono;src:url(data:font/woff2;base64,${font})}
    body{margin:0;background:#09161b;overflow:hidden;color:#faf8f0}
    canvas{position:absolute;left:484px;top:-140px;width:1300px;height:770px}
    main{position:absolute;inset:0;box-sizing:border-box;padding:87px 0 0 94px;
      background:linear-gradient(90deg,#0a171c 25%,rgba(10,23,28,.98) 32%,rgba(10,23,28,.84) 39%,transparent 62%)}
    header{font:bold 166px/1.1 Georgia;letter-spacing:-10px}
    b{color:#6affbf;font-style:italic}
    p{font:54px Georgia;letter-spacing:-1px;margin:24px 0 0 8px}
    code{color:#6affbf;font:51px Mono;letter-spacing:-3px}
  </style><canvas></canvas><main><header>Learn <b>C</b></header><p>From <code>printf</code> to CUDA.</p></main>`)
  await page.addScriptTag({content:studio.outputFiles[0].text})
  await page.evaluate(async()=>{
    await document.fonts.ready
    const lab=hw.studio(document.querySelector('canvas'),()=>{})
    lab.size(1300,770)
    lab.load('cpu',90)
    lab.draw({time:8.8,i:2,v:0x98,values:[1,2,67],p:.688},{x:-.43,y:-.19,zoom:1.12,auto:false})
  })
  await page.screenshot({path:'docs/banner.jpg',quality:95})
} finally {
  await chrome.close()
}
