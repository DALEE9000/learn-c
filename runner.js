import {createCompiler} from '@live-codes/clang-wasm'
const compiler=createCompiler('c',{baseUrl:new URL('/clang/',location.href)})
onmessage=async({data:{code,cases,trace}})=>{
 try{
 let results=[]
 for(const [input,want,variant,label] of cases){
 let {exitCode,stdout,errors,output}=await (await compiler).run(variant??code,input)
 let ok=exitCode===0&&(want==null||stdout.trimEnd()===want)
 results.push({stdout:trace?(stdout||'').slice(0,6000):undefined,input,want,ok,label,out:(errors.join('\n')||output|| (exitCode?'Exit '+exitCode:'')).slice(0,6000)})
 if(!ok)break
 }
 postMessage({results})
 }catch(e){postMessage({error:e.message})}
}
