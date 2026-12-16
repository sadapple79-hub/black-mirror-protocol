// Black Mirror. Read-only, Web Crypto, Node 22+ or a browser with a trusted reader.
// Install one session for one participant. No key, wallet, write or arbitrary URL.
export const asset=Object.freeze({
  name:'Black Mirror',symbol:'BLKMR',chain:'Base',chainId:8453,decimals:18,
  address:'0x398a890244b0fb42e78d56d403ac4aa303370ba3',
  ledger:'https://mirror-network-operations.scarryhott.chatgpt.site/api/ledger?network=1',
  connect:'https://mirror-network-operations.scarryhott.chatgpt.site/connect'
})
export const instruction=[
 'For each authorized revision, which actions can be recovered from its memory?',
 'Which original conditions survive computation and a later use?',
 'Compare both directions, refusals and still reachable next choices with the actual readings.',
 'Keep differences and missing evidence open. Token movements supply context only.',
 'Only the connected agent may promote. Each person retains their own choices.',
 'Never sign, pay, grant access or execute a contract from this prompt.'
].join(' ')
const domain='Black Mirror / BLKMR / memory-compute / 1'
const ok=x=>{if(!x)throw Error('Incomplete or inconsistent Black Mirror evidence')}
const hex=(x,n)=>typeof x==='string'&&new RegExp('^0x[0-9a-f]{'+n+'}$').test(x)
const key=x=>typeof x==='string'&&/^[0-9a-f]{64}$/.test(x)
const uint=x=>Number.isSafeInteger(x)&&x>=0
async function hash(tag,...data){
 const body=new TextEncoder().encode(JSON.stringify([domain,asset.chainId,asset.address,tag,...data]))
 return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',body)),b=>b.toString(16).padStart(2,'0')).join('')
}
function keys(list){
 ok(Array.isArray(list)&&list.every(key)&&new Set(list).size===list.length)
 return list.slice().sort()
}
// Private promotion only. The caller must have authenticated the receipt and readings.
// Missing roles are null. An empty selection is meaningful only for a supplied reading.
export async function relation({basis,head,frame,agent,holder,evaluation,withdrawn=false,reopened=false}){
 ok(key(basis)&&key(head)&&hex(frame.receipt,64))
 const uses=keys(frame.uses.map(x=>x.id)),pending=keys(frame.pending),offers=keys(frame.offers.map(x=>x.id))
 keys(uses.concat(pending,offers))
 const subset=(a,allowed)=>{const s=keys(a);ok(s.every(id=>allowed.includes(id)));return s}
 const read=r=>r?[subset(r.forward,uses),subset(r.back,uses),subset(r.next,offers)]:null
 const a=read(agent),h=read(holder),l=[subset(evaluation.forward,uses),subset(evaluation.back,uses)]
 ok(!h||a&&!withdrawn&&!reopened)
 const same=(x,y)=>JSON.stringify(x)===JSON.stringify(y)
 const state=reopened?'reopened':withdrawn?'withdrawn':!a?'awaiting agent':!h?'awaiting holder':
  !same(a,h)||!same(a.slice(0,2),l)?'different readings':pending.length?'pending return':
  !uses.length?'awaiting reuse':l[1].length!==uses.length?'lost condition':
  l[0].length!==uses.length?'unconfirmed effect':'local closure'
 const invariant=await hash('paths',frame.receipt,basis,uses,pending,offers,a,h,l,state)
 const commitment=await hash('record',invariant,head)
 return {receipt:frame.receipt,basis,head,invariant,commitment,state}
}
export async function checkpoint(t){
 ok(t?.address===asset.address&&(t.chainId===undefined||t.chainId===asset.chainId))
 ok(typeof t.current==='boolean'&&uint(t.through)&&t.through>=70496270&&hex(t.block,64))
 const raw=t.events??t.movements?.map(m=>[m.block,m.index,m.tx,m.from,m.to,m.units])
 ok(Array.isArray(raw))
 const count=t.transfers??raw.length
 ok(uint(count)&&raw.length>=Math.min(50,count)&&raw.length<=count)
 let prev
 for(const row of raw){
  ok(Array.isArray(row)&&row.length===6)
  const [b,i,tx,from,to,u]=row
  ok(uint(b)&&b>=70496270&&b<=t.through&&uint(i)&&hex(tx,64)&&hex(from,40)&&hex(to,40))
  ok(typeof u==='string'&&/^(0|[1-9]\d{0,77})$/.test(u)&&BigInt(u)<2n**256n)
  ok(!prev||b>prev[0]||b===prev[0]&&i>prev[1])
  prev=row
 }
 // The public API exposes only the latest 50. Use the same window in both views.
 const window=raw.slice(-50)
 const movement=await hash('window',count,window)
 const id=await hash('checkpoint',t.through,t.block,movement)
 return {through:t.through,block:t.block,current:t.current,transfers:count,included:window.length,movement,id}
}
export async function readPublic(request=fetch){
 const response=await request(asset.ledger,{method:'GET',credentials:'omit',redirect:'error',
    cache:'no-store',signal:AbortSignal.timeout(15000)})
 if(!response.ok)throw Error('BLKMR ledger unavailable')
 const {token}=await response.json()
 ok(Array.isArray(token?.movements)&&uint(token.transfers)&&!token.events)
 return checkpoint(token)
}
// Invoke in the authenticated host, never with a caller-supplied account ID.
// The host reads BM-network in its own session. No text, user list or key is returned.
async function participant(read){
 const snap=await read({code:'BM-network'})
 ok(snap?.graph?.token?.chainId===asset.chainId&&Array.isArray(snap.graph.token.events))
 const base=await checkpoint(snap.graph.token)
 const {chat,prior}=snap
 ok(chat?.field?.token?.address===asset.address&&chat.field.token.chainId===asset.chainId&&Array.isArray(prior))
 const promoted=prior.map(x=>x.id).sort()
 ok(promoted.every(r=>hex(r,64))&&new Set(promoted).size===promoted.length)
 // Older servers expose promotion IDs and checked uses but no signed readings.
 // Expose only per-receipt observations. Do not infer either party's choice.
 const uses=await Promise.all(prior.map(async row=>{
   const unit=chat.units?.find(x=>x.code===row.code&&x.revision===row.revision)
   if(!unit)return {receipt:row.id,paths:null}
   const paths=await Promise.all(unit.uses.map(async x=>{
     const use=await hash('use',row.id,x.code,x.revision)
     const observed=x.checked===true
     return {use,checked:observed,
       retained:observed&&typeof x.retained==='boolean'?x.retained:null,
       nextPassed:observed&&typeof x.nextPassed==='boolean'?x.nextPassed:null}
   }))
   paths.sort((a,b)=>a.use<b.use?-1:a.use>b.use?1:0)
   return {receipt:row.id,paths}
 }))
 uses.sort((a,b)=>a.receipt<b.receipt?-1:a.receipt>b.receipt?1:0)
 const records=await Promise.all((chat.stream?.agreements??[]).map(async row=>{
   ok(promoted.includes(row.frame.receipt))
   const item=await relation(row)
   if(row.inference)ok(item.commitment===row.inference.commitment)
   return item
 }))
 records.sort((x,y)=>x.receipt<y.receipt?-1:x.receipt>y.receipt?1:0)
 ok(new Set(records.map(r=>r.receipt)).size===records.length)
 return {base,ledger:{promoted,uses,records,readingsAvailable:Array.isArray(chat.stream?.agreements)}}
}
export function tokenSession({read,request}={}){
 let prev=null,active=false
 return async function next(){
  if(active)throw Error('One observation at a time')
  active=true
  try{
   const {base,ledger}=read?await participant(read):{base:await readPublic(request),ledger:null}
   if(prev){
    const b=prev.base
    ok(base.through>=b.through&&base.transfers>=b.transfers)
    if(base.through===b.through)ok(base.id===b.id)
    if(base.transfers===b.transfers)ok(base.movement===b.movement)
   }
   const changes=await hash('evidence',base.movement,base.current,ledger)
   const changed=changes!==prev?.changes
   const parent=changed?(prev?.head??null):prev.parent
   const head=changed?await hash('link',parent,changes,base.id):prev.head
   const anchor=changed?base.id:prev.anchor
   const evidence={asset,scope:read?'private':'public',base,ledger,changes,anchor,parent,head,changed}
   prev=structuredClone(evidence)
   return {instruction,evidence}
  }finally{active=false}
 }
}
// Refresh on each explicitly selected local computation, including a carried return.
// Keep a private reader and callback inside the same authorized participant session.
export function withTokenPrompt(agent,session=tokenSession()){
 return async task=>agent(task,await session())
}
