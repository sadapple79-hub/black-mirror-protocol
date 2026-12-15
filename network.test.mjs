import test from 'node:test';
import assert from 'node:assert/strict';
import {network,importMarket,privateDraft} from './network.mjs';
const rule={inputType:'text',outputType:'text',operation:'Keep the cue',check:'Preserve the pause'};
test('one participant returns a cue that changes another agent’s work',async()=>{
 const net=network();
 const a=await net.present(rule,'participant','Alice');
 const b=await net.present({...rule,operation:'Move the cut'},'network','suggested');
 const r=await net.select(a.id,{input:'4'},async ({input})=>({output:'pause',memory:input,change:'cue retained'}));
 const edit=async ({input,memory})=>({output:String(Math.max(+input,+memory)),memory:input,change:'computed cut'});
 assert.equal((await net.select(b.id,{input:'2'},edit)).output,'2');
 await assert.rejects(net.select(b.id,{input:'2',previous:r.ref},edit));
 assert.equal((await net.select(b.id,{input:'2',previous:r.ref,carry:true},edit)).output,'4');
 assert.equal(privateDraft(a,'sample').arguments.contract.operation,rule.operation);
 const c=await net.present({...rule,inputType:'image'},'participant','Bob');
 assert(!net.options(r.ref).includes(c));
 await assert.rejects(net.select(c.id,{input:'2',previous:r.ref,carry:true},edit));
 net.withdraw(a.id);
 await assert.rejects(net.select(a.id,{input:'4'},edit));
});
test('paid cards require the live exchange',async()=>{
 const net=network();
 await importMarket(net,async()=>({ok:true,json:async()=>({cards:[{...rule,code:'BM-'+'a'.repeat(32),terms:'0x'+'b'.repeat(64),price:'1.50',sellUntil:Math.floor(Date.now()/1000)+300}]})}));
 const [card]=net.options();
 await assert.rejects(net.select(card.id,{input:'text'},()=>assert.fail()),/live exchange/);
 assert.throws(()=>privateDraft(card,'text'));
});
