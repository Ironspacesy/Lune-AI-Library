"use client";
import {useState} from "react";
import {CalendarPlus, Check, Layers, Plus, X} from "lucide-react";
import {Anatomy} from "./anatomy";
import {parts} from "./fitness";
import {regions} from "./muscles";
import {effortLabels,intervalFor,type MuscleState} from "./readiness";
import "./body-status.css";

const labels={red:"优先休息",yellow:"逐步恢复",green:"可考虑再练",gray:"无记录"};
const kinds={main:"主练",assist:"辅助",group:"按部位估算"};
const all=regions.flat();
const hours=(n:number)=>n<1?"不足 1 小时":Math.round(n)+" 小时";
const interval=({range:[from,to]}:MuscleState)=>from+"–"+to+" 小时";

function Status({color}:{color:MuscleState["color"]}){
  return <span className="bs-state" data-state={color}><i/>{labels[color]}</span>;
}

function Timing({state:s}:{state:MuscleState}){
  if(!s.date)return null;
  return <div className="bs-timing">
    <div>{s.date}{s.ended&&" "+s.ended}{s.effort&&" · "+effortLabels[s.effort]}{s.kind&&" · "+kinds[s.kind]}{!!s.sets&&s.kind!=="group"&&" "+s.sets+" 组"}</div>
    {s.elapsed!=null&&<div>已过 {hours(s.elapsed)}{s.remaining!=null&&s.remaining>0?" · 距参考上限还需 "+hours(s.remaining):""}{s.estimated?"（估算）":""}</div>}
  </div>;
}

type Props={
  states:Record<string,MuscleState>;
  selected:string[];
  change:(names:string[])=>void;
  plan?:()=>void;
};
export function toggleMuscle(selected:string[],name:string){
  return selected.includes(name)?selected.filter(n=>n!==name):[...selected,name];
}
export function BodyStatus({states,selected,change,plan}:Props){
  const [group,setGroup]=useState(0);
  const [deep,setDeep]=useState(true);
  const recent=all.filter(name=>states[name]?.date).sort((a,b)=>
    (states[b].remaining??0)-(states[a].remaining??0)||
    (states[a].elapsed??0)-(states[b].elapsed??0))[0];
  const focus=selected.at(-1)??recent;
  const detail=states[focus];
  function toggle(name:string){
    const removing=selected.includes(name);
    if(!removing&&(name==="腹横肌"||name==="菱形肌"))setDeep(true);
    setGroup(regions.findIndex(row=>row.includes(name)));
    change(toggleMuscle(selected,name));
  }
  return <div className="body-status">
    <div className="map-stage">
      <div className="bs-orientation">
        <span>正面</span>
        <button type="button" aria-pressed={deep} onClick={()=>setDeep(!deep)} title="虚线显示腹横肌和菱形肌的位置">
          <Layers size={14}/>深层
        </button>
        <span>背面</span>
      </div>
      <Anatomy main={selected} onPick={toggle} recovery={{states,deep}}/>
      <div className="bs-key">{(Object.keys(labels) as MuscleState["color"][]).map(color=><Status key={color} color={color}/>)}</div>
    </div>
    <div className="bs-how">点图可多选，再点取消{deep&&" · 虚线表示深层位置"}</div>
    <div aria-live="polite">
      {detail&&<div className="bs-detail">
        <div className="bs-line"><b>{focus}</b><Status color={detail.color}/></div>
        <div>参考间隔 <strong>{interval(detail)}</strong></div>
        <Timing state={detail}/>
      </div>}
    </div>
    {selected.length>0&&<div className="bs-selection">
      {selected.map(name=><button type="button" key={name} onClick={()=>toggle(name)} aria-label={"移除"+name}>{name}<X size={14}/></button>)}
      <button type="button" onClick={()=>change([])}>清空</button>
    </div>}
    <details className="bs-directory">
      <summary>查看全部 {all.length} 个肌群的恢复间隔</summary>
      <p className="bs-caution">列表按最近负荷调整。无记录时显示适中主练的参考间隔。选中后可比较不同强度。</p>
      <div className="bs-tabs">{parts.map((part,i)=><button key={part} type="button" aria-pressed={group===i} onClick={()=>setGroup(i)}>{part}</button>)}</div>
      {regions[group].map(name=>{
        const s=states[name],picked=selected.includes(name);
        return <div className="bs-item" key={name}>
          <button type="button" aria-pressed={picked} onClick={()=>toggle(name)}>
            <span>{name}<Status color={s.color}/></span><span>{interval(s)}</span>
            {picked?<Check size={18}/>:<Plus size={18}/>}
          </button>
          {picked&&<><Timing state={s}/><div className="bs-comparison">{(["light","normal","hard"] as const).map(e=><span key={e}>{effortLabels[e]}<b>{intervalFor(name,e).join("–")} h</b></span>)}</div></>}
        </div>
      })}
    </details>
    <details className="bs-directory"><summary>颜色和恢复时间怎么算？</summary>
      <p>按实际力量打卡估算。红色建议优先休息，达到参考区间下限转黄，上限转绿。颜色不代表肌肉撕裂、增肌或已经完全恢复。</p>
      <p>主练按肌群和体感强度估算，单肌群一次主练达到 8 组时使用较长间隔。辅助参与按 12–24 小时估算，强度高或组数多时为 24–48 小时。</p>
      <p>只记部位时按整片区域粗估。缺强度默认适中，缺结束时间按北京时间中午估算。多次训练取剩余时间最长的一次。未打卡的计划、步数与跑步不计入力量恢复。</p>
      <p>这些是排课预设，不能测量身体恢复。同一肌群重练之间尽量留一个完整休息日，明显疼痛时停止训练。</p>
      <a href="https://www.mayoclinic.org/healthy-lifestyle/fitness/in-depth/weight-training/art-20045842" target="_blank" rel="noreferrer">Mayo Clinic 训练建议</a>
    </details>
    <p className="bs-caution">仅供排课参考。仍明显酸痛或发力不稳时，请继续休息。</p>
    {plan&&<button type="button" className="btn primary full" disabled={!selected.length} onClick={plan}>
      <CalendarPlus/>根据已选肌群排课{selected.length>0&&" · "+selected.length}
    </button>}
  </div>;
}
