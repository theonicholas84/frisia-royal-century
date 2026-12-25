import {PROVINCES,CITIES,DISPATCHES,CABINET} from '../data/world.js';
import {newState,endMonth,decide,age,monthlyGdp} from '../engine/game.js';
import {load,save,validate} from '../save/storage.js';
const $=q=>document.querySelector(q),root=$('#game'),menu=$('.main-menu'),cont=$('#continueGame');
const MONTHS='January February March April May June July August September October November December'.split(' ');
let state,view='cabinet',busy=false,dirty=false,box=[0,0,500,540];
const money=n=>'FM '+(n/1e6).toLocaleString('en',{maximumFractionDigits:1})+'m';
const when=d=>MONTHS[d.month-1]+' '+d.year;
const rows=a=>'<dl>'+a.map(([k,v])=>`<dt>${k}</dt><dd>${v}</dd>`).join('')+'</dl>';
const map=()=>`<svg id="map" role="group" aria-label="Political map of Frisia">
<text x="180" y="30" class="sea">NORTH SEA</text><text x="0" y="260" class="abroad">NETHERLANDS</text><text x="20" y="130" class="abroad">Groningen</text>
<circle cx="460" cy="216" r="3"/><text x="440" y="235" class="abroad">Bremen</text>
${PROVINCES.map(p=>`<polygon class="province" tabindex="0" role="button" data-p="${p.id}" points="${p.points}"><title>${p.name}</title></polygon><text class="pname" x="${p.label[0]}" y="${p.label[1]}">${p.name}</text>`).join('')}
<polyline class="river" points="160,500 164,384 152,333 172,216 188,175 142,135 100,125"/><polyline class="river" points="342,198 370,150 395,95"/>
${CITIES.map(([n,x,y])=>`<g class="city"><circle cx="${x}" cy="${y}" r="${n==='Aurich'?5:3}"/><text x="${x+7}" y="${y+4}">${n}</text></g>`).join('')}</svg>`;
function panel(){
if(view.startsWith('p:')){const p=PROVINCES.find(p=>p.id===view.slice(2));return `<h2>${p.name}</h2><p>Province of the Kingdom of Frisia.</p><p class="note">Provincial economy is under development.</p>`;}
if(view==='office')return `<h2>Royal Office</h2><div class="seal">♛</div>`+rows([['Monarch',state.monarch.name],['Dynasty',state.monarch.dynasty],['Age',age(state.monarch.born,state.date)],['Capital',state.capital],['Turn',state.turn]])+'<h3>Chronicle</h3>'+(state.history.slice(-12).reverse().map(h=>`<p>${when(h.date)}: treasury ${money(h.treasury)}</p>`).join('')||'<p>The reign has just begun.</p>');
if(view==='economy')return '<h2>National Economy</h2>'+rows([['Annual GDP',money(state.annualGdp)],['Monthly GDP',money(monthlyGdp(state))],['Treasury',money(state.treasury)],['Monthly revenue',money(state.cashFlow.revenue)],['Monthly expenditure',money(state.cashFlow.expenditure)],['National debt',money(state.debt)],['Exchange rate',state.fmPerUsd+' FM/USD']])+'<p class="note">Provisional figures.</p>';
if(view==='dispatches')return '<h2>Official Dispatches</h2>'+DISPATCHES.map(d=>{const c=state.decisions[d.id];return `<details data-d="${d.id}"><summary>${d.title}${c?' ✓':''}</summary><p>${d.body}</p>${c?`<p><b>Recorded:</b> ${d.options[c.choice]}</p>`:d.options.map((o,i)=>`<button data-choice="${i}">${o}</button>`).join('')}</details>`}).join('');
return '<h2>Cabinet</h2>'+rows(CABINET.map(c=>[c,'To be appointed']));}
function render(){
$('#stats').innerHTML=[['Date',when(state.date)],['Treasury',money(state.treasury)],['Debt',money(state.debt)],['Population',state.population.toLocaleString('en')],['Unemployment',state.unemployment+'%'],['Inflation',state.inflation+'%'],['Stability',state.stability],['Approval',state.approval]].map(([k,v])=>`<div><small>${k}</small><b>${v}</b></div>`).join('');
$('#panel').innerHTML=panel();
$('#paper').innerHTML=`<h3>The Aurich Gazette</h3><small>${when(state.date)}</small><p>${state.turn?'The Crown’s government completes another month.':'King Theodor I begins his reign as the nation turns to rebuilding.'}</p><small>${DISPATCHES.filter(d=>!state.decisions[d.id]).length} dispatch(es) await His Majesty.</small>`;}
const draw=()=>$('#map').setAttribute('viewBox',box.join(' '));
function zoom(f){const [x,y,w,h]=box,nw=Math.min(700,Math.max(120,w*f)),k=nw/w;box=[x+(w-nw)/2,y+(h-h*k)/2,nw,h*k];draw();}
function gestures(){const m=$('#map'),pts=new Map();let moved=0;
m.onpointerdown=e=>{if(!pts.size)moved=0;pts.set(e.pointerId,e);};
m.onpointermove=e=>{const a=pts.get(e.pointerId);if(!a)return;const other=[...pts.values()].find(p=>p.pointerId!==e.pointerId);
if(other){const d=p=>Math.hypot(p.clientX-other.clientX,p.clientY-other.clientY);moved=9;if(d(e))zoom(d(a)/d(e));}
else{const k=1/m.getScreenCTM().a,dx=e.clientX-a.clientX,dy=e.clientY-a.clientY;moved+=Math.abs(dx)+Math.abs(dy);box[0]=Math.min(450,Math.max(-300,box[0]-dx*k));box[1]=Math.min(480,Math.max(-300,box[1]-dy*k));draw();}
pts.set(e.pointerId,e);};
m.onpointerup=m.onpointercancel=m.onpointerleave=e=>pts.delete(e.pointerId);
m.onwheel=e=>{e.preventDefault();zoom(e.deltaY>0?1.15:.87);};
const pick=e=>{const p=e.target.dataset.p;if(!p||(e.type==='click'&&moved>6))return;m.querySelectorAll('.province').forEach(x=>x.classList.toggle('sel',x.dataset.p===p));view='p:'+p;root.classList.add('show');render();};
m.onclick=pick;m.onkeydown=e=>{if(e.key==='Enter')pick(e);};}
function start(s){state=s;view='cabinet';box=[0,0,500,540];dirty=false;menu.hidden=true;root.hidden=false;root.className='';
root.innerHTML=`<header id="stats"></header>
<nav>${[['map','Map'],['office','Royal Office'],['cabinet','Cabinet'],['economy','Economy'],['dispatches','Dispatches'],['save','Save'],['exit','Save & Exit']].map(([a,l])=>`<button data-a="${a}">${l}</button>`).join('')}</nav>
<section id="stage">${map()}<div class="zoom"><button data-a="in" aria-label="Zoom in">+</button><button data-a="out" aria-label="Zoom out">−</button></div><article id="paper"></article></section>
<aside id="panel"></aside>
<footer>${['Political','Economy','Infrastructure','Resources','Population','Military','Trade'].map((m,i)=>`<button ${i?'disabled title="Under development"':'class="on"'}>${m}</button>`).join('')}<span id="status" role="status"></span><button data-a="end">End Month ▸</button></footer>`;
gestures();draw();render();}
async function persist(){try{await save(state);dirty=false;cont.disabled=false;$('#status').textContent='Saved';return true;}catch{alert('The campaign could not be saved.');return false;}}
root.onclick=async e=>{const b=e.target.closest('button');if(!b||(busy&&b.dataset.a==='end'))return;const {a,choice}=b.dataset;
if(choice!==undefined){state=decide(state,b.closest('[data-d]').dataset.d,+choice);dirty=true;render();}
else if(a==='end'){busy=true;b.disabled=true;state=endMonth(state,state.turn);dirty=true;render();$('#status').textContent=when(state.date);setTimeout(()=>{busy=false;b.disabled=false;},600);}
else if(a==='in'||a==='out')zoom(a==='in'?.8:1.25);
else if(a==='save')await persist();
else if(a==='exit'){if(await persist()){root.hidden=true;menu.hidden=false;}}
else if(a==='map')root.classList.remove('show');
else if(a){view=a;root.classList.add('show');render();}};
addEventListener('beforeunload',e=>{if(dirty&&!root.hidden)e.preventDefault();});
$('#newGame').onclick=async()=>{let old;try{old=await load();}catch{}
if(old&&!confirm('A saved campaign exists. Start anew and overwrite it?'))return;
start(newState());await persist();};
cont.onclick=async()=>{try{const r=await load();if(!validate(r))throw 0;start(r.state);}catch{cont.disabled=true;alert('The saved campaign is missing or invalid.');}};
load().then(r=>{cont.disabled=!validate(r);if(r&&cont.disabled)cont.title='Saved data is invalid';}).catch(()=>cont.title='Storage unavailable');
