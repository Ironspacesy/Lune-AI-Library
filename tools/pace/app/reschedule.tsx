"use client";
import {useState} from 'react';
import {ArrowRight,ArrowRightLeft,Check,ChevronRight,Copy,CalendarClock,CalendarPlus,Undo2,CalendarX2,CalendarDays,PenLine} from 'lucide-react';
import {type Plan,type Step,type Entry,dayStr,wd,weeks,shift,slotFor,weeklySlot,title,groupList,duration,exercises} from './fitness';
import {withCore} from "./lune";
import {Recovery,datePairs} from './recovery';
import {Sheet} from './widgets';
import {changeDates,missedBefore,transfer,undoDates} from './calendar-plan';

export type ScheduleProps={
 plan:Plan; logs:Record<string,Entry>; date:string; today:string; locked:(d:string)=>boolean; pending:boolean;
 apply:(p:Plan,notice:string,to:string)=>void; close:()=>void;
 editOnce:(date:string)=>void; editRegular:(weekday:number)=>void;
};
export const dateLabel=(date:string)=>dayStr(date)+" 周"+weeks[wd(date)];
const label=(ms:Step[])=>title(groupList(ms));
export function Reschedule({plan,logs,date,today,locked,pending,apply,close,editOnce,editRegular}:ScheduleProps){
 const source=slotFor(plan,date);
 const first=date<today?today:shift(date,1);
 const options=Array.from({length:7},(_,i)=>shift(first,i));
 const [target,pick]=useState(()=>options.find(k=>!slotFor(plan,k)&&!locked(k))||first);
 const [core,setCore]=useState(false);
 const [copy,setCopy]=useState(false);
 const [skip,setSkip]=useState(false);
 const [template,setTemplate]=useState<number|null>(null);
 const [earlier,chooseEarlier]=useState('');
 const [undoing,askUndo]=useState(false);
 const canUndo=!!plan.lastChange&&Object.keys(plan.lastChange).includes(date)&&!Object.keys(plan.lastChange).some(locked);
 const valid=target&&target>=today&&target<="2099-12-31"&&target!==date;
 const dest=valid?slotFor(plan,target):undefined;
 const missed=missedBefore(plan,date,today,locked);
 const cycle=plan.slots.find(s=>s.day===wd(date));
 const selected=plan.slots.find(s=>s.day===template);
 const moves=core?withCore([]):earlier?slotFor(plan,earlier)?.moves:selected?.moves;
 const next=undoing?undoDates(plan):!source?
    earlier?transfer(plan,earlier,date,"move",today,locked):moves?changeDates(plan,{[date]:moves}):null:
    skip?changeDates(plan,{[date]:[]}):valid?transfer(plan,date,target,copy?"copy":dest?"swap":"move",today,locked):null;
 const action=undoing?"确认撤销":!source?earlier?"移到"+dayStr(date):"添加到"+dayStr(date):skip?"仅这次休息":dest&&!copy&&date>=today?"交换这两天":(copy?"复制到":"移到")+(valid?dayStr(target):"所选日期");
 const result=undoing?"已撤销上次调整":!source?"已安排在"+dayStr(date):skip?"本次改为休息":dest?"已交换两天的训练":"已"+action;
 const stamp=undoing||!source||skip?date:target;
 const conflict=!valid?"请选择今天或以后的其他日期。":locked(target)?"这天已打卡或正在训练，请换个日期。":dest&&date<today?"目标日已有安排，不能把它换到过去。请选择休息日。":dest&&copy?"目标日已有安排，复制请选休息日。":"";
 return <Sheet name={source?"调整这次训练":"添加单次训练"} close={close} footer={<>
   <button className="btn soft" onClick={close} disabled={pending}>返回</button>
   <button className="btn primary flex1" disabled={pending||!next||locked(date)} onClick={()=>next&&apply(next,result,stamp)}><Check/>{action}</button>
 </>}>
 <div className="reschedule">
 <div className="from-strip"><CalendarDays size={22}/><div><small>{dateLabel(date)}</small><b>{source?label(source.moves):"休息日"}</b></div>
 {source&&<span>{source.moves.length} 个动作</span>}</div>
 {undoing?<div className="notice"><b>恢复调整前的安排</b>{Object.entries(plan.lastChange!).map(([k,ms])=>{
  const prev=ms??weeklySlot(plan,k)?.moves;
  return <div key={k}>{dateLabel(k)} · {prev?.length?label(prev):"休息"}</div>})}
  <button className="link" onClick={()=>askUndo(false)}>取消撤销</button></div>:<>
 {source?<><div className="choice"><button aria-pressed={!copy&&!skip} onClick={()=>{setSkip(false);setCopy(false)}}><CalendarClock size={17}/>改期</button>
 <button aria-pressed={copy&&!skip} onClick={()=>{setCopy(true);setSkip(false)}}><Copy size={16}/>复制</button>
 <button aria-pressed={skip} onClick={()=>setSkip(true)}><CalendarX2 size={16}/>休息</button></div>
 {!skip?<><label className="between target-date"><b>安排到</b><input type="date" aria-label="目标日期" value={target} min={today} max="2099-12-31" onChange={e=>pick(e.target.value)}/></label>
 <div className="day-pick">{options.map(d=><button key={d} disabled={locked(d)||d===date} aria-label={dateLabel(d)+(slotFor(plan,d)?" 有训练":" 休息")} aria-pressed={target===d} onClick={()=>pick(d)}>
 <small>{d===today?"今天":d===shift(today,1)?"明天":"周"+weeks[wd(d)]}</small><b>{+d.slice(-2)}</b><i className={slotFor(plan,d)?"filled":""}/></button>)}</div>
 {conflict?<p className="warn">{conflict}</p>:<div className="summary-shift">
 {dest?<><ArrowRightLeft size={20}/><div><b>{dayStr(date)} 改练{label(dest.moves)}</b><br/>{dayStr(target)} 改练{label(source.moves)}</div></>:<><ArrowRight size={20}/><div><b>{dateLabel(target)} · {label(source.moves)}</b><br/>{dayStr(date)}{copy?" 的训练保留":" 改为休息"}</div></>}
 </div>}</>:<p className="hint">跳过 {dayStr(date)} 的力量训练，其他日期不变。</p>}
 </>:<>
 <button className="schedule-source" aria-pressed={core} onClick={()=>{setCore(!core);setTemplate(null);chooseEarlier("")}}>
    <CalendarPlus size={18}/><div className="flex1"><b>核心大礼包</b><small>仅这一天 · 4 个动作，各 2 组</small></div>{core?<Check/>:<ChevronRight/>}
 </button>
 {missed.length>0&&<><h3>把未打卡的训练移过来</h3>{missed.map(d=><button className="schedule-source" key={d} aria-pressed={earlier===d} onClick={()=>{setCore(false);chooseEarlier(d);setTemplate(null)}}><CalendarClock size={19}/><div className="flex1"><b>{dateLabel(d)} · {label(slotFor(plan,d)!.moves)}</b><small>原日期改为休息</small></div>{earlier===d?<Check/>:<ChevronRight/>}</button>)}</>}
 <h3>从每周计划复制</h3>{plan.slots.map(s=><button className="schedule-source" key={s.day} aria-pressed={s.day===template} onClick={()=>{setCore(false);setTemplate(s.day);chooseEarlier("")}}><span>周{weeks[s.day]}</span><div className="flex1"><b>{label(s.moves)}</b><small>{s.moves.length} 个动作 · 约 {duration(s.moves,plan.pack)} 分钟</small></div>{template===s.day?<Check/>:<Copy size={17}/>}</button>)}
 {moves&&<p className="hint">{moves.map(m=>exercises[m.id].name).join("、")}</p>}
 <button className="btn line full" onClick={()=>editOnce(date)}><CalendarPlus/>自选动作</button>
 </>}
 {next&&!skip&&<Recovery quiet pairs={datePairs(next,Object.keys(next.lastChange??{}),today,logs)}/>}
 <small className="schedule-note">仅调整上述日期，固定的每周计划保持不变。</small>
 {cycle&&<button className="pref" onClick={()=>editRegular(wd(date))}><PenLine/>编辑每周{weeks[wd(date)]}的固定动作<ChevronRight/></button>}
 {canUndo&&<button className="pref" onClick={()=>askUndo(true)}><Undo2/>撤销上次调整<ChevronRight/></button>}
 </>}
 </div></Sheet>
}
