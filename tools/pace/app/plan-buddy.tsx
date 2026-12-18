import {useEffect,useMemo,useRef,useState} from "react";
import {ArrowRight,ChevronDown,RotateCcw} from "lucide-react";
import {type Entry,type Plan,dayStr,duration,groupList,parts,shift,slotFor,weeks} from "./fitness";
import {type Activity} from "./activities";
import {BuddyArt} from "./buddy-art";
import {buddyPower} from "./buddy";
import "./plan-buddy.css";

type Props={
  plan:Plan,today:string,logs:Record<string,Entry>,once?:string,focusDay?:number,
  activities?:Activity[],walks?:Record<string,number>
};
type Scenario="follow"|"rest"|"repeat";

// All synthetic check-ins live only inside this function. Resolve the same
// dated overrides as the planner, including a day explicitly cleared for rest.
export function projectBuddy({plan,today,logs,once,focusDay,activities=[],walks={}}:Props,
  scenario:Scenario="follow",fresh=false){
  const sample:Record<string,Entry>=fresh?{}:{...logs};
  const at=(d:string)=>buddyPower(d,sample,fresh?[]:activities,fresh?{}:walks);
  const first=plan.start>today?plan.start:today;
  const end=once??shift(first,20);
  if(end<today||once&&logs[once])return null;
  let before=at(today),count=0,last="";
  // A one-off preview compares entry and exit on that date, including
  // preceding planned sessions. The game only looks back 42 calendar days.
  const earliest=shift(end,-41);
  const start=earliest>today?earliest:today;
  for(let d=start;d<=end;d=shift(d,1)){
    if(d===once)before=at(d);
    if(!fresh&&logs[d])continue;
    const moves=slotFor(plan,d)?.moves;
    if(!moves?.length)continue;
    sample[d]={date:d,moves,groups:groupList(moves),minutes:duration(moves,plan.pack),effort:plan.effort,note:""};
    if(d>=first||d===once){
      last=d;
      count++;
    }
  }
  if(!last||once&&last!==once)return null;
  const followed=at(last);
  const label=once?dayStr(once)+" 练后":"跟练 "+count+" 次";
  if(scenario==="follow"){
    return {before,after:followed,left:once?"当天练前":fresh?"从零出发":"现在",right:label};
  }
  if(scenario==="rest")return {before:followed,after:at(shift(last,10)),left:label,right:"再歇 10 天"};
  // A deliberately dense comparison, never a suggestion or a saved slot.
  for(let i=1;i<=3;i++){
    const date=shift(last,i);
    const moves=plan.slots.find(s=>s.day===focusDay)?.moves??sample[last].moves;
    sample[date]={...sample[last],date,moves,groups:groupList(moves),effort:"hard"};
  }
  return {before:followed,after:at(shift(last,3)),left:label,right:focusDay===undefined?"再猛练 3 天":"周"+weeks[focusDay]+"动作连练 3 天"};
}

type Projection=NonNullable<ReturnType<typeof projectBuddy>>;
function feedback({before,after}:Projection,scenario:Scenario){
  const tired=after.fatigued.map(g=>parts[g]);
  if(tired.length){
    const area=tired.slice(0,2).join("、")+(tired.length>2?"等部位":"");
    return scenario==="repeat"?"每天硬练同一套，"+area+"扛不住了！":area+"累了，给我排点休息吧。";
  }
  if(scenario==="rest")return "休息十天，肌肉也去度假了。";
  const gains=after.power.map((n,g)=>({g,d:n-before.power[g]})).filter(x=>x.d>.01).sort((a,b)=>b.d-a.d);
  if(!gains.length)return "不用为我多加组，按自己的节奏来。";
  const names=gains.slice(0,2).map(x=>parts[x.g]).join("、");
  return names+(gains.length>2?"等 "+gains.length+" 个部位":"")+"长起来啦！";
}

function Comparison({result,scenario,replay,canReset,fresh,reset}:{
  result:Projection,scenario:Scenario,replay:number,canReset:boolean,fresh:boolean,reset:()=>void
}){
  const [back,turn]=useState(false);
  const [played,play]=useState(-1);
  const stage=useRef<HTMLDivElement>(null);
  // Wait for the preview to scroll into view before starting the first morph.
  useEffect(()=>{
    if(!stage.current||!window.IntersectionObserver||window.matchMedia?.("(prefers-reduced-motion: reduce)").matches){
      play(replay);
      return;
    }
    let timer:number;
    const observer=new IntersectionObserver(entries=>{
      if(entries.some(e=>e.isIntersecting)){
        observer.disconnect();
        timer=window.setTimeout(()=>play(replay),90);
      }
    },{threshold:.25});
    observer.observe(stage.current);
    return ()=>{observer.disconnect();window.clearTimeout(timer)};
  },[replay]);
  const {before,after,left,right}=result,shown=played===replay?after:before;
  return <>
    <div className="pb-stage" ref={stage}>
      <div>
        <BuddyArt power={before.power} fatigued={before.fatigued} back={back}/>
        <span>{left}</span>
      </div>
      <div className="pb-center">
        {canReset&&<button type="button" onClick={reset}>{fresh?"用记录":"从零看"}</button>}
        <ArrowRight size={20} aria-hidden/>
        <button type="button" onClick={()=>turn(!back)}><RotateCcw size={14}/>{back?"正面":"背面"}</button>
      </div>
      <div>
        <BuddyArt key={replay} power={shown.power} fatigued={shown.fatigued} back={back}
          active={played===replay&&scenario==="follow"&&!after.fatigued.length}/>
        <strong>{right}</strong>
      </div>
    </div>
    <div className={"pb-says"+(after.fatigued.length?" tired":"")} role="status">{feedback(result,scenario)}</div>
  </>;
}

export function PlanBuddy({plan,today,logs,once,focusDay,activities,walks}:Props){
  const [expanded,expand]=useState(true),[fresh,reset]=useState(false);
  const [scenario,select]=useState<Scenario>("follow"),[replay,again]=useState(0);
  const result=useMemo(()=>projectBuddy({plan,today,logs,once,focusDay,activities,walks},scenario,fresh),
    [plan,today,logs,once,focusDay,activities,walks,scenario,fresh]);
  if(!result)return null;
  const canReset=!once&&scenario==="follow"&&(fresh||result.before.power.some(n=>n>0));
  const modes=[["follow",once?"练这次":"跟练 3 周"],["rest","再歇 10 天"],["repeat","连练同一套"]] as const;
  return <section className="plan-buddy" aria-label="小骨训练预览">
    <button type="button" className="pb-fold" aria-expanded={expanded} onClick={()=>expand(!expanded)}>
      <strong>小骨试练</strong><small>游戏预览 · 不计入打卡</small><ChevronDown size={16}/>
    </button>
    {expanded&&<>
      <Comparison {...{result,scenario,replay,canReset,fresh}} reset={()=>{reset(!fresh);again(n=>n+1)}}/>
      <div className="pb-modes" role="group" aria-label="模拟情景">
        {modes.map(([key,label])=><button type="button" key={key} aria-pressed={scenario===key}
          onClick={()=>{select(key);again(n=>n+1)}}>{label}</button>)}
      </div>
    </>}
  </section>;
}
