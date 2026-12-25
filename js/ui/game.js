import {newUrban,urbanBuild,SERVICES} from '../engine/urban.js';
import {NAV} from '../data/navigation.js';
import {newWorks,build,ship,blueprint} from '../engine/construction.js';
import {LAND} from '../data/geography.js';
import {newMarket,importGoods} from '../engine/market.js';
import {GOODS,RECIPES} from '../data/industry.js';
import {newIndustry,transfer} from '../engine/industry.js';
import {PROVINCES,CITIES,DISPATCHES,CABINET} from '../data/world.js';
import {newState,endMonth,decide,age,monthlyGdp} from '../engine/game.js';
import {load,save,validate} from '../save/storage.js';
const $=q=>document.querySelector(q),root=$('#game'),menu=$('.main-menu'),cont=$('#continueGame');
const NAV_ICONS=['♜','¤','⚙','↔','♟','◇','◎','⚔','♛'];
const MONTHS='January February March April May June July August September October November December'.split(' ');
let state,view='cabinet',busy=false,dirty=false,box=[0,0,500,540];
const money=n=>'FM '+(n/1e6).toLocaleString('en',{maximumFractionDigits:1})+'m';
const when=d=>MONTHS[d.month-1]+' '+d.year;
const rows=a=>'<dl>'+a.map(([k,v])=>`<dt>${k}</dt><dd>${v}</dd>`).join('')+'</dl>';
const map=()=>`<svg id="map" role="group" aria-label="Political map of Frisia">
<rect x="-1000" y="-1000" width="2500" height="2500" fill="#a9c2cb"/>${LAND.map(p=>`<path d="${p.d}" fill="#e6dec8" stroke="#8e8877" stroke-width="1"/>`).join('')}<text x="180" y="-40" class="sea">NORTH SEA</text><text x="-160" y="300" class="abroad">NETHERLANDS</text><text x="470" y="330" class="abroad">GERMANY</text><text x="20" y="130" class="abroad">Groningen</text><circle cx="460" cy="216" r="3"/><text x="440" y="235" class="abroad">Bremen</text>
${PROVINCES.map(p=>`<polygon class="province" tabindex="0" role="button" data-p="${p.id}" points="${p.points}"><title>${p.name}</title></polygon><text class="pname" x="${p.label[0]}" y="${p.label[1]}">${p.name}</text>`).join('')}
<polyline class="river" points="160,500 164,384 152,333 172,216 188,175 142,135 100,125"/><polyline class="river" points="342,198 370,150 395,95"/>
<polyline class="rail" points="142,129 190,171 180,216 158,333 164,384 310,456 342,198 322,81"/><polyline class="rail" points="114,411 164,384"/>${CITIES.map(([n,x,y],i)=>`<g class="city" data-city="${i}" tabindex="0" role="button" aria-label="${n}"><circle cx="${x}" cy="${y}" r="${n==='Aurich'?5:3}"/><text x="${x+7}" y="${y+4}">${n}</text></g>`).join('')}</svg>`;
const qty=n=>Number(n).toLocaleString('en',{maximumFractionDigits:1});
const goodsText=o=>Object.entries(o).map(([g,q])=>`${qty(q)} ${g}`).join(' · ')||'None';
const stockTable=id=>rows(GOODS.filter(g=>g!=='electricity').map(g=>[g,qty(state.industry.stocks[id][g])]));
function panel(){
if(view==='urban')return '<h2>Urban Development</h2><p>Urban residents are a subset of national population. Select a city.</p>'+state.urban.cities.map(c=>`<button class="city-link" data-a="city:${c.id}">${c.name} · ${qty(c.population)}</button>`).join('')+'<h3>Public works</h3>'+ (state.urban.queue.map(p=>`<p>${state.urban.cities[p.id].name} · ${p.kind} · ${p.remaining} months</p>`).join('')||'No projects');
if(view.startsWith('city:')){const c=state.urban.cities[Number(view.slice(5))];return `<button data-a="urban">‹ All cities</button><h2>${c.name}</h2><p>${c.region} · ${qty(c.population)} residents</p>`+Object.entries(c.services).map(([k,v])=>`<details><summary>${k} · ${Math.min(100,Math.round(v/c.population*100))}% coverage</summary><p>Capacity: ${qty(v)} residents</p><p>${money(SERVICES[k].cost)} · ${SERVICES[k].months} months · 10 bricks, 5 lumber</p><button data-urban="${k}" data-city-id="${c.id}">Commission expansion</button></details>`).join('')+'<h3>Active projects</h3>'+ (state.urban.queue.filter(p=>p.id===c.id).map(p=>`<p>${p.kind} · ${p.remaining} months</p>`).join('')||'None');}

if(view==='build')return '<h2>Construction Office</h2><p>Public facilities · materials and funds reserved immediately. New plants begin production after completion.</p><form id="build"><label>Province<select name="region">'+PROVINCES.map(p=>`<option value="${p.id}">${p.name}</option>`).join('')+'</select></label><label>Facility<select name="recipe">'+RECIPES.map((r,i)=>`<option value="${i}">${r[0]} · ${money(blueprint(i).cost)} · ${blueprint(i).months} months</option>`).join('')+'</select></label><p>Materials: 20 lumber, 30 bricks, 5 steel for extraction or 20 steel for processing.</p><button>Commission project</button></form><button data-a="queue">View construction queue</button>';
if(view==='queue')return '<h2>Works & Freight</h2><h3>Construction</h3>'+(state.works.queue.map(x=>`<p>${RECIPES[x.recipe][0]} · ${x.region} · ${x.remaining} months remaining</p>`).join('')||'<p>No active projects.</p>')+'<h3>In transit</h3>'+(state.works.shipments.map(x=>`<p>${qty(x.qty)} ${x.good}: ${x.from} → ${x.to}</p>`).join('')||'<p>No shipments.</p>');
if(view==='chains')return '<h2>Production Chains</h2>'+RECIPES.map(r=>`<details><summary>${r[0]}</summary><p>${goodsText(r[2])} → ${goodsText(r[3])}</p></details>`).join('');
if(view==='people')return '<h2>Population Needs</h2>'+PROVINCES.map(p=>`<details><summary>${p.name}</summary>${rows(state.market.report.filter(r=>r.region===p.id).map(r=>[r.good,Math.round(r.used/r.need*100)+'%']))}</details>`).join('')+'<p>Reports appear after the first month.</p>';

if(view==='market')return '<h2>Market & Population</h2><p class="note">Monthly household demand · pilot quantities and prices</p>'+rows(Object.entries(state.market.prices).map(([g,p])=>[g,'FM '+p+'/t']))+'<h3>Needs fulfilled</h3>'+PROVINCES.map(p=>{const r=state.market.report.filter(x=>x.region===p.id);return `<details><summary>${p.name}</summary>${r.length?rows(r.map(x=>[x.good,Math.round(x.used/x.need*100)+'%'])):'Awaiting first month'}</details>`}).join('')+'<h3>Public imports</h3><form id="imports"><label>Province<select name="region">'+PROVINCES.map(p=>`<option value="${p.id}">${p.name}</option>`).join('')+'</select></label><label>Commodity<select name="good">'+Object.keys(state.market.prices).map(g=>`<option>${g}</option>`).join('')+'</select></label><label>Tonnes<input name="qty" type="number" min="1" value="100" required></label><button>Purchase from abroad</button></form><p>Import spending: '+money(state.market.importBill)+'</p>';

if(view==='industry')return '<h2>Industrial Register</h2><p class="note">Pilot production model · opening stocks and recipes are fictional.</p>'+state.industry.plants.map(p=>{const r=state.industry.report.find(r=>r.id===p.id),recipe=RECIPES[p.recipe??p.id];return `<details><summary>${p.name} · ${r?Math.round(r.rate*100)+'%':'Pending'}</summary><p>${p.company} · ${p.region}</p><p>Inputs: ${goodsText(recipe[2])}</p><p>Outputs: ${goodsText(recipe[3])}</p>${r?`<p>Last output: ${goodsText(r.produced)}</p>`:''}<button data-plant="${p.id}">${p.enabled?'Suspend':'Resume'} production</button></details>`}).join('');
if(view==='goods')return '<h2>Goods & Warehouses</h2><p class="note">Shipments arrive at month end. Freight: FM 12 per quantity unit. Electricity uses a national grid.</p><form id="transfer"><label>From<select name="from">'+PROVINCES.map(p=>`<option value="${p.id}">${p.name}</option>`).join('')+'</select></label><label>To<select name="to">'+PROVINCES.map(p=>`<option value="${p.id}">${p.name}</option>`).join('')+'</select></label><label>Good<select name="good">'+GOODS.filter(g=>g!=='electricity').map(g=>`<option>${g}</option>`).join('')+'</select></label><label>Quantity<input name="qty" type="number" min="1" step="any" required value="10"></label><button type="submit">Dispatch shipment</button></form>'+PROVINCES.map(p=>`<details><summary>${p.name}</summary>${stockTable(p.id)}</details>`).join('');

if(view.startsWith('p:')){const p=PROVINCES.find(p=>p.id===view.slice(2));return `<h2>${p.name}</h2><p>Province of the Kingdom of Frisia.</p><h3>Warehouse</h3>${stockTable(p.id)}`;}
if(view==='office')return `<h2>Royal Office</h2><div class="seal">♛</div>`+rows([['Monarch',state.monarch.name],['Dynasty',state.monarch.dynasty],['Age',age(state.monarch.born,state.date)],['Capital',state.capital],['Turn',state.turn]])+'<h3>Chronicle</h3>'+(state.history.slice(-12).reverse().map(h=>`<p>${when(h.date)}: treasury ${money(h.treasury)}</p>`).join('')||'<p>The reign has just begun.</p>');
if(view==='economy')return '<h2>National Economy</h2>'+rows([['Annual GDP',money(state.annualGdp)],['Monthly GDP',money(monthlyGdp(state))],['Treasury',money(state.treasury)],['Monthly revenue',money(state.cashFlow.revenue)],['Monthly expenditure',money(state.cashFlow.expenditure)],['National debt',money(state.debt)],['Exchange rate',state.fmPerUsd+' FM/USD']])+'<p class="note">Provisional figures.</p>';
if(view==='dispatches')return '<h2>Official Dispatches</h2>'+DISPATCHES.map(d=>{const c=state.decisions[d.id];return `<details data-d="${d.id}"><summary>${d.title}${c?' ✓':''}</summary><p>${d.body}</p>${c?`<p><b>Recorded:</b> ${d.options[c.choice]}</p>`:d.options.map((o,i)=>`<button data-choice="${i}">${o}</button>`).join('')}</details>`}).join('');
return '<h2>Cabinet</h2>'+rows(CABINET.map(c=>[c,'To be appointed']));}
function render(){
$('#stats').innerHTML=[['Date',when(state.date)],['Treasury',money(state.treasury)],['Debt',money(state.debt)],['Population',state.population.toLocaleString('en')],['Unemployment',state.unemployment+'%'],['Inflation',state.inflation+'%'],['Stability',state.stability],['Approval',state.approval]].map(([k,v])=>`<div><small>${k}</small><b>${v}</b></div>`).join('');
$('#panel').innerHTML='<button class="close-panel" data-a="map" aria-label="Close panel">×</button>'+panel();root.querySelectorAll('nav button').forEach(b=>b.classList.toggle('on',b.dataset.a===view));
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
const pick=e=>{const city=e.target.closest('[data-city]');if(city&&!(e.type==='click'&&moved>6)){view='city:'+city.dataset.city;root.classList.remove('map-only');root.classList.add('show');render();return;}const p=e.target.dataset.p;if(!p||(e.type==='click'&&moved>6))return;m.querySelectorAll('.province').forEach(x=>x.classList.toggle('sel',x.dataset.p===p));root.classList.remove('map-only');view='p:'+p;root.classList.add('show');render();};
m.onclick=pick;m.onkeydown=e=>{if(e.key==='Enter')pick(e);};}
function start(s){state={...s,industry:s.industry||newIndustry(),market:s.market||newMarket(),works:s.works||newWorks(),urban:s.urban||newUrban(s.population)};view='cabinet';box=[0,0,500,540];dirty=false;menu.hidden=true;root.hidden=false;root.className='';
root.innerHTML=`<header id="stats"></header>
<nav aria-label="Ministries"><button data-a="navtoggle" aria-expanded="true" title="Toggle ministries">☰ <span class="navlabel">Ministries</span></button>${NAV.map(([name,items],i)=>`<details class="navgroup" ${i===0?'open':''}><summary title="${name}"><span class="navicon">${NAV_ICONS[i]}</span><span class="navlabel">${name}</span></summary>${items.map(([a,l])=>`<button ${a?`data-a="${a}"`:'disabled title="Future feature"'}>${l}</button>`).join('')}</details>`).join('')}<button data-a="save">▣ <span class="navlabel">Save</span></button><button data-a="exit">↪ <span class="navlabel">Save & Exit</span></button></nav>
<section id="stage">${map()}<div class="zoom"><button data-a="in" aria-label="Zoom in">+</button><button data-a="out" aria-label="Zoom out">−</button></div><article id="paper"></article></section>
<aside id="panel"></aside>
<footer>${['Political','Economy','Infrastructure','Resources','Population','Military','Trade'].map((m,i)=>`<button ${i?'disabled title="Under development"':'class="on"'}>${m}</button>`).join('')}<span id="status" role="status"></span><button data-a="end">End Month ▸</button></footer>`;
root.querySelectorAll('.navgroup').forEach(d=>d.addEventListener('toggle',()=>{if(d.open)root.querySelectorAll('.navgroup').forEach(other=>{if(other!==d)other.open=false;});}));
gestures();draw();render();}
async function persist(){try{await save(state);dirty=false;cont.disabled=false;$('#status').textContent='Saved';return true;}catch{alert('The campaign could not be saved.');return false;}}
root.onclick=async e=>{if(e.target.closest('.navgroup summary')&&root.classList.contains('nav-compact')){root.classList.remove('nav-compact');root.querySelector('[data-a=navtoggle]').setAttribute('aria-expanded','true');}const b=e.target.closest('button');if(!b||(busy&&b.dataset.a==='end'))return;const {a,choice}=b.dataset;
if(a==='navtoggle'){const compact=root.classList.toggle('nav-compact');b.setAttribute('aria-expanded',String(!compact));if(compact)root.querySelectorAll('.navgroup').forEach(d=>d.open=false);}
else if(b.dataset.urban){try{state=urbanBuild(state,Number(b.dataset.cityId),b.dataset.urban);dirty=true;render();}catch(err){alert(err.message);}}
else if(b.dataset.plant!==undefined){const p=state.industry.plants.find(p=>p.id===+b.dataset.plant);p.enabled=!p.enabled;dirty=true;render();}
else if(choice!==undefined){state=decide(state,b.closest('[data-d]').dataset.d,+choice);dirty=true;render();}
else if(a==='end'){busy=true;b.disabled=true;state=endMonth(state,state.turn);dirty=true;render();$('#status').textContent=when(state.date);setTimeout(()=>{busy=false;b.disabled=false;},600);}
else if(a==='in'||a==='out')zoom(a==='in'?.8:1.25);
else if(a==='save')await persist();
else if(a==='exit'){if(await persist()){root.hidden=true;menu.hidden=false;}}
else if(a==='map'){root.classList.remove('show');root.classList.add('map-only');}
else if(a){root.classList.remove('map-only');view=a;root.classList.add('show');render();}};
root.addEventListener('submit',e=>{if(e.target.id==='build'){e.preventDefault();const f=new FormData(e.target);try{state=build(state,Number(f.get('recipe')),f.get('region'));dirty=true;view='queue';render();}catch(err){alert(err.message);}return;}if(e.target.id==='imports'){e.preventDefault();const f=new FormData(e.target);try{state=importGoods(state,f.get('region'),f.get('good'),Number(f.get('qty')));dirty=true;render();}catch(err){alert(err.message);}return;}if(e.target.id!=='transfer')return;e.preventDefault();const f=new FormData(e.target);try{state=ship(state,f.get('from'),f.get('to'),f.get('good'),Number(f.get('qty')));dirty=true;render();$('#status').textContent='Shipment dispatched';}catch(err){alert(err.message);}});
addEventListener('beforeunload',e=>{if(dirty&&!root.hidden)e.preventDefault();});
$('#newGame').onclick=async()=>{let old;try{old=await load();}catch{}
if(old&&!confirm('A saved campaign exists. Start anew and overwrite it?'))return;
start(newState());await persist();};
cont.onclick=async()=>{try{const r=await load();if(!validate(r))throw 0;start(r.state);}catch{cont.disabled=true;alert('The saved campaign is missing or invalid.');}};
load().then(r=>{cont.disabled=!validate(r);if(r&&cont.disabled)cont.title='Saved data is invalid';}).catch(()=>cont.title='Storage unavailable');
