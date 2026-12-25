import {RECIPES} from '../data/industry.js';
import {PROJECTS} from '../engine/projects.js';
import {EQUIPMENT} from '../engine/defence.js';
import {PROVINCES} from '../data/world.js';
export function pipelines(s){
 return [
 ...s.works.queue.map(x=>[x.remaining,RECIPES[x.recipe][0],x.region,'p:'+x.region]),
 ...s.urban.queue.map(x=>[x.remaining,x.kind,s.urban.cities[x.id].name,'city:'+x.id]),
 ...(s.defence?.plants||[]).filter(x=>x.remaining>0).map(x=>[x.remaining,EQUIPMENT[x.k][0]+' factory',x.region||'oldenburg','defenceindustry']),
 ...(s.projects?.queue||[]).map(x=>[x.remaining,PROJECTS[x.id][0],'National','projects']),
 ...s.works.shipments.map(x=>[1,x.qty+' '+x.good,x.from+' → '+x.to,'goods']),
 ...(s.defence?.orders||[]).map(x=>[x.remaining,x.amount+' '+EQUIPMENT[x.k][0],x.partner,'procurement'])
 ].sort((a,b)=>a[0]-b[0]);
}
export function schedule(s,esc){
 const list=pipelines(s);
 return '<h2>Works & deliveries</h2><p>'+list.length+' active · '+list.filter(x=>x[0]===1).length+' due next turn</p><div class="schedule">'+
 (list.map(([time,title,place,view])=>`<button data-a="${view}"><b>${time} mo</b><span>${esc(title)}<small>${esc(place)}</small></span>›</button>`).join('')||'<p>Nothing in progress. Choose a project below.</p>')+
 '</div><button data-a="build">Build facilities</button> <button data-a="urban">City services</button> <button data-a="projects">National projects</button>';
}
export function register(s,filter,grouped,category,body){
 const rate=new Map(s.industry.report.map(r=>[r.id,r.rate]));
 const list=s.industry.plants.filter(p=>(!filter.region||filter.region===p.region)&&(!filter.mode||(filter.mode==='Paused'?!p.enabled:filter.mode==='Under capacity'?p.enabled&&rate.get(p.id)<.999:p.enabled)));
 return '<h2>Industrial register</h2><div class="plantTools"><select id="plantRegion" aria-label="Province"><option value="">All provinces</option>'+PROVINCES.map(p=>`<option value="${p.id}" ${filter.region===p.id?'selected':''}>${p.name}</option>`).join('')+'</select><select id="plantMode" aria-label="Operating status"><option value="">All facilities</option>'+['Running','Under capacity','Paused'].map(m=>`<option ${filter.mode===m?'selected':''}>${m}</option>`).join('')+'</select>'+list.length+' / '+s.industry.plants.length+' <button data-a="goods">Supply ›</button></div>'+
 (list.length?grouped(list,p=>category(RECIPES[p.recipe??p.id]),body,'facility'):'<p>No facilities match these filters.</p>');
}
