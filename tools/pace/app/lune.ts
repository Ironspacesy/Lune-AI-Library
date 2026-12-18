import {type Plan,type Step,groupList,step} from "./fitness";
export {coolFor} from "./fitness";

export const packName="Lune训练计划大礼包";
export const sessions=[
 {name:"胸 · 肱二头",ramp:"卧推先用轻重量试推，逐步加到工作重量。",cue:"固定推胸和夹胸都放在卧推后。推不稳时先减组，弯举时上臂贴近身体。"},
 {name:"肩 · 背",ramp:"先做轻量下拉和推举，确认肩颈放松再加重。",cue:"推举练前束，器械侧平举练中束，反向蝴蝶机练后束。胸贴靠垫，颈部放松，开始耸肩就减重或缩短行程。"},
 {name:"臀腿 · 肱三头",ramp:"先徒手练髋铰链和深蹲，再用轻杠逐级热身。",cue:"先做杠铃硬拉，再蹲。保加利亚蹲左右都做完算一组。坐姿提踵用器械负重，控制脚跟起落。"}
];
// Exercise IDs are shared with logs, the illustration library and per-lift memory.
const prescriptions:[number,number,number][][]=[
 [[39,4,6],[0,4,10],[34,4,10],[33,3,12],[48,4,10],[47,3,10]],
 [[62,4,6],[6,4,10],[19,4,10],[18,3,10],[78,4,12],[5,3,10],[76,3,12]],
 [[100,4,5],[90,4,8],[102,3,8],[7,3,10],[107,4,15],[4,4,12]]
];
export const coreIds=[8,16,117,17];
export function coreMoves():Step[]{
 return coreIds.map((id,i)=>({...step(id,2),reps:[30,12,8,8][i]}));
}
export function withCore(moves:Step[],quick=false){
 const extra=coreMoves().filter(m=>!moves.some(old=>old.id===m.id));
 if(moves.length+extra.length>15)return null;
 if(!extra.length)return moves;
 return [...moves,...(quick?extra.map(m=>({id:m.id,sets:0,reps:0})):extra)];
}

export function lunePlan(plan:Plan,today:string,weekend=5):Plan{
 const {exceptions,lastChange,previousWeek,pack,...weekly}=plan;
 const slots=prescriptions.map((list,i)=>({
   day:[1,3,weekend===6?6:5][i],moves:list.map(([id,sets,reps])=>({id,sets,reps}))
 }));
 return {start:pack==="lune"?plan.start:today,minutes:90,effort:"normal",sets:4,level:2,
   groups:groupList(slots.flatMap(s=>s.moves)),slots,pack:"lune",
   previousWeek:previousWeek??weekly,...(exceptions&&{exceptions}),...(lastChange&&{lastChange})};
}
export function restoreWeek(plan:Plan):Plan{
 const {previousWeek,exceptions,lastChange}=plan;
 if(!previousWeek)return plan;
 return {...previousWeek,...(exceptions&&{exceptions}),...(lastChange&&{lastChange})};
}
// A copied day can be moved to a different weekday and keep its training cues.
export function sessionIndex(moves:Step[]){
 const scores=prescriptions.map(list=>list.filter(([id])=>moves.some(m=>id===m.id)).length);
 const n=Math.max(...scores);
 return n>=2?scores.indexOf(n):-1;
}

export function setWeekend(plan:Plan,day:number):Plan{
 return {...plan,slots:plan.slots.map((s,i)=>i===2?{...s,day:day===6?6:5}:s)};
}
export function editSlot(plan:Plan,index:number,moves:Step[]):Plan{
 const slots=plan.slots.map((s,i)=>i===index?{...s,moves}:s);
 return {...plan,slots,groups:groupList(slots.flatMap(s=>s.moves))};
}
export function countSets(moves:Step[]){
 return moves.reduce((n,m)=>n+m.sets,0);
}
