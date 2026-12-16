import {createInterface} from 'node:readline'
import {pathToFileURL} from 'node:url'
import {setTimeout as wait} from 'node:timers/promises'
import {tokenSession} from './token-stream.mjs'

export function promptHandler(session=tokenSession()){
 const name='blkmr-continuity'
 const description='Check the public BLKMR transfer window. For a private reading, use your own authorized BM-network connection.'
 return async r=>{
  const {id,method,params}=r??{}
  const fail=(code,message)=>({jsonrpc:'2.0',id:id??null,error:{code,message}})
  if(r?.jsonrpc!=='2.0'||typeof method!=='string')return fail(-32600,'Invalid request')
  if(id===undefined)return
  let result
  if(method==='initialize')result={
    protocolVersion:'2025-06-18',capabilities:{prompts:{}},
    serverInfo:{name:'black-mirror-blkmr',version:'1.0.0'}
  }
  else if(method==='ping')result={}
  else if(method==='prompts/list')result={prompts:[{name,description,arguments:[]}]}
  else if(method==='prompts/get'){
   if(params?.name!==name||Object.keys(params?.arguments??{}).length)return fail(-32602,'This prompt takes no arguments')
   try{
    const {instruction,evidence}=await session()
    if(evidence.scope!=='public')return fail(-32603,'Public view required')
    result={description,messages:[{role:'user',content:{type:'text',text:instruction+'\n'+JSON.stringify(evidence)}}]}
   }catch{return fail(-32603,'No usable public checkpoint. Refresh before drawing conclusions.')}
  }else return fail(-32601,'Method not found')
  return {jsonrpc:'2.0',id,result}
 }
}
async function main(mode){
 if(mode==='--stdio'){
   const serve=promptHandler()
   for await(const line of createInterface({input:process.stdin,crlfDelay:Infinity})){
    try{
     const result=await serve(JSON.parse(line))
     if(result)console.log(JSON.stringify(result))
    }catch{console.log(JSON.stringify({jsonrpc:'2.0',id:null,error:{code:-32700,message:'Parse error'}}))}
   }
   return
 }
 if(mode&&mode!=='--watch')throw Error('Use node token-prompt.mjs with --watch or --stdio, or no arguments.')
 const next=tokenSession()
 do{
  const prompt=await next()
  if(prompt.evidence.changed)console.log(JSON.stringify(prompt))
  if(mode!=='--watch')break
  await wait(60000)
 }while(true)
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 main(process.argv[2]).catch(()=>{console.error('No current result. Check the command and ledger connection.');process.exitCode=1})
}
