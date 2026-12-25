import test from 'node:test';
import assert from 'node:assert/strict';
import {newState,endMonth} from '../js/engine/game.js';
import {businessMonth,policy,commandMonth} from '../js/engine/strategy.js';
import {strategyPage} from '../js/ui/command.js';
import {validate} from '../js/save/storage.js';
import {needsFor} from '../js/engine/market.js';
const run=(s,k)=>{while(k--)s=endMonth(s,s.turn);return s};
test('credit, era and acquisition',()=>{
 const s=newState();
 assert.ok(businessMonth(policy(s,'rate',2)).strategy.investment>businessMonth(policy(s,'rate',9)).strategy.investment);
 assert.ok(needsFor({...s,date:{year:2026}}).fuel>needsFor(s).fuel);
 const b=run(s,15),n=run(policy(b,'buyFirm',0),1);
 assert.ok(n.accounts[n.industry.plants.at(-1).owner]);
 assert.ok(validate({version:1,state:n}));
});
test('command, mission and stock limits',()=>{
 let s=policy(newState(),'raise',0);
 s=policy(s,'raise',0);
 assert.throws(()=>policy(s,'raise',0));
 s=run(s,2);
 for(const f of s.strategy.forces)s=policy(s,'order',f.id+',2');
 s=policy(s,'attach',s.strategy.forces[0].id+',2');
 const dry=structuredClone(s);dry.defence.stock.ammo=0;
 assert.equal(commandMonth(dry).strategy.power[0],0);
 assert.ok(commandMonth(s).strategy.power[0]>0);
 for(const key of ['campaign','start']){
 const r=run(policy(s,key,0),9);
 assert.equal(r.strategy.mission,null);
 assert.ok(r.strategy.log.length);
 assert.ok(validate({version:1,state:r}));
 for(const v of ['defence','capital','formations'])assert.ok(strategyPage(r,v,String,JSON.stringify,()=>'' ).includes('data-strategy'));
 }
});
