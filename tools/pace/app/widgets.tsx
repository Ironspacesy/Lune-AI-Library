"use client";
import React,{useRef,useEffect,useState} from "react";
import {X,ChevronLeft,ChevronRight,Check,ShieldCheck,Info,Search,Minus,Plus,CirclePlay,Dumbbell,CalendarDays,Clock3,CheckCheck} from "lucide-react";
import {MuscleMap} from "./anatomy";
import {intervalFor} from "./readiness";
import {PersonStanding} from "lucide-react";
import {regions,primary,secondary} from "./muscles";
import "./targets.css";
import {ShowMove} from "./form-guide";
import {findMoves,exercises,parts,gear,groupList,duration,yearMonth,monthShift,wd,shift,pad,weeks,step,slotFor,mayo,type Entry,type Plan,type Step} from "./fitness";
export function Sheet({name,close,children,footer,wide=false}:{name:string;close:()=>void;children:React.ReactNode;footer?:React.ReactNode;wide?:boolean}){
  const ref=useRef<HTMLDialogElement>(null);
  useEffect(()=>{const el=ref.current!;el.showModal();return ()=>{el.close()}},[]);
  return <dialog ref={ref} aria-label={name} onCancel={e=>{e.preventDefault();close()}} onClick={e=>{if(e.target===ref.current)close()}} className={wide?"wide":""}>
    <div className="sheet"><div className="sheet-head"><h2>{name}</h2><button className="icon subtle" onClick={close} aria-label="关闭"><X/></button></div>
      <div className="scroll">{children}</div>{footer&&<div className="sheet-foot">{footer}</div>}
    </div>
  </dialog>
}
export function SelectGroups({value,onChange}:{value:number[],onChange:(v:number[])=>void}){
  return <div className="choice grid3">{parts.map((x,i)=><button key={x} aria-pressed={value.includes(i)} onClick={()=>onChange(value.includes(i)?value.filter(q=>q!==i):[...value,i])}>{value.includes(i)&&<Check size={15}/>}{x}</button>)}</div>
}
export function Stepper({value,min,max,set,unit,label}:{value:number,min:number,max:number,set:(n:number)=>void,unit:string,label:string}){
  return <div className="stepper"><button aria-label={"减少"+label} onClick={()=>set(value-1)} disabled={value<=min}><Minus/></button><strong>{value} {unit}</strong><button aria-label={"增加"+label} onClick={()=>set(value+1)} disabled={value>=max}><Plus/></button></div>
}
export function MoveRow({m,open}:{m:Step,open:(n:number)=>void}){
  const e=exercises[m.id];
  return <button className="move" onClick={()=>open(m.id)}>
    <img className="pose" alt="" src={"/motions/"+e.id+"-b.svg"}/><div className="flex1"><b>{e.name}</b><small>{e.kit.replace("、"," · ").split("，")[0]}</small></div>
    {!m.reps?<span className="count">{[m.sets?"约 "+m.sets+" 组":"",m.roughMinutes?m.roughMinutes+" 分":""].filter(Boolean).join(" · ")||"简记"}</span>:<span className="count">{m.sets} 组 <em>×</em> {m.details&&m.details.some(s=>s.reps!==m.reps)?Math.min(...m.details.map(s=>s.reps))+"–"+Math.max(...m.details.map(s=>s.reps)):m.reps} {e.unit}</span>}<ChevronRight className="muted" size={18}/>
  </button>
}
export function Precautions(){
  return <details className="precautions"><summary><ShieldCheck size={19}/>训练前须知</summary><p>先快走或轻松活动 5–10 分钟。用能控制的轻重量练习，发力时呼气，返回时吸气。动作开始变形就减少次数或重量。出现疼痛时立即停下。</p><p>初学可以先从每个动作 1–2 组开始。同一肌群的高强度力量训练之间建议留出一个完整休息日。如有伤病或特殊健康状况，请先咨询专业人士。图解展示动作方向和大致位置。不同器械的轨迹可能不同，请按机身说明调节。</p><div className="links"><a target="_blank" rel="noreferrer" href={mayo+"in-depth/weight-training/art-20045842"}>Mayo Clinic 训练须知</a><a target="_blank" rel="noreferrer" href="https://www.nhs.uk/live-well/exercise/how-to-improve-strength-flexibility/">NHS 训练建议</a></div></details>
}
export function MoveDetail({id,close}:{id:number,close:()=>void}){
  const m=exercises[id];
  return <Sheet name={m.name} close={close}>
    <ShowMove exercise={m}/>
    <div className="inline kit"><span className="tag">{parts[m.part]}</span><Dumbbell size={18}/>{m.kit}</div>
    <MuscleMap main={primary(id)} assist={secondary(id)}/>
    <details className="recovery-note">
      <summary><span><b>主练肌群恢复间隔</b><small>按轻松、适中和高强度查看</small></span></summary>
      {primary(id).map(name=><div key={name}><p>{name}</p><div className="bs-comparison"><span>轻松<b>{intervalFor(name,"light").join("–")} h</b></span><span>适中<b>{intervalFor(name).join("–")} h</b></span><span>高强度<b>{intervalFor(name,"hard").join("–")} h</b></span></div></div>)}
      <p>排课参考值。两次重练之间尽量留一个完整休息日。若仍明显酸痛或动作不稳，可以再休息。</p>
    </details>
    <h3>动作要领</h3><ol className="steps">{m.cues.map(c=><li key={c}>{c}</li>)}</ol>
    <section className="notice"><h4><Info size={18}/>注意事项</h4><p>{m.warning}</p></section>
    {m.demo&&<a className="btn line full" target="_blank" rel="noreferrer" href={mayo+"multimedia/"+m.demo}><CirclePlay/>查看 Mayo Clinic 中文示范</a>}
    <Precautions/>
  </Sheet>
}
export function MonthSwitch({month,setMonth,today}:{month:string,setMonth:(k:string)=>void,today:string}){
  return <div className="month-nav"><button className="icon" aria-label="上个月" disabled={month.slice(0,7)<="1900-01"} onClick={()=>setMonth(monthShift(month,-1))}><ChevronLeft/></button><button title="回到本月" onClick={()=>setMonth(today)}>{yearMonth(month)}</button><button className="icon" aria-label="下个月" disabled={month.slice(0,7)>="2099-12"} onClick={()=>setMonth(monthShift(month,1))}><ChevronRight/></button></div>
}
export function Calendar({month,setMonth,plan,today,logs,onDay,activities}:{activities:{date:string}[],month:string,setMonth:(k:string)=>void,plan:Plan,today:string,logs:Record<string,Entry>,onDay:(k:string)=>void}){
  const first=month.slice(0,7)+"-01",offset=wd(first),length=Number(shift(monthShift(month,1),-1).slice(8));
  const cells=Math.max(35,Math.ceil((length+offset)/7)*7);
  return <section className={"panel calendar "+(cells>35?"six":"")}>
    <div className="between"><h2>打卡日历</h2><MonthSwitch {...{month,setMonth,today}}/></div>
    <div className="weekdays">{weeks.map(w=><span key={w}>{w}</span>)}</div>
    <div className="days">{Array.from({length:cells},(_,i)=>{
      const key=shift(first,i-offset),n=Number(key.slice(-2)),other=i<offset||i>=length+offset;
      const log=logs[key]||activities.some(x=>x.date===key),planned=slotFor(plan,key);
      const desc=log?"已打卡":planned?"计划训练":"";
      return <button aria-label={key+" "+desc} key={key} aria-current={key===today?"date":undefined} onClick={()=>{if(other)setMonth(key);onDay(key)}} className={other?"other":(log?"done ":planned?"planned ":"")+(key===today?"today":"")}><span>{n}{!other&&log&&<Check size={11} strokeWidth={4}/>}</span></button>
    })}</div>
    <div className="legend"><span><i className="complete"><Check size={10} strokeWidth={3.5}/></i>已打卡</span><span><i className="scheduled"/>计划日</span><span><i className="now"/>今天</span></div>
  </section>
}
function MuscleBrowser({initial,level,apply,close}:{initial:string,level:number,apply:(name:string)=>void,close:()=>void}){
  const [name,select]=useState(initial||"三角肌后束");
  const part=regions.findIndex(names=>names.includes(name));
  const count=findMoves("",part,-1,level,name).length;
  return <Sheet name="肌群图谱" close={close} footer={<button className="btn primary full" disabled={!count} onClick={()=>apply(name)}>{count?"查看 "+count+" 个主练动作":"当前器材没有匹配动作"}<ChevronRight size={16}/></button>}>
   <div className="map-pick">
    <MuscleMap main={[name]} onPick={select}/>
    <div className="filters" aria-label="按部位定位">{parts.map((p,i)=><button type="button" key={p} aria-pressed={i===part} onClick={()=>select(regions[i][0])}>{p}</button>)}</div>
    <div className="target-chips">{regions[part].map(t=><button type="button" key={t} aria-pressed={t===name} onClick={()=>select(t)}>{t}</button>)}</div>
   </div>
  </Sheet>
}
export function Catalogue({open,choose,current=[],maxGear=2,showMap=false}:{showMap?:boolean,open:(n:number)=>void,choose?:(id:number)=>void,current?:number[],maxGear?:number}){
  const [filter,setFilter]=useState(-1),[keyword,search]=useState(""),[kit,setKit]=useState(-1);
  const [target,focus]=useState("");
  const [mapping,explore]=useState(showMap);
  useEffect(()=>{
    if(!showMap)return;
    function reopen(){if(location.hash==="#muscles")explore(true)}
    window.addEventListener("hashchange",reopen);
    return ()=>window.removeEventListener("hashchange",reopen);
  },[showMap]);
  function dismiss(){
    explore(false);
    if(location.hash==="#muscles")history.replaceState(history.state,"","#moves");
  }
  function narrow(name:string){
    setFilter(regions.findIndex(names=>names.includes(name)));
    search("");setKit(-1);focus(name);dismiss();
  }
  const list=findMoves(keyword,filter,kit,maxGear,target);
  return <div className={choose?"catalog select-moves":"catalog"}>
    {mapping&&<MuscleBrowser initial={target||(filter>=0?regions[filter][0]:"")} level={maxGear} apply={narrow} close={dismiss}/>}
    <div className="tool-row"><div className="lookup"><label className="search"><Search size={20}/><input type="search" placeholder="搜索动作、肌群或器材" aria-label="搜索动作" value={keyword} onChange={e=>search(e.target.value)}/></label><button type="button" className="body-browse" onClick={()=>explore(true)}><PersonStanding size={20}/>肌群图谱</button></div>
      <div className="choice">{["全部器材","徒手","哑铃","健身房"].slice(0,maxGear+2).map((x,i)=><button key={x} onClick={()=>setKit(i-1)} aria-pressed={i-1===kit}>{x}</button>)}</div></div>
    <div className="filters">{["全部",...parts].map((x,i)=><button key={x} aria-pressed={filter===i-1} onClick={()=>{focus("");setFilter(i-1)}}>{x}</button>)}</div>
    {filter!==-1&&<div className="target-chips target-filter" role="group" aria-label={parts[filter]+"主练肌群"}>
      <button aria-pressed={!target} onClick={()=>focus("")}>全部{parts[filter]}</button>
      {regions[filter].map(n=><button key={n} aria-pressed={target===n} onClick={()=>focus(n===target?"":n)}>{n}</button>)}
    </div>}
    <div className="match-line"><small aria-live="polite">{list.length} 个动作</small>{["蝴蝶机","龙门架","杠铃","史密斯","固定器械"].filter(x=>maxGear===2).map(k=><button key={k} aria-pressed={keyword===k} onClick={()=>{setKit(-1);search(keyword===k?"":k)}}>{k}</button>)}</div>
    <div className="gallery">{list.map(m=>choose?<div key={m.id} className="inline"><button className="move flex1" onClick={()=>open(m.id)}><img className="pose" alt="" src={"/motions/"+m.id+"-b.svg"}/><div><b>{m.name}</b><small>{primary(m.id).join("、")} · {m.kit}</small></div></button><button className="icon soft" disabled={current.includes(m.id)} aria-label={"添加"+m.name} onClick={()=>choose(m.id)}>{current.includes(m.id)?<Check/>:<Plus/>}</button></div>:
      <button key={m.id} className="tile panel" onClick={()=>open(m.id)}><img loading="lazy" className="pose" alt="" src={"/motions/"+m.id+"-b.svg"}/><div><small>{primary(m.id).join("、")}</small><b>{m.name}</b><span>{m.kit}</span></div></button>)}</div>
    {!list.length&&<div className="empty">没有匹配的动作<button className="link" onClick={()=>{setKit(-1);setFilter(-1);focus("");search("")}}>清除筛选</button></div>}
    {!choose&&<Precautions/>}
  </div>
}
