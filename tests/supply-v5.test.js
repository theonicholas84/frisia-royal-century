import test from 'node:test';
import assert from 'node:assert/strict';
import {newState,endMonth} from '../js/engine/game.js';
import {build} from '../js/engine/construction.js';
import {urbanBuild} from '../js/engine/urban.js';
import {resourceAction,supplyMonth} from '../js/engine/resources.js';
import {readdirSync} from 'node:fs';
test('project draws national stock and bills freight once',()=>{
 const s=newState();s.industry.stocks.emsland.bricks=0;
 const n=build(s,0,'emsland');
 assert.equal(n.economy.pending.freight,360);
 assert.equal(s.treasury-n.treasury,1000360);
 assert.equal(s.industry.stocks.ostfriesland.bricks,100);
 assert.equal(n.industry.stocks.ostfriesland.bricks,70);
 assert.equal(endMonth(n,0).economy.last.freight,360);
});
test('city expansion uses other warehouses, failed order is atomic',()=>{
 const s=newState();s.industry.stocks.ostfriesland.lumber=0;
 assert.equal(urbanBuild(s,0,'school').economy.pending.freight,60);
 for(const x of Object.values(s.industry.stocks))x.lumber=0;
 const old=structuredClone(s);assert.throws(()=>urbanBuild(s,0,'school'));assert.deepEqual(s,old);
});
test('factory backup only when needed and can be disabled',()=>{
 const s=newState();for(const x of Object.values(s.industry.stocks))x.iron=0;
 const n=supplyMonth(s);assert.equal(n.industry.stocks.osnabrueck.iron,100);
 assert.equal(n.resources.spent,12000);
 assert.equal(supplyMonth(resourceAction(s,'backup')).resources.spent,0);
});
test('backup purchases respect monthly limit and reconcile',()=>{
 let s=newState();s.treasury=1e6;
 for(const x of Object.values(s.industry.stocks))x.bread=0;
 const n=endMonth(s,0);assert.ok(n.resources.spent<=10000&&n.resources.spent>0);
 assert.equal(n.market.importBill,n.economy.last.imports);
 assert.equal(n.treasury,s.treasury+n.economy.last.balance+n.economy.last.borrowed);
});
test('local gallery includes every scene',()=>{
 const files=readdirSync('assets/photos');
 for(const sheet of 'abcde')for(let i=0;i<16;i++)assert.ok(files.includes(sheet+i+'.webp'));
});
