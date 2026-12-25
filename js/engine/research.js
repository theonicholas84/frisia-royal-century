import {projectBonus} from './projects.js';
import {active} from './development.js';
import {TECH,requirement} from '../data/technology.js';
import {recordCash} from './ledger.js';
export const ensureResearch=s=>s.research?s:{...s,research:{completed:[],active:null}};
export const unlocked=(s,i)=>!requirement(i)||!!s.research?.completed.includes(requirement(i));
export function researchStatus(s,id){const t=TECH.find(x=>x[0]===id),r=ensureResearch(s).research;if(!t)return 'Unknown';if(r.completed.includes(id))return 'Completed';if(r.active?.id===id)return 'Researching';if(s.date.year<t[3])return 'Future era';if(!t[5].every(x=>r.completed.includes(x)))return 'Prerequisites';return 'Available';}
export const researchCost=t=>t[4]*100000;
export function startResearch(s,id){s=ensureResearch(s);const t=TECH.find(x=>x[0]===id);if(s.research.active||researchStatus(s,id)!=='Available'||s.treasury<researchCost(t))throw Error('Research unavailable or insufficient funds');return recordCash({...s,treasury:s.treasury-researchCost(t),research:{...s.research,active:{id,remaining:t[4]}}},'investment',researchCost(t));}
export function researchMonth(s){s=ensureResearch(s);const a=s.research.active;if(!a)return s;const cooperation=Object.entries(s.diplomacy?.partners||{}).some(([id,p])=>(id!=='ussr'||s.date.year<1992)&&p.research&&!p.embargo);const remaining=a.remaining-(cooperation?1.25:1)*(active(s,"education")?1.15:1)*(1+projectBonus(s,"research"));return {...s,research:remaining<=0?{...s.research,completed:[...s.research.completed,a.id],active:null}:{...s.research,active:{...a,remaining}}};}
export function productivity(s){const completed=s.research?.completed||[];return {industry:1+Math.min(.75,TECH.filter(t=>t[2]==='Industry'&&completed.includes(t[0])).reduce((a,t)=>a+t[6],0)),farm:1+Math.min(.65,TECH.filter(t=>t[2]==='Agriculture'&&completed.includes(t[0])).reduce((a,t)=>a+t[6],0))};}
