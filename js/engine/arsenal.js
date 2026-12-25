import {MODELS} from './dynasty.js';
import {recordCash} from './ledger.js';
// Abstract collectible model identities; no real manufacturing specifications.
export const CATALOG=MODELS.map(([category,name,year],id)=>({id,category,name,year,tech:['diesel','diesel','nc','radar','jet','digitaldef','grid','diesel'][id]}));
for(const [category,name,year,tech] of [['rifles','FN FAL',1953,'diesel'],['rifles','G3',1959,'diesel'],['tanks','M48 Patton',1952,'diesel'],['tanks','Leopard 2',1979,'nc'],['tanks','M1 Abrams',1980,'digitaldef'],['jets','Mirage III',1961,'jet'],['jets','F-4 Phantom II',1960,'jet'],['jets','Eurofighter Typhoon',2003,'networkdef'],['jets','F-35 Lightning II',2015,'defmodern'],['ships','Type 23 frigate',1990,'digitaldef'],['ships','Fletcher class',1946,'grid'],['artillery','M109',1963,'diesel'],['trucks','Unimog',1948,'diesel']])CATALOG.push({id:CATALOG.length,category,name,year,tech});
export const ensureArsenal=s=>s.arsenal?s:{...s,arsenal:{licenses:[],project:null,collection:{},lines:[]}};
export function arsenalAction(state,kind,id){const s=ensureArsenal(state),a=structuredClone(s.arsenal),m=CATALOG[id];if(!m||s.date.year<m.year||!s.research?.completed.includes(m.tech))throw Error('Era or research requirement not met');let cost=0;if(kind==='select'){
 if(!a.lines.some(l=>l.id===id))throw Error('Programme required');
 a.lines=[{id},...a.lines.filter(l=>l.id!==id)];
 return {...s,arsenal:a};
}if(kind==='blueprint'){if(a.project||a.licenses.includes(id))throw Error('Blueprint project unavailable');cost=2400000;a.project={id,remaining:18};}else if(kind==='line'){if(!a.licenses.includes(id)||a.lines.some(l=>l.id===id))throw Error('Blueprint required or line already exists');if(!s.defence.plants.some(p=>p.k===m.category&&p.remaining===0))throw Error('Operational category facility required');cost=800000;a.lines.push({id});}else throw Error('Unknown action');if(s.treasury<cost)throw Error('Insufficient funds');return recordCash({...s,arsenal:a,treasury:s.treasury-cost},'investment',cost);}
export function arsenalMonth(state){const s=ensureArsenal(state),a=structuredClone(s.arsenal);if(a.project&&--a.project.remaining===0){a.licenses.push(a.project.id);a.project=null;}for(const id of Object.keys(s.defence.batches||{}))a.collection[id]=(a.collection[id]||0)+1;
return {...s,arsenal:a};}
