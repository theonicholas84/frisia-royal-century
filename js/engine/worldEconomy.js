import {PARTNERS} from './diplomacy.js';
const BASE=[222000,42000,8000,38000,95000,6500,3500,7000]; // fictional USD millions
export function worldEconomies(s){const years=s.turn/12;return Object.entries(PARTNERS).filter(([id])=>id!=='ussr'||s.date.year<1992).map(([id,[name]],i)=>({name,gdp:BASE[Object.keys(PARTNERS).indexOf(id)]*1e6*Math.pow(1.025,years)}));}
