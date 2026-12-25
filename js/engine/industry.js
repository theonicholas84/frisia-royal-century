import {GOODS,RECIPES,COMPANIES} from '../data/industry.js';
import {PROVINCES} from '../data/world.js';
export function newIndustry(){return {stocks:Object.fromEntries(PROVINCES.map(p=>[p.id,Object.fromEntries(GOODS.map(g=>[g,g==='electricity'?0:g==='coal'||g==='iron'||g==='rubber'?1000:100]))])),plants:RECIPES.map(([name,region],id)=>({id,name,region,company:COMPANIES[id],enabled:true})),report:[]};}
export function industrialMonth(industry){const next=structuredClone(industry);const start=structuredClone(next.stocks);const output=Object.fromEntries(PROVINCES.map(p=>[p.id,{}]));next.report=[];
// All plants draw from opening stock; output becomes available next month. Electricity is an explicit provisional exception: generated first, unused power expires.
for(const p of PROVINCES)start[p.id].electricity=0;
const order=[...next.plants].sort((a,b)=>((b.recipe??b.id)===13)-((a.recipe??a.id)===13)||a.id-b.id);
for(const p of order){const [, ,inputs,outputs]=RECIPES[p.recipe??p.id];const region=p.region;const stock=start[region];let rate=p.enabled?1:0;for(const [g,q] of Object.entries(inputs))rate=Math.min(rate,(g==='electricity'?start.osnabrueck[g]:stock[g])/q);rate=Math.max(0,rate);const consumed={},produced={};for(const [g,q] of Object.entries(inputs)){consumed[g]=q*rate;if(g==='electricity')start.osnabrueck[g]-=consumed[g];else stock[g]-=consumed[g];}for(const [g,q] of Object.entries(outputs)){produced[g]=q*rate;if(g==='electricity')start.osnabrueck[g]+=produced[g];else output[region][g]=(output[region][g]||0)+produced[g];}next.report.push({id:p.id,rate,consumed,produced});}
for(const p of PROVINCES)for(const g of GOODS)next.stocks[p.id][g]=g==='electricity'?0:Math.max(0,start[p.id][g]+(output[p.id][g]||0));return next;}
// Manual domestic transfer, instantaneous placeholder until logistics is implemented.
export function transfer(industry,from,to,good,qty){if(from===to||good==='electricity'||!GOODS.includes(good)||!Number.isFinite(qty)||qty<=0||!industry.stocks[from]||!industry.stocks[to]||industry.stocks[from][good]<qty)throw Error('Invalid transfer');const n=structuredClone(industry);n.stocks[from][good]-=qty;n.stocks[to][good]+=qty;return n;}
