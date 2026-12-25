import {TECH,BRANCHES,requirement} from '../data/technology.js';
import {RECIPES} from '../data/industry.js';
import {SERVICES} from '../engine/urban.js';
import {PROJECTS} from '../engine/projects.js';
import {CATALOG} from '../engine/arsenal.js';
import {researchStatus,researchCost} from '../engine/research.js';
import {adminBonus} from '../engine/regional.js';
import {constructionBonus} from '../engine/development.js';
import {productivity} from '../engine/research.js';
const node=new Map(TECH.map(t=>[t[0],t]));
const symbols={'Available':'◇','Completed':'✓','Future era':'◷','Prerequisites':'↳','Researching':'◉'};
const marks=['⚙','ϟ','♧','⇄','▦','⚔','♙','▤'];
export const resetLab=()=>({branch:'Industry',id:'quality',filter:'All',q:''});
const outputs=t=>[
 ['build',RECIPES.filter((r,i)=>requirement(i)===t[0]).map(r=>r[0])],
 ['urban',Object.keys(SERVICES).filter(k=>SERVICES[k].tech===t[0])],
 ['projects',Object.values(PROJECTS).filter(p=>p[2]===t[0]).map(p=>p[0])],
 ['blueprints',CATALOG.filter(m=>m.tech===t[0]).map(m=>m.name)]
];
const searchIndex=new Map(TECH.map(t=>[t[0],[t[1],t[2],t[3],...outputs(t).flatMap(x=>x[1])].join(' ').toLowerCase()]));
export function pathTo(s,id){
 const path=new Set();
 function add(k){if(!path.has(k)&&!s.research.completed.includes(k)){node.get(k)[5].forEach(add);path.add(k)}}
 add(id);return [...path];
}
export function matches(s,u){
 const q=u.q.toLowerCase().trim();
 return TECH.filter(t=>(q?searchIndex.get(t[0]).includes(q):u.branch==='All'||t[2]===u.branch)&&(u.filter==='All'||researchStatus(s,t[0])===u.filter)).sort((a,b)=>a[3]-b[3]);
}
function benefits(s,t){
 const base={...s,research:{...s.research,completed:s.research.completed.filter(id=>id!==t[0])}};
 const next={...base,research:{...base.research,completed:[...base.research.completed,t[0]]}};
 const lines=[];
 for(const [label,fn] of [['Construction time −',constructionBonus],['Tax yield +',x=>adminBonus(x).tax],['Operating costs −',x=>adminBonus(x).cost],['Industry output +',x=>productivity(x).industry],['Farm output +',x=>productivity(x).farm]]){
 const n=Math.round(100*(fn(next)-fn(base)));
 if(n)lines.push(label+n+'%');
 }
 if(t[0]==='logistics')lines.push('Freight capacity +600');
 if(['nc','digitaldef','networkdef'].includes(t[0]))lines.push('Design bureau upgrade');
 return lines;
}
export function institute(s,u,money,esc){
 const r=s.research,active=r.active&&node.get(r.active.id),result=matches(s,u);
 const t=result.find(t=>t[0]===u.id)||result[0];
 const count=k=>TECH.filter(t=>t[2]===k&&r.completed.includes(t[0])).length;
 const summary=active?`<button data-path="${active[0]}">◉ ${active[1]} · ${Math.ceil(r.active.remaining)} mo base work left ›</button><progress value="${active[4]-r.active.remaining}" max="${active[4]}"></progress>`:'<strong>◇ Research slot available</strong>';
 const goal=node.get(r.goal),route=goal?pathTo(s,r.goal):[];
 const step=route.find(k=>researchStatus(s,k)==='Available')||route[0];
 const pinned=goal?`<div class="goal"><button data-path="${goal[0]}">⚑ ${goal[1]} · ${route.length?route.length+' left':'Complete'}</button>${step&&step!==goal[0]?`<button data-path="${step}">Next · ${node.get(step)[1]} ›</button>`:''}<button data-goal="clear" aria-label="Clear research goal">×</button></div>`:'';
 const head=`<h2>Royal Institute of Technology</h2><section class="lab"><div class="labHead"><div>${summary}</div><span>${r.completed.length} / ${TECH.length} complete · ${s.date.year}</span></div>
 ${pinned}<div class="labSearch"><input id="techQuery" type="search" value="${esc(u.q)}" placeholder="Find a technology or unlock across all fields…" aria-label="Search all technologies and unlocks">
 <select aria-label="Research status" id="techStatus">${['All','Available','Prerequisites','Future era','Researching','Completed'].map(k=>`<option value="${k}" ${k===u.filter?'selected':''}>${k==='All'?'Any status':k}</option>`).join('')}</select><button data-lab="reset">Reset</button></div>
 <div class="labTabs">${['All',...BRANCHES].map((k,i)=>`<button data-field="${k}" aria-pressed="${!u.q&&u.branch===k}">${marks[i-1]||'✧'} ${k} <small>${i?count(k)+'/'+TECH.filter(t=>t[2]===k).length:TECH.length}</small></button>`).join('')}</div>`;
 if(!t)return head+'<p role="status">No matches. Change field or reset filters.</p></section>';
 const [id,name,field,year,months,requires]=t,st=researchStatus(s,id),next=TECH.filter(a=>a[5].includes(id));
 const path=pathTo(s,id),cost=researchCost(t);
 const link=k=>`<button data-path="${k}"><small>${symbols[researchStatus(s,k)]} ${node.get(k)[2]} · ${node.get(k)[3]}</small>${node.get(k)[1]}</button>`;
 const btn=st==='Available'&&!active?`<button class="fund" data-research="${id}" ${s.treasury<cost?'disabled':''}>${s.treasury<cost?'Short '+money(cost-s.treasury):'Fund research · '+money(cost)}</button>`:
 st==='Prerequisites'||(st==='Future era'&&path.length>1)?`<button class="fund" data-path="${path[0]}">First step · ${node.get(path[0])[1]} ›</button>`:st==='Available'?'Research slot occupied':st==='Future era'?'Opens in '+year:st;
 return head+`<div class="labBody"><aside><small>${result.length} RESULTS · BY YEAR</small><div class="labList">${result.map(a=>{const status=researchStatus(s,a[0]);return `<button data-node="${a[0]}" aria-pressed="${id===a[0]}"><small>${a[3]} · ${symbols[status]} ${status}</small>${a[1]}</button>`}).join('')}</div></aside>
 <div class="labFocus"><div class="lineage"><div><small>REQUIRES</small>${requires.map(link).join('')||'<p>Foundation</p>'}</div>
 <article><small>${field} · ${year}</small><h3>${name}</h3><span>${symbols[st]} ${st} · ${months} mo</span></article>
 <div><small>LEADS TO</small>${next.map(a=>link(a[0])).join('')||'<p>Final tier</p>'}</div></div>
 <div class="labAction"><span>${money(cost)} · ${months} base months</span>${st!=='Completed'&&id!==r.goal?`<button data-goal="${id}" title="Track this path without spending funds">⚑ Track goal</button>`:''}${btn}</div>
 ${path.length>1?`<details><summary>Remaining route · ${path.length} steps · ${money(path.reduce((n,k)=>n+(active?.[0]===k?0:researchCost(node.get(k))),0))} unfunded</summary>${path.map(link).join('')}</details>`:''}
 <h3>Effects & access</h3>${benefits(s,t).map(x=>'<p>'+x+'</p>').join('')}${outputs(t).filter(x=>x[1].length).map(([view,names])=>`<button data-a="${view}">${names.join(' · ')} ›</button>`).join('')||'<p>No direct facility or model unlock.</p>'}
 <small>Other requirements may apply. Dates after 2030 are speculative.</small></div></div></section>`;
}
