import {at,groupList,parts,shift,type Entry} from "./fitness";
import {type Activity} from "./activities";
import {regions,primary,secondary} from "./muscles";

// Fictional character progress only. Score by calendar day, not repeated taps.
// A date's steps and run distance can represent the same walk/run, so take max.
export function buddyPower(today:string,logs:Record<string,Entry>,activities:Activity[],walks:Record<string,number>){
 const travel:Record<string,number>={},power=parts.map(()=>0),last=parts.map(()=>"");
 const distances:Record<string,number>={};
 for(const a of activities)if(a.kind==="run")distances[a.date]=(distances[a.date]??0)+a.meters;
 const elapsed=parts.map(()=>42);
 for(let i=41;i>=0;i--){
   const d=shift(today,-i),entry=logs[d];
   const movement=Math.min(1,Math.max((distances[d]??0)/4000,(walks[d]??0)/8000));
   if(movement)travel[d]=movement;
   const direct=new Set(entry?[...entry.groups,...groupList(entry.moves)]:[]);
   const support=new Set(entry?.moves.flatMap(m=>secondary(m.id))??[]);
   regions.forEach((names,g)=>{
     const sets=entry?.moves.filter(m=>primary(m.id).some(n=>names.includes(n))).reduce((n,m)=>n+m.sets,0)??0;
     const gain=direct.has(g) ? .24+Math.min(sets,6)*.025 : names.some(n=>support.has(n)) ? .075 : 0;
     if(gain){
       last[g]=d;
       elapsed[g]=0;
       power[g]=Math.min(1,power[g]+gain);
     }else{
       elapsed[g]++;
       if(elapsed[g]>7){
         // Linear fade after a week off, slowed on active travel days.
         const fade=(1-movement*(g===4 ? .9 : .55))/Math.max(1,43-elapsed[g]);
         power[g]*=1-fade;
       }
       if(g===4&&movement)power[g]=Math.max(power[g],.25*movement);
     }
   });
 }
 // Keep a visible but small travel bonus for a walk after a long break.
 const recent=Math.max(...Object.keys(travel).map(d=>travel[d]*Math.max(0,1-(at(today).getTime()-at(d).getTime())/604800000)),0);
 power[4]=Math.max(power[4],recent*.25);
 return {power,last,travel:!!travel[today]};
}
