import test from 'node:test';
import assert from 'node:assert/strict';
import {newState,endMonth} from '../js/engine/game.js';
import {companies} from '../js/engine/customize.js';
import {payout} from '../js/engine/accounts.js';
import {defenceAction,defenceMonth,defenceExport} from '../js/engine/defence.js';
import {arsenalMonth,ensureArsenal,arsenalAction} from '../js/engine/arsenal.js';
const tick=s=>endMonth(s,s.turn);
test('dividends reach treasury once',()=>{
 const s=newState(),k=companies(s)[0].key;
 const a=tick(payout(s,k,0)),b=tick(payout(s,k,75));
 assert.ok(b.accounts[k].paid>0);
 assert.equal(b.treasury-a.treasury,b.accounts[k].paid);
 assert.equal(a.accounts[k].retained-b.accounts[k].retained,b.accounts[k].paid);
 assert.throws(()=>payout(s,k,125));
});
test('losses block payout',()=>{
 const s=newState(),k=companies(s)[0].key;
 s.accounts={[k]:{retained:-1e6}};assert.equal(tick(s).accounts[k].paid,0);
});
test('model delivery and export respect totals',()=>{
 let s=defenceAction(newState(),'buy','tanks','uk',150,0);
 s.defence.stock.tanks=0;
 s=tick(s);assert.equal(s.defence.models?.[0],undefined);
 s=tick(s);assert.equal(s.defence.models[0],149);
 s=defenceExport(s,'tanks',49);assert.equal(s.defence.models[0],100);
 assert.throws(()=>defenceAction(s,'buy','tanks','uk',1,2));
});
test('selected model uses only funded batches',()=>{
 let s=ensureArsenal(newState());s.research.completed.push('diesel');
 s.arsenal.lines=[{id:0},{id:1}];s.defence.plants=[{k:'tanks',enabled:true,remaining:0}];
 s=arsenalAction(s,'select',1);s=arsenalMonth(defenceMonth(s));
 assert.equal(s.defence.models[1],3);
 s.treasury=0;s=arsenalMonth(defenceMonth(s));assert.equal(s.arsenal.collection[1],1);
});
test('ten years of monthly closes remain finite',()=>{
 let s=newState();for(let i=0;i<120;i++){s=tick(s);assert.ok(Number.isFinite(s.treasury)&&Object.values(s.accounts).every(a=>Number.isFinite(a.retained)))}
});
