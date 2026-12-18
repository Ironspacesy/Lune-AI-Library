import {type Entry,type Step,type Load,type SetData,exercises} from "./fitness";
import {type Row} from "./sets";

export const MAX_SETS=12;
const bigMachines=new Set([21,88]);
const lowerMachines=new Set([90,91,92,93,94,95,96,107]);
export function defaultLoad(id:number):Load{
 const m=exercises[id];
 const standard=m.kit.startsWith("杠铃");
 const increment=bigMachines.has(id)?10:lowerMachines.has(id)||(standard&&m.part===4)?5:2.5;
 return {mode:standard?"plates":"direct",bar:standard?20:0,increment};
}
export function directLabel(id:number){
 if(exercises[id].kit.startsWith("哑铃"))return "单只";
 if(id===64)return "助力";
 if(exercises[id].level===0||[46,62,63,74,75,113,114].includes(id))return "负重";
 if(exercises[id].kit.startsWith("杠铃"))return "总重";
 return "重量";
}
const cents=(v:number)=>Math.round(v*100);
export const sideLimit=(bar:number)=>Math.floor((200000-cents(bar))/2)/100;
export function totalKg(value:number|undefined,profile:Load){
 if(value==null||profile.mode==="direct")return value;
 return (cents(profile.bar)+2*cents(value))/100;
}
export function inputKg(kg:number|undefined,profile:Load){
 if(kg==null||profile.mode==="direct")return kg;
 const delta=cents(kg)-cents(profile.bar);
 return delta>=0&&delta%2===0?delta/200:undefined;
}
// Older builds recorded only kg. Never reinterpret that number as plates.
export function profileOf(id:number,set:SetData):Load{
 const profile=set.load??defaultLoad(id);
 if(set.kg!=null&&inputKg(set.kg,profile)==null)return {...profile,mode:"direct"};
 return profile;
}
export function breakdown(set:SetData){
 const p=set.load;
 if(p?.mode!=="plates"||set.kg==null)return "";
 const side=inputKg(set.kg,p);
 return side==null?"":"杆 "+p.bar+" + "+side+" × 2";
}
export function convertLoad(id:number,row:Row,load:Load):Row{
 const previous=profileOf(id,row);
 // Changing bars while in plate mode keeps the same plates. Switching between
 // direct and per-side entry keeps the original total whenever representable.
 let kg=row.kg;
 if(load.mode==="plates"){
    const side=inputKg(row.kg,previous.mode==="plates"?previous:load);
    kg=totalKg(side,load);
 }
 return {...row,kg,load};
}
export type Previous={date:string,sets:SetData[]};
export type Memory=Record<number,Previous>;
export function lastSessions(logs:Record<string,Entry>,date:string):Memory{
 const memory:Memory={};
 for(const entry of Object.values(logs)){
   if(entry.date>=date)continue;
   for(const m of entry.moves){
     if(!m.details?.length||memory[m.id]?.date>=entry.date)continue;
     memory[m.id]={date:entry.date,sets:m.details.slice(0,MAX_SETS)};
   }
 }
 return memory;
}
export function freshRows(move:Step,previous?:Previous):Row[]{
 const saved=previous?.sets??[];
 const load=saved.at(-1)?.load??defaultLoad(move.id);
 return Array.from({length:move.sets},(_,i)=>{
   const set=saved[i]??saved.at(-1);
   const row={kg:set?.kg,reps:set?.reps??move.reps,load,done:false};
   // A past session might have used more than one bar or direct-entry mode.
   return {...row,load:profileOf(move.id,row)};
 });
}
export type Workout={guided?:boolean,date:string,start:number,moves:Step[],data:Record<number,Row[]>,activeId?:number,lastDone?:{id:number,index:number},base?:Record<number,number>};
export function begin(moves:Step[],date:string,memory:Memory={}):Workout{
 return {date,start:Date.now(),moves,data:Object.fromEntries(moves.map(m=>[m.id,freshRows(m,memory[m.id])]))};
}
export function actual(w:Workout):Step[]{
  return w.moves.flatMap(m=>{
    const done=w.data[m.id].filter(s=>s.done).map(s=>({kg:s.kg,reps:s.reps,...(s.load?{load:s.load}:{})}));
    return done.length?[{...m,sets:done.length,reps:done[0].reps,details:done}]:[];
  });
}
export function withRows(w:Workout,id:number,rows:Row[]):Workout{
 const base={...w.base,[id]:w.base?.[id]??w.data[id].length};
 return {...w,base,data:{...w.data,[id]:rows},moves:w.moves.map(m=>m.id===id?{...m,sets:rows.length}:m),activeId:id};
}
export function addSet(w:Workout,id:number):Workout{
 const rows=w.data[id],last=rows.at(-1);
 if(!last||rows.length>=MAX_SETS)return w;
 const move=w.moves.find(m=>m.id===id)!;
 const extra:Row={kg:last.kg,reps:last.reps||move.reps,load:profileOf(id,last),done:false};
 return withRows(w,id,[...rows,extra]);
}
export function dropExtra(w:Workout,id:number):Workout{
 const rows=w.data[id];
 if(rows.at(-1)?.done||rows.length<=(w.base?.[id]??rows.length))return w;
 return withRows(w,id,rows.slice(0,-1));
}
// Replaying a session can extend today's list but never overwrites a completed set.
export function fillPending(w:Workout,id:number,previous?:Previous):Workout{
 const old=w.data[id];
 const planned=w.moves.find(m=>m.id===id)!;
 const size=previous?Math.max(previous.sets.length,old.length):Math.max(w.base?.[id]??old.length,old.reduce((n,r,i)=>r.done?i+1:n,0));
 const fresh=freshRows({...planned,sets:size},previous);
 return withRows(w,id,fresh.map((r,i)=>old[i]?.done?old[i]:r));
}
