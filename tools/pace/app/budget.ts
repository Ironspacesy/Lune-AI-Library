import {compatibleTargets,duration,exercises,step,wd,type Plan,type Slot} from "./fitness";
import {primary,regions,secondary} from "./muscles";

export type Intensity = "light" | "normal" | "hard";

// These are limits on optional additions, not requirements or estimates of strength.
const extras={
  light: {moves:4, totalSets:10, muscleSets:5, weeklySets:8},
  normal:{moves:6, totalSets:16, muscleSets:8, weeklySets:12},
  hard:  {moves:8, totalSets:21, muscleSets:10,weeklySets:15}
};
const pool=exercises.map(({part,level,id})=>({part,level,id,main:primary(id),assist:secondary(id)}));
type Choice=typeof pool[number];

// At most six targets per region. Solve the small set-cover problem exactly so
// two compound exercises can fit a short slot where three isolated ones cannot.
// Each task retains interchangeable exercises for the scheduling step.
function tasksFor(choices:Choice[],focus:string[]){
  if(!focus.length)return [choices];
  const variants=new Map<number,Choice[]>();
  for(const c of choices){
    const mask=focus.reduce((bits,name,i)=>c.main.includes(name)?bits|(1<<i):bits,0);
    if(!variants.has(mask))variants.set(mask,[]);
    variants.get(mask)!.push(c);
  }
  const best:number[][]=[[]];
  for(let pending=1;pending<(1<<focus.length);pending++){
    for(const mask of variants.keys()){
      if(!(pending&mask))continue;
      const rest=best[pending&~mask];
      if(!best[pending]||rest.length+1<best[pending].length)best[pending]=[mask,...rest];
    }
  }
  return best.at(-1)!.map(mask=>variants.get(mask)!);
}

export function budgetPlan(start:string,groups:number[],days:number[],level:number,sets:number,
  targets:string[],minutes:number,mode:Intensity,avoid:Record<string,number>={}):Plan {
  const selected=compatibleTargets(groups,level,targets);
  const slots:Slot[]=days.map(day=>({day,moves:[]}));
  const caps=extras[mode];
  const eligible:Choice[]=[];
  const tasks=groups.flatMap(part=>{
    const focus=regions[part].filter(name=>selected.includes(name));
    const choices=pool.filter(c=>c.part===part&&c.level<=level&&
      (!focus.length||c.main.some(name=>focus.includes(name))));
    eligible.push(...choices);
    return tasksFor(choices,focus).map((options,i)=>({options,i}));
  });
  const delay=(c:Choice)=>Math.max(0,...c.main.map(n=>avoid[n]??0));
  const wait=(task:typeof tasks[number])=>Math.min(...task.options.map(delay));
  // Give each part a first pass before assigning extra targets. This also
  // preserves a mix of body parts if the selection exceeds the 15-move limit.
  tasks.sort((a,b)=>a.i-b.i||wait(b)-wait(a)||a.options.length-b.options.length);
  const scheduled=slots.map(slot=>({
    slot, hours:24*((slot.day-wd(start)+7)%7),
    main:new Map<string,number>(), assist:new Set<string>(), parts:new Set<number>()
  }));
  const weekly=new Map<string,number>(),used=new Set<number>();
  type Day=typeof scheduled[number];

  function place(options:Choice[],available:Day[],extra=false) {
    let best:{d:Day,c:Choice,score:number}|undefined;
    for(const d of available){
      const {moves,day}=d.slot;
      const count=moves.length+1;
      if(count>15)continue;
      if(extra&&(count>caps.moves||count*sets>caps.totalSets))continue;
      const neighbors=scheduled.filter(o=>[1,6].includes(Math.abs(o.slot.day-day)));
      for(const c of options){
        if(moves.some(m=>m.id===c.id))continue;
        const time=duration([...moves,step(c.id,sets)]);
        const late=Math.max(0,time-minutes);
        if(extra&&late)continue;
        const today=Math.max(...c.main.map(n=>d.main.get(n)??0));
        const week=Math.max(...c.main.map(n=>weekly.get(n)??0));
        const remaining=Math.max(0,delay(c)-d.hours);
        const consecutive=neighbors.some(o=>c.main.some(n=>o.main.has(n)));
        if(extra&&(remaining||consecutive||today+sets>caps.muscleSets||week+sets>caps.weeklySets))continue;
        const indirect=c.assist.some(n=>(avoid[n]??0)>d.hours)||
          neighbors.some(o=>c.assist.some(n=>o.main.has(n))||c.main.some(n=>o.assist.has(n)));
        // Stay in budget first. Then avoid ongoing recovery, repeated direct
        // work on neighboring days (including Sun–Mon), and redundant volume.
        const score=(late?10000+late*80:0)+(remaining?1200+Math.min(remaining,168):0)+
          (consecutive?600:0)+count*55+time+today*6+week*2+(indirect?18:0)+
          (used.has(c.id)?4:0)-(d.parts.has(c.part)?7:0)-c.main.length*2;
        if(!best||score<best.score)best={d,c,score};
      }
    }
    if(!best)return false;
    const {d,c}=best;
    d.slot.moves.push(step(c.id,sets));
    d.parts.add(c.part);
    used.add(c.id);
    for(const n of c.main){
      d.main.set(n,(d.main.get(n)??0)+sets);
      weekly.set(n,(weekly.get(n)??0)+sets);
    }
    for(const n of c.assist)d.assist.add(n);
    return true;
  }

  for(const {options} of tasks)place(options,scheduled);
  // Respect requested training days even for an impossible schedule. Caller
  // shows a non-blocking conflict / overtime notice for these minimum sessions.
  for(const d of scheduled)if(!d.slot.moves.length)place(eligible,[d]);
  for(let pass=0;pass<caps.moves;pass++){
    let added=false;
    for(const d of scheduled)if(place(eligible,[d],true))added=true;
    if(!added)break;
  }
  return {start,groups,slots,level,sets,...(selected.length?{targets:selected}:{})};
}
