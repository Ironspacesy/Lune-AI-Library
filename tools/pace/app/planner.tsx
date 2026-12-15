"use client";
import {useState} from "react";
import {ChevronLeft,ArrowUp,ArrowDown,Check,Plus,X,ChevronRight,SlidersHorizontal,CalendarDays,Info,ClipboardList,RefreshCw} from "lucide-react";
import {Sheet,SelectGroups,Catalogue,Stepper,Precautions} from "./widgets";
import {type Step,type Plan,type Slot,type Entry,groupList,parts,title,gear,dayStr,wd,weeks,weekStart,shift,step,slotFor,exercises,dayChoices,generate,duration,compatibleTargets,targetList} from "./fitness";
import {changeDates,datesOf} from "./calendar-plan";
import {Recovery,weeklyPairs,datePairs} from "./recovery";
import {MuscleMap} from "./anatomy";
import {muscleHighlights} from "./coach";
import {muscleRows} from "./focus-detail";
import {regions,primary} from "./muscles";
import "./targets.css";
type Props={plan:Plan,today:string,save:(p:Plan)=>void,pending:boolean,close:()=>void};
function FocusPicker({groups,targets,change,level}:{groups:number[],targets:string[],change:(v:string[])=>void,level:number}){
  const [expanded,setExpanded]=useState(false);
  const available=compatibleTargets(groups,level,regions.flat());
  const blocked=targets.filter(n=>!available.includes(n));
  function toggle(name:string){
    if(targets.includes(name))change(targets.filter(n=>n!==name));
    else if(available.includes(name))change([...targets,name]);
  }
  return <>
    <details className="target-picker" onToggle={e=>setExpanded(e.currentTarget.open)}>
      <summary><span>细分肌群</span><small>{targets.length?targets.join("、"):"可选 · 点图选肌群"}</small></summary>
      <p>按已选部位和器材筛选。可多选，再点一次取消。</p>
      {expanded&&<MuscleMap main={targets} onPick={toggle} pickable={[...available,...blocked]}/>}
      {groups.slice().sort((a,b)=>a-b).map(g=>{
        const names=regions[g],all=targets.filter(n=>!names.includes(n));
        return <div className="target-line" key={g}>
          <div className="target-head"><b>{parts[g]}</b>
          <button aria-label={parts[g]+"不限肌群"} aria-pressed={all.length===targets.length} onClick={()=>change(all)}>不限</button></div>
          <div className="target-chips">{names.map(n=>{
            const on=targets.includes(n),can=available.includes(n);
            const why=can?"":exercises.some(e=>e.level===1&&primary(e.id).includes(n))?"需哑铃":"需健身房";
            return <button key={n} aria-pressed={on} disabled={!can&&!on} onClick={()=>toggle(n)}>
              {on&&<Check size={14}/>}{n}{why&&<small>{why}</small>}
            </button>
          })}</div>
        </div>
      })}
      {targets.length>0&&<button className="link" onClick={()=>change([])}>清空细分选择</button>}
    </details>
    {!!blocked.length&&<div className="target-warning" role="status">
      当前器材无法覆盖{blocked.join("、")}，可更换器材或
      <button onClick={()=>change(targets.filter(n=>available.includes(n)))}>移除这些选择</button>。
    </div>}
  </>
}
function focusText(moves:Step[],targets?:string[]){
  return targetList(moves).filter(n=>targets?.includes(n)).join("、");
}
export function PlanForm({plan,today,save,pending,close,logs}:Props&{logs:Record<string,Entry>}){
  const [groups,setGroups]=useState(plan.groups),[days,setDays]=useState(plan.slots.map(x=>x.day)),[level,setLevel]=useState(plan.level),[sets,setSets]=useState(plan.sets);
  const [targets,change]=useState(()=>compatibleTargets(plan.groups,plan.level,plan.targets??[]));
  function select(next:number[]){
    setGroups(next);
    change(targets.filter(n=>next.some(g=>regions[g].includes(n))));
  }
  const draft=days.length&&groups.length?generate(today,groups,days,level,sets,targets):null;
  const blocked=draft&&targets.length!==(draft.targets?.length??0);
  const covered=draft?targetList(draft.slots.flatMap(slot=>slot.moves)):[];
  const missing=draft?.targets?.filter(n=>!covered.includes(n))??[];

  const yesterday=shift(today,-1);
  const recent=draft&&logs[yesterday]?datePairs({...draft,exceptions:plan.exceptions},[yesterday],today,logs):[];
  return <Sheet name="制定训练计划" close={close} footer={<button className="btn primary full" disabled={!draft||pending||!!blocked||!!missing.length} onClick={()=>draft&&save({...draft,exceptions:plan.exceptions})}><Check/>保存每周计划</button>}>
    <div className="plan-selector"><div className="between"><h3>训练部位</h3><button className="link" onClick={()=>select(groups.length===6?[]:parts.map((_,i)=>i))}>{groups.length===6?"清空":"全选"}</button></div>
    <SelectGroups value={groups} onChange={select}/>
    {groups.length>0&&<FocusPicker groups={groups} targets={targets} change={change} level={level}/>}
    <h3>每周频次</h3><div className="choice frequency">{[1,2,3,4,5,6,7].map(n=><button key={n} aria-label={"每周"+n+"次"} aria-pressed={days.length===n} onClick={()=>setDays(dayChoices(wd(today),n))}>{n} 次</button>)}</div>
    <h3>训练日 <small>点选星期可调整</small></h3><div className="choice frequency">{weeks.map((w,i)=><button key={w} aria-pressed={days.includes(i)} onClick={()=>setDays(days.includes(i)?days.filter(d=>d!==i):[...days,i])}>{w}</button>)}</div>
    {draft&&<Recovery pairs={[...recent,...weeklyPairs(draft)]} groups={groups}/>}
    <h3>可用器材</h3><div className="choice grid3">{["仅徒手","哑铃和徒手","健身房"].map((x,i)=><button key={x} aria-pressed={i===level} onClick={()=>setLevel(i)}>{x}</button>)}</div>
    <div className="between set-control"><h3>每个动作</h3><Stepper value={sets} min={1} max={5} set={setSets} unit="组" label="组数"/></div>
    {!draft?<p className="warn">请至少选择一个部位和一个训练日。</p>:blocked?<p className="warn">请调整上方的细分肌群或可用器材。</p>:<>
      <h3>每周安排 <small>保存后从今天起重复</small></h3>
      {[...draft.slots].sort((a,b)=>a.day-b.day).map(s=><div className="preview-line" key={s.day}><strong>周{weeks[s.day]}</strong><span>{groupList(s.moves).map(g=>parts[g]).join("、")}{draft.targets&&<span className="target-sub">{focusText(s.moves,draft.targets)}</span>}</span><small>{s.moves.length} 个动作</small></div>)}
      {!!missing.length&&<p className="warn">单次最多安排 15 个动作。{missing.join("、")}还没排进计划，请增加训练日或减少细分肌群。</p>}
      <p className="hint">重新生成会替换每周的动作清单，保留打卡和单日调整。刚开始可以把每个动作调到 1–2 组。</p>
    </>}
    <Precautions/></div>
  </Sheet>
}
export function SlotEditor({plan,day,save,pending,close,open,once,logs,today}:Props&{logs:Record<string,Entry>,day:number,once?:string,open:(i:number)=>void}){
  const [moves,change]=useState((once?slotFor(plan,once):plan.slots.find(s=>s.day===day))?.moves||[]),[adding,add]=useState(false);
  const patch=(i:number,step:Partial<Step>)=>change(moves.map((m,j)=>i===j?{...m,...step}:m));
  const slots=plan.slots.map(s=>s.day===day?{day,moves}:s);
  const assigned=slots.flatMap(s=>s.moves),remaining=targetList(assigned);
  const savedPlan={...plan,slots,groups:groupList(assigned),targets:plan.targets?.filter(n=>remaining.includes(n))};
  function reorder(i:number,j:number){const next=moves.slice();[next[i],next[j]]=[next[j],next[i]];change(next)}
  return <Sheet name={once?dayStr(once)+" · 单次训练":"每周"+weeks[day]+"的固定动作"} close={close} footer={<button className="btn primary full" disabled={!moves.length||pending} onClick={()=>save(once?changeDates(plan,{[once]:moves}):savedPlan)}>{once?"仅保存这一天":"保存每周动作清单"}</button>}>
    {moves.length>0&&<Recovery quiet pairs={once?datePairs(changeDates(plan,{[once]:moves}),[once],today,logs):weeklyPairs({...plan,slots},day)}/>}
    {moves.map((m,i)=>{const e=exercises[m.id];return <div className="edit-row" key={m.id}>
      <div className="between"><button className="inline" onClick={()=>open(m.id)}><img className="pose" alt="" src={"/motions/"+e.id+"-b.svg"}/><b>{e.name}</b><ChevronRight size={17}/></button><div className="edit-actions"><button className="icon" disabled={!i} aria-label={"上移"+e.name} onClick={()=>reorder(i,i-1)}><ArrowUp size={16}/></button><button className="icon" disabled={i===moves.length-1} aria-label={"下移"+e.name} onClick={()=>reorder(i,i+1)}><ArrowDown size={16}/></button><button className="icon" onClick={()=>change(moves.filter((_,j)=>j!==i))} aria-label={"移除"+e.name}><X/></button></div></div>
      <div className="between"><Stepper label="组数" value={m.sets} min={1} max={12} set={n=>patch(i,{sets:n})} unit="组"/><Stepper label={e.unit} value={m.reps} min={1} max={999} set={n=>patch(i,{reps:n})} unit={e.unit}/></div>
    </div>})}
    {!moves.length&&<p className="hint">选好想练的动作后，可调整顺序、组数和次数。</p>}
    {moves.length<15&&<button className="btn line full" onClick={()=>add(true)}><Plus/>添加动作</button>}
    {adding&&<Sheet name="添加动作" close={()=>add(false)}><Catalogue open={open} maxGear={once?2:plan.level} current={moves.map(m=>m.id)} choose={id=>{change([...moves,step(id,plan.sets)]);add(false)}}/></Sheet>}
  </Sheet>
}
export function PlanView({plan,edit,setup,today,onDay,logs}:{plan:Plan,edit:(day:number)=>void,setup:()=>void,today:string,onDay:(d:string)=>void,logs:Record<string,Entry>}){
  const [offset,setOffset]=useState(0);
  const days=datesOf(shift(today,offset*7));
  const highlights=muscleHighlights(muscleRows(plan.slots.flatMap(s=>s.moves)));
  return <div className="dashboard"><section className="panel block week-plan">
    <div className="between week-heading"><h2>{offset?dayStr(days[0])+" – "+dayStr(days[6]):"本周安排"}</h2>
      <div className="inline"><button className="icon" onClick={()=>setOffset(offset-1)} aria-label="上一周"><ChevronLeft/></button>
      <button className="link" onClick={()=>setOffset(0)}>本周</button><button className="icon" onClick={()=>setOffset(offset+1)} aria-label="下一周"><ChevronRight/></button></div>
    </div>
    <Recovery pairs={datePairs(plan,days,today,logs)} groups={plan.groups}/>
    {days.map((d,i)=>{const s=slotFor(plan,d),logged=!!logs[d];
      return <button className={"day-row "+(s||logged?"":"off ")+(d===today?" selected":"")} key={d} onClick={()=>onDay(d)}>
        <div><b>周{weeks[i]}</b><small>{dayStr(d)}</small></div>
        <div className="flex1"><b>{logged?"已打卡":s?title(groupList(s.moves)):d<plan.start?"计划开始前":"休息日"}</b>
        {s&&!logged&&!!plan.targets?.length&&<small className="target-sub">{focusText(s.moves,plan.targets)}</small>}
        {s&&!logged&&<small>{s.moves.length} 个动作 · 约 {duration(s.moves)} 分钟</small>}</div>
        {d===today?<span className="tag">今天</span>:plan.exceptions?.[d]?<span className="tag">已调整</span>:s&&d<today&&!logged?<small>未打卡</small>:null}
        {s||logged||d<today?<ChevronRight/>:<Plus/>}
      </button>})}
    </section>
    <div className="stack"><section className="panel block"><div className="between"><h2>固定周计划</h2><span className="muted">{gear[plan.level]}</span></div>
    {!!plan.targets?.length&&<small className="target-sub">重点 · {plan.targets.join("、")}</small>}
    {plan.slots.slice().sort((a,b)=>a.day-b.day).map(s=><button className="pref" key={s.day} onClick={()=>edit(s.day)}>周{weeks[s.day]}　{title(groupList(s.moves))}<ChevronRight/></button>)}
    <MuscleMap {...highlights}/>
    <div className="target-list">{plan.groups.map(g=><span key={g}>{parts[g]}</span>)}</div><button className="btn soft full" onClick={setup}><SlidersHorizontal/>调整部位和频次</button></section>
    <Precautions/></div>
  </div>
}
