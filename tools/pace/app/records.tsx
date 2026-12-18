"use client";
import {useState} from "react";
import {Download,Check,Trash2,CalendarDays,Plus,ChevronRight,Share2,Search,X} from "lucide-react";
import {type Activity,activityTitle,labels,pace,sessionTime,modeLabel} from "./activities";
import {primary,secondary} from "./muscles";
import {breakdown,inputKg} from "./loads";
import {RunStats} from "./running";
import {Sheet,MonthSwitch,Calendar} from "./widgets";
import {type Entry,type Plan,type Step,type Effort,exercises,findMoves,parts,groupList,title,dayStr,shift,wd,weeks} from "./fitness";
import {effortLabels} from "./readiness";
import "./quick.css";
import {CoreButton} from "./core-pack";

type RecordProps={
  entry:Entry; today:string; logs:Record<string,Entry>; mode:"edit"|"session"|"quick"|"past";
  pending:boolean; save:(e:Entry,remove?:boolean)=>void; close:()=>void;
  draftDate?:string; suggested?:Step[]|((date:string)=>Step[]);
};
const beijingTime=()=>new Date(Date.now()+8*3600_000).toISOString().slice(11,16);
const validValue=(value:string,max:number)=>!value||(/^\d+$/.test(value)&&+value>0&&+value<=max);

function PickMoves({moves,change,close}:{moves:Step[],change:(moves:Step[])=>void,close:()=>void}){
  const [keyword,search]=useState(""),[part,filter]=useState(-1),[ids,pick]=useState(moves.map(m=>m.id));
  const list=findMoves(keyword,part);
  return <Sheet name="选择练过的动作" close={close} footer={<button className="btn primary full" onClick={()=>{
    change(ids.map(id=>moves.find(m=>m.id===id)??{id,sets:0,reps:0}));close()
  }}><Check/>完成选择 · {ids.length} / 15</button>}>
    <div className="quick-search">
      <label className="search"><Search size={17}/><input type="search" value={keyword} onChange={e=>search(e.target.value)} placeholder="搜动作、器材或肌群" aria-label="查找练过的动作"/></label>
      <div className="filters">{["全部",...parts].map((s,i)=><button key={s} aria-pressed={part===i-1} onClick={()=>filter(i-1)}>{s}</button>)}</div>
    </div>
    {ids.length>=15&&<p className="hint">最多简记 15 个动作，再点一次可取消。</p>}
    <div className="quick-results">{list.map(m=>{
      const selected=ids.includes(m.id);
      return <button className="move" key={m.id} aria-pressed={selected} disabled={!selected&&ids.length>=15}
        onClick={()=>pick(selected?ids.filter(id=>id!==m.id):[...ids,m.id])}>
        <img className="pose" loading="lazy" alt="" src={"/motions/"+m.id+"-b.svg"}/>
        <span className="flex1"><b>{m.name}</b><small>{primary(m.id).join("、")}</small></span>
        <span className="quick-check">{selected?<Check size={17}/>:<Plus size={17}/>}</span>
      </button>
    })}</div>
    {!list.length&&<p className="hint">没有匹配的动作。<button className="green" onClick={()=>{filter(-1);search("")}}>清空筛选</button></p>}
  </Sheet>
}

export function RecordForm({entry,today,logs,mode,pending,save,close,draftDate,suggested=[]}:RecordProps){
  const fresh=mode==="quick"||mode==="past";
  const [date,setDate]=useState(entry.date),[note,setNote]=useState(entry.note),[confirm,setConfirm]=useState(false);
  const [ended,setEnded]=useState(()=>entry.ended??(mode!=="edit"&&entry.date===today?beijingTime():""));
  const [effort,rate]=useState<Effort|undefined>(entry.effort);
  const [minutes,setMinutes]=useState(()=>{
    const auto=entry.moves.length&&entry.moves.every(m=>m.roughMinutes)
      &&entry.moves.reduce((s,m)=>s+(m.roughMinutes??0),0)===entry.minutes;
    return fresh||!entry.minutes||auto?"":String(entry.minutes);
  });
  const [moves,setMoves]=useState(fresh?[]:entry.moves),[picking,pick]=useState(false);
  const [extra,setExtra]=useState(()=>fresh?[]:entry.groups.filter(g=>!groupList(entry.moves).includes(g)));
  const [estimates,update]=useState<Record<number,{sets:string,mins:string}>>(()=>Object.fromEntries(
    moves.map(m=>[m.id,{sets:String(m.sets||""),mins:String(m.roughMinutes||"")}])
  ));
  const quick=mode!=="session"&&moves.every(m=>!m.reps);
  const used=groupList(moves),groups=[...new Set([...used,...extra])];
  const options=typeof suggested==="function"?suggested(date):date===entry.date?suggested:[];
  const remaining=options.filter(m=>!moves.some(x=>x.id===m.id));
  const estimatesFor=(id:number)=>estimates[id]??{sets:"",mins:""};
  const validRows=!quick||moves.every(({id})=>{
    const {sets,mins}=estimatesFor(id);
    return validValue(sets,99)&&validValue(mins,1440)
  });
  const recorded=quick?moves.map(({id})=>{
    const {sets,mins}=estimatesFor(id);
    return {id,reps:0,sets:+sets,...(mins?{roughMinutes:+mins}:{})}
  }):moves;
  const sum=recorded.reduce((n,m)=>n+(m.roughMinutes??0),0);
  const auto=sum>0&&recorded.every(m=>m.roughMinutes)?sum:0;
  const total=minutes?+minutes:auto;
  const invalidTime=date===today&&ended>beijingTime();
  const draftConflict=mode==="past"&&draftDate===date;
  const dateConflict=mode!=="edit"&&(!!logs[date]||draftConflict);
  const valid=groups.length>0&&validRows&&validValue(minutes,1440)&&total<=1440&&date&&date<=today&&date>="1900-01-01"&&!dateConflict&&!invalidTime;
  const action={quick:"确认打卡",edit:"保存修改",past:"保存记录",session:"完成并打卡"}[mode];
  return <Sheet name={{quick:"快速打卡",edit:"编辑记录",past:"补记训练",session:"本次训练"}[mode]} close={close}
    footer={<button disabled={!valid||pending} className="btn full primary" onClick={()=>save({date,minutes:total,groups,note:note.trim(),moves:recorded,effort,ended:ended||undefined})}><Check/>{action}</button>}>
    <div className="record-fields">
      <label>训练日期{mode==="past"?<input aria-label="训练日期" type="date" value={date} max={today} min="1900-01-01" onChange={e=>{setDate(e.target.value);setEnded(e.target.value===today?beijingTime():"")}}/>:<strong>{date}</strong>}</label>
      {dateConflict&&<p className="warn">{draftConflict?"这天的训练尚未结束，请先完成训练或选择另一天。":"这天已有记录，请从日历打开并编辑，或选择另一天。"}</p>}
      {quick&&<>
        <div className="quick-heading"><h3>练了什么</h3><button className="link green" onClick={()=>pick(true)}><Plus/>选动作{moves.length?" · "+moves.length:""}</button></div>
        {!moves.length&&<small>选动作或只勾部位就能打卡，其他都可留空。</small>}
        {remaining.length>0&&moves.length<15&&<details className="quick-plan" open={fresh&&options.length<=6}>
          <summary>当天计划 · 点选已完成的动作</summary>
          <div className="target-chips">{remaining.map(m=><button key={m.id} onClick={()=>setMoves([...moves,{id:m.id,sets:0,reps:0}])}><Plus size={14}/>{exercises[m.id].name}</button>)}</div>
        </details>}
        <CoreButton moves={moves} onChange={setMoves} quick/>
        {moves.length>0&&<div className="quick-moves">
          <div className="quick-row quick-titles"><small>已选动作</small><small>约几组</small><small>约几分钟</small></div>
          {moves.map(({id})=>{
            const name=exercises[id].name,row=estimatesFor(id);
            return <div className="quick-row" key={id}><b>{name}</b>
              {(["sets","mins"] as const).map(field=><input key={field} aria-label={name+(field==="sets"?"约组数":"约分钟")} placeholder="—" inputMode="numeric"
                value={row[field]} onChange={e=>update({...estimates,[id]:{...row,[field]:e.target.value}})} />)}
              <button className="icon" aria-label={"移除"+name} onClick={()=>setMoves(moves.filter(m=>m.id!==id))}><X/></button>
            </div>
          })}
          {!validRows&&<p className="warn">组数填 1–99，分钟填 1–1440。都可以留空。</p>}
        </div>}
      </>}
      {!quick&&<details className="performance"><summary>已完成 {entry.moves.length} 个动作 · {entry.moves.reduce((a,b)=>a+b.sets,0)} 组</summary><Performance moves={entry.moves}/></details>}
      <h3>训练部位{used.length>0&&<small>随动作勾选，可补充</small>}</h3>
      <div className="choice grid3">{parts.map((part,i)=><button key={part} aria-pressed={groups.includes(i)} disabled={used.includes(i)}
        onClick={()=>setExtra(extra.includes(i)?extra.filter(x=>x!==i):[...extra,i])}>{groups.includes(i)&&<Check size={15}/>}{part}</button>)}</div>
      <h3>整体强度 <small>凭感觉选，点第二次取消</small></h3>
      <div className="choice grid3">{(Object.keys(effortLabels) as Effort[]).map(key=>
        <button key={key} aria-pressed={effort===key} onClick={()=>rate(effort===key?undefined:key)}>{effortLabels[key]}</button>)}</div>
      <label>总时长<span><input type="text" className="quick-total" placeholder={auto?String(auto):"选填"} aria-label="训练时长" value={minutes} onChange={e=>setMinutes(e.target.value)} inputMode="numeric"/> 分钟</span></label>
      {!validValue(minutes,1440)||total>1440?<p className="warn">请填写 1–1440 之间的整数分钟，或检查各动作的用时。</p>:
        sum>0&&validRows?<p className={minutes&&sum>total?"warn":"hint"}>{minutes&&sum>total?"动作合计 "+sum+" 分钟，超过了总时长。若没有交叉计时，建议核对一下。":!minutes&&auto?"已按各动作自动合计 "+sum+" 分钟，可另填包含休息的总时长。":"已填动作合计 "+sum+" 分钟。"+(!minutes?"部分动作缺少用时，总时长留空。":"")}</p>:null}
      <div className="choice">{[15,30,45,60,90].map(n=><button key={n} aria-pressed={+minutes===n} onClick={()=>setMinutes(+minutes===n?"":String(n))}>{n} 分</button>)}</div>
      <label>结束时间 <small>北京时间</small><input aria-label="结束时间" type="time" value={ended} onChange={e=>setEnded(e.target.value)}/></label>
      {invalidTime&&<p className="warn">结束时间还没到，请调整或留空。</p>}
      <h3>训练笔记 <small>选填</small></h3><textarea aria-label="训练笔记" value={note} maxLength={500} onChange={e=>setNote(e.target.value)} placeholder="今天的重量、感受，或者下次想调整的地方…"/>
      {mode==="edit"&&(!confirm?<button className="link danger" onClick={()=>setConfirm(true)}><Trash2 size={17}/>删除这次打卡</button>:<div className="notice"><p>删除 {dayStr(date)} 的训练记录？此操作无法撤销。</p><div className="between"><button onClick={()=>setConfirm(false)}>取消</button><button className="danger" disabled={pending} onClick={()=>save(entry,true)}>确认删除</button></div></div>)}
    </div>
    {picking&&<PickMoves moves={moves} change={setMoves} close={()=>pick(false)}/>}
  </Sheet>
}
export function Performance({moves}:{moves:Step[]}){
 return <div className="performance-list">{moves.map(m=>{
   const e=exercises[m.id];
   if(!m.reps)return <div key={m.id}><b>{e.name}</b> · {[m.sets?"约 "+m.sets+" 组":"",m.roughMinutes?"约 "+m.roughMinutes+" 分钟":""].filter(Boolean).join(" · ")||"仅记动作"}</div>;
   return <div key={m.id}><b>{e.name} · {m.sets} 组</b>
    {m.details?.some(t=>t.load?.mode==="plates")?m.details.map((t,i)=>
      <div className="weight-record" key={i}><small>第 {i+1} 组</small><span>{breakdown(t)}</span>
        <strong>{t.kg!=null?t.kg+" kg × ":""}{t.reps} {e.unit}</strong></div>):
    <p>{m.details?.map(t=>(t.kg!=null?t.kg+" kg × ":"")+t.reps+" "+e.unit).join("，")||m.reps+" "+e.unit}</p>}
   </div>
 })}</div>
}
type HistoryProps={activities:Activity[],open:(a:Activity)=>void,weekly:()=>void,today:string,plan:Plan,logs:Record<string,Entry>,onDay:(k:string)=>void,month:string,setMonth:(k:string)=>void,add:()=>void};
export function History({today,plan,logs,onDay,month,setMonth,add,activities,open,weekly}:HistoryProps){
  const list=[...Object.values(logs),...activities].filter(e=>e.date.startsWith(month.slice(0,7))).sort((a,b)=>b.date.localeCompare(a.date));
  const total=list.reduce((a,b)=>a+("minutes" in b?b.minutes*60:b.seconds),0);
  const counts=parts.map((_,i)=>list.filter(e=>"groups" in e&&e.groups.includes(i)).length);
  const runs=activities.filter(a=>a.date.startsWith(month.slice(0,7))).filter(a=>a.kind==="run");
  const allDays=new Set([...Object.keys(logs),...activities.map(a=>a.date)]).size;
  return <div className="dashboard history"><div className="stack"><section className="panel block">
    <div className="between"><h2>训练统计</h2><MonthSwitch {...{month,setMonth,today}}/></div>
    <div className="summary">{[[new Set(list.map(x=>x.date)).size,"打卡天数"],[total||!list.length?Math.round(total/60):"—","已记分钟"],[allDays,"累计天数"]].map(([n,s])=><div key={s}><strong>{n}</strong><small>{s}</small></div>)}</div>
    <div className="bars">{counts.map((n,i)=><div className="inline" key={i}>{parts[i]}<div className="flex1"><div style={{width:n/Math.max(1,...counts)*100+"%"}}/></div><span>{n} 天</span></div>)}</div>
    <RunStats items={runs}/><button className="btn soft full" onClick={weekly}>查看本周反馈与训练间隔</button>
    </section><section className="panel block"><div className="between"><h2>打卡明细</h2><button className="link" onClick={add}><Plus size={17}/>补记力量</button></div>
      {!list.length?<div className="empty"><CalendarDays/>这个月还没有打卡</div>:list.map(e=><button className="day-row" key={"id" in e?e.id:e.date} onClick={()=>"id" in e?open(e):onDay(e.date)}><div><small>周{weeks[wd(e.date)]}</small>{dayStr(e.date)}</div><div className="flex1"><b>{"groups" in e?title(e.groups):activityTitle(e)}</b>{"moves" in e&&<small>{[e.moves.length?e.moves.length+" 个动作":"仅记部位",e.effort?effortLabels[e.effort]:"",e.ended].filter(Boolean).join(" · ")}</small>}{"kind" in e&&e.kind==="run"&&<small>{pace(e.seconds,e.meters)} / km</small>}{e.note&&<small className="ellipsis">{e.note}</small>}</div><span>{"minutes" in e?e.minutes?e.minutes+" 分钟":"—":sessionTime(e.seconds)}</span><ChevronRight/></button>)}</section></div>
    <Calendar {...{month,setMonth,logs,today,plan,onDay,activities}}/>
  </div>
}
const prompt="请根据以下真实训练记录分别分析力量训练频次、各部位组数、跑步距离与配速趋势、热身拉伸和恢复间隔，指出可以调整的地方，并给出下周安排。请区分计划和实际记录。简记中的组数和用时是估计值，每日步数可能包含跑步，不要重复累计。未记录的信息请标为未知，不要把缺失的重量当作 0，也不要推测未记录的训练或肌肉增减百分比。";
export function buildExport(logs:Record<string,Entry>,plan:Plan,today:string,days:number,includeNotes:boolean,format:string,activities:Activity[]=[],walks:Record<string,number>={}){
  const rows=Object.values(logs).filter(r=>!days||r.date>=shift(today,1-days)).sort((a,b)=>a.date.localeCompare(b.date));
  const more=activities.filter(a=>!days||a.date>=shift(today,1-days)).sort((a,b)=>a.date.localeCompare(b.date));
  const steps=Object.entries(walks)
    .filter(([date])=>date<=today&&(!days||date>=shift(today,1-days)))
    .sort(([a],[b])=>a.localeCompare(b)).map(([日期,步数])=>({日期,步数}));
  const count=new Set([...rows,...more].map(x=>x.date)).size;
  const seconds=rows.reduce((a,b)=>a+b.minutes*60,0)+more.reduce((n,a)=>n+a.seconds,0);
  const missing=rows.filter(r=>!r.minutes).length;
  const extra=more.map(x=>({日期:x.date,时长秒:x.seconds,...(includeNotes?{笔记:x.note}:{}),...(x.kind==="run"?{类型:"跑步",来源:modeLabel[x.mode],距离米:x.meters,平均配速秒每公里:Math.round(1000*x.seconds/x.meters),每公里分段秒:x.splits}:{类型:labels[x.program]})}));
  const data=rows.map(r=>({日期:r.date,训练部位:r.groups.map(g=>parts[g]),时长分钟:r.minutes||null,结束时间:r.ended??null,整体强度:r.effort?effortLabels[r.effort]:null,...(includeNotes?{笔记:r.note}:{}),动作:r.moves.map(m=>({名称:exercises[m.id].name,主练:primary(m.id),辅助:secondary(m.id),单位:m.reps?exercises[m.id].unit:null,组数:m.sets||null,简记:!m.reps,约分钟:m.roughMinutes??null,每组:m.details?.map(t=>({完成量:t.reps,重量kg:t.kg??null,空杆或基重kg:t.load?.mode==="plates"?t.load.bar:null,单侧片重kg:t.load?.mode==="plates"?inputKg(t.kg,t.load)??null:null}))??null}))}));
  const schedule=plan.slots.map(s=>({星期:weeks[s.day],安排:s.moves.map(m=>exercises[m.id].name+" "+m.sets+"组×"+m.reps+exercises[m.id].unit)}));
  const adjustments=Object.entries(plan.exceptions??{}).filter(([d])=>!days||d>=shift(today,1-days)).sort(([a],[b])=>a.localeCompare(b)).map(([日期,ms])=>({日期,安排:ms.length?ms.map(m=>exercises[m.id].name+" "+m.sets+"组×"+m.reps+exercises[m.id].unit).join("，"):"休息"}));
  let body="";
  if(format==="json")body=JSON.stringify({导出日期:today,时区:"Asia/Shanghai",打卡天数:count,活动总秒数:seconds||null,未记录总时长的力量训练次数:missing,力量记录:data,跑步与跟练:extra,每日步数:steps,当前计划:schedule,每次可用分钟:plan.minutes??null,计划强度:plan.effort?effortLabels[plan.effort]:null,重点肌群:plan.targets??[],单日调整:adjustments},null,2);
  if(format==="md"){
    body=prompt+"\n\n# PACE 训练记录\n\n导出于 "+today+"（北京时间），共打卡 "+count+" 天。"+(seconds?"已记时长 "+sessionTime(seconds)+"（分:秒或时:分:秒）。":"")+(missing?missing+" 次力量训练没有记录总时长。":"")+"\n\n## 实际训练\n\n";
    for(const r of data){
      body+="### "+[r.日期,r.结束时间?"结束于 "+r.结束时间:"",r.训练部位.join("、"),r.整体强度,r.时长分钟?r.时长分钟+" 分钟":"时长未记"].filter(Boolean).join(" · ")+"\n\n";
      for(const m of r.动作){
        body+="- "+m.名称+"（主练 "+m.主练.join("、")+"）";
        if(m.简记)body+=" · 简记"+(m.组数?"，约 "+m.组数+" 组":"")+(m.约分钟?"，约 "+m.约分钟+" 分钟":"")+"\n";
        else body+="，"+m.组数+" 组，"+(m.每组?.map(s=>(s.重量kg===null?"":s.重量kg+"kg"+(s.单侧片重kg!=null?"（杆或基重 "+s.空杆或基重kg+" + 单侧 "+s.单侧片重kg+" × 2）":"")+" × ")+s.完成量+m.单位).join(" / ")||"未记录组详情")+"\n";
      }
      if(!r.动作.length)body+="- 仅打卡，未记录动作明细\n";
      if(r.笔记)body+="- 个人笔记 "+r.笔记.replaceAll("\n"," ")+"\n";
      body+="\n";
    }
    for(const a of more)body+="### "+a.date+" · "+activityTitle(a)+" · "+a.seconds+" 秒\n\n"+(a.kind==="run"?"- "+modeLabel[a.mode]+" · 平均配速 "+pace(a.seconds,a.meters)+" /km"+(a.splits.length?" · 逐公里用时（秒）"+a.splits.join(" / "):"")+"\n":"")+(includeNotes&&a.note?"- 个人笔记 "+a.note.replaceAll("\n"," ")+"\n":"")+"\n";
    if(steps.length)body+="## 每日步数（不计入打卡天数）\n\n"+steps.map(s=>"- "+s.日期+" · "+s.步数+" 步").join("\n")+"\n\n";
    body+="## 当前每周计划（供对照）\n\n"+schedule.map(s=>"- 周"+s.星期+" "+s.安排.join("，")).join("\n");
  }
  if(format==="md"&&plan.targets?.length)body+="\n\n重点肌群　"+plan.targets.join("、");
  if(format==="md"&&adjustments.length)body+="\n\n## 单日调整（覆盖对应日期的固定安排）\n\n"+adjustments.map(a=>"- "+a.日期+" "+a.安排).join("\n");
  if(format==="csv"){
    const lines:(string|number)[][]=[["日期","部位","时长分钟（每次仅首行）","动作","组序号","完成量","单位","重量kg","活动类型","距离米","配速秒每公里","逐公里用时秒","时长秒（每次仅首行）","主练肌群","辅助肌群","结束时间（北京时间）","整体强度","记录方式","动作组数（每动作仅首行）","动作约分钟","每日步数","空杆或基重kg","单侧片重kg",...(includeNotes?["笔记"]:[])]];
    for(const r of data){
      let first=true;
      for(const m of r.动作.length?r.动作:[null])for(const [i,t] of (m?.每组??[null]).entries()){
        lines.push([r.日期,r.训练部位.join("、"),first?r.时长分钟??"":"",m?.名称||"",t?i+1:"",t?.完成量??"",m?.单位??"",t?.重量kg??"","力量训练","","","",first&&r.时长分钟?r.时长分钟*60:"",m?.主练.join("、")??"",m?.辅助.join("、")??"",r.结束时间??"",r.整体强度??"",!m?"仅记部位":m.简记?"简记":"逐组",i===0?m?.组数??"":"",m?.约分钟??"","",t?.空杆或基重kg??"",t?.单侧片重kg??"",...(includeNotes?[first?r.笔记||"":""]:[])]);first=false;
      }
    }
    for(const a of more)lines.push([a.date,"",+(a.seconds/60).toFixed(3),"","","","","",a.kind==="run"?"跑步 · "+modeLabel[a.mode]:labels[a.program],a.kind==="run"?a.meters:"",a.kind==="run"?Math.round(1000*a.seconds/a.meters):"",a.kind==="run"?a.splits.join(" / "):"",a.seconds,"","","","","","","","","","",...(includeNotes?[a.note]:[])]);
    for(const s of steps){
      const line:(string|number)[]=Array(lines[0].length).fill("");
      line[0]=s.日期;
      line[lines[0].indexOf("活动类型")]="每日步数";
      line[lines[0].indexOf("每日步数")]=s.步数;
      lines.push(line);
    }
    body="\uFEFF"+lines.map(row=>row.map(x=>'"'+String(x).replace(/^(\s*[=+@-])/,"'$1").replaceAll('"','""')+'"').join(",")).join("\r\n");
  }
  const filename="PACE-"+today+"."+format;
  return {body,filename,count,stepDays:steps.length};
}
export function ExportForm({logs,plan,today,close,activities,walks}:{walks?:Record<string,number>,activities:Activity[],logs:Record<string,Entry>,plan:Plan,today:string,close:()=>void}){
 const [fmt,setFmt]=useState("md"),[days,range]=useState(0),[notes,setNotes]=useState(false),[status,msg]=useState("");
 const {body,filename,count,stepDays}=buildExport(logs,plan,today,days,notes,fmt,activities,walks);
 const file=()=>new File([body],filename,{type:fmt==="json"?"application/json":fmt==="md"?"text/markdown":"text/csv;charset=utf-8"});
 function download(){
    const href=URL.createObjectURL(file()),a=document.createElement("a");a.href=href;a.download=filename;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(href),30000);msg("已生成 "+filename);
 }
 async function share(){
    try{await navigator.share({files:[file()],title:filename})}catch(e){if((e as Error).name!=="AbortError")msg("当前浏览器无法分享此文件，请使用下载或复制。")}
 }
 async function copy(){
    try{await navigator.clipboard.writeText(body);msg("已复制，可直接粘贴给 AI")}catch{msg("浏览器未允许复制，请展开下方预览手动复制。")}
 }
 const shareable=typeof navigator!=="undefined"&&!!navigator.canShare?.({files:[file()]});
 return <Sheet name="导出训练数据" close={close} footer={<><button className="btn soft" onClick={copy}>复制内容</button><button className="btn primary flex1" onClick={download}><Download/>下载 {fmt.toUpperCase()}</button></>}>
    <h3>记录范围</h3><div className="choice grid3">{[7,30,0].map(n=><button key={n} onClick={()=>{range(n);msg("")}} aria-pressed={days===n}>{n?"近 "+n+" 天":"全部记录"}</button>)}</div>
    <h3>导出格式</h3>{[["md","AI 分析文本","含提问、实际记录和当前计划，适合直接粘贴"],["csv","CSV 表格","逐组记录每组一行，简记每个动作一行"],["json","JSON 数据","保留结构化的训练明细及当前计划"]].map(([f,s,t])=><button key={f} className="format" aria-pressed={fmt===f} onClick={()=>{setFmt(f);msg("")}}><div><b>{s}</b><small>{t}</small></div>{f===fmt&&<Check/>}</button>)}
    <label className="checkbox"><input type="checkbox" checked={notes} onChange={()=>{setNotes(!notes);msg("")}}/>包含个人训练笔记</label>
    <p className="hint">已选 {count} 天打卡、{stepDays} 天步数。含跑步和跟练，不含定位坐标。文件在本机生成。{!count&&!stepDays&&"这段时间还没有记录。"}</p>
    {shareable&&<button className="link" onClick={share}><Share2 size={17}/>用系统分享文件</button>}
    <details><summary>预览导出内容</summary><textarea readOnly value={body} rows={9} onClick={e=>e.currentTarget.select()}/></details>{status&&<p role="status" className="success">{status}</p>}
 </Sheet>
}
