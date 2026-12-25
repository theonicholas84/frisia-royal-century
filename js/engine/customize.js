import {COMPANIES} from '../data/industry.js';
import {CATALOG,ensureArsenal} from './arsenal.js';
export const companyKey=p=>p.owner||COMPANIES[p.recipe??p.id]||'Frisian Public Industries';
export const companies=s=>[...new Set(s.industry.plants.map(companyKey))].map(key=>({key,name:s.companyNames?.[key]||key,plants:s.industry.plants.filter(p=>companyKey(p)===key)}));
export function rename(s,kind,id,name){name=String(name).trim();if(!name||name.length>64)throw Error('Name must contain 1–64 characters');if(kind==='company'){if(!companies(s).some(c=>c.key===id))throw Error('Unknown enterprise');return {...s,companyNames:{...s.companyNames,[id]:name}};}if(kind==='model'){s=ensureArsenal(s);if(!CATALOG[id]||!s.arsenal.licenses.includes(Number(id)))throw Error('Owned blueprint required');return {...s,arsenal:{...s.arsenal,names:{...s.arsenal.names,[id]:name}}};}throw Error('Unknown name type');}
