import test from 'node:test';
import assert from 'node:assert/strict';
import {TECH} from '../js/data/technology.js';
import {institute,resetLab,matches,pathTo} from '../js/ui/institute.js';
import {pipelines,schedule,register} from '../js/ui/operations.js';
import {newState,endMonth} from '../js/engine/game.js';
import {startResearch,researchStatus} from '../js/engine/research.js';
test('all technology paths have ordered prerequisites and a focused card',()=>{
 const s=newState();
 for(const [id,name,branch] of TECH){
 const path=pathTo(s,id);
 assert.equal(path.at(-1),id);
 for(const k of path)for(const req of TECH.find(t=>t[0]===k)[5])assert.ok(path.includes(req)&&path.indexOf(req)<path.indexOf(k));
 const html=institute(s,{...resetLab(),id,branch},String,String);
 assert.ok(html.includes('<h3>'+name+'</h3>'));
 assert.doesNotMatch(html,/undefined|NaN/);
 }
});
test('global search, available filter and saved research goal',()=>{
 let s=newState();s.research.goal='cnc';
 assert.ok(matches(s,{...resetLab(),q:'Offshore oil platform'}).some(t=>t[0]==='offshore'));
 assert.ok(matches(s,{...resetLab(),q:'Leopard 2'}).some(t=>t[0]==='nc'));
 const all=matches(s,{...resetLab(),branch:'All',filter:'Available'});
 assert.ok(all.length>1&&all.every(t=>researchStatus(s,t[0])==='Available'));
 s=startResearch(s,'quality');for(let i=0;i<6;i++)s=endMonth(s,i);
 assert.equal(s.research.goal,'cnc');assert.equal(researchStatus(s,'quality'),'Completed');
 assert.ok(institute(s,resetLab(),String,String).includes('data-goal="clear"'));
});
test('all six work types sort by remaining time',()=>{
 const s=newState();
 s.works.queue=[{recipe:0,remaining:4,region:'oldenburg'}];s.urban.queue=[{id:1,kind:'school',remaining:3}];
 s.projects.queue=[{id:'port',remaining:10}];s.works.shipments=[{qty:1,good:'coal',from:'A',to:'B'}];
 s.defence.plants=[{k:'tanks',remaining:5},{k:'ships',remaining:0}];s.defence.orders=[{k:'ships',remaining:2,amount:3,partner:'uk'}];
 assert.deepEqual(pipelines(s).map(x=>x[0]),[1,2,3,4,5,10]);
 assert.ok(schedule(s,String).includes('city:1'));
});
test('registry excludes paused plants and unknown rates from capacity filter',()=>{
 const s=newState();s.industry.plants[1].enabled=false;
 s.industry.report=[{id:0,rate:.6},{id:1,rate:0}];
 const html=register(s,{mode:'Under capacity'},list=>list.map(p=>p.id).join(','),null,null);
 assert.ok(html.endsWith('>0'));
});
