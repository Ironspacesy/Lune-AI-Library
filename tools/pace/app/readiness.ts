import {type Effort,type Entry,type Step,exercises} from "./fitness";
import {primary,secondary,regions} from "./muscles";

export const effortLabels={light:"轻松",normal:"适中",hard:"高强度"};
type Range=[number,number];
export type MuscleState={
 color:"red"|"yellow"|"green"|"gray";range:Range;
 date?:string;elapsed?:number;remaining?:number;kind?:"main"|"assist"|"group";
 sets?:number;estimated?:boolean;effort?:Effort;ended?:string;
};
export type States=Record<string,MuscleState>;

// Scheduling presets, not measured healing rates. The bounds are review
// times. A later light accessory set must not erase a longer primary window.
const presets:Record<string,Range>={
 胸大肌锁骨部:[36,48],胸大肌胸肋部:[36,48],
 肱二头肌:[24,48],肱三头肌:[24,48],肱肌:[24,48],前臂:[24,36],
 背阔肌:[36,48],斜方肌:[24,48],菱形肌:[24,48],竖脊肌:[36,60],
 三角肌前束:[24,48],三角肌中束:[24,48],三角肌后束:[24,48],肩袖肌群:[24,48],肩胛稳定肌:[24,36],
 股四头肌:[36,60],腘绳肌:[36,60],臀大肌:[36,60],臀中肌:[24,48],髋内收肌群:[24,48],小腿肌群:[24,48],
 腹直肌:[24,36],腹斜肌:[24,36],腹横肌:[24,36],髋屈肌群:[24,48]
};
export function intervalFor(name:string,effort:Effort="normal",sets=0,assist=false):Range{
 const [start,end]=presets[name];
 const demanding=effort==="hard"||sets>=8;
 if(assist)return demanding?[24,48]:[12,24];
 if(demanding)return [Math.max(36,start+12),Math.max(48,end+12)];
 if(effort==="light"&&sets<=4)return [Math.max(12,start-12),Math.max(24,end-12)];
 return [start,end];
}

type Exposure={kind:NonNullable<MuscleState["kind"]>,sets?:number};
function exposure(moves:Step[],groups:number[]){
 const result=new Map<string,Exposure>();
 const covered=new Set(moves.map(m=>exercises[m.id].part));
 for(const group of groups)if(!covered.has(group)){
   for(const name of regions[group])result.set(name,{kind:"group"});
 }
 for(const m of moves){
   for(const kind of ["assist","main"] as const){
     for(const name of (kind==="main"?primary:secondary)(m.id)){
       const prior=result.get(name);
       if(kind==="assist"&&prior&&prior.kind!=="assist")continue;
       const sets=(prior?.kind===kind?prior.sets??0:0)+m.sets;
       result.set(name,{kind,sets:sets||undefined});
     }
   }
 }
 return result;
}
export function readiness(logs:Record<string,Entry>,now=Date.now()):States{
 const states:States={};
 for(const name of regions.flat())states[name]={color:"gray",range:intervalFor(name)};
 for(const log of Object.values(logs)){
   const date=log.date;
   if(Date.parse(date+"T00:00:00+08:00")>now)continue;
   const ended=Date.parse(date+"T"+(log.ended||"12:00")+":00+08:00");
   const elapsed=Math.max(0,(now-ended)/3600000);
   for(const [name,{kind,sets}] of exposure(log.moves,log.groups)){
     const range=intervalFor(name,log.effort,sets,kind==="assist");
     const remaining=Math.max(0,range[1]-elapsed);
     const color=elapsed<range[0]?"red":remaining?"yellow":"green";
     const old=states[name];
     if(old.date&&((old.remaining??0)>remaining||
       (old.remaining===remaining&&old.date>date)))continue;
     states[name]={color,range,date,kind,elapsed,remaining,sets,estimated:!log.ended,effort:log.effort,ended:log.ended};
   }
 }
 return states;
}
export function waiting(states:States,days=0){
 return Object.fromEntries(Object.entries(states).map(([name,s])=>[name,Math.max(0,(s.remaining??0)-days*24)]));
}
