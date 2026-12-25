import {PARTNERS} from './diplomacy.js';
import {recordCash} from './ledger.js';
export function negotiate(s){
 if(!s.crisis||s.crisis.talks||s.treasury<2000000)throw Error('Talks unavailable');
 return recordCash({...s,treasury:s.treasury-2000000,crisis:{...s.crisis,talks:true}},'freight',2000000);
}
export function securityMonth(s){
 const d=structuredClone(s.diplomacy);
 const valid=Object.keys(d.partners).filter(k=>k!=='ussr'||s.date.year<1992);
 if(s.date.month===12)for(const k of valid){
 const p=d.partners[k];
 p.relation=Math.max(0,Math.min(100,p.relation+(p.embargo?-4:p.trade||p.defence?1:-1)));
 }
 const n={...s,diplomacy:d};
 if(!s.crisis){
 if((s.turn+1)%24)return n;
 const id=valid.sort((a,b)=>d.partners[a].relation-d.partners[b].relation)[0];
 if(d.partners[id].relation>=65)return n;
 n.crisis={id,name:PARTNERS[id][0],front:Math.floor((s.turn+1)/24-1)%3,months:6,score:0,talks:false};
 return n;
 }
 const c=n.crisis={...s.crisis},p=d.partners[c.id];
 if(!valid.includes(c.id))return {...n,crisis:null,securityReport:'Crisis ended · partner dissolved'};
 const allies=valid.filter(k=>k!==c.id&&d.partners[k].defence&&!d.partners[k].embargo).length;
 c.score+=Math.min(15,Math.floor(s.strategy.power[c.front]/3))+allies*3+Math.floor(p.relation/12);
 if(--c.months)return n;
 const ok=c.score+(c.talks?40:0)>=60;
 p.relation=Math.max(0,Math.min(100,p.relation+(ok?6:-10)));
 n.stability=Math.max(0,Math.min(100,s.stability+(ok?2:-4)));
 n.securityReport=c.name+(ok?' · Settlement · +2 stability':' · Diplomatic setback · −4 stability');
 n.crisis=null;
 return n;
}
