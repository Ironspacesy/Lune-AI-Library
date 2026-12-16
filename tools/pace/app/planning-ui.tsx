import {useState} from "react";
import {AlertCircle,ChevronDown,Clock3} from "lucide-react";
import {type Effort,type Step,type Plan,gear,wd,exercises,compatibleTargets,targetList,duration,groupList} from "./fitness";
import {regions} from "./muscles";
import {BodyStatus} from "./body-status";
import {effortLabels,waiting,type States} from "./readiness";
import {budgetPlan} from "./budget";
import {workload,daysAhead} from "./plan-check";
import {Sheet,Stepper} from "./widgets";
import "./planning.css";

export function Notes({items}:{items:string[]}){
 if(!items.length)return null;
 return <div className="plan-notes" role="status">
  <div><AlertCircle size={16}/><span>{items[0]}</span></div>
  {items.length>1&&<details><summary>还有 {items.length-1} 条调整建议<ChevronDown size={15}/></summary>
    {items.slice(1).map((item,i)=><p key={i}>{item}</p>)}</details>}
 </div>;
}
export function Controls({minutes,setMinutes,effort,setEffort,sets,setSets,level,setLevel}:{
 minutes:number,setMinutes:(n:number)=>void,effort:Effort,setEffort:(e:Effort)=>void,
 sets:number,setSets:(n:number)=>void,level:number,setLevel?:(n:number)=>void}){
 return <>
  <label className="between time-budget"><b>每次可用时间</b><span><input type="number" inputMode="numeric" aria-label="可用分钟" value={minutes||""} min={10} max={180} onChange={e=>setMinutes(+e.target.value)}/> 分钟</span></label>
  {!validMinutes(minutes)&&<p className="warn">请输入 10–180 的整数分钟。</p>}
  <div className="choice">{[15,30,45,60,90].map(n=><button key={n} aria-pressed={minutes===n} onClick={()=>setMinutes(n)}>{n} 分</button>)}</div>
  <h3>目标强度 <small>调节动作数量，重量按体感选择</small></h3>
  <div className="choice">{(Object.keys(effortLabels) as Effort[]).map(e=><button key={e} aria-pressed={e===effort} onClick={()=>setEffort(e)}>{effortLabels[e]}</button>)}</div>
  {setLevel?<><h3>可用器材</h3><div className="choice grid3">{["仅徒手","哑铃和徒手","健身房"].map((x,i)=><button key={x} aria-pressed={i===level} onClick={()=>setLevel(i)}>{x}</button>)}</div></>:<p className="hint">跟随每周器材 · {gear[level]}</p>}
  <div className="between set-control"><h3>每个动作</h3><Stepper value={sets} min={1} max={5} set={setSets} unit="组" label="组数"/></div>
 </>;
}
export function Estimate(){
 return <details className="time-explain"><summary><Clock3 size={15}/>时间和强度怎么算？</summary>
  <p>预留 5 分钟准备，每个动作切换约 40 秒，组间休息按 90 秒估算。计次动作按每次 3 秒，单侧动作算两边。额外热身和拉伸另计，实际时间会随节奏变化。</p>
  <p>轻松日减少额外动作，高强度日允许更多训练量。目标肌群优先，时间不够时会标出超时。组数和间隔是排课提示，不能推算实际负重或疲劳。</p>
 </details>;
}
export const validMinutes=(n:number)=>Number.isInteger(n)&&n>=10&&n<=180;
export const groupsFor=(names:string[])=>regions.flatMap((row,g)=>row.some(n=>names.includes(n))?[g]:[]);
export function DayBuilder({states,plan,today,date,current,apply,close,once}:{states:States,plan:Plan,today:string,date:string,current:Step[],apply:(moves:Step[],minutes:number,effort:Effort)=>void,close:()=>void,once:boolean}){
 const [selected,change]=useState<string[]>([]),[minutes,setMinutes]=useState(plan.minutes??45);
 const [level,setLevel]=useState(plan.level),[sets,setSets]=useState(plan.sets),[effort,setEffort]=useState(plan.effort??"normal");
 const [append,setAppend]=useState(current.length>0);
 const groups=groupsFor(selected);
 const wait=waiting(states,daysAhead(today,date));
 const unavailable=selected.filter(n=>!compatibleTargets(groups,level,selected).includes(n));
 const base=append?current:[];
 const covered=targetList(base);
 const wanted=selected.filter(n=>!covered.includes(n));
 const budget=minutes-(base.length?duration(base)-5:0);
 const proposed=wanted.length&&validMinutes(minutes)&&!unavailable.length?budgetPlan(date,groupsFor(wanted),[wd(date)],level,sets,wanted,budget,effort,wait).slots[0].moves:[];
 const result=[...base,...proposed.filter(m=>!base.some(x=>x.id===m.id))];
 const missing=selected.filter(n=>!targetList(result).includes(n));
 const waitingOn=targetList(result).filter(n=>wait[n]>0);
 const ok=selected.length>0&&!missing.length&&!unavailable.length&&result.length<=15&&validMinutes(minutes)&&(!append||result.length>current.length);
 return <Sheet name="点图安排动作" close={close} footer={<button className="btn full primary" disabled={!ok} onClick={()=>apply(result,minutes,effort)}>{append?"添加到清单":"使用这份清单"}</button>}>
   {current.length>0&&<div className="choice"><button aria-pressed={append} onClick={()=>setAppend(true)}>保留原动作</button><button aria-pressed={!append} onClick={()=>setAppend(false)}>重新生成</button></div>}
   <BodyStatus states={states} selected={selected} change={change}/>
   <Controls {...{minutes,setMinutes,sets,setSets,effort,setEffort,level,setLevel:once?setLevel:undefined}}/>
   {unavailable.length>0?<p className="warn">器材无法覆盖{unavailable.join("、")}，请调整选择。</p>:
    selected.length>0&&<><h3>清单预览 · 约 {duration(result)} 分钟</h3>
      <p className="hint">{result.map(m=>exercises[m.id].name+" × "+m.sets+"组").join("、")}</p>
      {append&&!wanted.length&&<p className="hint">原清单已覆盖这些肌群，换个部位或选择重新生成。</p>}
      {(result.length>15||missing.length>0)&&validMinutes(minutes)&&<p className="warn">单日最多 15 个动作，请减少选择或分天安排。</p>}
      <Notes items={[...workload(result,minutes,effort),...(waitingOn.length?[waitingOn.join("、")+"可能还在恢复期，可改期或降低强度。"]:[])]}/>
    </>}
   <Estimate/>
 </Sheet>
}
