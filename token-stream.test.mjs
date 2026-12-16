import test from 'node:test'
import assert from 'node:assert/strict'
import {network} from './network.mjs'
import {asset,checkpoint,relation,tokenSession,withTokenPrompt} from './token-stream.mjs'
import {promptHandler} from './token-prompt.mjs'

const id=n=>n.toString(16).padStart(64,'0')
const receipt='0x'+id(123)
const event=[70496270,1,'0x'+id(5),'0x'+'0'.repeat(40),asset.address,'123']
const t={address:asset.address,chainId:8453,through:70496271,block:'0x'+id(9),current:true,events:[event]}
const publicRecord=()=>({token:{...t,events:undefined,transfers:1,movements:[
 {block:event[0],index:event[1],tx:event[2],from:event[3],to:event[4],units:event[5]}]},entries:['private marker']})
const request=async(url,opts)=>{
 assert.equal(url,asset.ledger);assert.equal(opts.credentials,'omit');assert.equal(opts.method,'GET')
 return Response.json(publicRecord())
}
const a={forward:[id(3),id(4)],back:[id(3),id(4)],next:[id(7)],meaning:'private marker'}
const row=()=>({basis:id(5),head:id(6),agent:a,holder:structuredClone(a),evaluation:a,
 frame:{receipt,uses:[{id:id(3)},{id:id(4)}],pending:[],offers:[{id:id(7)}]}})
function host(){
 return {graph:{token:structuredClone(t)},prior:[{id:receipt,code:'x',revision:2}],
   chat:{units:[{code:'x',revision:2,uses:[],returnedMemory:'private marker'}],
   stream:{agreements:[row()]},field:{token:{chainId:8453,address:asset.address}}}}
}
test('public and personal readers agree at identical checkpoints',async()=>{
 const p=await tokenSession({request})()
 const q=await tokenSession({read:async args=>{assert.deepEqual(args,{code:'BM-network'});return host()}})()
 assert.deepEqual(p.evidence.base,q.evidence.base)
 assert.equal(p.evidence.ledger,null)
 assert.equal(q.evidence.ledger.records[0].state,'local closure')
 assert.doesNotMatch(JSON.stringify([p,q]),/private marker/)
})
test('different domain, invalid amount, missing event and duplicate movement fail',async()=>{
 for(const token of [{...t,address:event[3]},{...t,chainId:1},{...t,events:[event,event]},
   {...t,transfers:2},{...t,events:[[...event.slice(0,-1),-1]]}])await assert.rejects(checkpoint(token))
})
test('same meaning in a different order, distinct exact record',async()=>{
 const r=row(),x=await relation(r)
 r.holder.forward.reverse();r.holder.meaning='other';r.head=id(77)
 const y=await relation(r)
 assert.equal(x.invariant,y.invariant);assert.notEqual(x.commitment,y.commitment)
 r.holder.next=[]
 const z=await relation(r)
 assert.equal(z.state,'different readings');assert.notEqual(y.invariant,z.invariant)
 r.holder=undefined
 assert.equal((await relation(r)).state,'awaiting holder')
 assert.equal((await relation({...r,withdrawn:true})).state,'withdrawn')
 r.agent=undefined
 assert.equal((await relation({...r,reopened:true})).state,'reopened')
})
test('no agreement from empty paths, unpromoted or missing work',async()=>{
 const x=host()
 const r=x.chat.stream.agreements[0]
 r.frame.uses=[];r.agent=r.holder=r.evaluation={...a,forward:[],back:[]}
 assert.equal((await relation(r)).state,'awaiting reuse')
 r.frame.pending=[id(15)]
 assert.equal((await relation(r)).state,'pending return')
 x.prior=[]
 await assert.rejects(tokenSession({read:async()=>x})())
})
test('movement-free checkpoint refresh, new use, withdrawal, historical, rollback, denied access',async()=>{
 const x=host()
 let available=true
 const next=tokenSession({read:async()=>{if(!available)throw Error('disconnected');return x}})
 const old=await next()
 x.graph.token.through++;x.graph.token.block='0x'+id(13)
 const same=await next()
 assert.equal(same.evidence.changed,false);assert.equal(old.evidence.head,same.evidence.head)
 x.chat.units[0].uses.push({code:'y',revision:1,checked:true,retained:false,nextPassed:true})
 const use=await next()
 assert.equal(use.evidence.parent,old.evidence.head)
 const r=x.chat.stream.agreements[0]
 r.holder=null;r.withdrawn=true;r.head=id(14)
 const gone=await next()
 assert.equal(gone.evidence.parent,use.evidence.head)
 assert.equal(gone.evidence.ledger.records[0].state,'withdrawn')
 x.graph.token.current=false
 assert.equal((await next()).evidence.base.current,false)
 x.graph.token.through--
 await assert.rejects(next())
 available=false
 await assert.rejects(next(),/disconnected/)
})
test('v76 only exposes actual promotions and observed use, no implied signature',async()=>{
 const r=host();delete r.chat.stream
 r.chat.units[0].uses=[{code:'y',revision:1,checked:false,retained:true}]
 const {evidence:{ledger}}=await tokenSession({read:async()=>r})()
 assert.equal(ledger.readingsAvailable,false);assert.deepEqual(ledger.records,[])
 assert.equal(ledger.uses[0].paths[0].retained,null)
})
test('each selected prompt refreshes and observes the prior head',async()=>{
 const net=network(),p=await net.present({inputType:'text',outputType:'text',operation:'test',check:'test'},'participant','x')
 const changes=[]
 const agent=withTokenPrompt(async(task,prompt)=>{
   changes.push(prompt.evidence.changed)
   return {output:task.input,memory:task.input,change:'saved'}
 },tokenSession({request}))
 const first=await net.select(p.id,{input:'a'},agent)
 await net.select(p.id,{input:'b',previous:first.ref,carry:true},agent)
 assert.deepEqual(changes,[true,false])
})
test('prompt endpoint has no signing tools, private data or write surface',async()=>{
 const respond=promptHandler(tokenSession({request}))
 const call=(method,params)=>respond({jsonrpc:'2.0',id:1,method,params})
 const name=(await call('prompts/list')).result.prompts[0].name
 const res=await call('prompts/get',{name})
 assert.match(res.result.messages[0].content.text,/BLKMR/)
 assert.doesNotMatch(JSON.stringify(res),/private marker/)
 assert.equal((await call('tools/call',{name:'send'})).error.code,-32601)
 assert.equal((await call('prompts/get',{name,arguments:{owner:'x'}})).error.code,-32602)
})
