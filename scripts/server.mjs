import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
const base=fileURLToPath(new URL('../public/',import.meta.url))
const port=Number(process.env.LEARN_C_PORT||4377)
http.createServer((req,res)=>{
 let name=req.url.split('?')[0].slice(1)||'index.html'
 let file=path.resolve(base,name)
 if(!file.startsWith(base)||!fs.statSync(file,{throwIfNoEntry:false})?.isFile()){res.writeHead(404).end();return}
 res.setHeader("Content-Type",({js:"text/javascript",html:"text/html",css:"text/css",woff2:"font/woff2",json:"application/json",gz:"application/octet-stream",svg:"image/svg+xml"})[name.split('.').pop()]||'text/plain')
 res.setHeader("Cache-Control",name.startsWith('clang/')?'max-age=86400':'no-cache')
 fs.createReadStream(file).pipe(res)
}).listen(port,'127.0.0.1',()=>console.log('http://127.0.0.1:'+port))
