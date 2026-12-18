import {type Plan,type Step,type Effort,shift,at,slotFor,targetList,weeks,dayStr,duration} from "./fitness";
import {primary} from "./muscles";
import {type States,intervalFor} from "./readiness";

function loads(moves:Step[]){
 const totals:Record<string,number>={};
 for(const m of moves)for(const n of primary(m.id))totals[n]=(totals[n]||0)+m.sets;
 return totals;
}
export function workload(moves:Step[],minutes:number|undefined,effort:Effort="normal",pack?:Plan["pack"]){
 const total=moves.reduce((n,m)=>n+m.sets,0);
 const time=duration(moves,pack),warnings:string[]=[];
 const [name,count]=Object.entries(loads(moves)).sort((a,b)=>b[1]-a[1])[0]??[];
 if(minutes&&time>minutes)warnings.push("预计 "+time+" 分钟，超出 "+(time-minutes)+" 分钟。可以减组或拆到另一天。");
 if(count>(effort==="light"?5:effort==="hard"?8:10))warnings.push(name+"集中练 "+count+" 组，建议分散到两次。");
 else if(total>(effort==="light"?10:effort==="hard"?18:20))warnings.push("单次 "+total+" 组，训练量较大，试试少做一组或拆分部位。");
 if(effort==="light"&&moves.some(m=>m.sets>=5))warnings.push("轻松日安排了单动作 5 组以上，建议减组并留有余力。");
 return warnings;
}
export function scheduleIssues(plan:Plan,only?:number){
 const notes:string[]=[],records=plan.slots.map(s=>({...s,load:loads(s.moves)}));
 for(const {day,moves,load} of records){
   if(only==null||only===day)for(const tip of workload(moves,plan.minutes,plan.effort,plan.pack))notes.push("周"+weeks[day]+" · "+tip);
   for(const next of records){
     if(only!=null&&day!==only&&next.day!==only)continue;
     const hours=((next.day-day+7)%7)*24;
     if(!hours)continue;
     const close=Object.keys(load).filter(n=>next.load[n]&&hours<intervalFor(n,plan.effort,load[n])[1]);
     if(close.length)notes.push("周"+weeks[day]+"到周"+weeks[next.day]+" · "+close.join("、")+"相隔约 "+hours+" 小时，可换部位或在后一次减量。");
   }
 }
 if(plan.effort==="hard"&&plan.slots.length>=5)notes.push("每周 "+plan.slots.length+" 次都选了高强度，可穿插轻松日或增加休息日。");
 return notes;
}
export const daysAhead=(today:string,date:string)=>(at(date).getTime()-at(today).getTime())/86400000;
export function recoveryIssues(plan:Plan,today:string,states:States,dates:string[]){
 const notes:string[]=[];
 for(const date of dates){
   const slot=slotFor(plan,date),hours=daysAhead(today,date)*24;
   if(!slot||hours<0||hours>=72)continue;
   const names=targetList(slot.moves).filter(n=>(states[n].remaining??0)>hours);
   if(!names.length)continue;
   const longest=Math.ceil(Math.max(...names.map(n=>states[n].remaining!))-hours);
   notes.push((date===today?"今天":dayStr(date))+" · "+names.join("、")+"按相同时刻估算，届时还需约 "+longest+" 小时到参考上限。可改期或先轻练。");
 }
 return notes;
}
export const upcoming=(today:string)=>[today,shift(today,1),shift(today,2)];
