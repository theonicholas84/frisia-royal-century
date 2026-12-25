import {equipmentFactor} from './workshop.js';
import {checkLand} from './realm.js';
import {recordCash} from './ledger.js';
import {RECIPES} from '../data/industry.js';
import {withdraw} from './defence.js';

export const units=[
 ['Infantry division','army',3000,{rifles:2600,trucks:32,support:45},30],
 ['Armoured brigade','army',1500,{tanks:26,trucks:45,rifles:500},44],
 ['Fighter wing','air',500,{aircraft:10},23],
 ['Patrol flotilla','navy',700,{ships:3},25],
 ['Jet wing','air',600,{jets:8},40]
];
export const fronts=['North Sea','Western border','Southern corridor'];
export const orders=['Reserve','Hold','Advance','Train'];
export const staff=['Van Dijk · Supply','Weber · Defence','Janssen · Initiative'];
export const phases=['Expansion','Slowdown','Recession','Recovery'];
export const initial=()=>({rate:5,capital:0,loans:0,cycle:0,phase:0,investment:0,output:0,firms:[],serial:0,
 doctrine:0,command:[0,1,2],xp:0,log:[],forces:[],control:[50,50,50],mission:null});
export function readiness(s,u){
 const kit=units[u.type][3], list=s.strategy.forces;
 const coverage=Object.keys(kit).map(k=>s.defence.stock[k]/list.reduce((a,f)=>a+(units[f.type][3][k]||0),0));
 return Math.round(100*Math.min(1,...coverage,s.personnel.officers/(20*list.length)));
}
export function policy(state,key,value){
 const s={...state,strategy:structuredClone(state.strategy||initial())},a=s.strategy;
 const [i,j]=String(value).split(',').map(Number), f=a.forces.find(x=>x.id===i);
 const pay=cost=>{
 if(s.treasury<cost)throw Error('Insufficient treasury');
 Object.assign(s,recordCash({...s,treasury:s.treasury-cost},'investment',cost));
 };
 if(key==='rate'&&[2,5,9].includes(i))a.rate=i;
 else if(key==='buyFirm'&&a.firms[i]){
 a.capital-=8000000;const {recipe,region}=a.firms.splice(i,1)[0];checkLand(s,region);pay(8000000);
 const id=Math.max(...s.industry.plants.map(p=>p.id),-1)+1;
 const company='Crown Works '+(++a.serial);
 s.industry={...s.industry,plants:[...s.industry.plants,{id,recipe,region,company,owner:company,name:RECIPES[recipe][0],enabled:true}]};
 }else if(key==='raise'&&units[i]){
 const [,branch,count]=units[i];
 if(a.forces.reduce((n,u)=>n+(units[u.type][1]===branch?units[u.type][2]:0),0)+count>s.personnel.active[branch])throw Error('Train more personnel in Manpower & academies');
 if(i===4&&(!s.research.completed.includes('jet')||s.date.year<1950))throw Error('Research jet technology first');
 pay(1200000);a.forces.push({id:++a.serial,type:i,front:0,order:0,training:2,org:50,level:0});
 }else if(key==='attach'&&f&&[0,1,2].includes(j)){
 f.support=j;
 }else if(key==='front'&&f&&fronts[j]){if(f.front!==j)f.org=Math.max(0,f.org-15);f.front=j}
 else if(key==='order'&&f&&orders[j])f.order=j;
 else if(key==='release'&&f)a.forces=a.forces.filter(x=>x!==f);
 else if(key==='staff'&&fronts[i]&&staff[j]){
 const old=a.command.indexOf(j);a.command[old]=a.command[i];a.command[i]=j;
 }else if(key==='doctrine'&&[0,1,2].includes(i)&&a.xp>=10){a.xp-=10;a.doctrine=i}
 else if(['start','campaign'].includes(key)&&!a.mission&&fronts[i]){
 if(!a.forces.some(u=>u.front===i&&!u.training))throw Error('Deploy a trained formation here first');
 const live=key==='campaign';
 if(live)pay(4000000);
 a.mission={live,front:i,progress:50,months:live?9:6,enemy:live?52+Math.floor(a.control[i]/4):32+Math.min(50,a.xp/3)};
 }else throw Error('Action unavailable');
 return s;
}
export function businessMonth(s){
 const a=structuredClone(s.strategy||initial()),tax=s.economy.policy.businessTax;
 const stress=s.inflation>20||s.debt>s.annualGdp*1.25;
 if(++a.cycle>=[stress?18:a.rate===2?42:a.rate===9?96:72,12,stress?18:9,18][a.phase]){a.phase=(a.phase+1)%4;a.cycle=0}
 const credit=Math.round((10-a.rate)*75000*(1-tax)*[1,.7,.2,.85][a.phase]);
 a.loans=Math.round(a.loans*.975)+credit;
 a.investment=Math.max(0,Math.round(credit+450000*(1-tax)-a.loans*a.rate/1200));
 a.capital=Math.round(a.capital*.994)+a.investment;
 const count=Math.min(16,Math.floor(a.capital/8000000));
 while(a.firms.length<count){
 const recipe=(a.serial++)%3;a.firms.push({recipe,region:RECIPES[recipe][1]});
 }
 const factor=[1,.97,.90,.96+a.cycle*.002][a.phase];
 a.output=Math.round((a.capital*.105+a.firms.length*160000)*factor+s.economy.otherOutput*(factor-1));
 return {...s,strategy:a};
}
export function commandMonth(s){
 const a=structuredClone(s.strategy),d=structuredClone(s.defence),n={...s,strategy:a,defence:d};
 const m=a.mission, power=[0,0,0], branches=fronts.map(()=>new Set());
 let need=0;
 const attached=a.forces.filter(u=>u.support).length;
 const staffed=d.stock.support>=attached*35+a.forces.reduce((sum,u)=>sum+(units[u.type][3].support||0),0);
 for(const u of a.forces){
 u.use=u.training||!u.order?0:[0,5,12,7][u.order];
 if(staffed&&u.support===1)u.use=Math.ceil(u.use*.7);
 if(a.command[u.front]===0)u.use=Math.ceil(u.use*.75);
 need+=u.use;
 }
 const used=Math.min(need,d.stock.ammo);withdraw(d,'ammo',used);
 a.supply=need?used/need:1;a.used=used;
 for(const u of a.forces){
 u.power=0;
 if(u.training){u.training--;continue}
 const supply=readiness(n,u)/100*a.supply;
 u.org=Math.max(0,Math.min(100,u.org+(!u.order?14:Math.round(12*supply-[0,6,15,9][u.order]))));
 if(!u.order)continue;
 if(u.order===3||m?.front===u.front){
 u.level=Math.min(50,u.level+supply);a.xp=Math.min(100,a.xp+supply);
 }
 if(u.order===3)continue;
 const [,branch,,,base]=units[u.type],leader=a.command[u.front];
 u.power=Math.round(base*equipmentFactor(d,units[u.type][3],u.order)*(staffed&&u.support===2?1.18:1)*supply*u.org/100*(1+u.level/100)*(u.order===2?1.35:1)*(leader===u.order?1.15:1)*(a.doctrine===u.order?1.2:1)*(u.front===0&&branch==='navy'?1.4:1));
 if(u.power)branches[u.front].add(branch);
 power[u.front]+=u.power;
 }
 a.power=power;
 if(m){
 const strength=Math.round(power[m.front]*(a.doctrine===0&&branches[m.front].size>1?1.25:1));
 m.progress=Math.max(0,Math.min(100,m.progress+Math.round(20*(strength-m.enemy)/Math.max(1,strength+m.enemy))));
 const enemy=m.enemy;
 if(m.live){
 for(const u of a.forces.filter(x=>x.front===m.front&&x.power)){
 for(const [k,v] of Object.entries(units[u.type][3]))withdraw(d,k,Math.min(d.stock[k],Math.ceil(v*(strength<enemy?.04:.015))));
 u.org=Math.max(0,u.org-4);
 }
 }
 m.enemy=Math.max(20,Math.round(m.enemy+(m.progress>50?3:-1)));
 m.months--;
 const done=!m.months||!m.progress||m.progress===100;
 a.log.unshift(fronts[m.front]+' · '+strength+' vs '+Math.round(enemy)+' · '+m.progress+'%'+(done?(m.progress>50?' · Victory':m.progress===50?' · Draw':' · Defeat'):''));
 a.log=a.log.slice(0,6);
 if(done){
 if(m.live){
 const result=Math.sign(m.progress-50);
 a.control[m.front]=Math.max(0,Math.min(100,a.control[m.front]+result*20));
 n.stability=Math.max(0,Math.min(100,n.stability+result*4));
 }
 if(m.progress>50)a.xp=Math.min(100,a.xp+10);a.mission=null}
 }
 return n;
}
