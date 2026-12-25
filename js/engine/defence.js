import {checkLand} from './realm.js';
import {CATALOG} from './arsenal.js';

function receive(d,k,amount,id){
 d.stock[k]+=amount;
 if(id!=null){
   d.models??={};
   d.models[id]=(d.models[id]||0)+amount;
 }
}
// Unclassified reserves leave first, followed by older models.
export function withdraw(d,k,amount){
 d.stock[k]-=amount;
 const models=CATALOG.filter(m=>m.category===k&&d.models?.[m.id]).sort((a,b)=>a.year-b.year);
 let excess=models.reduce((n,m)=>n+d.models[m.id],0)-d.stock[k];
 for(const m of models){
   if(excess<=0)break;
   const take=Math.min(excess,d.models[m.id]);
   d.models[m.id]-=take;
   const variants=(d.patterns||[]).filter(v=>v.id===m.id);
   let lost=variants.reduce((n,v)=>n+v.stock,0)-d.models[m.id];
   for(const v of variants){const q=Math.min(v.stock,Math.max(0,lost));v.stock-=q;lost-=q}
   excess-=take;
 }
}
import {recordCash} from './ledger.js';
import {PARTNERS} from './diplomacy.js';
// Fictional balance points, not real procurement or manufacturing data.
export const EQUIPMENT={rifles:['Infantry equipment',12000,400,1946],ammo:['Ammunition lots',2000,200,1946],artillery:['Artillery',120,4,1946],tanks:['Armoured vehicles',100,3,1946],trucks:['Logistics vehicles',300,8,1946],aircraft:['Aircraft',40,1,1946],ships:['Patrol vessels',12,1,1946],support:['Support equipment',500,10,1946],jets:['Jet aircraft',20,1,1950,'jet'],modern:['Modern defence systems',40,2,1980,'digitaldef']};
export const ensureDefence=s=>s.defence?s:{...s,defence:{stock:Object.fromEntries(Object.entries(EQUIPMENT).map(([k,v])=>[k,v[3]>1946?0:Math.floor(v[1]*.7)])),plants:[],orders:[],last:{}}};
const available=(s,k)=>!!EQUIPMENT[k]&&s.date.year>=EQUIPMENT[k][3]&&(!EQUIPMENT[k][4]||s.research?.completed.includes(EQUIPMENT[k][4]));
export function defenceAction(state,kind,k,partner,amount=1,model,region='oldenburg'){let s=ensureDefence(state);if(!available(s,k))throw Error('Equipment locked');const d=structuredClone(s.defence);let cost=0,key='investment';if(kind==='build'){checkLand(s,region);cost=4000000;d.plants.push({k,region,remaining:4,enabled:true});}else if(kind==='buy'){const p=s.diplomacy?.partners[partner];if(!Object.hasOwn(PARTNERS,partner)||!p||p.embargo||p.relation<60||(partner==='ussr'&&s.date.year>=1992))throw Error('Supplier unavailable');if(!Number.isSafeInteger(amount)||amount<1||amount>10000)throw Error('Invalid quantity');if(model!=null&&(CATALOG[model]?.category!==k||CATALOG[model].year>s.date.year))throw Error('Model unavailable');cost=amount*4000;key='imports';d.orders.push({k,amount,partner,remaining:2,model});}else throw Error('Unknown action');if(s.treasury<cost)throw Error('Insufficient funds');return recordCash({...s,defence:d,treasury:s.treasury-cost},key,cost);}
export function defenceMonth(state){let s=ensureDefence(state),d=structuredClone(s.defence);d.batches={};for(const o of d.orders){if(--o.remaining===0)receive(d,o.k,o.amount,o.model);}d.orders=d.orders.filter(o=>o.remaining>0);let cost=0;for(const p of d.plants){if(p.remaining>0){p.remaining--;continue;}if(p.enabled&&s.treasury-cost>=40000){cost+=40000;const line=s.arsenal?.lines.find(l=>CATALOG[l.id].category===p.k);
 const v=d.patterns?.[d.selected?.[p.k]];
 const qty=EQUIPMENT[p.k][2];
 if(v){
 const batch=qty*v.rate+(p.carryIndex===d.selected[p.k]?p.carry||0:0);
 const made=Math.floor(batch+1e-8);
 p.carryIndex=d.selected[p.k];p.carry=Math.max(0,batch-made);
 v.total+=made;v.stock+=made;receive(d,p.k,made,v.id);
 d.batches[v.id]=(d.batches[v.id]||0)+made;continue;
 }
 receive(d,p.k,qty,line?.id);
 if(line)d.batches[line.id]=(d.batches[line.id]||0)+qty;}}for(const [k,v] of Object.entries(EQUIPMENT)){if(!available(s,k))continue;const used=Math.min(d.stock[k],Math.max(1,Math.floor(v[2]/4)));withdraw(d,k,used);d.last[k]={used,readiness:Math.min(100,Math.round(d.stock[k]/v[1]*100))};}return recordCash({...s,defence:d,treasury:s.treasury-cost},'freight',cost);}

// Abstract surplus disposal to the fictional international market; no real counterparties.
export function defenceExport(state,k,amount){const s=ensureDefence(state);if(!Object.hasOwn(EQUIPMENT,k)||!Number.isSafeInteger(amount)||amount<1||amount>Math.max(0,s.defence.stock[k]-EQUIPMENT[k][1]))throw Error('Only surplus above reserve target may be exported');const d=structuredClone(s.defence);withdraw(d,k,amount);const revenue=amount*2000;d.exports=[...(d.exports||[]),{k,amount,revenue,date:s.date}];return recordCash({...s,defence:d,treasury:s.treasury+revenue},'exports',revenue);}
