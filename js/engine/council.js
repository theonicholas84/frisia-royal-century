import {assessment,profiles,remember,clamp} from './envoys.js';
import {PARTNERS} from './diplomacy.js';
const active=(s,k)=>k!=='ussr'||s.date.year<1992;
const country=k=>PARTNERS[k][0];
const init=s=>{
 const d=structuredClone(s.diplomacy);
 d.inbox??=[];d.log??=[];d.links??={};d.due??=[];d.recent??={};
 return {...s,diplomacy:d};
};
function log(s,title){
 const d=s.diplomacy;
 d.log.unshift({...s.date,turn:s.turn,title});
 d.log=d.log.slice(0,80);
}
function issue(s,kind,id,title,body,options){
 const d=s.diplomacy;
 d.inbox.push({key:s.turn+'-'+kind,id,kind,title,body,options,expires:s.turn+5});
 log(s,title);
}
const option=(label,effects)=>({label,...effects});
const stories=[
 ['refuge','The last train to Leer','Families displaced by the war arrive at the station. Municipal shelters need beds.',s=>s.date.year<1951,
 option('Open temporary housing',{cost:1200000,approval:3}),option('Ask towns to share the cost',{stability:-1})],
 ['customs','A common customs desk','Exporters want a joint inspection desk with a neighbouring trading partner.',s=>Object.values(s.diplomacy.partners).some(p=>p.trade),
 option('Fund shared facilities',{cost:800000,approval:2}),option('Maintain local control',{stability:1})],
 ['strike','A walkout at the docks','The harbour union requests a mediator before the next tide.',s=>s.stability<60,
 option('Appoint an arbitrator',{cost:1000000,stability:3}),option('Wait for private talks',{approval:-2})],
 ['broadcast','Signals across the frontier','Rival broadcasters have asked for a prime evening slot on the same national frequency.',s=>s.date.year>=1951&&s.date.year<1992,
 option('Sponsor a joint debate',{cost:400000,approval:2}),option('Keep the frequency domestic',{stability:1})],
 ['storm','A storm closes the ferry docks','Coastal towns request an emergency crossing. The harbour board can reopen the route next season.',s=>true,
 option('Charter ferries',{cost:1600000,stability:2,follow:'port'}),option('Rely on volunteers',{approval:-2})],
 ['lab','A laboratory without a home','Visiting scientists need space to continue their research.',s=>!!s.research.active,
 option('Fund a fellowship',{cost:2000000,science:2}),option('Arrange a public lecture',{approval:1})],
 ['mills','The silent machine halls','Workers petition the Crown to reopen an idle industrial district.',s=>s.unemployment>10,
 option('Fund apprenticeships',{cost:2200000,approval:3,follow:'skills'}),option('Let the market adjust',{stability:-1})],
 ['prices','Bread queues in Aurich','Families seek relief as prices rise or household deliveries fall short.',s=>s.inflation>5||s.economy.last?.needsCoverage<.9,
 option('Release relief funds',{cost:1800000,stability:3}),option('Keep reserves',{approval:-2})],
 ['radio','The Crown on air','A national broadcaster offers an unscripted audience with the monarch.',s=>true,
 option('Take public questions',{approval:2,stability:-1}),option('Read a prepared address',{stability:1})],
 ['credit','A run on the savings bank','Small depositors want a royal guarantee during the downturn.',s=>s.strategy?.phase===2,
 option('Guarantee deposits',{cost:3000000,stability:4}),option('Protect the treasury',{stability:-2})],
 ['north','A North Sea distress call','A foreign crew requests help. The rescue service needs extra funding.',s=>true,
 option('Dispatch the royal service',{cost:800000,approval:2}),option('Coordinate from shore',{approval:-1})],
 ['energy','The winter energy summit','A consortium proposes an interconnector demonstration.',s=>s.date.year>=1970,
 option('Sponsor the pilot',{cost:2400000,follow:'grid'}),option('Postpone',{approval:-1})],
 ['digital','Records for a new century','Towns seek a shared registry with public oversight.',s=>s.date.year>=1990,
 option('Fund a public pilot',{cost:1600000,approval:2}),option('Keep local registers',{stability:1})],
 ['border','Rumours at the frontier','The cabinet seeks a common line during the international crisis.',s=>!!s.crisis,
 option('Convene the cabinet',{cost:1200000,crisis:12}),option('Reassure the public',{approval:1})]
];
const followups={
 port:['The crossing reopens','The charter fleet is available for three more months.',option('Keep local routes',{approval:2}),option('Lease the fleet',{aid:1000000})],
 skills:['The first graduating class','New technicians are ready for work.',option('Staff public works',{stability:2}),option('Place research assistants',{science:2})],
 grid:['The pilot produces power','Towns compete for the first delivery.',option('Supply households',{approval:3}),option('Sell the surplus',{aid:2000000})]
};
export function validChoice(s,x,o){
 const p=s.diplomacy.partners[x.id];
 return !!o&&x.expires>s.turn&&(!o.cost||s.treasury>=o.cost)&&(!o.science||s.research.active)&&(!o.crisis||s.crisis)&&(!o.treaty||assessment(s,x.id,o.treaty).ok)&&(!x.id||(active(s,x.id)&&!p.embargo));
}
export function reply(state,key,index){
 const s=init(state),d=s.diplomacy,x=d.inbox.find(t=>t.key===key),o=x?.options[index];
 if(!x||!Number.isInteger(index)||!validChoice(s,x,o))throw Error('Decision no longer available. Check funds, active research or relations.');
 const p=d.partners[x.id];
 if(p){
 if(o.treaty)p[o.treaty]=true;
 p.relation=clamp(p.relation+(o.relation||0));
 remember(p,o.trust||0,o.label+' · '+s.date.year);
 p.last=s.turn;
 }
 s.stability=clamp(s.stability+(o.stability||0));s.approval=clamp(s.approval+(o.approval||0));
 if(o.science)s.research={...s.research,active:{...s.research.active,remaining:Math.max(.1,s.research.active.remaining-o.science)}};
 if(o.crisis)s.crisis={...s.crisis,score:s.crisis.score+o.crisis};
 if(o.follow)d.due.push({turn:s.turn+3,id:o.follow});
 const pending={...s.economy.pending};
 pending.diplomaticCost=(pending.diplomaticCost||0)+(o.cost||0);
 pending.aid=(pending.aid||0)+(o.aid||0);
 s.economy={...s.economy,pending};s.treasury+=(o.aid||0)-(o.cost||0);
 d.inbox=d.inbox.filter(t=>t!==x);log(s,x.title+' · '+o.label);
 return s;
}
export function councilMonth(state){
 const s=init(state),d=s.diplomacy,month=s.turn+1;
 const ids=Object.keys(profiles).filter(k=>active(s,k)&&!(k==='ussr'&&s.date.year===1991&&s.date.month===12));
 d.inbox=d.inbox.filter(x=>{
 const p=d.partners[x.id];
 if(x.id&&(!ids.includes(x.id)||p.embargo||x.options.some(o=>o.treaty&&p[o.treaty]))){log(s,x.title+' · closed');return false}
 if(x.expires>month)return true;
 if(p)remember(p,-2,'Unanswered request');
 log(s,x.title+' · expired');return false;
 });
 for(const id of ids){
 const p=d.partners[id];
 if(month%12===0&&p.trust)p.trust-=Math.sign(p.trust);
 if(month%3===0&&!p.embargo){
 const kind=['defence','research','trade'].find(k=>p[k]&&assessment(s,id,k).score<({defence:53,research:44,trade:33})[k]);
 if(kind){p[kind]=false;remember(p,-3,'Withdrew from '+kind);log(s,country(id)+' suspends '+kind+' cooperation')}
 }
 }
 if(month%6===0){
 const i=month/6-1,a=ids[i%ids.length],b=ids[(i+1+Math.floor(i/ids.length)%(ids.length-1))%ids.length];
 const key=[a,b].sort().join('/'),pa=d.partners[a],pb=d.partners[b];
 const affinity=profiles[a][1]===profiles[b][1]||profiles[a][2]===b||profiles[b][2]===a;
 const change=affinity?12:pa.embargo!==pb.embargo||pa.defence!==pb.defence?-10:4;
 d.links[key]=clamp((d.links[key]??50)+change);
 if(d.links[key]>=60&&pa.trade!==pb.trade){
 const target=pa.trade?pb:pa;target.relation=clamp(target.relation+2);
 }
 log(s,country(a)+' / '+country(b)+(change>0?' · closer ties':' · growing friction')+' · '+d.links[key]+'/100');
 }
 if(month%4===2&&!d.inbox.some(x=>x.id)){
 const candidates=[];
 for(const id of ids){
 const p=d.partners[id],goal=profiles[id][1];
 if(p.embargo||s.turn-p.last<3||month-(p.initiative??-12)<12)continue;
 const kind=[...new Set([goal,'trade','research','defence'])].find(k=>assessment(s,id,k).ok);
 const priority=(kind===goal?18:0)+(s.crisis?.id===id?40:0)+(s.research.active&&kind==='research'?8:0)+Math.min(60,month-(p.initiative||0))+p.relation/4+(p.trust||0)/2;
 candidates.push({id,kind,priority});
 }
 const best=candidates.sort((a,b)=>b.priority-a.priority)[0];
 if(best){
 const {id,kind}=best,p=d.partners[id];p.initiative=month;
 const label=kind?kind+' proposal':p.relation<50?'backchannel talks':'cultural exchange';
 issue(s,'offer',id,country(id)+' · '+label,'Priority · '+profiles[id][0]+'. '+(kind?({trade:'Bilateral import prices fall by 10%.',research:'Active research gains a cooperation bonus. Multiple partners do not stack.',defence:'This partner contributes to security crises involving other states.'})[kind]:'Fund a delegation to build mutual trust.'),
 [kind?option('Sign agreement',{treaty:kind,relation:4,trust:5}):option('Host delegation',{cost:600000,relation:7,trust:5}),option('Send a courtesy note',{relation:1}),option('Decline',{trust:-3,relation:-2})]);
 }
 }
 const due=d.due.find(x=>x.turn<=month);
 if(due){
 const [title,body,...opts]=followups[due.id];issue(s,'follow',null,title,body,opts);d.due=d.due.filter(x=>x!==due);
 }else if(month%5===3){
 const pool=stories.filter(([k,,,ok])=>ok(s)&&month-(d.recent[k]??-25)>=20);
 pool.sort((a,b)=>Number(['storm','radio','north'].includes(a[0]))-Number(['storm','radio','north'].includes(b[0]))||(d.recent[a[0]]||0)-(d.recent[b[0]]||0));
 if(pool.length){const [key,title,body,...rest]=pool[0];d.recent[key]=month;issue(s,'story',null,title,body,rest.slice(1))}
 }
 return s;
}
