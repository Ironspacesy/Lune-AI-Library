import {type Plan,type Step,shift,slotFor,wd,weekStart} from "./fitness";
export const datesOf=(date:string)=>Array.from({length:7},(_,i)=>shift(weekStart(date),i));
export const scheduleFor=(plan:Plan,date:string)=>datesOf(date).flatMap(d=>slotFor(plan,d)??[]);

export function changeDates(p:Plan,patch:Record<string,Step[]>):Plan{
 const exceptions={...p.exceptions};
 const lastChange:NonNullable<Plan["lastChange"]>={};
 for(const [date,ms] of Object.entries(patch)){
   lastChange[date]=exceptions[date]??null;
   const weekly=date<p.start?[]:p.slots.find(x=>x.day===wd(date))?.moves??[];
   if(JSON.stringify(weekly)===JSON.stringify(ms))delete exceptions[date];
   else exceptions[date]=ms;
 }
 return {...p,exceptions,lastChange};
}
export function undoDates(p:Plan):Plan{
 const exceptions={...p.exceptions};
 for(const [d,list] of Object.entries(p.lastChange??{})){
   if(list===null)delete exceptions[d];else exceptions[d]=list;
 }
 const {lastChange,...rest}=p;
 return {...rest,exceptions};
}
export function transfer(p:Plan,from:string,to:string,mode:"move"|"copy"|"swap",today:string,locked:(k:string)=>boolean):Plan|null{
 const source=slotFor(p,from),dest=slotFor(p,to);
 if(!source||from===to||!to||to<today||locked(from)||locked(to))return null;
 if(mode==="swap" ? (!dest||from<today) : !!dest)return null;
 return changeDates(p,mode==="copy"?{[to]:source.moves}:{[from]:dest?.moves??[],[to]:source.moves});
}
export function nextSession(p:Plan,from:string){
 // Each closed exception can suppress at most one week.
 for(let i=0;i<7*(2+Object.keys(p.exceptions??{}).length);i++){
   const d=shift(from,i);if(slotFor(p,d))return d;
 }
 return from;
}
export function missedBefore(p:Plan,date:string,today:string,locked:(d:string)=>boolean){
 return Array.from({length:7},(_,i)=>shift(date,-i-1)).filter(d=>d<today&&!locked(d)&&slotFor(p,d));
}
