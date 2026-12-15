import test from 'node:test';
import assert from 'node:assert/strict';
import {repo,pullRecord,evidence,prepare} from './mirror.mjs';
import {review} from './review.mjs';

const id='11111111-1111-4111-8111-111111111111';
const code='AGR-'+id,useId='evt_'+id;
const pr=pullRecord({number:4,base:{ref:'main',repo:{full_name:repo,private:false}},head:{sha:'a'.repeat(40)},merged:true,merge_commit_sha:'b'.repeat(40)},4);
const link={id:'dev',version:1};
const source={work:{...link,memory:pr.reference+'\nRespect updated timing.'}};
const g={origin:{id:'original',version:2},source:link,mode:'repeat',returnId:'ret_'+id,code};
const accepted={id:useId,version:2,agreementCode:code,action:'adopt',change:{id:g.returnId,link},run:{input:'First edit'}};
const answer={id:'r',action:'return',version:2,responseTo:{code,useId},
  change:{id:'r',viaAgent:true,operator:false,link,result:pr.reference+'\nChanged timing',memory:'Use the next pause.'}};
const next={id:'b',action:'adopt',change:answer.change,previous:{memory:'Old pause'},
  responseTo:{code,useId},version:3,run:{input:'Second edit'}};
const record={work:g.origin,agreements:[g],events:[next,answer,accepted]};
const check=(s=record,p=pr,src=source)=>evidence(p,s,src,code,useId);

test('adopted answer yields reproducible evidence',()=>{
 const a=check();
 assert.deepEqual(a,check(structuredClone(record)));
 assert.match(a.useKey,/^0x[a-f0-9]{64}$/);
 assert.equal(a.continuation,'adopt');
 const copy=structuredClone(record);
 copy.events[0].run.input='Third edit';
 assert.notEqual(a.evidence,check(copy).evidence);
 assert.equal(a.contribution,check(copy).contribution);
});
test('repeat use is distinct from adoption',()=>{
 const repeat={...next,version:2,action:'use',agreementCode:code};
 assert.equal(check({...record,events:[repeat,answer,accepted]}).continuation,'use');
});
for(const [what,edit] of Object.entries({
 'wrong revision':s=>s.events[1].change.link={...link,version:5},
 'unrelated answer':s=>s.events[1].responseTo={...answer.responseTo,useId:'other'},
 'unreviewed change':s=>s.events[1].change.viaAgent=false,
 'operator review':s=>s.events[1].change.operator=true,
 'wrong patch':s=>s.events[1].change.result='unrelated',
 'same input':s=>s.events[0].run.input='First edit',
 'text check only':s=>s.events[0].action='run',
 'wrong publication':s=>s.events[0].change={...answer.change,id:'other'},
 'withdrawal':s=>s.events.splice(1,0,{action:'end',agreementCode:code}),
 'missing acceptance':s=>s.events.pop(),
 'missing return':s=>s.events.splice(1,1)
})){
 test('reject '+what,()=>{const s=structuredClone(record);edit(s);assert.throws(()=>check(s))});
}
test('merge and pin required',()=>{
 assert.throws(()=>check(record,{...pr,merged:false}));
 assert.throws(()=>check(record,pr,{work:{...link,memory:pr.url}}));
});
test('model cannot change the reference, recipient or scope',async()=>{
 const old=global.fetch;
 try{
  global.fetch=async(url,options)=>{
   assert.equal(url,'http://127.0.0.1:11434/api/chat');
   assert.equal(options.redirect,'error');
   assert.equal(options.headers.Authorization,undefined);
   return Response.json({done:true,message:{content:JSON.stringify({
    result:'Review text',memory:'Updated rule',question:'Which input?',amount:100,code:'other'})}});
  };
  const t={reference:pr.reference,code,useId,latest:useId,standing:'active'};
  const patch={reference:pr.reference,changes:[{patch:'+example'}]};
  const r=await review('local',t,patch);
  assert.equal(r.code,code);assert.equal(r.amount,undefined);
  await assert.rejects(review('local',{...t,answered:true},patch));
  await assert.rejects(review('local',{...t,latest:'other'},patch));
 }finally{global.fetch=old}
});
test('connected agent payload binds the source and strips untrusted extra fields',()=>{
 const active={...g,status:'active',useId,input:accepted.run.input,answered:false};
 const current={...record,agreements:[active],events:[accepted]};
 const review={reference:pr.reference,code,useId,result:'Revised time',memory:'Timing',question:'Next?',publicConsent:true,action:'publish'};
 const build=(change={})=>prepare(pr,current,source,code,useId,{...review,...change});
 assert.deepEqual(build(),{tool:'mirror_agent_return',arguments:{...g.origin,link,responseTo:{code,useId},result:pr.reference+'\nRevised time',memory:'Timing',question:'Next?'}});
 assert.throws(()=>build({useId:'wrong'}));
 assert.throws(()=>build({result:'Bearer secret'}));
 active.answered=true;
 assert.throws(()=>build());
});
