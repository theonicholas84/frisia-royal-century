import {councilMonth} from './council.js';
import {securityMonth} from './security.js';
import {bulletins} from './realm.js';
import {businessMonth,commandMonth} from "./strategy.js";
import {supplyMonth,autoTradeMonth} from './resources.js';
import {ensureProjects,projectsMonth,projectBonus} from './projects.js';
import {arsenalMonth} from './arsenal.js';
import {ensureDevelopment,demographicsMonth,edictMonth,newsMonth,active} from './development.js';
import {ensureLegacy,legacyMonth} from './dynasty.js';
import {ensureDefence,defenceMonth} from './defence.js';
import {ensureResearch,researchMonth,productivity} from './research.js';
import {ensureDiplomacy,diplomacyMonth} from './diplomacy.js';
import {newGovernment,governmentMonth} from './government.js';
import {ensureEconomy,economyMonth} from './economy.js';
import {newUrban,urbanMonth} from './urban.js';
import {newWorks,worksMonth} from './construction.js';
import {newMarket,marketMonth} from './market.js';
import {newIndustry,industrialMonth} from './industry.js';
export const CONFIG={revenueRate:0.18,spendingRate:0.18}; // placeholders
export const newState=()=>ensureProjects(ensureDevelopment(ensureLegacy(ensureDefence(ensureResearch(ensureDiplomacy(ensureEconomy({date:{year:1946,month:1},turn:0,country:'Kingdom of Frisia',capital:'Aurich',
monarch:{name:'King Theodor I',dynasty:'House of Cirksena',born:'1922-07-01'},
population:1650000,currency:'FM',fmPerUsd:4,annualGdp:2760000000,treasury:192000000,debt:740000000,
unemployment:18.2,inflation:15.4,stability:64,approval:78,
cashFlow:{revenue:41400000,expenditure:41400000},government:newGovernment(),decisions:{},history:[],industry:newIndustry(),market:newMarket(),works:newWorks(),urban:newUrban()})))))));
export function age(born,{year,month}){const [y,m,d]=born.split('-').map(Number);return year-y-(month<m||(month===m&&d>1)?1:0);}
export const monthlyGdp=s=>s.annualGdp/12;
export const nextMonth=({year,month})=>month===12?{year:year+1,month:1}:{year,month:month+1};
const steps=[
s=>({...s,works:s.works||newWorks(),urban:s.urban||newUrban(s.population),market:s.market||newMarket(),industry:s.industry||newIndustry()}),
ensureEconomy,
ensureDevelopment,
ensureProjects,
edictMonth,
supplyMonth,
s=>({...s,industry:industrialMonth(s.industry||newIndustry(),{industry:(productivity(s).industry+projectBonus(s,"industry"))*(active(s,"industry")?1.1:1),farm:productivity(s).farm*(active(s,"farm")?1.15:1)},s.resources.reserves)}),
autoTradeMonth,
marketMonth,
businessMonth,
economyMonth,
worksMonth,
urbanMonth,
governmentMonth,
diplomacyMonth,
researchMonth,
defenceMonth,
arsenalMonth,
commandMonth,
securityMonth,
councilMonth,
legacyMonth,
demographicsMonth,
projectsMonth,
s=>({...s,history:[...s.history,{date:s.date,treasury:s.treasury,debt:s.debt,annualGdp:s.annualGdp,unemployment:s.unemployment,inflation:s.inflation,...s.cashFlow,macro:s.economy.last}]}),
s=>({...s,date:nextMonth(s.date),turn:s.turn+1})];
export function endMonth(state,expectedTurn){if(state.turn!==expectedTurn)throw new Error('Turn already processed');return bulletins(state,newsMonth(state,steps.reduce((s,f)=>f(s),state)));}
export const decide=(s,id,choice)=>s.decisions[id]?s:{...s,decisions:{...s.decisions,[id]:{choice,date:s.date}}};
