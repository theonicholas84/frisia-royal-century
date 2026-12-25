import {newUrban,urbanMonth} from './urban.js';
import {newWorks,worksMonth} from './construction.js';
import {newMarket,marketMonth} from './market.js';
import {newIndustry,industrialMonth} from './industry.js';
export const CONFIG={revenueRate:0.18,spendingRate:0.18}; // placeholders
export const newState=()=>({date:{year:1946,month:1},turn:0,country:'Kingdom of Frisia',capital:'Aurich',
monarch:{name:'King Theodor I',dynasty:'House of Cirksena',born:'1922-07-01'},
population:1650000,currency:'FM',fmPerUsd:4,annualGdp:2760000000,treasury:192000000,debt:740000000,
unemployment:18.2,inflation:15.4,stability:64,approval:78,
cashFlow:{revenue:41400000,expenditure:41400000},decisions:{},history:[],industry:newIndustry(),market:newMarket(),works:newWorks(),urban:newUrban()});
export function age(born,{year,month}){const [y,m,d]=born.split('-').map(Number);return year-y-(month<m||(month===m&&d>1)?1:0);}
export const monthlyGdp=s=>s.annualGdp/12;
export const nextMonth=({year,month})=>month===12?{year:year+1,month:1}:{year,month:month+1};
const steps=[
s=>({...s,industry:industrialMonth(s.industry||newIndustry())}),
marketMonth,
worksMonth,
urbanMonth,
s=>{const g=monthlyGdp(s),revenue=Math.round(g*CONFIG.revenueRate),expenditure=Math.round(g*CONFIG.spendingRate);
return {...s,cashFlow:{revenue,expenditure},treasury:s.treasury+revenue-expenditure};},
s=>({...s,history:[...s.history,{date:s.date,treasury:s.treasury,...s.cashFlow}]}),
s=>({...s,date:nextMonth(s.date),turn:s.turn+1})];
export function endMonth(state,expectedTurn){if(state.turn!==expectedTurn)throw new Error('Turn already processed');return steps.reduce((s,f)=>f(s),state);}
export const decide=(s,id,choice)=>s.decisions[id]?s:{...s,decisions:{...s.decisions,[id]:{choice,date:s.date}}};
