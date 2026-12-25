// Fictional strategic preferences for the alternate timeline.
export const profiles={
 usa:['Atlantic cooperation','defence','uk'],uk:['Maritime commerce','trade','usa'],
 nl:['Open borders','trade','be'],be:['Industrial exports','trade','nl'],
 fr:['Scientific autonomy','research','be'],se:['Technical exchange','research','dk'],
 dk:['North Sea security','defence','se'],ussr:['Strategic parity','research',null]
};
export const thresholds={trade:60,research:70,defence:80};
export const clamp=(n,min=0,max=100)=>Math.max(min,Math.min(max,n));
export function assessment(s,id,kind){
 const d=s.diplomacy,p=d.partners[id], [,goal,friend]=profiles[id];
 const factors={Relations:p.relation,Trust:p.trust||0,Priority:goal===kind?6:0,
 Alignment:friend&&d.partners[friend]?.[kind]?4:0,
 Stability:s.stability<45?-10:0,
 Rivalry:kind==='defence'&&s.date.year<1992&&((id==='ussr'&&d.partners.usa.defence)||(id==='usa'&&d.partners.ussr.defence))?-25:0,
 Crisis:s.crisis?.id===id?-12:0};
 const score=Object.values(factors).reduce((a,b)=>a+b,0);
 return {score,factors,ok:!p.embargo&&!p[kind]&&score>=thresholds[kind]};
}
export function remember(p,n,why){
 p.trust=clamp((p.trust||0)+n,-24,24);
 p.memory=why;
}
