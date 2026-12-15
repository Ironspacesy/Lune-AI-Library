"use client";
import {useState} from "react";
import {Download,Check,Trash2,CalendarDays,Clipboard,Plus,ChevronRight,Share2,Clock3} from "lucide-react";
import {type Activity,activityTitle,labels,km,pace,sessionTime,modeLabel} from "./activities";
import {primary,secondary} from "./muscles";
import {breakdown,inputKg} from "./loads";
import {RunStats} from "./running";
import {Sheet,SelectGroups,MonthSwitch,Calendar} from "./widgets";
import {type Entry,type Plan,type Step,exercises,gear,parts,groupList,title,dayStr,yearMonth,shift,wd,weeks,todayKey,duration,weekStart} from "./fitness";
export function RecordForm({entry,today,logs,mode,pending,save,close,draftDate}:{draftDate?:string,entry:Entry,today:string,logs:Record<string,Entry>,mode:"edit"|"session"|"quick"|"past",pending:boolean,save:(e:Entry,remove?:boolean)=>void,close:()=>void}){
  const [date,setDate]=useState(entry.date),[groups,setGroups]=useState(entry.groups),[minutes,setMinutes]=useState(String(entry.minutes)),[note,setNote]=useState(entry.note),[confirm,setConfirm]=useState(false);
  const draftConflict=mode==="past"&&draftDate===date;
  const dateConflict=mode!=="edit"&&(!!logs[date]||draftConflict);
  const valid=groups.length>0&&Number.isInteger(+minutes)&&+minutes>0&&+minutes<=1440&&date&&date<=today&&date>="1900-01-01"&&!dateConflict;
  const action={quick:"确认打卡",edit:"保存修改",past:"保存记录",session:"完成并打卡"}[mode];
  return <Sheet name={{quick:"快速打卡",edit:"编辑记录",past:"补记训练",session:"本次训练"}[mode]} close={close}
    footer={<button disabled={!valid||pending} className="btn full primary" onClick={()=>save({date,minutes:+minutes,groups,note:note.trim(),moves:entry.moves})}><Check/>{action}</button>}>
    <div className="record-fields">
      <label>训练日期{mode==="past"?<input aria-label="训练日期" type="date" value={date} max={today} min="1900-01-01" onChange={e=>setDate(e.target.value)}/>:<strong>{date}</strong>}</label>
      {dateConflict&&<p className="warn">{draftConflict?"这天的训练尚未结束，请先完成训练或选择另一天。":"这天已有记录，请从日历打开并编辑，或选择另一天。"}</p>}
      <h3>训练部位</h3><SelectGroups value={groups} onChange={setGroups}/>
      <label>实际时长<span><input type="number" min={1} max={1440} aria-label="训练时长" value={minutes} onChange={e=>setMinutes(e.target.value)} inputMode="numeric"/> 分钟</span></label>
      {!Number.isInteger(+minutes)||+minutes<1||+minutes>1440?<p className="warn">请填写 1 至 1440 之间的整数分钟。</p>:null}
      <div className="choice">{[15,30,45,60,90].map(n=><button key={n} aria-pressed={+minutes===n} onClick={()=>setMinutes(String(n))}>{n} 分</button>)}</div>
      {entry.moves.length>0&&<details className="performance"><summary>已完成 {entry.moves.length} 个动作 · {entry.moves.reduce((a,b)=>a+b.sets,0)} 组</summary><Performance moves={entry.moves}/></details>}
      <h3>训练笔记 <small>选填</small></h3><textarea aria-label="训练笔记" value={note} maxLength={500} onChange={e=>setNote(e.target.value)} placeholder="今天的重量、感受，或者下次想调整的地方…"/>
      {mode==="edit"&&(!confirm?<button className="link danger" onClick={()=>setConfirm(true)}><Trash2 size={17}/>删除这次打卡</button>:<div className="notice"><p>删除 {dayStr(date)} 的训练记录？此操作无法撤销。</p><div className="between"><button onClick={()=>setConfirm(false)}>取消</button><button className="danger" disabled={pending} onClick={()=>save(entry,true)}>确认删除</button></div></div>)}
    </div>
  </Sheet>
}
export function Performance({moves}:{moves:Step[]}){
 return <div className="performance-list">{moves.map(m=>{
   const e=exercises[m.id];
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
    <div className="summary">{[[new Set(list.map(x=>x.date)).size,"打卡天数"],[Math.round(total/60),"活动分钟"],[allDays,"累计天数"]].map(([n,s])=><div key={s}><strong>{n}</strong><small>{s}</small></div>)}</div>
    <div className="bars">{counts.map((n,i)=><div className="inline" key={i}>{parts[i]}<div className="flex1"><div style={{width:n/Math.max(1,...counts)*100+"%"}}/></div><span>{n} 天</span></div>)}</div>
    <RunStats items={runs}/><button className="btn soft full" onClick={weekly}>查看本周反馈与训练间隔</button>
    </section><section className="panel block"><div className="between"><h2>打卡明细</h2><button className="link" onClick={add}><Plus size={17}/>补记力量</button></div>
      {!list.length?<div className="empty"><CalendarDays/>这个月还没有打卡</div>:list.map(e=><button className="day-row" key={"id" in e?e.id:e.date} onClick={()=>"id" in e?open(e):onDay(e.date)}><div><small>周{weeks[wd(e.date)]}</small>{dayStr(e.date)}</div><div className="flex1"><b>{"groups" in e?title(e.groups):activityTitle(e)}</b>{"kind" in e&&e.kind==="run"&&<small>{pace(e.seconds,e.meters)} / km</small>}{e.note&&<small className="ellipsis">{e.note}</small>}</div><span>{"minutes" in e?e.minutes+" 分钟":sessionTime(e.seconds)}</span><ChevronRight/></button>)}</section></div>
    <Calendar {...{month,setMonth,logs,today,plan,onDay,activities}}/>
  </div>
}
const prompt="请根据以下真实训练记录分别分析力量训练频次、各部位组数、跑步距离与配速趋势、热身拉伸和恢复间隔，指出可以调整的地方，并给出下周安排。请区分计划和实际记录。未记录的信息请标为未知，不要把缺失的重量当作 0，也不要推测未记录的训练或肌肉增减百分比。";
export function buildExport(logs:Record<string,Entry>,plan:Plan,today:string,days:number,includeNotes:boolean,format:string,activities:Activity[]=[]){
  const rows=Object.values(logs).filter(r=>!days||r.date>=shift(today,1-days)).sort((a,b)=>a.date.localeCompare(b.date));
  const more=activities.filter(a=>!days||a.date>=shift(today,1-days)).sort((a,b)=>a.date.localeCompare(b.date));
  const count=new Set([...rows,...more].map(x=>x.date)).size;
  const seconds=rows.reduce((a,b)=>a+b.minutes*60,0)+more.reduce((n,a)=>n+a.seconds,0);
  const extra=more.map(x=>({日期:x.date,时长秒:x.seconds,...(includeNotes?{笔记:x.note}:{}),...(x.kind==="run"?{类型:"跑步",来源:modeLabel[x.mode],距离米:x.meters,平均配速秒每公里:Math.round(1000*x.seconds/x.meters),每公里分段秒:x.splits}:{类型:labels[x.program]})}));
  const data=rows.map(r=>({日期:r.date,训练部位:r.groups.map(g=>parts[g]),时长分钟:r.minutes,...(includeNotes?{笔记:r.note}:{}),动作:r.moves.map(m=>({名称:exercises[m.id].name,主练:primary(m.id),辅助:secondary(m.id),单位:exercises[m.id].unit,组数:m.sets,每组:m.details?.map(t=>({完成量:t.reps,重量kg:t.kg??null,空杆或基重kg:t.load?.mode==="plates"?t.load.bar:null,单侧片重kg:t.load?.mode==="plates"?inputKg(t.kg,t.load)??null:null}))??null}))}));
  const schedule=plan.slots.map(s=>({星期:weeks[s.day],安排:s.moves.map(m=>exercises[m.id].name+" "+m.sets+"组×"+m.reps+exercises[m.id].unit)}));
  const adjustments=Object.entries(plan.exceptions??{}).filter(([d])=>!days||d>=shift(today,1-days)).sort(([a],[b])=>a.localeCompare(b)).map(([日期,ms])=>({日期,安排:ms.length?ms.map(m=>exercises[m.id].name+" "+m.sets+"组×"+m.reps+exercises[m.id].unit).join("，"):"休息"}));
  let body="";
  if(format==="json")body=JSON.stringify({导出日期:today,时区:"Asia/Shanghai",打卡天数:count,活动总秒数:seconds,力量记录:data,跑步与跟练:extra,当前计划:schedule,重点肌群:plan.targets??[],单日调整:adjustments},null,2);
  if(format==="md"){
    body=prompt+"\n\n# PACE 训练记录\n\n导出于 "+today+"（北京时间），共 "+count+" 天，累计 "+sessionTime(seconds)+"（分:秒或时:分:秒）。\n\n## 实际训练\n\n";
    for(const r of data){
      body+="### "+r.日期+" · "+r.训练部位.join("、")+" · "+r.时长分钟+" 分钟\n\n";
      for(const m of r.动作)body+="- "+m.名称+"（主练 "+m.主练.join("、")+"）"+"，"+m.组数+" 组，"+(m.每组?.map(s=>(s.重量kg===null?"":s.重量kg+"kg"+(s.单侧片重kg!=null?"（杆或基重 "+s.空杆或基重kg+" + 单侧 "+s.单侧片重kg+" × 2）":"")+" × ")+s.完成量+m.单位).join(" / ")||"未记录组详情")+"\n";
      if(!r.动作.length)body+="- 仅打卡，未记录动作明细\n";
      if(r.笔记)body+="- 个人笔记 "+r.笔记.replaceAll("\n"," ")+"\n";
      body+="\n";
    }
    for(const a of more)body+="### "+a.date+" · "+activityTitle(a)+" · "+a.seconds+" 秒\n\n"+(a.kind==="run"?"- "+modeLabel[a.mode]+" · 平均配速 "+pace(a.seconds,a.meters)+" /km"+(a.splits.length?" · 逐公里用时（秒）"+a.splits.join(" / "):"")+"\n":"")+(includeNotes&&a.note?"- 个人笔记 "+a.note.replaceAll("\n"," ")+"\n":"")+"\n";
    body+="## 当前每周计划（供对照）\n\n"+schedule.map(s=>"- 周"+s.星期+" "+s.安排.join("，")).join("\n");
  }
  if(format==="md"&&plan.targets?.length)body+="\n\n重点肌群　"+plan.targets.join("、");
  if(format==="md"&&adjustments.length)body+="\n\n## 单日调整（覆盖对应日期的固定安排）\n\n"+adjustments.map(a=>"- "+a.日期+" "+a.安排).join("\n");
  if(format==="csv"){
    const lines:(string|number)[][]=[["日期","部位","时长分钟（每次仅首行）","动作","组序号","完成量","单位","重量kg","活动类型","距离米","配速秒每公里","逐公里用时秒","时长秒（每次仅首行）","主练肌群","辅助肌群","空杆或基重kg","单侧片重kg",...(includeNotes?["笔记"]:[])]];
    for(const r of data){
      let first=true;
      for(const m of r.动作.length?r.动作:[null])for(const [i,t] of (m?.每组??[null]).entries()){
        lines.push([r.日期,r.训练部位.join("、"),first?r.时长分钟:"",m?.名称||"",t?i+1:"",t?.完成量??"",m?.单位??"",t?.重量kg??"","力量训练","","","",first?r.时长分钟*60:"",m?.主练.join("、")??"",m?.辅助.join("、")??"",t?.空杆或基重kg??"",t?.单侧片重kg??"",...(includeNotes?[first?r.笔记||"":""]:[])]);first=false;
      }
    }
    for(const a of more)lines.push([a.date,"",+(a.seconds/60).toFixed(3),"","","","","",a.kind==="run"?"跑步 · "+modeLabel[a.mode]:labels[a.program],a.kind==="run"?a.meters:"",a.kind==="run"?Math.round(1000*a.seconds/a.meters):"",a.kind==="run"?a.splits.join(" / "):"",a.seconds,"","","","",...(includeNotes?[a.note]:[])]);
    body="\uFEFF"+lines.map(row=>row.map(x=>'"'+String(x).replace(/^(\s*[=+@-])/,"'$1").replaceAll('"','""')+'"').join(",")).join("\r\n");
  }
  const filename="PACE-"+today+"."+format;
  return {body,filename,count};
}
export function ExportForm({logs,plan,today,close,activities}:{activities:Activity[],logs:Record<string,Entry>,plan:Plan,today:string,close:()=>void}){
 const [fmt,setFmt]=useState("md"),[days,range]=useState(0),[notes,setNotes]=useState(false),[status,msg]=useState("");
 const {body,filename,count}=buildExport(logs,plan,today,days,notes,fmt,activities);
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
    <h3>导出格式</h3>{[["md","AI 分析文本","含提问、实际记录和当前计划，适合直接粘贴"],["csv","CSV 表格","每组一行，可用 Excel 打开"],["json","JSON 数据","保留结构化的训练明细及当前计划"]].map(([f,s,t])=><button key={f} className="format" aria-pressed={fmt===f} onClick={()=>{setFmt(f);msg("")}}><div><b>{s}</b><small>{t}</small></div>{f===fmt&&<Check/>}</button>)}
    <label className="checkbox"><input type="checkbox" checked={notes} onChange={()=>{setNotes(!notes);msg("")}}/>包含个人训练笔记</label>
    <p className="hint">已选 {count} 天记录。含跑步和跟练，不含定位坐标。文件在本机生成。{!count&&"这段时间还没有打卡记录。"}</p>
    {shareable&&<button className="link" onClick={share}><Share2 size={17}/>用系统分享文件</button>}
    <details><summary>预览导出内容</summary><textarea readOnly value={body} rows={9} onClick={e=>e.currentTarget.select()}/></details>{status&&<p role="status" className="success">{status}</p>}
 </Sheet>
}
