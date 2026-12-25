import test from 'node:test';
import assert from 'node:assert/strict';
import {newState,endMonth} from '../js/engine/game.js';
import {councilMonth,reply} from '../js/engine/council.js';
import {assessment} from '../js/engine/envoys.js';
import {diplomaticAction} from '../js/engine/diplomacy.js';
import {desk} from '../js/ui/council.js';
import {validate} from '../js/save/storage.js';
const run=(s,n)=>{while(n--)s=endMonth(s,s.turn);return s};
test('legacy campaign, diplomacy pages, treaty, refusal and save',()=>{
 const s=run(newState(),2),x=s.diplomacy.inbox[0];
 assert.ok(x.id&&x.options[0].treaty);
 for(const v of ['inbox','relations','worldevents'])assert.ok(desk(s,v,String,String,String).includes('data-a="inbox"'));
 const t=reply(s,x.key,0),r=reply(s,x.key,2);
 assert.ok(t.diplomacy.partners[x.id][x.options[0].treaty]);
 assert.ok(assessment(t,x.id,'research').score>assessment(r,x.id,'research').score);
 assert.equal(s.diplomacy.inbox.length,1);
 assert.throws(()=>reply(t,x.key,0));
 assert.ok(validate({version:1,state:JSON.parse(JSON.stringify(t))}));
 assert.ok(s.development.events[0].headlines.includes(x.title));
});
test('expired offers, embargo and direct deals close pending requests',()=>{
 const s=run(newState(),2),x=s.diplomacy.inbox[0];
 const t=run(s,4);
 assert.throws(()=>reply(t,x.key,0));
 assert.equal(t.diplomacy.partners[x.id].trust,-2);
 assert.equal(diplomaticAction(s,x.id,'embargo').diplomacy.inbox.length,0);
 assert.equal(diplomaticAction(s,x.id,x.options[0].treaty).diplomacy.inbox.length,0);
});
test('three-month story chain reconciles expenses and income',()=>{
 const s=newState();s.date.year=1993;s.diplomacy.recent={energy:1,digital:1};s.turn=2;s.unemployment=4;s.inflation=2;
 const n=councilMonth(s);n.turn++;
 const x=n.diplomacy.inbox[0];
 const t=reply(n,x.key,0);assert.equal(n.treasury-t.treasury,1600000);
 const u=run(t,3);
 const y=u.diplomacy.inbox.find(v=>v.kind==='follow');
 const r=reply(u,y.key,1);
 assert.equal(r.treasury-u.treasury,1000000);
 assert.equal(run(r,1).economy.last.aid,1000000);
});
test('autonomous withdrawal and Soviet sunset',()=>{
 const s=newState();s.turn=2;s.diplomacy.partners.fr.trade=true;s.diplomacy.partners.fr.relation=10;
 assert.equal(councilMonth(s).diplomacy.partners.fr.trade,false);
 s.turn=1;s.date={year:1991,month:12};
 assert.ok(councilMonth(s).diplomacy.inbox.every(x=>x.id!=='ussr'));
});
