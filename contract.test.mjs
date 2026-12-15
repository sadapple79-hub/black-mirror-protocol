// Offline only. Ganache supplies an isolated in-memory Base-shaped chain.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import solc from 'solc';
import ganache from 'ganache';
import {BrowserProvider,ContractFactory,Contract,id} from 'ethers';
import {token} from './mirror.mjs';
const mock = `pragma solidity 0.8.30;
contract Mock {
 mapping(address=>uint256) public balanceOf;
 mapping(address=>mapping(address=>uint256)) public allowance;
 bool public lie;
 function seed(address user,uint256 n) external { balanceOf[user]=n; }
 function approve(address who,uint256 amount) external {allowance[msg.sender][who]=amount;}
 function setLie(bool mode) external {lie=mode;}
 function transferFrom(address from,address to,uint256 amount) external returns(bool){
   if(lie) return true;
   allowance[from][msg.sender]-=amount;
   balanceOf[from]-=amount;balanceOf[to]+=amount;return true;
 }
}`;
const result=JSON.parse(solc.compile(JSON.stringify({language:'Solidity',sources:{
 'Rewards.sol':{content:readFileSync(new URL('FoundingDeveloperRewards.sol',import.meta.url),'utf8')},
 'Mock.sol':{content:mock}},settings:{evmVersion:'shanghai',outputSelection:{'*':{'*':['abi','evm.bytecode','evm.deployedBytecode']}}}})));
assert.deepEqual((result.errors||[]).filter(e=>e.severity==='error'),[]);
const mockCode=result.contracts['Mock.sol'].Mock, real=result.contracts['Rewards.sol'].FoundingDeveloperRewards;
const local=ganache.provider({logging:{quiet:true},chain:{chainId:8453,hardfork:'shanghai'}});
try{
 const net=new BrowserProvider(local);net.pollingInterval=40;
 const sponsor=await net.getSigner(0),developer=await net.getSigner(1);
 const who=await developer.getAddress();
 const factory=new ContractFactory(real.abi,real.evm.bytecode.object,sponsor);
 await assert.rejects(factory.deploy());
 await local.request({method:'evm_setAccountCode',params:[token,'0x'+mockCode.evm.deployedBytecode.object]});
 const asset=new Contract(token,mockCode.abi,sponsor);
 const r=await factory.deploy({gasLimit:2500000});await r.waitForDeployment();
 const args=[id('contribution'),id('use'),id('evidence'),who,7n];
 const pay=async(c,params)=>{const tx=await c.reward(...params,{gasLimit:400000});return tx.wait()};
 await (await asset.seed(await sponsor.getAddress(),20n)).wait();
 await assert.rejects(pay(r,args));
 assert.equal(await r.paidUse(args[1]),false);
 await (await asset.approve(await r.getAddress(),20n)).wait();
 await assert.rejects(pay(r.connect(developer),args));
 await assert.rejects(pay(r,[...args.slice(0,4),0n]));
 await (await asset.setLie(true)).wait();
 await assert.rejects(pay(r,args));
 assert.equal(await r.paidContribution(args[0]),false);
 await (await asset.setLie(false)).wait();
 const receipt=await pay(r,args);
 const event=r.interface.parseLog(receipt.logs[0]);
 assert.equal(event.name,'Paid');assert.equal(event.args.evidence,args[2]);
 assert.equal(event.args.developer,who);
 assert.equal(await asset.balanceOf(who),7n);
 await assert.rejects(pay(r,[id('new'),...args.slice(1)]));
 await assert.rejects(pay(r,[args[0],id('new-use'),...args.slice(2)]));
 assert.equal(await asset.balanceOf(who),7n);
 console.log('Offline reward contract passed. No live token transfer.');
}finally{await local.disconnect()}
