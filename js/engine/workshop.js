import {CATALOG} from './arsenal.js';
import {recordCash} from './ledger.js';
export const sizes=['Light','Standard','Heavy'];
export const roles=['Economy','Balanced','Performance'];
export function generation(s){
 const has=id=>s.research.completed.includes(id);
 return s.date.year>=2000&&has('networkdef')?3:s.date.year>=1980&&has('digitaldef')?2:s.date.year>=1952&&has('nc')?1:0;
}
export function spec(s,id,size,role){
 const m=CATALOG[id],g=generation(s);
 if(!m||!sizes[size]||!roles[role])throw Error('Invalid specification');
 const scale=[.8,1,1.2][size];
 const length=({tanks:6,aircraft:10,jets:14,ships:85,trucks:6,artillery:5,rifles:1})[m.category]||4;
 return {g,year:s.date.year,length:(length*scale).toFixed(1),speed:65+5*g-10*size,protection:30+size*15+g*5,
 power:85+size*10+role*5+g*6,rate:1.4-size*.2-role*.2,cost:800000+400000*(size+role)};
}
export function design(s,id,size,role,name){
 const m=CATALOG[id],v=spec(s,id,size,role);
 if(!s.arsenal?.licenses.includes(id)||m.year>s.date.year||!s.research.completed.includes(m.tech))throw Error('Research and licensed blueprint required');
 if(!name.trim()||name.length>40||s.treasury<v.cost)throw Error('Check name and treasury');
 const d=structuredClone(s.defence);
 d.patterns??=[];
 d.patterns.push({...v,id,size,role,name:name.trim(),k:m.category,total:0,stock:0});
 d.selected={...d.selected,[m.category]:d.patterns.length-1};
 return recordCash({...s,defence:d,treasury:s.treasury-v.cost},'investment',v.cost);
}
export function selectPattern(s,i){
 const d=structuredClone(s.defence),v=d.patterns[i];
 if(!v)throw Error('Unknown variant');
 d.selected[v.k]=d.selected[v.k]===i?null:i;
 return {...s,defence:d};
}
export function equipmentFactor(d,kit,order){
 const keys=Object.keys(kit);
 return 1+(d.patterns||[]).reduce((n,v)=>n+(keys.includes(v.k)?(v.power-100+(order===1?v.protection-45:order===2?v.speed-55:0))*v.stock/Math.max(1,d.stock[v.k]):0),0)/(100*keys.length);
}
