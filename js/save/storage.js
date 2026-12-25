export const SCHEMA=1;
export function validate(r){const s=r?.state;
return r?.version===SCHEMA&&!!s&&Number.isInteger(s.turn)&&s.date?.month>=1&&s.date?.month<=12&&Number.isInteger(s.date.year)
&&['population','annualGdp','treasury','debt','unemployment','inflation','stability','approval','fmPerUsd'].every(k=>Number.isFinite(s[k]))
&&typeof s.monarch?.born==='string'&&!!s.decisions&&!!s.cashFlow&&Array.isArray(s.history);}
async function run(mode,fn){const db=await new Promise((ok,no)=>{const q=indexedDB.open('frisia',1);
q.onupgradeneeded=()=>q.result.createObjectStore('saves');q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error);});
return new Promise((ok,no)=>{const t=db.transaction('saves',mode),q=fn(t.objectStore('saves'));
t.oncomplete=()=>{db.close();ok(q.result)};t.onabort=t.onerror=()=>{db.close();no(t.error)};});}
export const load=()=>run('readonly',o=>o.get('campaign'));
export const save=state=>run('readwrite',o=>o.put({version:SCHEMA,savedAt:new Date().toISOString(),state},'campaign'));
