import {tradeFactor} from './diplomacy.js';
import {recordCash} from './ledger.js';
import {PROVINCES} from '../data/world.js';
export const NEEDS={bread:0.0003,fish:0.00012,meat:0.00008,milk:0.00015,clothing:0.000025,fuel:0.0001};
export const SHARES=[.22,.29,.18,.10,.21];
export const BASE={bread:350,fish:500,meat:800,milk:220,clothing:1800,fuel:300,coal:80,iron:120,rubber:700,crude:100,wool:600};
export const newMarket=()=>({prices:{...BASE},report:[],importBill:0});
export function marketMonth(s){const industry=structuredClone(s.industry),market=structuredClone(s.market||newMarket());market.report=[];for(const [g,rate] of Object.entries(NEEDS)){let demand=0,served=0;PROVINCES.forEach((p,i)=>{const need=s.population*SHARES[i]*rate,stock=industry.stocks[p.id],used=Math.min(need,stock[g]);stock[g]-=used;demand+=need;served+=used;market.report.push({region:p.id,good:g,need,used});});market.prices[g]=Math.round(Math.max(BASE[g]*.5,Math.min(BASE[g]*4,market.prices[g]*(1+.12*(1-served/demand)-.03))));}return {...s,industry,market};}
export function importGoods(s,region,good,qty,partner){const price=s.market?.prices[good]*tradeFactor(s,partner);if(!Number.isFinite(qty)||qty<=0||!Object.hasOwn(s.market.prices,good)||!Number.isFinite(price)||price<=0||!s.industry.stocks[region]||qty*price>s.treasury)throw Error('Invalid import or insufficient treasury');const n=structuredClone(s);n.industry.stocks[region][good]+=qty;n.treasury-=qty*price;n.market.importBill+=qty*price;return recordCash(n,'imports',qty*price);}

export function exportGoods(s,region,good,qty,partner){const price=s.market?.prices[good]*(2-tradeFactor(s,partner)),stock=s.industry.stocks[region];if(!Number.isFinite(qty)||qty<=0||!Object.hasOwn(s.market.prices,good)||!Number.isFinite(price)||price<=0||!stock||stock[good]<qty)throw Error('Invalid export or insufficient stock');const n=structuredClone(s),proceeds=qty*price*.9;n.industry.stocks[region][good]-=qty;n.treasury+=proceeds;n.market.exportBill=(n.market.exportBill||0)+proceeds;return recordCash(n,'exports',proceeds);}
