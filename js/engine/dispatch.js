import {recordCash} from './ledger.js';
import {projectBonus} from './projects.js';

// All projects reserve on a private copy. Local materials are always used first.
export function reserve(s,region,materials,cost){
 const n=structuredClone(s), stocks=n.industry.stocks;
 let freight=0;
 for(const [g,q] of Object.entries(materials)){
   let left=q;
   for(const from of [region,...Object.keys(stocks).filter(x=>x!==region)]){
     const amount=Math.min(left,stocks[from][g]);
     stocks[from][g]-=amount;
     left-=amount;
     if(from!==region&&amount){
       freight+=amount*12;
       (n.projectFreight??=[]).push({from,to:region,g,amount});
     }
     if(!left)break;
   }
   if(left>1e-8)throw Error('National shortage · '+Math.ceil(left)+' '+g);
 }
 freight=Math.ceil(freight*(1-projectBonus(s,'freight')));
 if(n.treasury<cost+freight)throw Error('Insufficient treasury including freight');
 n.treasury-=freight;
 return recordCash(n,'freight',freight);
}
