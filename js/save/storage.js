import {GOODS,RECIPES} from '../data/industry.js';
import {PROVINCES} from '../data/world.js';
export const SCHEMA=1; // additive backwards-compatible industry state
const validIndustry=i=>i===undefined||(i&&PROVINCES.every(p=>GOODS.every(g=>Number.isFinite(i.stocks?.[p.id]?.[g])&&i.stocks[p.id][g]>=0))&&Array.isArray(i.plants)&&i.plants.length>=RECIPES.length&&i.plants.every((p,j)=>p.id===j&&!!RECIPES[p.recipe??p.id]&&PROVINCES.some(r=>r.id===p.region)&&typeof p.enabled==='boolean')&&Array.isArray(i.report));
const finite=n=>typeof n==='number'&&Number.isFinite(n);
const validMacro=e=>e===undefined||(e&&finite(e.otherOutput)&&finite(e.baseEmployment)&&finite(e.baseServices)&&finite(e.priceIndex)&&e.priceIndex>0&&finite(e.realMonthly)&&Array.isArray(e.priceHistory)&&e.priceHistory.length===12&&e.priceHistory.every(n=>finite(n)&&n>0)&&['incomeTax','businessTax','spending','interest'].every(k=>finite(e.policy?.[k]))&&e.policy.incomeTax>=.05&&e.policy.incomeTax<=.35&&e.policy.businessTax>=.05&&e.policy.businessTax<=.35&&e.policy.spending>=.7&&e.policy.spending<=1.3&&e.policy.interest>=0&&['investment','freight','imports','exports','borrowed','repaid'].every(k=>finite(e.pending?.[k])&&e.pending[k]>=0));
export function validate(r){const s=r?.state;
return r?.version===SCHEMA&&!!s&&Number.isInteger(s.turn)&&s.date?.month>=1&&s.date?.month<=12&&Number.isInteger(s.date.year)
&&['population','annualGdp','treasury','debt','unemployment','inflation','stability','approval','fmPerUsd'].every(k=>Number.isFinite(s[k]))
&&typeof s.monarch?.born==='string'&&!!s.decisions&&!!s.cashFlow&&Array.isArray(s.history)&&validIndustry(s.industry)&&validMacro(s.economy);}
async function run(mode,fn){const db=await new Promise((ok,no)=>{const q=indexedDB.open('frisia',1);
q.onupgradeneeded=()=>q.result.createObjectStore('saves');q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error);});
return new Promise((ok,no)=>{const t=db.transaction('saves',mode),q=fn(t.objectStore('saves'));
t.oncomplete=()=>{db.close();ok(q.result)};t.onabort=t.onerror=()=>{db.close();no(t.error)};});}
export const load=()=>run('readonly',o=>o.get('campaign'));
export const save=state=>run('readwrite',o=>o.put({version:SCHEMA,savedAt:new Date().toISOString(),state},'campaign'));
