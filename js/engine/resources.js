import {projectBonus} from './projects.js';
import {PROVINCES} from '../data/world.js';
import {RECIPES} from '../data/industry.js';
import {recordCash} from './ledger.js';
import {needsFor,BASE} from './market.js';
// Fictional regional reserves and freight capacity, not geological estimates.
export const DEPOSITS={ostfriesland:{crude:0},oldenburg:{crude:12000},emsland:{crude:60000,clay:90000},bentheim:{crude:90000},osnabrueck:{coal:120000,iron:80000}};
export function ensureResources(s){return s.resources?s:{...s,resources:{reserves:structuredClone(DEPOSITS),explored:false,autoTrade:false,report:[],trade:[]}};}
export function resourceAction(s,action){s=ensureResources(s);if(action==='backup')return {...s,resources:{...s.resources,backup:s.resources.backup===false}};if(action==='trade')return {...s,resources:{...s.resources,autoTrade:!s.resources.autoTrade}};if(action!=='survey'||s.resources.explored||!s.research?.completed.includes('offshore')||s.treasury<2000000)throw Error('Survey unavailable');const n=structuredClone(s);n.resources.explored=true;n.resources.reserves.ostfriesland.crude+=240000;n.treasury-=2000000;return recordCash(n,'investment',2000000);}
export function supplyMonth(s){const n=structuredClone(ensureResources(s));const r=n.resources;r.report=n.projectFreight||[];n.projectFreight=[];r.trade=[];r.shortages=[];const unit=12*(1-projectBonus(s,'freight'));let moved=0;const stocks=n.industry.stocks;let capacity=600+(n.research?.completed.includes('logistics')?600:0)+(n.projects?.completed?.includes('port')?400:0);r.capacity=capacity;const demand={};for(const p of n.industry.plants.filter(p=>p.enabled)){const region=p.region;demand[region]??={};for(const [g,q] of Object.entries(RECIPES[p.recipe??p.id][2]))if(g!=='electricity')demand[region][g]=(demand[region][g]||0)+q;}
for(const [to,goods] of Object.entries(demand))for(const [g,q] of Object.entries(goods))for(const from of Object.keys(stocks)){if(from===to)continue;const amount=Math.min(capacity,Math.max(0,q-stocks[to][g]),Math.max(0,stocks[from][g]-(demand[from]?.[g]||0)),Math.max(0,n.treasury/unit));if(amount<=0)continue;stocks[from][g]-=amount;stocks[to][g]+=amount;capacity-=amount;moved+=amount;n.treasury=Math.max(0,n.treasury-amount*unit);r.report.push({from,to,g,amount});}
r.freight=Math.min(Math.max(0,Math.floor(s.treasury)),Math.ceil(moved*unit));
n.treasury=s.treasury-r.freight;
r.used=moved;
r.limit=Math.max(0,Math.floor(Math.min(n.treasury*.01,1200000)));
r.spent=0;
let next=recordCash(n,'freight',r.freight);
for(const [region,goods] of Object.entries(demand)){
 for(const [g,amount] of Object.entries(goods)){
   const missing=amount-stocks[region][g];
   if(missing<=1e-8)continue;
   const domestic=Object.keys(stocks).reduce((sum,k)=>sum+Math.max(0,stocks[k][g]-(demand[k]?.[g]||0)),0);
   next=restock(next,region,g,Math.max(0,missing-domestic));
   const gap=amount-stocks[region][g];
   if(gap>1e-8)r.shortages.push({region,g,gap});
 }
}
return next;
}
function restock(n,region,g,need){
 const r=n.resources,price=n.market.prices[g];
 if(r.backup===false||!price||need<=1e-8)return n;
 const amount=Math.min(need,Math.floor((r.limit-r.spent)/price));
 if(amount<=0)return n;
 const cost=Math.ceil(amount*price);
 n.industry.stocks[region][g]+=amount;
 n.treasury-=cost;
 n.market.importBill+=cost;
 r.spent+=cost;
 r.trade.push({kind:'import',region,g,amount,cost});
 return recordCash(n,'imports',cost);
}
export function autoTradeMonth(s){
 let n=structuredClone(ensureResources(s));
 const r=n.resources;
 r.limit??=Math.floor(Math.min(n.treasury*.01,1200000));
 r.spent??=0;
 for(const [g,rate] of Object.entries(needsFor(n))){
   const total=Object.values(n.industry.stocks).reduce((a,p)=>a+p[g],0),need=n.population*rate;
   if(total<need)n=restock(n,'oldenburg',g,need-total);
   if(!r.autoTrade||total<=need*3)continue;
   let left=(total-need*3)*.25;
   for(const stock of Object.values(n.industry.stocks)){
     const amount=Math.min(left,stock[g]);
     if(!amount)continue;
     stock[g]-=amount;left-=amount;
     const revenue=Math.floor(amount*n.market.prices[g]*.9);
     n.treasury+=revenue;
     n.market.exportBill=(n.market.exportBill||0)+revenue;
     n=recordCash(n,'exports',revenue);
     r.trade.push({g,amount,kind:'export'});
   }
 }
 return n;
}
