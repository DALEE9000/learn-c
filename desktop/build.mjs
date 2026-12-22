import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync} from 'node:fs'
import path from 'node:path'

const work = 'desktop/build'
const sdk = work + '/sdk'
const pkg = work + '/webview2.zip'
const version = '1.0.2903.40'
const hash = 'ef128016dd1e51c59178c827ed5b8aa3322c57afa8675d930f8109505542ad74'
mkdirSync(sdk,{recursive:true})
if (!existsSync(pkg)) {
  const url = 'https://api.nuget.org/v3-flatcontainer/microsoft.web.webview2/'+version+'/microsoft.web.webview2.'+version+'.nupkg'
  const response = await fetch(url)
  if (!response.ok) throw Error('Could not download WebView2 SDK: '+response.status)
  writeFileSync(pkg, new Uint8Array(await response.arrayBuffer()))
}
if (createHash('sha256').update(readFileSync(pkg)).digest('hex') !== hash)
  throw Error('WebView2 SDK package checksum failed.')
const run = (exe,args) => execFileSync(exe,args,{stdio:'inherit', windowsHide:true})
run(path.join(process.env.WINDIR,'System32/tar.exe'),['-xf',pkg,'-C',sdk])
await import('./icon.mjs')
const executable = 'Learn C.exe'
const flags = [
  '/nologo','/target:winexe','/platform:x64','/optimize+','/out:'+executable,
  '/win32icon:desktop/build/chip.ico','/win32manifest:desktop/app.manifest',
  '/reference:System.Windows.Forms.dll','/reference:System.Drawing.dll',
  '/resource:'+sdk+'/runtimes/win-x64/native/WebView2Loader.dll,WebView2Loader.dll',
  '/resource:'+sdk+'/LICENSE.txt,WebView2-LICENSE.txt',
  '/resource:'+sdk+'/NOTICE.txt,WebView2-NOTICE.txt',
  '/resource:NOTICES.txt,NOTICES.txt'
]
for (const name of ['Microsoft.Web.WebView2.Core.dll','Microsoft.Web.WebView2.WinForms.dll']) {
  const file = sdk+'/lib/net462/'+name
  flags.push('/reference:'+file,'/resource:'+file+','+name)
}
for (const file of readdirSync('public',{recursive:true,withFileTypes:true})) {
  if (!file.isFile()) continue
  const name = path.relative('public',path.join(file.parentPath,file.name)).replaceAll('\\','/')
  flags.push('/resource:public/'+name+',site/'+name)
}
const windowsFlags = flags.map(flag=>flag.replace(/^([^:]+:)([^,]+)/,
  (_,prefix,file)=>prefix+path.normalize(file)))
run(path.join(process.env.WINDIR,'Microsoft.NET/Framework64/v4.0.30319/csc.exe'),
    [...windowsFlags,'desktop\\Program.cs','desktop\\SelfTest.cs'])
console.log('Built '+executable+' ('+(statSync(executable).size/1048576).toFixed(1)+' MiB)')
