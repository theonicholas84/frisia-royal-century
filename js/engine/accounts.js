import {companies} from './customize.js';

export function payout(s,key,rate){
 if(!companies(s).some(c=>c.key===key)||![0,25,50,75].includes(rate))throw Error('Invalid dividend policy');
 return {...s,accounts:{...s.accounts,[key]:{...s.accounts?.[key],rate}}};
}

// Operating estimates at transfer prices. Retained losses must be covered first.
export function settle(s,prices,tax){
 const accounts={};
 const value=basket=>Object.entries(basket).reduce((n,[g,q])=>n+prices[g]*q,0);
 const reports=new Map(s.industry.report.map(r=>[r.id,r]));
 let dividends=0;
 for(const c of companies(s)){
   const old=s.accounts?.[c.key],rate=old?.rate??25;
   let output=0,inputs=0,overhead=0;
   for(const p of c.plants){
     const row=reports.get(p.id);
     if(row){output+=value(row.produced);inputs+=value(row.consumed)}
     overhead+=p.enabled?600:120;
   }
   output=Math.round(output);inputs=Math.round(inputs);
   const margin=output-inputs;
   const costs=inputs+overhead+Math.round(Math.max(0,margin)*.65);
   const profit=output-costs-Math.round(Math.max(0,output-costs)*tax);
   const available=(old?.retained??0)+profit;
   const paid=Math.floor(Math.max(0,Math.min(profit,available))*rate/100);
   accounts[c.key]={rate,output,costs,profit,paid,retained:available-paid};
   dividends+=paid;
 }
 return {accounts,dividends};
}
