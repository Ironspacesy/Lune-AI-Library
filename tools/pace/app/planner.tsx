"use client";
import {useState} from "react";
import {CoreButton} from "./core-pack";
import {LuneEntry,RampNote} from "./lune-ui";
import {PlanBuddy} from "./plan-buddy";
import {type Activity} from "./activities";
import {budgetPlan} from "./budget";
import {type States,readiness,waiting,effortLabels} from "./readiness";
import {workload,scheduleIssues,recoveryIssues,upcoming} from "./plan-check";
import {BodyStatus} from "./body-status";
import {Estimate,Controls,Notes,DayBuilder,validMinutes,groupsFor} from "./planning-ui";
import {PersonStanding,ChevronLeft,ArrowUp,ArrowDown,Check,Plus,X,ChevronRight,SlidersHorizontal,CalendarDays,Info,ClipboardList,RefreshCw} from "lucide-react";
import {Sheet,SelectGroups,Catalogue,Stepper,Precautions} from "./widgets";
import {type Step,type Plan,type Slot,type Entry,groupList,parts,title,gear,dayStr,wd,weeks,weekStart,shift,step,slotFor,exercises,dayChoices,generate,duration,compatibleTargets,targetList} from "./fitness";
import {changeDates,datesOf} from "./calendar-plan";
import {Recovery,weeklyPairs,datePairs} from "./recovery";
import {MuscleMap} from "./anatomy";
import {muscleHighlights} from "./coach";
import {muscleRows} from "./focus-detail";
import {regions,primary} from "./muscles";
import "./targets.css";
type Props={activities?:Activity[],walks?:Record<string,number>,lune?:()=>void,plan:Plan,today:string,save:(p:Plan)=>void,pending:boolean,close:()=>void};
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
export function PlanForm({activities,walks,lune,plan,today,save,pending,close,logs,seed,states=readiness(logs)}:Props&{logs:Record<string,Entry>,seed?:string[],states?:States}){
  const [map,showMap]=useState(seed!==undefined);
  const [groups,setGroups]=useState(plan.groups),[days,setDays]=useState(plan.slots.map(x=>x.day)),[level,setLevel]=useState(plan.level),[sets,setSets]=useState(plan.sets);
  const [minutes,setMinutes]=useState(plan.minutes??45),[effort,setEffort]=useState(plan.effort??"normal");
  const [targets,change]=useState(()=>seed??compatibleTargets(plan.groups,plan.level,plan.targets??[]));
  function select(next:number[]){
    setGroups(next);
    change(targets.filter(n=>next.some(g=>regions[g].includes(n))));
  }
  const picked=map?groupsFor(targets):groups;
  const blocked=targets.filter(n=>!compatibleTargets(picked,level,targets).includes(n));
  const draft=days.length&&picked.length&&validMinutes(minutes)&&!blocked.length?
    {...budgetPlan(today,picked,days,level,sets,targets,minutes,effort,waiting(states)),minutes,effort,exceptions:plan.exceptions,lastChange:plan.lastChange,previousWeek:plan.previousWeek}:null;
  const all=draft?.slots.flatMap(slot=>slot.moves)??[];
  const missing=targets.filter(n=>!targetList(all).includes(n));
  const notes=draft?[...scheduleIssues(draft),...recoveryIssues(draft,today,states,upcoming(today).filter(d=>!logs[d]))]:[];
  const dates=Array.from({length:7},(_,i)=>shift(today,i));
  const overrides=dates.filter(d=>draft?.exceptions?.[d]!==undefined);
  const canSave=draft&&!missing.length&&!pending;
  return <Sheet name="制定训练计划" close={close} footer={<button className="btn primary full" disabled={!canSave} onClick={()=>draft&&save(draft)}><Check/>保存每周计划{canSave&&notes.length>0?" · 有调整建议":""}</button>}>
    {lune&&!map&&<LuneEntry plan={plan} open={lune} disabled={pending}/>}
    <div className="choice planner-tabs"><button aria-pressed={!map} onClick={()=>{if(map&&targets.length)setGroups(groupsFor(targets));showMap(false)}}><CalendarDays size={17}/>按日程排</button>
    <button aria-pressed={map} onClick={()=>showMap(true)}><PersonStanding size={18}/>点肌群排</button></div>
    <div className="plan-selector">
    {map&&<><BodyStatus states={states} selected={targets} change={change}/>
      {!!blocked.length&&<p className="warn">{blocked.join("、")}需要更换器材，或点名称取消。</p>}</>}
    <h3>每周频次</h3><div className="choice frequency">{[1,2,3,4,5,6,7].map(n=><button key={n} aria-label={"每周"+n+"次"} aria-pressed={days.length===n} onClick={()=>setDays(dayChoices(wd(today),n))}>{n} 次</button>)}</div>
    <h3>训练日 <small>点星期调整，每周重复</small></h3>
    <div className="choice frequency plan-days">{weeks.map((w,i)=>{
      const slot=draft?.slots.find(s=>s.day===i);
      return <button key={w} aria-label={"周"+w} aria-pressed={days.includes(i)} onClick={()=>setDays(days.includes(i)?days.filter(d=>d!==i):[...days,i])}>
        {w}<small>{slot?duration(slot.moves)+"′":days.includes(i)?"练":"休"}</small>
      </button>})}</div>
    {!map&&<><div className="between parts-head"><h3>训练部位</h3><button className="link" onClick={()=>select(groups.length===6?[]:parts.map((_,i)=>i))}>{groups.length===6?"清空":"全选"}</button></div>
    <SelectGroups value={groups} onChange={select}/>
    {groups.length>0&&<FocusPicker groups={groups} targets={targets} change={change} level={level}/>}</>}
    <Controls {...{minutes,setMinutes,sets,setSets,effort,setEffort,level,setLevel}}/>
    {!draft?(!picked.length||!days.length?<p className="warn">请至少选择一个{map?"肌群":"部位"}和一个训练日。</p>:null):<>
      <PlanBuddy {...{today,logs,activities,walks}} plan={draft}/>
      <h3>每周安排 <small>点开查看动作和组数</small></h3>
      <Notes items={notes}/>
      {[...draft.slots].sort((a,b)=>a.day-b.day).map(s=><details className="plan-preview" key={s.day}>
        <summary><strong>周{weeks[s.day]}</strong><span>{groupList(s.moves).map(g=>parts[g]).join("、")}<small className="target-sub">{focusText(s.moves,draft.targets)}</small></span>
        <small className={duration(s.moves)>minutes?"warn":""}>{s.moves.length} 动作 · {duration(s.moves)} 分</small></summary>
        {s.moves.map(m=><div key={m.id}>{exercises[m.id].name}<small>{m.sets} 组 × {m.reps} {exercises[m.id].unit}</small></div>)}</details>)}
      {!!missing.length&&<p className="warn">单次最多安排 15 个动作。{missing.join("、")}还没排进计划，请增加训练日或减少细分肌群。</p>}
      {overrides.length>0&&<p className="hint">{overrides.map(dayStr).join("、")}沿用单日调整，优先于新计划。</p>}
      <Estimate/>
      <p className="hint">保存会从今天起替换固定动作清单，保留打卡和单日调整。开始训练时按体感调整强度。</p>
    </>}
    <Precautions/></div>
  </Sheet>
}
export function SlotEditor({activities,walks,plan,day,save,pending,close,open,once,logs,today,states=readiness(logs)}:Props&{states?:States,logs:Record<string,Entry>,day:number,once?:string,open:(i:number)=>void}){
  const [moves,change]=useState((once?slotFor(plan,once):plan.slots.find(s=>s.day===day))?.moves||[]),[adding,add]=useState(false);
  const [building,build]=useState(false);
  const [minutes,setMinutes]=useState(plan.minutes),[effort,setEffort]=useState(plan.effort);
  const date=once??shift(today,(day-wd(today)+7)%7);
  const patch=(i:number,step:Partial<Step>)=>change(moves.map((m,j)=>i===j?{...m,...step}:m));
  const slots=plan.slots.map(s=>s.day===day?{day,moves}:s);
  const assigned=slots.flatMap(s=>s.moves),remaining=targetList(assigned);
  const savedPlan={...plan,slots,groups:groupList(assigned),targets:plan.targets?.filter(n=>remaining.includes(n))};
  const proposed=once?changeDates(plan,{[once]:moves}):savedPlan;
  function reorder(i:number,j:number){const next=moves.slice();[next[i],next[j]]=[next[j],next[i]];change(next)}
  return <Sheet name={once?dayStr(once)+" · 单次训练":"每周"+weeks[day]+"的固定动作"} close={close} footer={<button className="btn primary full" disabled={!moves.length||pending} onClick={()=>save(proposed)}>{once?"仅保存这一天":"保存每周动作清单"}</button>}>
    <button className="btn soft full map-build" onClick={()=>build(true)}><PersonStanding/>点肌群生成动作</button>
    <CoreButton moves={moves} onChange={change}/>
    {building&&<DayBuilder {...{states,today,date,current:moves,once:!!once}} plan={{...plan,minutes,effort}} close={()=>build(false)} apply={(next,n,e)=>{change(next);setMinutes(n);setEffort(e);build(false)}}/>}
    {moves.length>0&&<>
      <div className="between"><b>约 {duration(moves,plan.pack)} 分钟</b><small>{moves.length} 个动作 · {moves.reduce((n,m)=>n+m.sets,0)} 组</small></div>
      {plan.pack&&<RampNote moves={moves}/>}
      <PlanBuddy {...{today,logs,activities,walks,once}} focusDay={once?undefined:day} plan={proposed}/>
      <Notes items={[...workload(moves,minutes,effort,plan.pack),...recoveryIssues(changeDates(plan,{[date]:moves}),today,states,[date])]}/>
      <Recovery quiet pairs={once?datePairs(changeDates(plan,{[once]:moves}),[once],today,logs):weeklyPairs({...plan,slots},day)}/>
    </>}
    {moves.map((m,i)=>{const e=exercises[m.id];return <div className="edit-row" key={m.id}>
      <div className="between"><button className="inline" onClick={()=>open(m.id)}><img className="pose" alt="" src={"/motions/"+e.id+"-b.svg"}/><b>{e.name}</b><ChevronRight size={17}/></button><div className="edit-actions"><button className="icon" disabled={!i} aria-label={"上移"+e.name} onClick={()=>reorder(i,i-1)}><ArrowUp size={16}/></button><button className="icon" disabled={i===moves.length-1} aria-label={"下移"+e.name} onClick={()=>reorder(i,i+1)}><ArrowDown size={16}/></button><button className="icon" onClick={()=>change(moves.filter((_,j)=>j!==i))} aria-label={"移除"+e.name}><X/></button></div></div>
      <div className="between"><Stepper label="组数" value={m.sets} min={1} max={12} set={n=>patch(i,{sets:n})} unit="组"/><Stepper label={e.unit} value={m.reps} min={1} max={999} set={n=>patch(i,{reps:n})} unit={e.unit}/></div>
    </div>})}
    {!moves.length&&<p className="hint">选好想练的动作后，可调整顺序、组数和次数。</p>}
    {moves.length<15&&<button className="btn line full" onClick={()=>add(true)}><Plus/>添加动作</button>}
    {adding&&<Sheet name="添加动作" close={()=>add(false)}><Catalogue open={open} maxGear={once?2:plan.level} current={moves.map(m=>m.id)} choose={id=>{change([...moves,step(id,plan.sets)]);add(false)}}/></Sheet>}
  </Sheet>
}
export function PlanView({lune,disabled,plan,edit,setup,today,onDay,logs,mapSetup,states=readiness(logs)}:{lune?:()=>void,disabled?:boolean,states?:States,mapSetup?:()=>void,plan:Plan,edit:(day:number)=>void,setup:()=>void,today:string,onDay:(d:string)=>void,logs:Record<string,Entry>}){
  const [offset,setOffset]=useState(0);
  const days=datesOf(shift(today,offset*7));
  const highlights=muscleHighlights(muscleRows(plan.slots.flatMap(s=>s.moves)));
  return <div className="dashboard"><section className="panel block week-plan">
    <div className="between week-heading"><h2>{offset?dayStr(days[0])+" – "+dayStr(days[6]):"本周安排"}</h2>
      <div className="inline"><button className="icon" onClick={()=>setOffset(offset-1)} aria-label="上一周"><ChevronLeft/></button>
      <button className="link" onClick={()=>setOffset(0)}>本周</button><button className="icon" onClick={()=>setOffset(offset+1)} aria-label="下一周"><ChevronRight/></button></div>
    </div>
    {lune&&<LuneEntry plan={plan} open={lune} disabled={disabled}/>}
    <div className="plan-entries"><button className="btn soft compact" onClick={setup}><CalendarDays/>按日程排</button><button className="btn soft compact" onClick={mapSetup}><PersonStanding/>点肌群排</button></div>
    <Notes items={[...recoveryIssues(plan,today,states,days.filter(d=>!logs[d])),...days.filter(d=>d>=today&&!logs[d]).flatMap(d=>workload(slotFor(plan,d)?.moves??[],plan.minutes,plan.effort,plan.pack).map(tip=>dayStr(d)+" · "+tip))]}/>
    <Recovery quiet pairs={datePairs(plan,days,today,logs)} groups={plan.groups}/>
    {days.map((d,i)=>{const s=slotFor(plan,d),logged=!!logs[d];
      return <button className={"day-row "+(s||logged?"":"off ")+(d===today?" selected":"")} key={d} onClick={()=>onDay(d)}>
        <div><b>周{weeks[i]}</b><small>{dayStr(d)}</small></div>
        <div className="flex1"><b>{logged?"已打卡":s?title(groupList(s.moves)):d<plan.start?"计划开始前":"休息日"}</b>
        {s&&!logged&&!!plan.targets?.length&&<small className="target-sub">{focusText(s.moves,plan.targets)}</small>}
        {s&&!logged&&<small>{s.moves.length} 个动作 · 约 {duration(s.moves,plan.pack)} 分钟</small>}</div>
        {d===today?<span className="tag">今天</span>:plan.exceptions?.[d]?<span className="tag">已调整</span>:s&&d<today&&!logged?<small>未打卡</small>:null}
        {s||logged||d<today?<ChevronRight/>:<Plus/>}
      </button>})}
    </section>
    <div className="stack"><section className="panel block"><div className="between"><h2>固定周计划</h2><span className="muted">{gear[plan.level]}</span></div>
    {plan.minutes&&<p className="hint">{plan.pack?"每次预算":"每次"} {plan.minutes} 分钟 · {effortLabels[plan.effort??"normal"]}</p>}
    {!!plan.targets?.length&&<small className="target-sub">重点 · {plan.targets.join("、")}</small>}
    {plan.slots.slice().sort((a,b)=>a.day-b.day).map(s=><button className="pref" key={s.day} onClick={()=>edit(s.day)}>周{weeks[s.day]}　{title(groupList(s.moves))}<ChevronRight/></button>)}
    <MuscleMap {...highlights}/>
    <div className="target-list">{plan.groups.map(g=><span key={g}>{parts[g]}</span>)}</div><button className="btn soft full" onClick={setup}><SlidersHorizontal/>调整部位和频次</button></section>
    <Recovery groups={plan.groups}/><Precautions/></div>
  </div>
}
