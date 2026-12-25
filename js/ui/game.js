import {institute,resetLab} from './institute.js';
import {pipelines,schedule,register as plantRegister} from './operations.js';
let lab=resetLab(),plantFilters={region:'',mode:''};
import {desk} from './council.js';
import {reply} from '../engine/council.js';
import {district,estimate,studio,security} from './realm.js';
import {expand,land} from '../engine/realm.js';
import {design,selectPattern} from '../engine/workshop.js';
import {negotiate} from '../engine/security.js';
let toast;
import {strategyPage} from './command.js';import {policy} from '../engine/strategy.js';
import {MODES,mapValues,mapColor} from '../engine/mapModes.js';
import {ensureResources,resourceAction} from '../engine/resources.js';
import {payout} from '../engine/accounts.js';
import {regionStats,adminBonus} from '../engine/regional.js';
import {companies,companyKey,rename} from "../engine/customize.js";
import {PROJECTS,EVENTS,ensureProjects,projectStatus,startProject,respondEvent} from '../engine/projects.js';
import {CATALOG,ensureArsenal,arsenalAction} from '../engine/arsenal.js';
import {worldEconomies} from '../engine/worldEconomy.js';
import {ensureDevelopment,EDICTS,active,toggleEdict,constructionBonus} from '../engine/development.js';
import {defenceExport} from '../engine/defence.js';
import {ensureLegacy,pool,personnelAction,familyAction,HOUSES,ACADEMIES,MODELS} from '../engine/dynasty.js';
import {EQUIPMENT,ensureDefence,defenceAction} from '../engine/defence.js';
import {TECH,BRANCHES,requirement} from '../data/technology.js';
import {ensureResearch,unlocked,researchStatus,researchCost,startResearch} from '../engine/research.js';
import {PARTNERS,ensureDiplomacy,diplomaticAction,tradeFactor} from '../engine/diplomacy.js';
import {DIRECTIONS,newGovernment,chooseDirection} from '../engine/government.js';
import {ensureEconomy,setPolicy,finance} from '../engine/economy.js';
import {newUrban,urbanBuild,SERVICES} from '../engine/urban.js';
import {NAV} from '../data/navigation.js';
import {newWorks,build,ship,blueprint} from '../engine/construction.js';
import {atlas as map} from './atlas.js';
import {newMarket,importGoods,exportGoods} from '../engine/market.js';
import {GOODS,RECIPES} from '../data/industry.js';
import {newIndustry,transfer} from '../engine/industry.js';
import {PROVINCES,CITIES,DISPATCHES,CABINET} from '../data/world.js';
import {newState,endMonth,decide,age,monthlyGdp} from '../engine/game.js';
import {load,save,validate} from '../save/storage.js';
const $=q=>document.querySelector(q),root=$('#game'),menu=$('.main-menu'),cont=$('#continueGame');
const NAV_ICONS=['♜','¤','⚙','↔','♟','◇','◎','⚔','♛','⌬'];
const MONTHS='January February March April May June July August September October November December'.split(' ');
let mapMode='Political';
let royalOpen=false,activeGroup='Economy';
const groups=NAV.filter(([n])=>['Economy','Industry','Buildings','Population','Diplomacy','Military','Research'].includes(n));
const royalGroups=NAV.filter(([n])=>['Government','Dynasty','Research'].includes(n));
const flag=`<svg viewBox="0 0 60 40" aria-hidden="true"><path fill="#244c72" d="M0 0H60V40H0Z"/><path fill="#e9d5a1" d="M0 16H60V24H0Z M19 0H27V40H19Z"/><path fill="#a64a42" d="M0 18H60V22H0Z M21 0H25V40H21Z"/></svg>`;
let state,view='cabinet',busy=false,dirty=false,box=[0,0,500,540];
const money=n=>Math.abs(n)>=4e6?'$'+(n/4e6).toLocaleString('en',{maximumFractionDigits:2})+'m':'$'+(n/4).toLocaleString('en',{maximumFractionDigits:2});
const when=d=>MONTHS[d.month-1]+' '+d.year;
const rows=a=>'<dl>'+a.map(([k,v])=>`<dt>${k}</dt><dd>${v}</dd>`).join('')+'</dl>';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const qty=n=>Number(n).toLocaleString('en',{maximumFractionDigits:1});
const goodsText=o=>Object.entries(o).map(([g,q])=>`${qty(q)} ${g}`).join(' · ')||'None';
const stockTable=id=>rows(GOODS.filter(g=>g!=='electricity').map(g=>[g,qty(state.industry.stocks[id][g])]));
const pct=v=>qty(v*100)+'%';
const report=()=>state.economy.last;
function trend(key,title,formatter){const list=state.history.filter(h=>h.macro&&Number.isFinite(h.macro[key])).slice(-36);if(!list.length)return '<p>No monthly reports yet.</p>';const high=Math.max(1,...list.map(h=>Math.abs(h.macro[key])));return '<h3>'+title+'</h3><div class="econ-chart" role="img" aria-label="'+title+'">'+list.map(h=>'<div class="econ-bar" title="'+when(h.date)+': '+formatter(h.macro[key])+'" style="--level:'+Math.max(2,Math.abs(h.macro[key])/high*100)+'%"></div>').join('')+'</div><div class="chart-labels"><span>'+when(list[0].date)+'</span><span>'+when(list.at(-1).date)+'</span></div><p>Latest: <strong>'+formatter(list.at(-1).macro[key])+'</strong></p>';}

const fullPages=new Set(['inbox','studio','security','notices','capital','formations','manual','resources','facilities','blueprints','production','worldeconomy','economy','budget','market','trade','labour','statistics','industry','chains','build','goods','queue','urban','people','relations','worldevents','research','defence','procurement','defenceindustry','personnel','models','dynasty','edicts','newspaper','demographics','milExports']);

const collapsed=new Set(['out-relations']);
function category(r){const out=Object.keys(r[3]);if(out.some(x=>['grain','fish','livestock','milk','bread','meat','flour','wool'].includes(x)))return 'Food & agriculture';if(out.some(x=>['crude','fuel','electricity','coal'].includes(x)))return 'Energy & extraction';if(out.some(x=>['vehicles','ships','machinery'].includes(x)))return 'Engineering & transport';if(out.some(x=>['cloth','clothing','paper'].includes(x)))return 'Consumer industries';return 'Materials & construction';}
function grouped(items,key,card,prefix){const groups=Map.groupBy?Map.groupBy(items,key):items.reduce((m,x)=>{const k=key(x);m.set(k,[...(m.get(k)||[]),x]);return m;},new Map());return [...groups].map(([k,v])=>`<details class="category-group" data-collapse="${prefix}-${esc(k)}" ${collapsed.has(prefix+'-'+k)?'':'open'}><summary>${esc(k)} <span>${v.length}</span></summary><div class="tech-tree">${v.map(card).join('')}</div></details>`).join('');}
function artFor(k){return ({'Food & agriculture':'farm','Energy & extraction':'energy','Engineering & transport':'transport','Consumer industries':'industry','Materials & construction':'industry'}[k]||'city');}
let showLocked=false,buildRegion='';
function buildTiles(region){return '<button class="availability" data-filter="recipes">'+(showLocked?'Show available only':'Show locked facilities')+'</button>'+grouped(RECIPES.map((r,i)=>({r,i})).filter(x=>showLocked||unlocked(state,x.i)),x=>category(x.r),({r,i})=>`<button type="button" class="build-tile" ${unlocked(state,i)?'data-build-tile="'+i+'"':'data-path="'+requirement(i)+'"'} data-region="${region||''}" >${photo(recipesPhoto(i))}<strong>${esc(r[0])}</strong><small>${unlocked(state,i)?money(blueprint(i,state).cost)+' · '+blueprint(i,state).months+' mo':'↗ '+(TECH.find(t=>t[0]===requirement(i))?.[1]||'Locked')}</small></button>`,'buildtiles');}
function royalProfile(){const m=state.monarch,d=ensureLegacy(state).dynasty;return `<div class="royal-profile">${m.name==='King Theodor I'?photo('e11','portrait'):'<img src="assets/royal-portrait.svg" alt="">'}<div><small>THE CROWN</small><h2>${esc(m.name)}</h2><p>${esc(m.dynasty)} · Age ${age(m.born,state.date)}</p><p>Constitutional monarchy · Aurich</p></div></div><h3>Kingdom of Frisia</h3><p>Alternate-history North Sea kingdom, a UN member since 1945. The Crown oversees postwar reconstruction.</p>${rows([['Population',qty(state.population)],['GDP',money(state.annualGdp)],['Capital',esc(state.capital)],['Literacy',qty(ensureDevelopment(state).development.literacy)+'%']])}<h3>Royal household</h3>${rows(d.members.map(x=>[esc(x.name),esc(x.role)]))}`;}
function outliner(){const p=ensureProjects(state).projects,dev=ensureDevelopment(state).development;const section=(id,title,body)=>`<details data-collapse="out-${id}" ${collapsed.has('out-'+id)?'':'open'}><summary>${title}</summary>${body}</details>`;return `<header>Royal brief <small>${when(state.date)}</small></header>${photo('c1','brief-photo')}<div class="brief-links">${state.diplomacy.inbox?.length?'<button data-a="inbox">Royal correspondence · '+state.diplomacy.inbox.length+' ›</button>':''}
 <button data-a="${p.event?'interactive':'dispatches'}">${p.event?'Royal decision pending':DISPATCHES.filter(d=>!state.decisions[d.id]).length+' dispatches'} ›</button>
 <button data-a="goods">Supply · ${report()?pct(report().needsCoverage):'Automatic'} ›</button>
 <button data-a="queue">Works · ${pipelines(state).length} active ›</button></div>`+section('relations' ,'Foreign relations',Object.entries(PARTNERS).filter(([id])=>id!=='ussr'||state.date.year<1992).map(([id,[name]])=>{const x=state.diplomacy.partners[id];return `<div class="relation-line"><span>${esc(name)}</span><b>${x.relation}</b><meter min="0" max="100" value="${x.relation}"></meter><small>${[x.trade?'Trade':'',x.research?'Research':'',x.defence?'Defence':'',x.embargo?'Embargo':''].filter(Boolean).join(' · ')||'No treaty'}</small></div>`}).join('')+'<button data-a="relations">Foreign ministry</button>')+section('events','Events & dispatches',`${(dev.events[0]?.headlines||['Reconstruction begins']).slice(0,3).map(h=>'<p>'+esc(h)+'</p>').join('')}<button data-a="newspaper">Gazette</button>`)+section('progress','National progress',`<p>Research: ${state.research.active?esc(TECH.find(t=>t[0]===state.research.active.id)?.[1]||'In progress'):'Idle'}</p><p>National projects: ${p.queue.length}</p><button data-a="research">Research</button> <button data-a="queue">Construction</button>`);}
root.addEventListener('toggle',e=>{const k=e.target.dataset?.collapse;if(k){if(e.target.open)collapsed.delete(k);else collapsed.add(k);}},true);
function register(){
 const list=companies(state),accounts=state.accounts||{};
 return `<h2>State Enterprise Register</h2><p>Last month · Estimated at transfer prices · Dividends to Treasury <b>${money(state.economy?.last?.dividends||0)}</b></p>
 <p>Losses are covered before payout. Change next month’s rate below or manage plants in <button data-a="facilities">Buildings</button>.</p>${grouped(list,c=>category(RECIPES[c.plants[0].recipe??c.plants[0].id]),c=>{
 const r=accounts[c.key];
 return `<article class="tech-node">${photo(recipesPhoto(c.plants[0].recipe??c.plants[0].id),'enterprise-photo')}<small>${c.plants.filter(p=>p.enabled).length} / ${c.plants.length} facilities enabled</small><h3>${esc(c.name)}</h3>
 ${r?.profit!=null?rows([['Output value',money(r.output)],['Costs incl. tax',money(r.output-r.profit)],['Net result',money(r.profit)],['Dividend',money(r.paid)],['Retained earnings',money(r.retained)]]):'<p>Accounts close at month end.</p>'}
 <small>Dividend policy</small><div class="rates">${[0,25,50,75].map(n=>`<button data-firm="${esc(c.key)}" data-rate="${n}" ${n===(r?.rate??25)?'disabled':''}>${n===(r?.rate??25)?'✓ ':''}${n}%</button>`).join('')}</div>
 <details><summary>Facilities & name</summary><p>${c.plants.map(p=>esc(p.name)+' · '+esc(p.region)).join('<br>')}</p><form id="renameCompany"><input type="hidden" name="id" value="${esc(c.key)}"><input aria-label="Enterprise name" name="name" maxlength="64" required value="${esc(c.name)}"><button>Rename enterprise</button></form></details></article>`;
 },'enterprise')}`;
}
function inventory(view){
 const a=ensureArsenal(state).arsenal,d=ensureDefence(state).defence;
 const stock=m=>d.models?.[m.id]||0;
 const suppliers=Object.entries(PARTNERS).filter(([k])=>{
 const p=state.diplomacy?.partners[k];return p&&!p.embargo&&p.relation>=60&&!(k==='ussr'&&state.date.year>=1992);
 });
 return `<h2>${{models:'Arsenal & Showcase',production:'Defence Production',blueprints:'Blueprint Library'}[view]}</h2>
 <p>${['models','production','blueprints'].map(v=>`<button data-a="${v}" ${view===v?'disabled':''}>${v}</button>`).join(' ')}</p>
 ${a.project?'<p>'+CATALOG[a.project.id].name+' · '+a.project.remaining+' months remaining</p>':''}
 ${view==='models'?'<details><summary>Reserve breakdown · unclassified stock is used first</summary>'+rows(Object.entries(d.stock).map(([k,q])=>[EQUIPMENT[k][0],(q-CATALOG.filter(m=>m.category===k).reduce((n,m)=>n+stock(m),0))+' unclassified / '+q+' total']))+'</details>':''}
 <div class="tech-tree">${[...CATALOG].sort((x,y)=>Number(!!stock(y))-Number(!!stock(x))||x.year-y.year).map(m=>{
 const id=m.id,owned=a.licenses.includes(id),line=a.lines.some(l=>l.id===id),selected=a.lines.find(l=>CATALOG[l.id].category===m.category)?.id===id;
 const tech=TECH.find(t=>t[0]===m.tech)?.[1]||m.tech;
 const ready=state.date.year>=m.year&&state.research?.completed.includes(m.tech);
 const orders=d.orders.filter(o=>o.model===id);
 const action=(kind,label,locked)=>`<button data-arsenal="${kind}" data-model="${id}" ${locked?'disabled':''}>${label}</button>`;
 return `<article class="tech-node"><img class="register-art" src="assets/military.svg" alt=""><small>${m.year} · ${EQUIPMENT[m.category][0]}</small><h3>${esc(a.names?.[id]||m.name)}</h3>
 ${a.names?.[id]?'<small>'+m.name+'</small>':''}
 ${view==='models'?`${rows([['In service',stock(m)],['Last output',d.batches?.[id]||0],['On order',orders.reduce((n,o)=>n+o.amount,0)]])}
 ${orders.map(o=>'<p>'+PARTNERS[o.partner][0]+' · '+o.amount+' in '+o.remaining+' mo.</p>').join('')}
 ${state.date.year>=m.year&&suppliers.length?`<details><summary>Import · $1,000 each · 2 months</summary><form class="modelOrder" data-id="${id}"><select name="partner" aria-label="Supplier">${suppliers.map(([k,v])=>'<option value="'+k+'">'+v[0]+'</option>').join('')}</select><input aria-label="Units" type="number" name="qty" min="1" max="10000" value="1" required><button>Place order</button></form></details>`:''}
 ${owned?`<form id="renameModel"><input type="hidden" name="id" value="${id}"><input aria-label="Designation" name="name" maxlength="64" required value="${esc(a.names?.[id]||m.name)}"><button>Rename model</button></form>`:''}`:
 `<p><button data-path="${m.tech}">${tech} ↗</button> · ${owned?'Blueprint owned':'Blueprint required'}</p>
 ${view==='blueprints'?action('blueprint',owned?'Owned':'Develop · $600,000 · 18 mo.',owned||a.project||!ready):
 line?action('select',selected?'Selected for production':'Switch to this model',selected):action('line','Establish programme · $200,000',!owned||!ready)}
 ${view==='production'?'<p>'+d.plants.filter(p=>p.k===m.category&&!p.remaining&&p.enabled).length+' active factories · '+EQUIPMENT[m.category][2]+' units each / mo.</p>':''}`}
 </article>`;
 }).join('')}</div>`;
}

function techPage(){return institute(state,lab,money,esc)}
const photo=(key,cls='scene')=>'<img class="'+cls+'" loading="lazy" decoding="async" src="assets/photos/'+key+'.webp" alt="" title="AI reconstruction">';
const recipesPhoto=i=>i<15?'a'+i:i<31?'b'+(i-15):'d'+(i-31);
function logistics(){
 const r=ensureResources(state).resources, gaps=r.shortages||[],missing=state.market.report.filter(x=>x.need-x.used>.001);
 const stocks=state.industry.stocks,movement=r.report.concat(state.projectFreight||[]);
 const issues=[...new Set([...gaps.map(x=>x.g),...missing.map(x=>x.good)])];
 return `<h2>National logistics</h2><div class="railhead">${photo('a15')}<div><small>ROYAL FREIGHT SERVICE</small>
 <h3>${!state.turn?'Ready for dispatch':issues.length?'Shortages · '+issues.join(', '):'All material orders covered'}</h3>
 <p>Factories and towns use local stores first. Other provinces supply the difference automatically.</p></div></div>
 ${rows([['Household needs',report()?pct(report().needsCoverage):'Pending'],['Factory freight',qty(r.used||0)+' / '+qty(r.capacity??600)],['Backup imports',money(r.spent||0)+' / '+money(r.limit??Math.min(1200000,state.treasury*.01))],['Freight last month',money(report()?.freight||0)]])}
 ${issues.length?'<p>Check domestic production, freight capacity and import budget.</p><button data-a="build">Build</button> <button data-a="trade">Trade</button>':''}
 <details><summary>Supply policy</summary>
 <p>Backup imports cover traded factory inputs and household shortages up to 1% of cash per month, capped at $300,000. Construction uses domestic stock only. Surplus sales keep three months of household demand.</p>
 <button data-resource="backup">Backup imports · ${r.backup===false?'OFF':'ON'}</button>
 <button data-resource="trade">Sell surplus · ${r.autoTrade?'ON':'OFF'}</button></details>
 <details><summary>Dispatch log · ${movement.length} routes</summary>${movement.map(x=>`<p>${x.from} → ${x.to} · ${qty(x.amount)} ${x.g}</p>`).join('')||'No transfers needed'}</details>
 <details><summary>Automatic trade · ${r.trade.length}</summary>${r.trade.map(x=>`<p>${x.kind} · ${qty(x.amount)} ${x.g}</p>`).join('')||'No orders'}</details>
 <details><summary>National warehouse</summary>${rows(GOODS.filter(g=>g!=='electricity').map(g=>[g,qty(Object.values(stocks).reduce((n,x)=>n+x[g],0))]))}</details>
 <button data-a="chains">Production reference</button> <button data-a="manual">Manual shipment</button>`;
}

function panel(){
if(view==='studio')return studio(state,esc);
if(view==='security')return security(state,esc);
if(view==='notices')return '<h2>Royal dispatch ledger</h2><button data-clear="all">Clear all</button>'+((state.bulletins||[]).map(x=>`<p><button data-read="${x.id}" data-a="${x.view}">${when(x.date)} · ${esc(x.title)} ›</button></p>`).join('')||'<p>No outstanding reports</p>');

if(['capital','defence','formations'].includes(view))return strategyPage(state,view,money,rows,photo);
if(view==='goods')return logistics();
if(view==='resources'){const r=ensureResources(state).resources;return '<h2>Natural Resources & Logistics</h2><p>Fictional recoverable reserves · automatic industrial freight</p>'+Object.entries(r.reserves).map(([id,g])=>'<h3>'+PROVINCES.find(p=>p.id===id).name+'</h3>'+rows(Object.entries(g).map(([k,v])=>[k,qty(v)]))).join('')+'<button data-resource="survey" '+(r.explored?'disabled':'')+'>North Sea survey · $500,000</button><button data-a="goods">Automatic logistics</button>';}

const ps=ensureProjects(state).projects;
if(view==='projects')return '<h2>National Projects</h2><p>Development points: '+(state.development?.points||0)+'</p><div class="tech-tree">'+Object.entries(PROJECTS).map(([id,p])=>{const status=projectStatus(state,id),q=ps.queue.find(x=>x.id===id);return '<article class="tech-node"><small>'+p[1]+' · '+status+'</small><h3>'+p[0]+'</h3><p>'+money(p[4])+' · '+p[3]+' points · '+p[5]+' base months</p><p>Research: '+(TECH.find(t=>t[0]===p[2])?.[1]||'None')+'</p><p>Permanent benefit: '+(p[6]==='health'?'Reduced mortality':Math.round(p[7]*100)+'% '+p[6])+'</p>'+(q?'<p>'+q.remaining+' months remaining</p>':'')+'<button data-project="'+id+'" '+(status==='Available'?'':'disabled')+'>Authorize project</button></article>';}).join('')+'</div>';
if(view==='interactive'){const e=ps.event,p=e&&EVENTS[e.id];return '<h2>Royal Decisions</h2>'+(e?'<h3>'+p[0]+'</h3><p>Choose the government response.</p><button data-event="0">'+p[1]+' · '+money(p[3])+'</button><button data-event="1">'+p[2]+'</button>':'<p>No pending decisions.</p>')+'<h3>Decision archive</h3>'+ps.archive.map(x=>'<p>'+when(x.date)+' · '+EVENTS[x.id][x.choice+1]+'</p>').join('');}

const dev=ensureDevelopment(state).development;
if(view==='edicts')return '<h2>Government Edicts</h2>'+Object.entries(EDICTS).map(([k,[name,cost]])=>'<h3>'+name+'</h3><p>'+money(cost)+' monthly · '+({industry:'Industry output +10%',construction:'Construction time −15% before rounding; cost +10%',education:'Research speed +15%',health:'Lower mortality',housing:'Housing cost −10%',farm:'Farm output +15%',austerity:'Base public spending −10%'}[k])+'</p><button data-edict="'+k+'">'+(active(state,k)?'Deactivate':'Activate')+'</button>').join('');
if(view==='demographics')return '<h2>Population & Demographics</h2>'+rows([['Population',qty(state.population)],['Births last month',qty(dev.births)],['Deaths last month',qty(dev.deaths)],['Net migration',qty(dev.migration)],['Literacy',qty(dev.literacy)+'%'],['Life expectancy index (years)',qty(dev.life)],['Urban population',qty(state.urban.cities.reduce((a,c)=>a+c.population,0))],['Unemployment',qty(state.unemployment)+'%'],['Development points',qty(dev.points)]])+ '<button data-a="labour">Employment report</button>';
if(view==='newspaper')return '<h2>The Aurich Gazette</h2>'+photo('d14','register-art')+''+dev.events.map(e=>'<article><h3>'+when(e.date)+'</h3>'+e.headlines.map(h=>'<p>'+h+'</p>').join('')+'</article>').join('');
if(view==='milExports'){const d=ensureDefence(state).defence;return '<h2>Defence Surplus Exports</h2><p>Abstract international market. Reserve targets cannot be sold.</p><form id="milExport"><select name="equipment">'+Object.entries(EQUIPMENT).map(([k,v])=>'<option value="'+k+'">'+v[0]+' · surplus '+Math.max(0,d.stock[k]-v[1])+'</option>').join('')+'</select><input name="amount" type="number" min="1" step="1" required><button>Sell surplus</button></form>'+ (d.exports||[]).slice(-20).reverse().map(x=>'<p>'+when(x.date)+' · '+EQUIPMENT[x.k][0]+' · '+qty(x.amount)+' · '+money(x.revenue)+'</p>').join('');}

if(view==='dynasty'){const d=ensureLegacy(state).dynasty;return '<h2>Royal Household</h2>'+rows(d.members.map(m=>[m.name,m.role+' · '+age(m.born,state.date)+' years']))+'<form id="family"><select name="kind"><option value="marry">Royal marriage</option><option value="heir">Welcome heir</option></select><button>Confirm</button></form><h3>Royal houses</h3>'+rows(HOUSES)+'<p>Historical house names; fictional family events. Directory does not track constitutional changes.</p>';}
if(view==='personnel'){const s=ensureLegacy(state),p=s.personnel;return '<h2>Manpower & Academies</h2>'+rows([['Available manpower',qty(pool(s))],['Reserve',qty(p.reserve)],['Officers',qty(p.officers)],...Object.entries(p.active),['In training',p.training.reduce((a,b)=>a+b.count,0)]])+'<form id="personnel"><select name="kind"><option value="recruit">Recruit</option><option value="academy">Establish academy</option></select><select name="branch">'+Object.entries(ACADEMIES).map(([k,v])=>'<option value="'+k+'">'+k+' · '+v+'</option>').join('')+'</select><input name="count" type="number" min="1" value="100"><button>Confirm</button></form>'+rows(Object.entries(p.academies).map(([k,v])=>[k,v.remaining?v.remaining+' months':'Operational']))+'<p>Academy: $300,000; recruitment: $50 per person. Fictional balance values.</p>';}
if(view==='worldeconomy')return '<h2>World Economy</h2><p>Illustrative alternate-history GDP projections, not historical statistics.</p>'+rows([{name:'Frisia',gdp:state.annualGdp/4},...worldEconomies(state)].sort((a,b)=>b.gdp-a.gdp).map(x=>[x.name,money(x.gdp*4)]));
if(['models','blueprints','production'].includes(view))return inventory(view);


if(['defence','procurement','defenceindustry'].includes(view)){const d=ensureDefence(state).defence;const opts=Object.entries(EQUIPMENT).map(([k,v])=>`<option value="${k}">${v[0]}</option>`).join('');return '<h2>'+({defence:'Armed Forces',procurement:'Foreign Procurement',defenceindustry:'Defence Industry'}[view])+'</h2>'+photo('e12','register-art')+rows(Object.entries(EQUIPMENT).map(([k,v])=>[v[0],qty(d.stock[k])+' / '+qty(v[1])+' target']))+(view==='defenceindustry'?'<form id="milbuild"><select name="region">'+PROVINCES.map(p=>`<option value="${p.id}">${p.name} · ${land(state,p.id).used}/${land(state,p.id).max}</option>`).join('')+'</select><select name="equipment">'+opts+'</select><button>Build facility · $1m</button></form>'+d.plants.map(p=>'<p>'+EQUIPMENT[p.k][0]+' · '+(p.region||'oldenburg')+' · '+(p.remaining?p.remaining+' months':'Operational')+'</p>').join(''):view==='procurement'?'<form id="milbuy"><select name="equipment">'+opts+'</select><select name="partner">'+Object.entries(PARTNERS).map(([k,v])=>'<option value="'+k+'">'+v[0]+'</option>').join('')+'</select><input name="amount" type="number" min="1" max="10000" value="1" required><button>Order · $1,000 per abstract unit</button></form>'+d.orders.map(o=>'<p>'+EQUIPMENT[o.k][0]+' · '+o.amount+' · '+o.remaining+' months</p>').join(''):'<p>Readiness is stock coverage against fictional targets. Monthly consumption is abstract.</p>')+'<p class="note">Prototype balance values; not real equipment prices or manufacturing specifications.</p>';}

if(view==='research')return techPage();
const e=state.economy,r=report(),p=e.policy;
if(['relations','inbox','worldevents'].includes(view))return desk(state,view,when,money,esc);
if(view==='budget')return '<h2>Exchequer</h2>'+photo('e15','register-art')+''+rows([['Treasury',money(state.treasury)],['Enterprise dividends',money(state.economy?.last?.dividends||0)],['Outstanding debt',money(state.debt)],['Debt / annualized GDP',pct(state.debt/state.annualGdp)],['Annual borrowing rate',pct(p.interest)]])+ '<h3>Fiscal policy</h3><form id="fiscal"><label>Household income tax (%)<input name="income" type="number" min="5" max="35" step="1" value="'+Math.round(p.incomeTax*100)+'" required></label><label>Business income tax (%)<input name="business" type="number" min="5" max="35" step="1" value="'+Math.round(p.businessTax*100)+'" required></label><label>Ordinary public spending (% of baseline)<input name="spending" type="number" min="70" max="130" step="1" value="'+Math.round(p.spending*100)+'" required></label><button type="submit">Enact fiscal policy</button></form><h3>Last closed month</h3>'+(r?rows([['Income tax',money(r.incomeTax)],['Business tax',money(r.businessTax)],['Operating expenditure',money(r.operating)],['Debt interest',money(r.interest)],['Public investment',money(r.investment)],['Public freight',money(r.freight)],['Import payments',money(r.imports)],['Export receipts',money(r.exports)],['Net balance before financing',money(r.balance)],['Emergency borrowing',money(r.emergency)]]):'<p>Awaiting first monthly report.</p>')+'<h3>Current month commitments</h3>'+rows(Object.entries(e.pending).map(([k,v])=>[k,money(v)]))+'<h3>Debt management</h3><form id="finance"><label>Operation<select name="kind"><option value="borrow">Issue bonds</option><option value="repay">Repay principal</option></select></label><label>Amount (USD)<input name="amount" type="number" min="1" step="1" value="250000" required></label><button type="submit">Confirm financing</button></form><p class="note">Emergency borrowing covers treasury shortfalls; voluntary debt ceiling 150% of annualized GDP.</p>';
if(view==='trade')return '<h2>Foreign Trade Office</h2>'+photo('e13','register-art')+'<p>Public stock transactions. Exports sell at 90% of quoted import price.</p>'+rows([['Cumulative imports',money(state.market.importBill)],['Cumulative exports',money(state.market.exportBill||0)],['Last month trade balance',r?money(r.exports-r.imports):'Pending']])+ '<form id="tradeform"><label>Partner<select name="partner"><option value="">Open market</option>'+Object.entries(PARTNERS).filter(([id])=>!state.diplomacy.partners[id].embargo&&!(id==='ussr'&&state.date.year>=1992)).map(([id,[n]])=>'<option value="'+id+'">'+n+'</option>').join('')+'</select></label><label>Operation<select name="direction"><option value="import">Import</option><option value="export">Export</option></select></label><label>Province<select name="region">'+PROVINCES.map(x=>'<option value="'+x.id+'">'+x.name+'</option>').join('')+'</select></label><label>Commodity<select name="good">'+Object.keys(state.market.prices).map(g=>'<option>'+g+'</option>').join('')+'</select></label><label>Quantity (tonnes)<input name="qty" type="number" min="1" step="any" value="100" required></label><p id="tradequote" role="status"></p><button type="submit">Execute order</button></form>';
if(view==='labour')return '<h2>Labour & Welfare</h2>'+rows([['Population',qty(state.population)],['Labour force',qty(r?.workforce??state.population*.45)],['Employed',qty(r?.employed??Math.round(state.population*.45*(1-state.unemployment/100)))],['Unemployment',qty(state.unemployment)+'%'],['Tracked industrial jobs',r?qty(r.industrialJobs):'Pending'],['Needs fulfillment',r?pct(r.needsCoverage):'Pending'],['Purchasing power index',qty(r?.realWageIndex??100)]])+'<p class="note">Fixed nominal wage purchasing-power proxy. Employment is estimated from facility utilization and public works, plus a fixed residual workforce.</p><button data-a="people">Regional needs report</button><button data-a="urban">Urban services</button>';
if(view==='statistics')return '<h2>Economic History</h2>'+trend('nominal','Monthly nominal GDP',money)+trend('real','Monthly real GDP',money)+trend('index','Consumer price index',qty)+trend('employed','Employment',qty);

if(view==='urban')return '<h2>Urban Development</h2><p>Urban residents are a subset of national population. Select a city.</p>'+state.urban.cities.map(c=>`<button class="city-link" data-a="city:${c.id}">${c.name} · ${qty(c.population)}</button>`).join('')+'<h3>Public works</h3>'+ (state.urban.queue.map(p=>`<p>${state.urban.cities[p.id].name} · ${p.kind} · ${p.remaining} months</p>`).join('')||'No projects');
if(view.startsWith('city:')){const c=state.urban.cities[Number(view.slice(5))];return `<h2>${esc(c.name)}</h2>${district(state,c.region,money)}<div class="local-summary">${photo('c'+c.id)}<div><b>${qty(c.population)} residents</b><br>${esc(c.region)}<br>Workforce: ${qty(c.population*.45)} (est.)</div></div><button data-a="p:${c.region}">Province</button><h3>Public services</h3><div class="small-tiles">${Object.keys(SERVICES).map(k=>`<button class="build-tile" data-urban="${k}" data-city-id="${c.id}" title="Expand · ${money(SERVICES[k].cost)} · ${SERVICES[k].months} months">${photo('e'+Object.keys(SERVICES).indexOf(k))}<strong>${esc(k)}</strong><small>${Math.min(100,Math.round((c.services[k]||0)/c.population*100))}% · +</small></button>`).join('')}</div><details><summary>Active projects</summary>${state.urban.queue.filter(p=>p.id===c.id).map(p=>`<p>${p.kind} · ${p.remaining} months</p>`).join('')||'None'}</details>`;}

if(view==='build')return '<h2>Construction Office</h2>'+photo('d15','register-art')+'<label>Province <select id="build-region">'+PROVINCES.map(p=>`<option value="${p.id}">${p.name} · ${land(state,p.id).used}/${land(state,p.id).max}</option>`).join('')+'</select></label><p>Choose a facility to commission. Funds and materials are reserved immediately.</p><div class="build-grid">'+buildTiles('')+'</div><button data-a="queue">Construction queue</button>';
if(view==='queue')return schedule(state,esc);
if(view==='chains')return '<h2>Production Chains</h2>'+RECIPES.map(r=>`<details><summary>${r[0]}</summary><p>${goodsText(r[2])} → ${goodsText(r[3])}</p></details>`).join('');
if(view==='people')return '<h2>Population Needs</h2><p>Domestic stocks are distributed automatically across provinces each month. Imports remain optional for shortages.</p>'+PROVINCES.map(p=>`<details><summary>${p.name}</summary>${rows(state.market.report.filter(r=>r.region===p.id).map(r=>[r.good,Math.round(r.used/r.need*100)+'%']))}</details>`).join('')+'<p>Reports appear after the first month.</p>';

if(view==='market')return '<h2>Market & Population</h2>'+photo('e14','register-art')+'<p class="note">Monthly household demand · pilot quantities and prices</p>'+rows(Object.entries(state.market.prices).map(([g,p])=>[g,money(p)+'/t']))+'<h3>Needs fulfilled</h3>'+PROVINCES.map(p=>{const r=state.market.report.filter(x=>x.region===p.id);return `<details><summary>${p.name}</summary>${r.length?rows(r.map(x=>[x.good,Math.round(x.used/x.need*100)+'%'])):'Awaiting first month'}</details>`}).join('')+'<h3>Public imports</h3><form id="imports"><label>Province<select name="region">'+PROVINCES.map(p=>`<option value="${p.id}">${p.name} · ${land(state,p.id).used}/${land(state,p.id).max}</option>`).join('')+'</select></label><label>Commodity<select name="good">'+Object.keys(state.market.prices).map(g=>`<option>${g}</option>`).join('')+'</select></label><label>Tonnes<input name="qty" type="number" min="1" value="100" required></label><button>Purchase from abroad</button></form><p>Import spending: '+money(state.market.importBill)+'</p>';

if(view==='industry')return register();
if(view==='facilities')return plantRegister(state,plantFilters,grouped,category,p=>{const r=state.industry.report.find(r=>r.id===p.id),recipe=RECIPES[p.recipe??p.id];return `<details><summary>${esc(p.name)} · ${!p.enabled?'Paused':r?Math.round(r.rate*100)+'%':'Pending'}</summary><p>${esc(state.companyNames?.[companyKey(p)]||companyKey(p))} · ${p.region}</p><p>Inputs: ${goodsText(recipe[2])}</p><p>Outputs: ${goodsText(recipe[3])}</p>${r?`<p>Last output: ${goodsText(r.produced)}</p>`:''}<button data-plant="${p.id}">${p.enabled?'Suspend':'Resume'} production</button></details>`});
if(view==='manual')return '<button data-a="goods">Logistics</button><h2>Goods & Warehouses</h2><p class="note">Shipments arrive at month end. Freight: USD 3 per quantity unit. Electricity uses a national grid.</p><form id="transfer"><label>From<select name="from">'+PROVINCES.map(p=>`<option value="${p.id}">${p.name} · ${land(state,p.id).used}/${land(state,p.id).max}</option>`).join('')+'</select></label><label>To<select name="to">'+PROVINCES.map(p=>`<option value="${p.id}">${p.name} · ${land(state,p.id).used}/${land(state,p.id).max}</option>`).join('')+'</select></label><label>Good<select name="good">'+GOODS.filter(g=>g!=='electricity').map(g=>`<option>${g}</option>`).join('')+'</select></label><label>Quantity<input name="qty" type="number" min="1" step="any" required value="10"></label><button type="submit">Dispatch shipment</button></form>'+PROVINCES.map(p=>`<details><summary>${p.name}</summary>${stockTable(p.id)}</details>`).join('');

if(view.startsWith('p:')){const p=PROVINCES.find(p=>p.id===view.slice(2)),r=regionStats(state,p.id);return `<h2>${p.name}</h2>${district(state,p.id,money)}${photo("c"+(10+PROVINCES.indexOf(p)),"province-photo")}${rows([['Population',qty(r.population)],['GDP (est.)',money(r.gdp)],['Employment (est.)',qty(r.employed)],['Needs',r.coverage===null?'Pending':pct(r.coverage)]])}<div class="small-tiles">${r.cities.map(c=>`<button class="build-tile" data-a="city:${c.id}">${photo('c'+c.id)}<strong>${esc(c.name)}</strong><small>${qty(c.population)}</small></button>`).join('')}</div><details><summary>Existing facilities · ${r.plants.length}</summary>${r.plants.map(x=>`<p>${esc(x.name)} · ${x.enabled?'Active':'Paused'}</p>`).join('')}</details><details open><summary>Build facilities</summary><div class="build-grid">${buildTiles(p.id)}</div></details><details><summary>Warehouse</summary>${stockTable(p.id)}</details><details><summary>Construction queue</summary>${state.works.queue.filter(x=>x.region===p.id).map(x=>`<p>${RECIPES[x.recipe][0]} · ${x.remaining} months</p>`).join('')||'None'}</details>`;}
if(view==='office')return `<h2>Royal Office</h2><div class="seal">♛</div>`+rows([['Monarch',state.monarch.name],['Dynasty',state.monarch.dynasty],['Age',age(state.monarch.born,state.date)],['Capital',state.capital],['Turn',state.turn]])+'<h3>Chronicle</h3>'+(state.history.slice(-12).reverse().map(h=>`<p>${when(h.date)}: treasury ${money(h.treasury)}</p>`).join('')||'<p>The reign has just begun.</p>');
if(view==='economy')return '<h2>National Accounts</h2>'+rows([['Annualized nominal GDP',money(state.annualGdp)],['Monthly nominal GDP',money(monthlyGdp(state))],['Monthly real GDP (1946 prices)',money(e.realMonthly)],['GDP per capita (annualized)',money(state.annualGdp/state.population)],['Treasury',money(state.treasury)],['Inflation (12 months)',qty(state.inflation)+'%'],['Consumer price index',qty(e.priceIndex)]])+ '<h3>Monthly value added</h3>'+(r?rows([['Tracked industrial value added',money(r.pilotNominal)],['Other economy (fixed baseline)',money(r.otherOutput)],['Public construction value added',money(r.construction)],['Additional public services',money(r.services)]]):'<p>Awaiting first monthly report.</p>')+'<button data-a="budget">Budget & taxation</button><button data-a="statistics">Economic history</button><p class="note">GDP is an annualized monthly run rate, not completed annual GDP. Residual economy held fixed while detailed industry remains a pilot.</p>';
if(view==='dispatches')return '<h2>Official Dispatches</h2>'+DISPATCHES.map(d=>{const c=state.decisions[d.id];return `<details data-d="${d.id}"><summary>${d.title}${c?' ✓':''}</summary><p>${d.body}</p>${c?`<p><b>Recorded:</b> ${d.options[c.choice]}</p>`:d.options.map((o,i)=>`<button data-choice="${i}">${o}</button>`).join('')}</details>`}).join('');
const g=state.government||newGovernment();return '<h2>Royal Council</h2>'+photo('c15','register-art')+''+rows([['Royal approval',state.approval+'%'],['Stability',state.stability+'%'],['Parliamentary support',g.support+'%']])+'<h3>National direction</h3>'+Object.entries(DIRECTIONS).map(([id,d])=>'<p>'+d+'</p><button data-direction="'+id+'" '+(g.direction===id||state.turn-g.changedTurn<6?'disabled':'')+'>'+(g.direction===id?'Active':'Adopt direction')+'</button>').join('')+'<p>Direction affects monthly approval based on reconstruction, employment, needs or trade. Change every six months.</p>';}
function paintMap(){
 const values=mapValues(state,mapMode),max=Math.max(1,...values.map(x=>x.value));
 const units={Economy:'Active facilities',Population:'Residents',Infrastructure:'Service capacity',Resources:'Reserves',Trade:'Freight volume'};
 const thematic=!!units[mapMode], m=$('#map');
 m.setAttribute('aria-label',mapMode+' map of Frisia');
 m.dataset.mode=mapMode;
 const id=view.startsWith('city:')?state.urban.cities[+view.slice(5)].region:view.slice(2);
 const local=root.classList.contains('local-card');
 m.querySelectorAll('.province').forEach((el,i)=>{
  const v=values[i];
  el.classList.toggle('sel',local&&id===v.id);
  el.style.fill=thematic?mapColor(v.value,max):['#d2ad72','#a2b995','#d19b79','#9ab8bd','#d3be85'][i];
  el.querySelector('title').textContent=v.label;
  m.querySelectorAll('.metric')[i].textContent=thematic?short(v.value):'';
 });
 m.querySelectorAll('.city').forEach((el,i)=>el.classList.toggle('selected',local&&view==='city:'+i));
 $('#maplegend').textContent=units[mapMode]||'★ Aurich   ·   Royal capital';
 $('#tip').hidden=true;
}
function windowTabs(){const items=groups.find(([,list])=>list.some(([id])=>id===view))?.[1];return items&&items.length>1?'<div class="wtabs">'+items.map(([a,l])=>`<button data-a="${a}" class="${a===view?'on':''}">${l}</button>`).join('')+'</div>':'';}
function alerts(){const open=DISPATCHES.filter(d=>!state.decisions[d.id]).length;return [
state.resources?.shortages?.length&&['goods','⚠','Factory inputs short'],
open&&['dispatches','✉',open+' dispatch(es) await a decision'],
!state.research?.active&&['research','⌬','No research project is running'],
!state.works?.queue?.length&&['build','⚒','Nothing is under construction'],
state.unemployment>10&&['labour','♟','Unemployment is above 10%'],
state.stability<50&&['cabinet','⚖','Stability is below 50'],
state.approval<50&&['cabinet','♛','Approval is below 50']].filter(Boolean);}
const short=n=>new Intl.NumberFormat('en',{notation:'compact',maximumFractionDigits:2}).format(n);
let previous=null,wide=false;
function topStats(){return [['Date','Date',when(state.date),'Current month'],['Treasury','Treasury','treasury','Money available to the Crown'],['GDP','GDP / year','annualGdp','Annualized gross domestic product'],['Debt','Debt','debt','National debt'],['Population','People','population','Total population'],['Unemployment','Jobless','unemployment','Unemployment rate'],['Inflation','Inflation','inflation','Price inflation'],['Stability','Stability','stability','National stability'],['Approval','Approval','approval','Royal approval']].map(([k,label,key,tip])=>{
let value=key,delta='';if(k!=='Date'){const n=state[key],isMoney=['Treasury','GDP','Debt'].includes(k),pct=['Unemployment','Inflation'].includes(k);value=isMoney?'$'+short(n/4):k==='Population'?short(n):n+(pct?'%':'');
const d=previous?n-previous[key]:0;if(Math.abs(d)>1e-9){const good=['Debt','Unemployment','Inflation'].includes(k)?d<0:d>0;delta=`<i class="${good?'up':'down'}">${d>0?'▲':'▼'}</i>`;}tip+=': '+(isMoney?money(n):qty(n)+(pct?'%':''));}
return `<div data-k="${k}" title="${tip}"><small>${label}</small><b>${value}${delta}</b></div>`;}).join('');}
let lastView='';
function render(){
const context=root.classList.contains('map-only')?'map':view;
if(context!==lastView){$('#panel').scrollTop=0;lastView=context;}

$('#stats').innerHTML=`<button class="royal-flag" data-a="royal" aria-label="Royal menu" aria-expanded="${royalOpen}">${flag}<span>FRISIA</span></button>`+topStats()+'<div class="top-actions"><button data-a="notices" title="Completion reports">♢ '+(state.bulletins?.length||0)+'</button><button data-a="dispatches"  title="Dispatches">✉ '+DISPATCHES.filter(d=>!state.decisions[d.id]).length+'</button><button data-a="save" title="Save campaign">▣</button></div>';
root.classList.toggle('full-page',(fullPages.has(view)||["projects","interactive"].includes(view))&&!root.classList.contains('map-only'));
root.classList.toggle('local-card',!root.classList.contains('map-only')&&(view.startsWith('p:')||view.startsWith('city:')));
paintMap();$('#royalmenu').hidden=!royalOpen;$('#royalprofile').innerHTML=royalOpen?royalProfile():'';$('#outliner').innerHTML=outliner();
$('#subnav').innerHTML=(root.classList.contains('map-only')||root.classList.contains('local-card'))?MODES.filter(m=>m!=='Military').map(m=>`<button data-mode="${m}" class="${m===mapMode?'on':''}"><span class="round-icon" aria-hidden="true">${({Political:"◇",Economy:"¤",Infrastructure:"↔",Resources:"◆",Population:"♟",Military:"⚔",Trade:"⇄"})[m]}</span><span>${m}</span></button>`).join(''):(groups.find(([n])=>n===activeGroup)?.[1]||[]).map(([a,l])=>`<button data-a="${a}" class="${view===a?'on':''}"><span class="round-icon" aria-hidden="true">${({economy:"¤",budget:"▤",market:"⇄",build:"▦",research:"⌬",models:"⚔"})[a]||"◇"}</span><span>${l}</span></button>`).join('');
if(!root.classList.contains('map-only')&&!root.classList.contains('local-card'))$('#subnav').innerHTML='<button data-a="map">‹ Map</button><button data-a="goods">Logistics</button><button data-a="queue">Queue</button><button data-a="research">Research</button>';
root.classList.toggle('institute',view==='research'&&!root.classList.contains('map-only'));
$('#panel').innerHTML='<button class="close-panel" data-a="map" aria-label="Return to map" title="Close (Esc)">✕</button><button class="widen" title="Widen or narrow window" aria-label="Widen or narrow window">⤢</button>'+windowTabs()+'<input class="find" type="search" placeholder="Search this window…" aria-label="Search this window">'+panel();
if($('#studio'))estimate(state,$('#studio'),money);
root.classList.toggle('wide',wide);
if(buildRegion&&$('#build-region'))$('#build-region').value=buildRegion;const head=$('#panel h2');
if(head)$('#panel .widen').after(head);
$('#panel .find').hidden=!['industry','facilities','chains','goods','manual','models','production','blueprints','build','newspaper','urban'].includes(view);
const selected=$('#panel .wtabs .on');
const activeField=$('.labTabs [aria-pressed=true]');
if(activeField)activeField.parentElement.scrollLeft=activeField.offsetLeft-activeField.parentElement.offsetLeft-10;
if(selected)selected.parentElement.scrollLeft=selected.offsetLeft-55;
const picked=$('.labList [aria-pressed=true]');
if(picked)picked.parentElement.scrollLeft=picked.offsetLeft-5;
if(picked&&picked.parentElement.scrollHeight>picked.parentElement.clientHeight)picked.parentElement.scrollTop=picked.offsetTop-picked.parentElement.offsetTop-20;

$('#paper').dataset.ready='';
$('#panel .widen').onclick=()=>{wide=!wide;root.classList.toggle('wide',wide);};
$('#panel .find').oninput=e=>{const q=e.target.value.toLowerCase();root.querySelectorAll('#panel .tech-node,#panel .build-tile,#panel details,#panel>p:not(.note)').forEach(x=>x.hidden=!!q&&!x.textContent.toLowerCase().includes(q));if(q)root.querySelectorAll('#panel details:not([hidden])').forEach(d=>d.open=true);};
$('#alerts').innerHTML=alerts().map(([a,i,t])=>`<button data-a="${a}" title="${t}" aria-label="${t}">${i}</button>`).join('');root.querySelectorAll('nav button').forEach(b=>b.classList.toggle('on',b.dataset.group===activeGroup&&!root.classList.contains('map-only')||b.dataset.a==='map'&&root.classList.contains('map-only')));updateQuote();
$('#paper').innerHTML=`<details><summary>♛ &nbsp; Royal journal</summary><h3>The Aurich Gazette</h3><small>${when(state.date)}</small><p>${state.turn?(state.development?.events[0]?.headlines[0]||'Monthly report published.'):'King Theodor I begins his reign as the nation turns to rebuilding.'}</p><small>${DISPATCHES.filter(d=>!state.decisions[d.id]).length} dispatch(es) await His Majesty.</small>`+journal()+'</details>';}
function journal(){const goals=[['Put people to work (jobless ≤ 8%)',8/state.unemployment],['Steady the realm (stability 75)',state.stability/75],['Win the people (approval 85)',state.approval/85],['Modernise (3 technologies)',(state.research?.completed?.length||0)/3],['Lighten the debt (below $150M)',150e6/(state.debt/4||1)]];
const change=previous?'<details open><summary>This month</summary>'+[['Treasury','treasury',1],['GDP','annualGdp',1],['Debt','debt',1],['Jobless','unemployment'],['Approval','approval']].map(([l,k,m])=>{const d=state[k]-previous[k];return `<p>${l}<span>${d>0?'+':d<0?'−':''}${m?'$'+short(Math.abs(d)/4):qty(Math.abs(d))}</span></p>`;}).join('')+'</details>':'';
return change+'<details open><summary>Royal journal</summary>'+goals.map(([t,v])=>`<label>${v>=1?'✔ ':''}${t}<progress max="1" value="${Math.min(1,v)}"></progress></label>`).join('')+'</details>';}
function updateQuote(){const form=$('#tradeform');if(!form)return;const f=new FormData(form),price=state.market.prices[f.get('good')]*(f.get('direction')==='export'?.9*(2-tradeFactor(state,f.get('partner'))):tradeFactor(state,f.get('partner'))),amount=Number(f.get('qty'));$('#tradequote').textContent=money(price)+' / tonne · Total '+money(Math.max(0,amount||0)*price);}
root.addEventListener('input',e=>{if(e.target.id==='build-region')buildRegion=e.target.value;if(e.target.closest('#tradeform'))updateQuote();});
root.addEventListener('input',e=>{
 if(e.target.id!=='techQuery'||e.isComposing)return;
 lab.q=e.target.value;lab.id='';
 const temp=document.createElement('template');temp.innerHTML=techPage();
 const old=$('.lab'),fresh=temp.content.querySelector('.lab');
 old.querySelector('.labTabs').replaceWith(fresh.querySelector('.labTabs'));
 old.lastElementChild.replaceWith(fresh.lastElementChild);
});
root.addEventListener('change',e=>{
 if(e.target.id==='techStatus'){lab.filter=e.target.value;lab.id='';render();$('#techStatus').focus({preventScroll:true});return}
 if(['plantMode','plantRegion'].includes(e.target.id)){
 plantFilters[e.target.id==='plantMode'?'mode':'region']=e.target.value;render();return}
 if(e.target.closest('#studio'))estimate(state,$('#studio'),money);if(e.target.id==='build-region')buildRegion=e.target.value;if(e.target.closest('#tradeform'))updateQuote();});
const draw=()=>$('#map').setAttribute('viewBox',box.join(' '));
function zoom(f){const [x,y,w,h]=box,nw=Math.min(1600,Math.max(120,w*f)),k=nw/w;box=[x+(w-nw)/2,y+(h-h*k)/2,nw,h*k];draw();}
function gestures(){const m=$('#map'),pts=new Map();let moved=0;
m.onpointerdown=e=>{if(!pts.size)moved=0;pts.set(e.pointerId,e);};
m.onpointermove=e=>{const a=pts.get(e.pointerId);if(!a)return;const other=[...pts.values()].find(p=>p.pointerId!==e.pointerId);
if(other){const d=p=>Math.hypot(p.clientX-other.clientX,p.clientY-other.clientY);moved=9;if(d(e))zoom(d(a)/d(e));}
else{const k=1/m.getScreenCTM().a,dx=e.clientX-a.clientX,dy=e.clientY-a.clientY;moved+=Math.abs(dx)+Math.abs(dy);box[0]=Math.min(450,Math.max(-300,box[0]-dx*k));box[1]=Math.min(480,Math.max(-300,box[1]-dy*k));draw();}
pts.set(e.pointerId,e);};
m.onpointerup=m.onpointercancel=m.onpointerleave=e=>pts.delete(e.pointerId);
m.onwheel=e=>{e.preventDefault();zoom(e.deltaY>0?1.15:.87);};
const pick=e=>{
if(e.type==='click'&&moved>6)return;
royalOpen=false;
if(e.target.closest('.foreign')){root.querySelector('[data-group=Diplomacy]').click();return;}
if(!e.target.closest('[data-city],[data-p]')){root.querySelector('nav [data-a=map]').click();return;}
const city=e.target.closest('[data-city]');if(city&&!(e.type==='click'&&moved>6)){view='city:'+city.dataset.city;root.classList.remove('map-only');root.classList.add('show');render();return;}const p=e.target.dataset.p;if(!p||(e.type==='click'&&moved>6))return;m.querySelectorAll('.province').forEach(x=>x.classList.toggle('sel',x.dataset.p===p));root.classList.remove('map-only');view='p:'+p;root.classList.add('show');render();};
m.onclick=pick;m.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();pick(e)};};}
function start(s){lab=resetLab();plantFilters={region:'',mode:''};previous=null;wide=false;showLocked=false;buildRegion='';state=ensureResearch(ensureDiplomacy(ensureEconomy({...s,industry:s.industry||newIndustry(),market:s.market||newMarket(),works:s.works||newWorks(),urban:s.urban||newUrban(s.population)})));view='cabinet';mapMode='Political';box=[0,0,500,540];dirty=false;menu.hidden=true;root.hidden=false;root.className='map-only';royalOpen=false;activeGroup='Economy';
root.innerHTML=`<header id="stats"></header>
<nav aria-label="Ministries"><button data-a="map" title="Return to map">◇ <span>Map</span></button>${groups.map(([name])=>`<button data-group="${name}">${NAV_ICONS[NAV.findIndex(([n])=>n===name)]} <span>${name==='Population'?'Society':name}</span></button>`).join('')}</nav>
<div id="royalmenu" hidden><div id="royalprofile"></div>${royalGroups.map(([n,items])=>`<section><h3>${n}</h3>${items.map(([a,l])=>`<button data-a="${a}">${l}</button>`).join('')}</section>`).join('')}<section><h3>System</h3><button data-a="save">Save</button><button data-a="exit">Save & Exit</button></section></div>
<section id="stage">${map()}<div class="zoom"><button data-a="in" aria-label="Zoom in">+</button><button data-a="out" aria-label="Zoom out">−</button><button id="home" title="Reset view" aria-label="Reset view">⌂</button><button id="layers" title="Show or hide labels, rail and rivers" aria-label="Toggle map details">☰</button></div><div id="tip" hidden></div><div id="alerts" aria-label="Alerts"></div><article id="paper"></article><div id="maplegend" role="status"></div></section>
<aside id="outliner" aria-label="National outliner"></aside><aside id="panel"></aside>
<footer><div id="subnav"></div><span id="status" role="status"></span><button data-a="end">End Month ▸</button></footer>`;
root.querySelectorAll('.navgroup').forEach(d=>d.addEventListener('toggle',()=>{if(d.open)root.querySelectorAll('.navgroup').forEach(other=>{if(other!==d)other.open=false;});}));
root.onkeydown=null;document.onkeydown=e=>{if(e.key==='Escape'&&!root.hidden){if(royalOpen){royalOpen=false;render()}else root.querySelector('nav [data-a=map]').click()}};
gestures();draw();render();
$('#home').onclick=()=>{box=[0,0,500,540];draw();};
$('#layers').onclick=()=>$('#stage').classList.toggle('clean');
const tip=$('#tip'),m=$('#map');m.addEventListener('pointermove',e=>{const id=e.target.dataset?.p;if(!id||e.buttons||e.pointerType==='touch'){tip.hidden=true;return;}const r=regionStats(state,id),box2=$('#stage').getBoundingClientRect();tip.innerHTML=`<b>${PROVINCES.find(x=>x.id===id).name}</b>Population ${qty(r.population)}<br>GDP ${money(r.gdp)}<br>Employed ${qty(r.employed)}`;tip.hidden=false;tip.style.left=Math.min(e.clientX-box2.left+14,box2.width-180)+'px';tip.style.top=Math.min(e.clientY-box2.top+14,box2.height-90)+'px';});
m.addEventListener('pointerleave',()=>tip.hidden=true);}
async function persist(){try{await save(state);dirty=false;cont.disabled=false;$('#status').textContent='Saved';return true;}catch{alert('The campaign could not be saved.');return false;}}
root.onclick=async e=>{if(e.target.closest('.navgroup summary')&&root.classList.contains('nav-compact')){root.classList.remove('nav-compact');root.querySelector('[data-a=navtoggle]').setAttribute('aria-expanded','true');}const b=e.target.closest('button');if(!b||busy)return;if(b.dataset.goal){state={...state,research:{...state.research,goal:b.dataset.goal==='clear'?null:b.dataset.goal}};dirty=true;render();return}
if(b.dataset.path||b.dataset.node||b.dataset.field||b.dataset.lab){
 const path=b.dataset.path,el=$('.labList'),scroll=el?.scrollTop||0,left=el?.scrollLeft||0;
 if(path){
 const t=TECH.find(t=>t[0]===path);if(!t)return;royalOpen=false;
 lab={...resetLab(),branch:t[2],id:path};view='research';activeGroup='Research';root.classList.remove('map-only');root.classList.add('show');
 }else if(b.dataset.field){lab.branch=b.dataset.field;lab.id='';lab.q=''}
 else if(b.dataset.node)lab.id=b.dataset.node;
 else lab=resetLab();
 render();
 const list=$('.labList'),selected=$('.labList [aria-pressed=true]');
 if(list&&b.dataset.node){list.scrollTop=scroll;list.scrollLeft=left}
 if(path&&selected)list.scrollTop=selected.offsetTop-list.offsetTop-20;
 if(selected&&b.dataset.node)selected.focus({preventScroll:true});
 if(path||b.dataset.node)$('#panel').scrollTop=0;
 return}
if(b.dataset.letter){try{state=reply(state,b.dataset.letter,Number(b.dataset.option));dirty=true;render()}catch(err){alert(err.message)}return}
if(b.dataset.read){state={...state,bulletins:state.bulletins.filter(x=>x.id!==b.dataset.read)};dirty=true}
if(b.dataset.expand||b.dataset.clear||b.dataset.pattern!=null||b.dataset.talk){
 try{
 if(b.dataset.expand&&!confirm(b.textContent+'?'))return;
 state=b.dataset.expand?expand(state,b.dataset.expand):b.dataset.clear?{...state,bulletins:[]}:b.dataset.talk?negotiate(state):selectPattern(state,+b.dataset.pattern);
 dirty=true;render();
 }catch(err){alert(err.message)}return}
if(b.dataset.strategy){try{if(["buyFirm","release","campaign"].includes(b.dataset.strategy)&&!confirm(b.textContent+"?"))return;const pos=$("#panel").scrollTop;state=policy(state,b.dataset.strategy,b.dataset.v);dirty=true;render();$("#panel").scrollTop=pos}catch(err){alert(err.message)}return}const {a,choice}=b.dataset;if(royalOpen&&a!=='royal'&&a!=='save'){royalOpen=false;$('#royalmenu').hidden=true;$('.royal-flag').setAttribute('aria-expanded','false');}if(b.dataset.filter){showLocked=!showLocked;render();return;}if(b.dataset.buildTile!==undefined){const i=Number(b.dataset.buildTile),region=b.dataset.region||$("#build-region")?.value;if(!region)return; try{const next=build(state,i,region);if(!confirm("Commission "+RECIPES[i][0]+" · "+money(state.treasury-next.treasury)+" including freight?"))return;state=next;dirty=true;render();$("#status").textContent="Construction commissioned";}catch(err){alert(err.message);}return;}if(b.dataset.mode){mapMode=b.dataset.mode;render();return;} if(b.dataset.resource){try{state=resourceAction(state,b.dataset.resource);dirty=true;render();}catch(e){alert(e.message);}return;}
if(a==='royal'){royalOpen=!royalOpen;$('#royalmenu').hidden=!royalOpen;$('#royalprofile').innerHTML=royalOpen?royalProfile():'';b.setAttribute('aria-expanded',String(royalOpen));return;}
if(b.dataset.group){activeGroup=b.dataset.group;royalOpen=false;view=activeGroup==='Buildings'?'build':groups.find(([n])=>n===activeGroup)[1][0][0];root.classList.remove('map-only');render();return;}
if(a&&a!=='save')royalOpen=false;
if(a==='navtoggle'){const compact=root.classList.toggle('nav-compact');b.setAttribute('aria-expanded',String(!compact));if(compact)root.querySelectorAll('.navgroup').forEach(d=>d.open=false);}
else if(b.dataset.project||b.dataset.event!==undefined){try{state=b.dataset.project?startProject(state,b.dataset.project):respondEvent(state,Number(b.dataset.event));dirty=true;render();}catch(err){alert(err.message);}}
else if(b.dataset.firm){state=payout(state,b.dataset.firm,Number(b.dataset.rate));dirty=true;render();}
else if(b.dataset.arsenal){try{state=arsenalAction(state,b.dataset.arsenal,Number(b.dataset.model));dirty=true;render();}catch(err){alert(err.message);}}
else if(b.dataset.edict){state=toggleEdict(state,b.dataset.edict);dirty=true;render();}

else if(b.dataset.research){try{state=startResearch(state,b.dataset.research);lab={...resetLab(),branch:TECH.find(t=>t[0]===b.dataset.research)[2],id:b.dataset.research};dirty=true;render();}catch(err){alert(err.message);}}
else if(b.dataset.dip){if(b.dataset.dip==='embargo'&&!confirm('Cancel existing agreements and impose an embargo?'))return;try{state=diplomaticAction(state,b.dataset.partner,b.dataset.dip);dirty=true;render();}catch(err){alert(err.message);}}
else if(b.dataset.direction){try{state=chooseDirection(state,b.dataset.direction);dirty=true;render();}catch(err){alert(err.message);}}
else if(b.dataset.urban){try{const next=urbanBuild(state,Number(b.dataset.cityId),b.dataset.urban);if(!confirm("Expand "+b.dataset.urban+" · "+money(state.treasury-next.treasury)+" including freight?"))return;state=next;dirty=true;render();}catch(err){alert(err.message);}}
else if(b.dataset.plant!==undefined){const p=state.industry.plants.find(p=>p.id===+b.dataset.plant);p.enabled=!p.enabled;dirty=true;render();}
else if(choice!==undefined){state=decide(state,b.closest('[data-d]').dataset.d,+choice);dirty=true;render();}
else if(a==='end'){busy=true;b.disabled=true;previous=state;state=endMonth(state,state.turn);dirty=true;render();
const fresh=state.bulletins.filter(x=>x.id.startsWith(state.turn+'-'));
toast?.remove();
if(fresh.length){
 const t=toast=document.createElement('button');t.className='herald';t.dataset.a='notices';t.setAttribute('role','status');
 t.textContent='◆ '+fresh[0].title+(fresh.length>1?'  +'+(fresh.length-1):'')+' ›';
 root.append(t);t.addEventListener('click',()=>t.remove());setTimeout(()=>t.remove(),6500);
}
$('#status').textContent=when(state.date);await persist();busy=false;b.disabled=false;}
else if(a==='in'||a==='out')zoom(a==='in'?.8:1.25);
else if(a==='save')await persist();
else if(a==='exit'){if(await persist()){root.hidden=true;menu.hidden=false;}}
else if(a==='map'){view='cabinet';wide=false;root.classList.remove('show','full-page');root.classList.add('map-only');render();}
else if(a){const g=groups.find(([n,items])=>items.some(([id])=>id===a));if(g)activeGroup=g[0];root.classList.remove('map-only');view=a;root.classList.add('show');render();}};
root.addEventListener('submit',e=>{if(busy){e.preventDefault();return;}if(e.target.id==='studio'){
 e.preventDefault();const f=new FormData(e.target);
 try{state=design(state,+f.get('base'),+f.get('size'),+f.get('role'),f.get('designation'));dirty=true;render()}catch(err){alert(err.message)}return;
}if(e.target.matches('.modelOrder')){
 e.preventDefault();const f=new FormData(e.target),id=Number(e.target.dataset.id);
 try{state=defenceAction(state,'buy',CATALOG[id].category,f.get('partner'),Number(f.get('qty')),id);dirty=true;render()}catch(err){alert(err.message)}
 return;
}if(['renameCompany','renameModel'].includes(e.target.id)){e.preventDefault();const f=new FormData(e.target);try{state=rename(state,e.target.id==='renameCompany'?'company':'model',f.get('id'),f.get('name'));dirty=true;render();}catch(err){alert(err.message);}return;}if(e.target.id==='milExport'){e.preventDefault();const f=new FormData(e.target);try{state=defenceExport(state,f.get('equipment'),Number(f.get('amount')));dirty=true;render();}catch(err){alert(err.message);}return;}if(['family','personnel'].includes(e.target.id)){e.preventDefault();const f=new FormData(e.target);try{state=e.target.id==='family'?familyAction(state,f.get('kind')):personnelAction(state,f.get('kind'),f.get('branch'),Number(f.get('count')));dirty=true;render();}catch(err){alert(err.message);}return;}if(["milbuild","milbuy"].includes(e.target.id)){e.preventDefault();const f=new FormData(e.target);try{state=defenceAction(state,e.target.id==="milbuild"?"build":"buy",f.get("equipment"),f.get("partner"),Number(f.get("amount")),undefined,f.get('region'));dirty=true;render();}catch(err){alert(err.message);}return;}if(['fiscal','finance','tradeform'].includes(e.target.id)){e.preventDefault();const f=new FormData(e.target);try{if(e.target.id==='fiscal')state=setPolicy(state,Number(f.get('income'))/100,Number(f.get('business'))/100,Number(f.get('spending'))/100);else if(e.target.id==='finance')state=finance(state,f.get('kind'),Number(f.get('amount'))*4);else state=(f.get('direction')==='export'?exportGoods:importGoods)(state,f.get('region'),f.get('good'),Number(f.get('qty')),f.get('partner'));dirty=true;render();$('#status').textContent='Order recorded';}catch(err){alert(err.message);}return;}if(e.target.id==='build'){e.preventDefault();const f=new FormData(e.target);try{state=build(state,Number(f.get('recipe')),f.get('region'));dirty=true;view='queue';render();}catch(err){alert(err.message);}return;}if(e.target.id==='imports'){e.preventDefault();const f=new FormData(e.target);try{state=importGoods(state,f.get('region'),f.get('good'),Number(f.get('qty')));dirty=true;render();}catch(err){alert(err.message);}return;}if(e.target.id!=='transfer')return;e.preventDefault();const f=new FormData(e.target);try{state=ship(state,f.get('from'),f.get('to'),f.get('good'),Number(f.get('qty')));dirty=true;render();$('#status').textContent='Shipment dispatched';}catch(err){alert(err.message);}});
addEventListener('beforeunload',e=>{if(dirty&&!root.hidden)e.preventDefault();});
$('#newGame').onclick=async()=>{let old;try{old=await load();}catch{}
if(old&&!confirm('A saved campaign exists. Start anew and overwrite it?'))return;
start(newState());await persist();};
cont.onclick=async()=>{try{const r=await load();if(!validate(r))throw 0;start(r.state);}catch{cont.disabled=true;alert('The saved campaign is missing or invalid.');}};
load().then(r=>{cont.disabled=!validate(r);if(r&&cont.disabled)cont.title='Saved data is invalid';}).catch(()=>cont.title='Storage unavailable');
