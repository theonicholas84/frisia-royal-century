import {assessment,profiles,thresholds} from '../engine/envoys.js';
import {PARTNERS} from '../engine/diplomacy.js';
import {validChoice} from '../engine/council.js';
const delta=n=>(n>0?'+':'')+n;
const count=s=>s.diplomacy.inbox?.length||0;
export function desk(s,view,when,money,esc){
 const d=s.diplomacy;
 const links='<button data-a="inbox">Decisions · '+count(s)+'</button> <button data-a="relations">Partners</button> <button data-a="worldevents">Chronicle</button>';
 if(view==='inbox')return '<h2>Royal correspondence</h2>'+links+'<p>Offers left unanswered cost 2 trust. Domestic cases expire without further action.</p><div class="corps">'+((d.inbox||[]).map(x=>`<article><small>${x.id?'FOREIGN OFFICE':'ROYAL COUNCIL'} · ${x.expires-s.turn} mo left</small><h3>${esc(x.title)}</h3><p>${esc(x.body)}</p>${x.options.map((o,i)=>{
 const impact=Object.entries(o).filter(([k])=>!['label','treaty'].includes(k)).map(([k,v])=>k==='cost'?'−'+money(v):k==='aid'?'+'+money(v):k==='follow'?'Follow-up in 3 months':k==='science'?'Research −'+v+' mo':k+' '+delta(v)).join(' · ');
 const enabled=validChoice(s,x,o);
 return `<button class="reply" data-letter="${x.key}" data-option="${i}" ${enabled?'':'disabled'}>${esc(o.label)}<small>${esc(impact)}${enabled?'':o.science?' · Active research required':o.crisis?' · Crisis ended':o.cost?' · Funds required':' · Terms changed'}</small></button>`
 }).join('')}</article>`).join('')||'<p>No letters pending. The next foreign review takes place every four months.</p>')+'</div>';
 if(view==='worldevents')return '<h2>World Chronicle</h2>'+links+'<h3>Campaign record</h3>'+((d.log||[]).map(x=>'<p>'+when(x)+' · '+esc(x.title)+'</p>').join('')||'No developments yet.')+'<details><summary>Historical timeline · '+d.events.length+'</summary>'+d.events.map(x=>'<p>'+when(x)+' · '+esc(x.title)+'</p>').join('')+'</details>';
 return '<h2>Foreign Ministry</h2>'+links+'<p>Open a country to see its priorities and agreement scores. Bilateral actions have a three-month cooldown.</p>'+Object.entries(PARTNERS).filter(([id])=>id!=='ussr'||s.date.year<1992).map(([id,[name]])=>{
 const p=d.partners[id],wait=Math.max(0,3-s.turn+p.last);
 const button=(k,label,off=false)=>`<button data-partner="${id}" data-dip="${k}" ${wait||off?'disabled':''}>${label}</button>`;
 return `<details class="embassy"><summary>${name} · ${p.relation}/100 · Trust ${delta(p.trust||0)}${p.embargo?' · Embargo':''}</summary><p>${profiles[id][0]} · ${esc(p.memory||'No recent exchange')}${wait?' · Wait '+wait+' mo':''}</p>
 ${!p.embargo?Object.keys(thresholds).map(k=>{
 const a=assessment(s,id,k);
 return `<div>${button(k,k+' · '+(p[k]?'Active':a.ok?'Sign':'Declined'),p[k]||!a.ok)} <strong>${a.score} / ${thresholds[k]}</strong><p>${Object.entries(a.factors).filter(([,v])=>v).map(([key,v])=>key+' '+delta(v)).join(' · ')}</p></div>`
 }).join(''):''}
 ${button('visit','Visit · $50k')} ${button(p.embargo?'lift':'embargo',p.embargo?'Lift embargo':'Impose embargo')}${['usa','uk'].includes(id)&&!p.aid&&s.date.year<=1952?button('aid','Reconstruction aid · $2m',p.relation<70||p.embargo):''}
 </details>`
 }).join('')+'<button data-a="trade">Foreign trade ›</button>';
}
