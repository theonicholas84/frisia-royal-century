import {settle} from './accounts.js';
import {adminBonus} from './regional.js';
import {active} from './development.js';
import {emptyLedger,recordCash} from './ledger.js';
// Frisia's initial macroeconomy is fictional. Pilot facilities model only a small
// slice of GDP; the residual economy is explicitly held constant at base prices.
import {NEEDS,BASE} from './market.js';
import {RECIPES} from '../data/industry.js';
import {SERVICES} from './urban.js';
import {blueprint} from './construction.js';
export const PRICES={...BASE,grain:180,livestock:450,timber:110,clay:40,flour:260,cloth:1000,lumber:240,steel:400,bricks:90,electricity:35,machinery:3500,vehicles:4800,paper:250,ships:80000};
const jobs=[400,180,100,100,90,80,100,100,180,180,90,350,180,130,450];
const value=(goods,prices)=>Object.entries(goods).reduce((sum,[g,q])=>sum+q*prices[g],0);
const va=(r,p)=>value(r.produced,p)-value(r.consumed,p);
const potential=RECIPES.slice(0,15).reduce((sum,r)=>sum+va({produced:r[3],consumed:r[2]},PRICES),0);
const BASE_GDP=230e6, BASE_DEBT=740e6, BASE_RATE=.05, BASE_SERVICES=.18*BASE_GDP-BASE_DEBT*BASE_RATE/12;
const serviceSize=u=>u?.cities.reduce((sum,c)=>sum+Object.entries(c.services).filter(([k])=>k!=='housing').reduce((n,[,v])=>n+v,0),0)||0;
export function newEconomy(s){const priceHistory=Array.from({length:12},(_,i)=>100/Math.pow(1+s.inflation/100,(12-i)/12));return {policy:{incomeTax:.18,businessTax:.18,spending:1,interest:BASE_RATE},otherOutput:Math.max(0,s.annualGdp/12-potential),baseServices:serviceSize(s.urban),baseEmployment:s.population*.45*(1-s.unemployment/100)-jobs.reduce((a,b)=>a+b,0),priceHistory,pending:{...emptyLedger(),...s.legacyPending},last:null,priceIndex:100,realMonthly:s.annualGdp/12};}
export function ensureEconomy(s){return s.economy?s:{...s,economy:newEconomy(s)};}
export function setPolicy(s,income,business,spending){if(![income,business,spending].every(Number.isFinite)||income<.05||income>.35||business<.05||business>.35||spending<.7||spending>1.3)throw Error('Policy outside permitted range');s=ensureEconomy(s);return {...s,economy:{...s.economy,policy:{...s.economy.policy,incomeTax:income,businessTax:business,spending}}};}
export function finance(s,kind,amount){if(!Number.isFinite(amount)||amount<=0||!['borrow','repay'].includes(kind)||kind==='repay'&&amount>Math.min(s.debt,s.treasury)||kind==='borrow'&&s.debt+amount>s.annualGdp*1.5)throw Error('Invalid financing amount or debt ceiling exceeded');const sign=kind==='borrow'?1:-1;return recordCash({...s,treasury:s.treasury+sign*amount,debt:s.debt+sign*amount},kind==='borrow'?'borrowed':'repaid',amount);}
export function economyMonth(state){
 const s=ensureEconomy(state), e=structuredClone(s.economy), p=e.policy, l=e.pending;
 const prices={...PRICES,...s.market.prices};
 const pilotReal=s.industry.report.reduce((sum,r)=>sum+va(r,PRICES),0);
 const pilotNominal=s.industry.report.reduce((sum,r)=>sum+va(r,prices),0);
 const construction=s.works.queue.reduce((sum,x)=>sum+blueprint(x.recipe).cost/blueprint(x.recipe).months*.55,0)+s.urban.queue.reduce((sum,x)=>sum+SERVICES[x.kind].cost/SERVICES[x.kind].months*.55,0);
 const services=Math.max(0,serviceSize(s.urban)-e.baseServices)*1.5;
 const real=Math.max(0,e.otherOutput+(s.strategy?.output||0)+pilotReal+construction+services), nominal=Math.max(0,e.otherOutput+(s.strategy?.output||0)+pilotNominal+construction+services);
 const wages=nominal*.65,businessIncome=nominal*.35;
 const incomeTax=Math.round(wages*p.incomeTax*(1+adminBonus(s).tax)),businessTax=Math.round(businessIncome*p.businessTax*(1+adminBonus(s).tax));
 const {accounts,dividends}=settle(s,prices,p.businessTax);
 const revenue=incomeTax+businessTax+dividends,interest=Math.round(s.debt*p.interest/12),operating=Math.round(BASE_SERVICES*p.spending*(1-adminBonus(s).cost)*(active(s,"austerity")?.9:1)+services),expenditure=operating+interest;
 let treasury=s.treasury+revenue-expenditure,debt=s.debt,emergency=0;
 if(treasury<0){emergency=-treasury;debt+=emergency;treasury=0;}
 const workforce=Math.max(1,Math.round(s.population*.45)-Object.values(s.personnel?.active||{}).reduce((a,b)=>a+b,0)-(s.personnel?.training||[]).reduce((a,b)=>a+b.count,0)),industrialJobs=s.industry.report.reduce((sum,r)=>{const plant=s.industry.plants.find(x=>x.id===r.id);return sum+(jobs[plant.recipe??plant.id]??300)*r.rate;},0);
 const employed=Math.max(0,Math.min(workforce,Math.round(e.baseEmployment+Math.round((s.strategy?.output||0)/420)+industrialJobs+construction/1500+services/600)));
 const totalBase=Object.entries(NEEDS).reduce((sum,[g,q])=>sum+q*PRICES[g],0),basket=Object.entries(NEEDS).reduce((sum,[g,q])=>sum+q*prices[g],0),index=100*basket/totalBase;
 const inflation=(index/e.priceHistory[0]-1)*100;e.priceHistory=[...e.priceHistory.slice(1),index];
 const needs=s.market.report.reduce((a,r)=>a+r.need,0),served=s.market.report.reduce((a,r)=>a+r.used,0);
 const snapshot={dividends,date:{...s.date},nominal,real,pilotNominal,pilotReal,otherOutput:e.otherOutput,construction,services,incomeTax,businessTax,operating,interest,revenue,expenditure,investment:l.investment,freight:l.freight,imports:l.imports,exports:l.exports,borrowed:l.borrowed+emergency,repaid:l.repaid,emergency,aid:l.aid||0,diplomaticCost:l.diplomaticCost||0,balance:revenue+l.exports+(l.aid||0)-expenditure-l.imports-l.investment-l.freight-(l.diplomaticCost||0),workforce,employed,industrialJobs:Math.round(industrialJobs),index,inflation,needsCoverage:needs?served/needs:1,realWageIndex:10000/index};
 e.last=snapshot;e.pending=emptyLedger();e.priceIndex=index;e.realMonthly=real;
 return {...s,accounts,economy:e,annualGdp:nominal*12,treasury,debt,inflation:Math.round(inflation*100)/100,unemployment:Math.round((1-employed/workforce)*10000)/100,cashFlow:{revenue:revenue+l.exports+(l.aid||0),expenditure:expenditure+l.imports+l.investment+l.freight+(l.diplomaticCost||0)}};
}
