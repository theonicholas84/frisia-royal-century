import {checkLand} from './realm.js';
import {reserve} from './dispatch.js';
import {projectBonus} from './projects.js';
import {constructionBonus,active} from './development.js';
import {unlocked} from './research.js';
import {recordCash} from './ledger.js';
import {RECIPES,COMPANIES,GOODS} from '../data/industry.js';
import {PROVINCES} from '../data/world.js';
export const newWorks=()=>({queue:[],shipments:[],nextId:0});
export const blueprint=(id,s)=>({cost: (id>=15?8:id<5?1:3)*1e6*(active(s||{},"construction")?1.1:1),months:Math.max(1,Math.ceil((id>=15?8:id<5?2:4)*(1-constructionBonus(s||{})))),materials:{lumber:20,bricks:30,steel:id<5?5:20}});
export function build(s,recipe,region){if(!Number.isInteger(recipe)||!RECIPES[recipe]||!PROVINCES.some(p=>p.id===region))throw Error('Invalid project');if(!unlocked(s,recipe))throw Error('Required technology not researched');checkLand(s,region);const b=blueprint(recipe,s);const n=reserve(s,region,b.materials,b.cost);n.works??=newWorks();n.treasury-=b.cost;n.works.queue.push({id:n.works.nextId++,recipe,region,remaining:b.months});return recordCash(n,'investment',b.cost);}
export function ship(s,from,to,good,qty){if(from===to||!GOODS.includes(good)||good==='electricity'||!Number.isFinite(qty)||qty<=0||!s.industry.stocks[from]||!s.industry.stocks[to]||s.industry.stocks[from][good]<qty)throw Error('Invalid shipment');const n=structuredClone(s);n.works??=newWorks();const cost=Math.ceil(qty*12*(1-projectBonus(s,"freight")));if(cost>n.treasury)throw Error('Insufficient treasury');n.treasury-=cost;n.industry.stocks[from][good]-=qty;n.works.shipments.push({id:n.works.nextId++,from,to,good,qty});return recordCash(n,'freight',cost);}
export function worksMonth(s){const n=structuredClone(s);n.works??=newWorks();for(const x of n.works.shipments)n.industry.stocks[x.to][x.good]+=x.qty;n.works.shipments=[];for(const x of n.works.queue){if(--x.remaining===0){const id=Math.max(-1,...n.industry.plants.map(p=>p.id))+1;n.industry.plants.push({id,recipe:x.recipe,name:RECIPES[x.recipe][0],region:x.region,company:'Public Works · '+COMPANIES[x.recipe],enabled:true});}}n.works.queue=n.works.queue.filter(x=>x.remaining>0);return n;}
