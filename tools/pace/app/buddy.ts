import {exercises,parts,shift,type Entry} from "./fitness";
import {type Activity} from "./activities";
import {regions,primary,secondary} from "./muscles";
import {intervalFor} from "./readiness";

// Cosmetic values only. Replay history in memory so an edit, deletion or
// simulated plan never needs a second copy of the user's progress.
export function buddyPower(today:string,logs:Record<string,Entry>,activities:Activity[],walks:Record<string,number>){
 const power=parts.map(()=>0),last=parts.map(()=>"");
 const lastMain=parts.map(()=>-Infinity),lastSupport=parts.map(()=>-Infinity),tiredUntil=parts.map(()=>-Infinity);
 const recoveryEnds=new Map<string,number>();
 const distances:Record<string,number>={};
 for(const a of activities)if(a.kind==="run")distances[a.date]=(distances[a.date]??0)+a.meters;
 let travel=false,recent=0;
 for(let day=-41;day<=0;day++){
   const date=shift(today,day),entry=logs[date];
   // A single outing can appear in both data sources. Use the larger reward.
   const movement=Math.min(1,Math.max((distances[date]??0)/4000,(walks[date]??0)/8000));
   if(day===0)travel=movement>0;
   if(day>-7)recent=Math.max(recent,movement*(1+day/7));

   const sets=parts.map(()=>0),main=new Map<string,number>(),support=new Set<string>();
   for(const m of entry?.moves??[]){
     sets[exercises[m.id].part]+=m.sets;
     for(const n of primary(m.id))main.set(n,(main.get(n)??0)+m.sets);
     for(const n of secondary(m.id))support.add(n);
   }
   // A rough body-part check-in represents its whole region only when
   // no exercises were named there. A curl does not also train triceps.
   for(const g of entry?.groups??[]){
     if(!regions[g].some(n=>main.has(n)))for(const n of regions[g])main.set(n,0);
   }
   const end=entry?Date.parse(date+"T"+(entry.ended||"12:00")+":00+08:00"):0;
   regions.forEach((names,g)=>{
     const gap=day-lastMain[g];
     const trained=names.filter(n=>main.has(n));
     if(trained.length){
       const early=trained.filter(n=>end<(recoveryEnds.get(n)??0));
       const rushed=early.some(n=>entry.effort!=="light"||(main.get(n)??0)>=8);
       for(const n of trained){
         // Same upper bound as the planner. A lighter session cannot erase
         // a prior longer window for the same muscle.
         const hours=intervalFor(n,entry.effort,main.get(n))[1];
         recoveryEnds.set(n,Math.max(recoveryEnds.get(n)??0,end+hours*3600000));
       }
       const regular=gap>=4&&gap<=9;
       const gain=.32+Math.min(sets[g],6)*.025+(regular ? .11 : 0);
       // A repeated, crowded schedule stalls the game instead of rewarding
       // extra check-ins. Two calendar days later the expression resets.
       if(rushed)tiredUntil[g]=day+2;
       if(!early.length)power[g]=Math.min(1,power[g]+gain);
       lastMain[g]=day;
       last[g]=date;
     }else{
       const restDays=power[g]>.26 ? gap : Math.min(gap,day-lastSupport[g]);
       if(restDays>3){
         const fade=(restDays<=7 ? .10 : .17)*(1-movement*(g===4 ? .9 : .55));
         power[g]*=1-fade;
       }
       // Assistance adds definition but cannot keep a neglected region
       // at peak size or trigger overwork in a different training split.
       if(names.some(n=>support.has(n))){
         power[g]=Math.max(power[g],Math.min(.26,power[g]+.085));
         lastSupport[g]=day;
         last[g]=date;
       }
     }
   });
 }
 power[4]=Math.max(power[4],recent*.25);
 const fatigued=parts.flatMap((_,g)=>tiredUntil[g]>0?[g]:[]);
 return {power,last,travel,fatigued};
}
