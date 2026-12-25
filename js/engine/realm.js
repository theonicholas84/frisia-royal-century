import {PROVINCES} from '../data/world.js';
import {RECIPES} from '../data/industry.js';
import {TECH} from '../data/technology.js';
import {recordCash} from './ledger.js';
export function land(s,id){
 const index=PROVINCES.findIndex(p=>p.id===id);
 if(index<0)throw Error('Choose a province');
 const cities=s.urban?.cities||[],level=s.districts?.[id]||0;
 const count=list=>list?.filter(x=>x.region===id).length||0;
 const pending=count(s.works?.queue)+(s.urban?.queue.filter(x=>cities[x.id]?.region===id).length||0);
 const used=pending+count(s.industry.plants)+cities.reduce((n,c)=>n+(c.region===id?c.sites||0:0),0)+(s.defence?.plants.filter(x=>(x.region||'oldenburg')===id).length||0);
 const max=[14,16,13,9,14][index]+level*4+Math.floor((s.research?.completed.length||0)/10);
 return {used,max,level,pending,cost:4000000*(level+1)};
}
export function checkLand(s,id){
 const {used,max}=land(s,id);
 if(used>=max)throw Error('Province full. Expand its district on the province card or choose another location.');
}
export function expand(s,id){
 const {cost,level}=land(s,id);
 if(level>=4||s.treasury<cost)throw Error('Expansion unavailable or insufficient treasury');
 return recordCash({...s,treasury:s.treasury-cost,districts:{...s.districts,[id]:level+1}},'investment',cost);
}
export function bulletins(prev,s){
 const news=[];
 const add=(title,view)=>news.push({title,view,id:s.turn+'-'+news.length,date:prev.date});
 for(const x of s.diplomacy.inbox||[])if(!prev.diplomacy?.inbox?.some(y=>y.key===x.key))add(x.title,'inbox');
 for(const x of prev.works?.queue||[])if(x.remaining===1)add(RECIPES[x.recipe][0]+' · '+x.region,'p:'+x.region);
 for(const x of prev.urban?.queue||[])if(x.remaining===1)add(x.kind+' · '+s.urban.cities[x.id].name,'city:'+x.id);
 for(const x of prev.defence?.plants||[])if(x.remaining===1)add('Factory · '+x.k+' · '+(x.region||'oldenburg'),'defenceindustry');
 for(const id of s.research.completed)if(!prev.research?.completed.includes(id))add('Research · '+(TECH.find(t=>t[0]===id)?.[1]||id),'research');
 for(const id of s.projects.completed)if(!prev.projects?.completed.includes(id))add('National project · '+id,'projects');
 if(prev.arsenal?.project&&!s.arsenal.project)add('Blueprint acquired','blueprints');
 if(prev.strategy?.mission&&!s.strategy.mission)add(s.strategy.log[0],'defence');
 if(s.crisis&&!prev.crisis)add('International crisis · '+s.crisis.name,'security');
 if(prev.crisis&&!s.crisis)add(s.securityReport,'security');
 return {...s,bulletins:[...news,...(s.bulletins||[])].slice(0,60)};
}
