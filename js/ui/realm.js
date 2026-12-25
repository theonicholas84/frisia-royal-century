import {land} from '../engine/realm.js';
import {CATALOG} from '../engine/arsenal.js';
import {generation,spec,sizes,roles} from '../engine/workshop.js';
import {fronts} from '../engine/strategy.js';
export function district(s,id,money){
 const {used,max,pending,level,cost}=land(s,id);
 return `<div class="zone">Building slots · ${used} / ${max} · ${pending} queued<progress value="${used}" max="${max}"></progress>${level<4?`<button data-expand="${id}">+4 slots · ${money(cost)}</button>`:'Fully expanded'}</div>`;
}
export function estimate(s,f,money){
 const v=spec(s,+f.elements.namedItem("base").value,+f.elements.namedItem("size").value,+f.elements.namedItem("role").value);
 f.querySelector('output').textContent='Length '+v.length+' m · Mobility '+v.speed+' · Protection '+v.protection+' · Strength '+v.power+' · Output '+Math.round(v.rate*100)+'% · '+money(v.cost);
}
export function studio(s,esc){
 const d=s.defence||{},bases=CATALOG.filter(m=>s.arsenal?.licenses.includes(m.id)&&m.year<=s.date.year&&s.research.completed.includes(m.tech));
 const options=a=>a.map((x,i)=>`<option value="${i}" ${i===1?'selected':''}>${x}</option>`).join('');
 return `<h2>Royal Design Bureau</h2><p>Generation ${generation(s)+1} · ${s.date.year} · Fictional game ratings. Size and role change strength, price and factory output. Mobility helps Advance. Protection helps Hold. Length is illustrative.</p>
 <details><summary>Era upgrades</summary>1952 · Numerical control / 1980 · digitaldef / 2000 · networkdef. Each requires research. Existing variants retain their original generation.</details>
 ${bases.length?`<form id="studio"><label>Licensed chassis<select name="base">${bases.map(m=>`<option value="${m.id}">${esc(m.name)} · ${m.year}</option>`).join('')}</select></label><label>Size<select name="size">${options(sizes)}</select></label><label>Role<select name="role">${options(roles)}</select></label><label>Designation<input name="designation" maxlength="40" required placeholder="Frisia Mk I"></label><output></output><button>Commission & select</button></form>`:'<p>Acquire a blueprint first. The design bench opens once a licensed model is available.</p>'}
 <button data-a="blueprints">Blueprints ›</button> <button data-a="defenceindustry">Factories ›</button>
 <p>One active variant per category overrides the standard programme. Matching factories produce it automatically.</p>
 <div class="corps">${(d.patterns||[]).map((v,i)=>`<article><small>${v.year} · ${esc(CATALOG[v.id].name)}</small><h3>${esc(v.name)}</h3>${sizes[v.size]} · ${roles[v.role]} · ${v.length} m<p>Strength ${v.power} · Built ${v.total} · Stock ${v.stock}</p><button data-pattern="${i}">${d.selected[v.k]===i?'Active · restore standard':'Activate'}</button></article>`).join('')}</div>`;
}
export function security(s,esc){
 const c=s.crisis;
 return '<h2>Security Council</h2><p>Every two years the least friendly trading partner may trigger a fictional crisis. Trade and defence agreements improve relations annually.</p>'+
 (c?`<h3>${esc(c.name)} · ${fronts[c.front]}</h3><p>${c.months} months left · ${c.score+(c.talks?40:0)} / 60</p><progress max="60" value="${c.score+(c.talks?40:0)}"></progress><p>Deploy ready formations on Hold or Advance. Monthly points come from sector strength, relations and allied defence agreements. Settlement +2 stability, setback −4.</p>${c.talks?'Talks underway':'<button data-talk="yes">Negotiate +40 · $500k</button>'}`:'<p>No current crisis</p>')+'<p>'+esc(s.securityReport||'')+'</p><button data-a="formations">Deploy ›</button> <button data-a="relations">Relations ›</button>';
}
