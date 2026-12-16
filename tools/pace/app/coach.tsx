"use client";
import {Check,ChevronRight,Activity,Info,CalendarDays,Footprints,Trophy,HeartPulse} from "lucide-react";
import {type Plan,type Entry,dayStr,parts,slotFor,weeks,shift} from "./fitness";
import {sessionTime,km,type Activity as Item} from "./activities";
import {Sheet} from "./widgets";
import {MuscleMap} from "./anatomy";
import {report} from "./week";
import {muscleRows,MuscleTable} from "./focus-detail";
export type Week=ReturnType<typeof report>;
// Each area gets one colour. The table keeps both counts when roles overlap.
export function muscleHighlights(rows:ReturnType<typeof muscleRows>){
 return {
   main:rows.filter(r=>r.main>0||r.mainUnknown).map(r=>r.name),
   assist:rows.filter(r=>(r.assist>0||r.assistUnknown)&&!r.main&&!r.mainUnknown).map(r=>r.name)
 };
}
const effects=[
 "卧推、俯卧撑等推的动作训练胸大肌，帮助你把重物从身前推开。",
 "弯举训练屈肘，下压训练伸肘，分别帮助提起物品和推起身体。",
 "划船和下拉练习拉力及肩胛控制，能为引体向上等动作打基础。",
 "推举、侧平举等锻炼三角肌，帮助抬臂及控制肩部动作。",
 "深蹲、弓步和臀桥训练伸膝及伸髋，帮助起身、上楼和跑步蹬地。",
 "平板支撑、死虫式等练习躯干稳定，帮助你在负重与跑动中控制姿势。"
];
export function Pulse({w,today,open,plan}:{w:Week,today:string,open:()=>void,plan:Plan}){
 return <button className="panel pulse" onClick={open} aria-label={"本周训练 "+w.count+" 次，打开训练周报"}>
   <div className="pulse-icon">{w.goal>0&&w.goal<=w.lifts.length?<Trophy/>:<Activity/>}</div>
   <div className="flex1"><b>本周训练 <strong>{w.count}</strong> 次</b><span className="pulse-count">力量 {w.lifts.length} · 跑步 {w.runs.length}</span><small>{w.message}</small></div>
   <div className="mini-week">{w.dates.map((d,i)=><span key={d} className={(d===today?"is-today ":"")+(w.trained.has(d)?"is-trained":slotFor(plan,d)?"planned":"")}>{weeks[i]}<i>{w.trained.has(d)?<Check size={16}/>:Number(d.slice(-2))}</i></span>)}</div>
   <span className="link">周报<ChevronRight/></span>
 </button>
}
export function Coach({w,interval,choose,close}:{w:Week,interval:number,choose:(n:number)=>void,close:()=>void}){
 const rows=muscleRows(w.lifts.flatMap(l=>l.moves));
 const distance=w.runs.reduce((n,a)=>n+a.meters,0);
 const allSeconds=w.lifts.reduce((n,a)=>n+a.minutes*60,0)+w.runs.reduce((n,a)=>n+a.seconds,0);
 return <Sheet name="我的训练周报" close={close} wide>
   <span className="inline muted"><CalendarDays size={18}/>{dayStr(w.start)} 至 {dayStr(shift(w.start,6))}</span>
   <div className="run-stats"><div><b>{w.count}</b><small>训练次数</small></div><div><b>{w.trained.size}</b><small>训练天数</small></div><div><b>{Math.round(allSeconds/60)}</b><small>训练分钟</small></div></div>
   <div className="notice"><h4><HeartPulse size={18}/>本周反馈</h4>{w.message}</div>
   <div className="preview-line"><b>力量训练</b><small>{w.lifts.length}{w.goal?" / "+w.goal:""} 次 · {w.focus.reduce((a,b)=>a+b.sets,0)} 组已记录</small></div>
   <div className="preview-line"><b>跑步</b><small>{w.runs.length} 次 · {km(distance)} km</small></div>
   <div className="preview-line"><b>热身与拉伸</b><small>{sessionTime(w.drills)} · 另计时长</small></div>
   {w.lifts.some(e=>!e.minutes||e.moves.some(m=>!m.reps))&&<p className="hint">简记按填写的估计值汇总，未填时长和组数不计入总量。＋ 表示还有组数未填。</p>}
   <h3>本周练了哪里</h3>
   <MuscleMap {...muscleHighlights(rows)}/>
   <p className="hint">{rows.length?"点开下方部位查看组数。同一肌群既有主练又有辅助时，图上优先标出主练。":"本周还没有记录具体的力量动作。"}</p>
   {w.lifts.some(l=>!l.moves.length)&&<p className="hint">只记部位的打卡不计入这张动作分布图。</p>}
   {w.focus.map((f,i)=>{
     const region=rows.filter(row=>row.part===i);
     const assistedOnly=!f.days&&region.some(r=>r.assist||r.assistUnknown);
     const caption=assistedOnly?"仅辅助参与":f.unknown&&!f.sets?f.days+" 天 · 组数未知":f.days+" 天 · "+f.sets+(f.goal?" / "+f.goal:"")+" 组";
     return <details key={f.part} className="routine-row area">
     <summary><b>{f.part}</b><span className="meter"><span style={{width:(f.goal?Math.min(1,f.sets/f.goal):f.sets?1:0)*100+"%"}}/></span><small>{caption}</small></summary>
     <MuscleTable rows={region} part={i}/>
     {assistedOnly&&<p className="hint">本周在其他部位的动作中参与发力，未计入这里的主练组数。</p>}
     {f.progress.map(x=><p className={"hint"+(x.improved?" green":"")} key={x.text}>{x.improved&&<b>有进步！</b>}{x.text}</p>)}
     <p className="hint">{effects[i]}</p><p className="hint">{f.ago==null?"还没有单独记录过这个部位的训练。":f.ago===0?"最近一次训练在今天。":"距离上次记录 "+f.ago+" 天。"}{f.unknown?"有 "+f.unknown+" 次缺少部分或全部组数，只合计已填的组数。":""}</p>
   </details>})}
   <p className="hint">一个动作可能同时练到多个肌群。部位总组数按动作计一次，分母为本周计划。细分行不能相加，辅助组数也不折算为主练组数。组数无法单独推算增肌百分比。</p>
   <h3>间隔提醒</h3>
   <div className="choice">{[3,7,14,0].map(n=><button key={n} onClick={()=>choose(n)} aria-pressed={interval===n}>{n?n+" 天":"关闭"}</button>)}</div>
   <p className="hint">{w.since==null?"还没有力量训练记录。":w.since===0?"今天练过力量了。":"上次力量打卡在 "+w.since+" 天前。"}{interval?"达到间隔后，下个力量训练日打开首页会看到提示。休息日不催练。":"间隔提醒已关闭。"}</p>
   <details className="precautions"><summary><Info size={18}/>停练多久会影响肌肉？</summary><p>较长时间停练后，力量和肌肉量可能逐渐下降，速度因人而异。几天没打卡无法证明已经掉肌肉。如果确实停练了一段时间，先降低重量或组数，逐步找回节奏。</p>
   <div className="links"><a target="_blank" rel="noreferrer" href="https://acsm.org/resistance-training-guidelines-update-2026/">ACSM 力量训练指南</a><a href="https://www.mdpi.com/2813-0413/1/1/1" target="_blank" rel="noreferrer">停训研究综述</a></div></details>
 </Sheet>
}
