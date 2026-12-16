import {type Entry,type Plan,weekStart,shift,slotFor,parts,exercises,at,dayStr} from "./fitness";
import {type Activity} from "./activities";

// Compare completed sets of the same movement at the same recorded load.
// Missing weights are unknown, including for bodyweight movements.
function compare(entries:Entry[],current:Entry[],part:number){
 const seen=new Set<number>();
 const result:{text:string,improved:boolean}[]=[];
 for(const day of current)for(const step of day.moves){
   const e=exercises[step.id];
   if(e.part!==part||seen.has(e.id))continue;
   seen.add(e.id);
   const sets=step.details?.filter(s=>s.kg!=null)??[];
   if(!sets.length)continue;
   const previous=entries.find(x=>x.date<day.date&&x.moves.some(m=>m.id===e.id&&m.details?.some(t=>sets.some(s=>s.kg===t.kg))));
   if(!previous)continue;
   const older=previous.moves.find(m=>m.id===e.id)!.details!;
   const weight=Math.max(...sets.filter(s=>older.some(t=>s.kg===t.kg)).map(s=>s.kg!));
   const best=(list:typeof sets)=>Math.max(...list.filter(t=>t.kg===weight).map(t=>t.reps));
   const before=best(older),after=best(sets);
   result.push({text:e.name+" "+weight+" kg · 单组最高从 "+dayStr(previous.date)+"的 "+before+" "+e.unit+" 到 "+dayStr(day.date)+"的 "+after+" "+e.unit+"。",improved:after>before});
 }
 return result;
}
import {scheduleFor} from "./calendar-plan";
export function report(today:string,logs:Record<string,Entry>,activities:Activity[],plan:Plan,interval:number){
 const start=weekStart(today),dates=Array.from({length:7},(_,i)=>shift(start,i));
 const planned=scheduleFor(plan,today);
 const entries=Object.values(logs).sort((a,b)=>b.date.localeCompare(a.date));
 const lifts=entries.filter(x=>dates.includes(x.date));
 const extra=activities.filter(x=>dates.includes(x.date)),runs=extra.filter(x=>x.kind==="run");
 const drills=extra.filter(a=>a.kind==="mobility").reduce((n,a)=>n+a.seconds,0);
 const trained=new Set([...lifts,...runs].map(x=>x.date));
 const diff=(k:string)=>Math.round((at(today).getTime()-at(k).getTime())/86400000);
 const since=entries.length?diff(entries[0].date):null;
 const focus=parts.map((part,i)=>{
    const matches=(e:Entry)=>e.groups.includes(i)||e.moves.some(m=>exercises[m.id].part===i);
    const days=lifts.filter(matches);
    const last=entries.find(matches);
    const count=(list:{id:number,sets:number}[])=>list.filter(m=>exercises[m.id].part===i).reduce((n,m)=>n+m.sets,0);
    const sets=days.reduce((n,e)=>n+count(e.moves),0);
    const goal=planned.reduce((n,s)=>n+count(s.moves),0);
    const unknown=days.filter(e=>!count(e.moves)||e.moves.some(m=>exercises[m.id].part===i&&!m.sets)).length;
    return {part,days:days.length,sets,goal,unknown,ago:last?diff(last.date):null,progress:compare(entries,days,i)}
 });
 const trainedNames=focus.filter(f=>f.days).map(f=>f.part);
 const count=lifts.length+runs.length;
 const scheduled=!!slotFor(plan,today);
 const gap=!!interval&&since!==null&&since>=interval;
 const goal=planned.length;
 let message="";
 if(!goal)message="本周没有安排力量训练，可以从日历添加。";
 else if(lifts.length>=goal) message="本周力量目标已达成，留点时间给恢复。";
 else if(!scheduled&&!logs[today])message="今天是计划休息日，按自己的节奏恢复。";
 else if(gap)message="距上次力量记录 "+since+" 天。"+(since>=14?"若一直停练，力量可能下降。今天先轻松做一组。":"今天从熟悉的轻重量开始，不必一次补齐。");
 else if(logs[today])message="今天已练"+logs[today].groups.map(g=>parts[g]).join("、")+"，留点时间恢复。";
 else if(runs.length)message="这周已跑 "+(runs.reduce((n,x)=>n+x.meters,0)/1000).toFixed(2)+" km，按体感安排力量训练。";
 else if(lifts.length)message="已练"+trainedNames.join("、")+"。本周还有 "+(goal-lifts.length)+" 次力量计划。";
 else message="本周计划 "+goal+" 次力量训练，从今天的第一组开始。";
 return {start,dates,lifts,runs,count,drills,focus,trained,trainedNames,since,goal,gap,message};
}
