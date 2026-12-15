"use client";
import React,{useEffect,useRef,useState} from "react";
import {LocateFixed,Play,Pause,Check,Square,Route,Footprints,Headphones,ChevronRight,MapPin,Clock3,Satellite,Trash2,Plus,Wind,Sun,CheckCircle2} from "lucide-react";
import {type Activity,type Run,type Drill,type Mobility,newId,activityTitle,sessionTime,pace,km,modeLabel} from "./activities";
import {dayStr,todayKey,weekStart} from "./fitness";
import {emptyTrack,acceptFix,breakSegment,recentPace,routePath,usable,type Fix} from "./track";
import {Sheet} from "./widgets";
import {WarmLinks} from "./mobility";
import {useWakeLock} from "./wake";
import {getLocal,putLocal} from "./training";

type Saved=(data:Activity,remove?:boolean)=>Promise<boolean>;
type Base={save:Saved,pending:boolean,close:()=>void};
type Status="wait"|"running"|"paused"|"lost"|"review";
export function RunStats({items}:{items:Run[]}){
 const m=items.reduce((n,x)=>n+x.meters,0),s=items.reduce((n,x)=>n+x.seconds,0);
 return <div className="run-stats"><div><b>{km(m)}</b><small>累计公里</small></div><div><b>{items.length}</b><small>跑步次数</small></div><div><b>{pace(s,m)}</b><small>均配 / km</small></div></div>
}
export function RunPage({today,all,start,open,warm,ready,active}:{active:boolean,today:string,all:Activity[],start:(r:Run)=>void,open:(r:Run)=>void,warm:(p:Drill)=>void,ready:boolean}){
 const [indoor,select]=useState(false);
 const runs=all.filter((a):a is Run=>a.kind==="run").sort((a,b)=>b.date.localeCompare(a.date));
 const week=runs.filter(r=>r.date>=weekStart(today));
 const [draft,read]=useState<Run|null>(null);
 useEffect(()=>{if(active)return;const old=getLocal<Run|null>("run",null);read(old&&!all.some(x=>x.id===old.id)?old:null)},[all,active]);
 function launch(){start(draft??{id:newId(),date:todayKey(),kind:"run",mode:indoor?"indoor":"gps",seconds:0,meters:0,splits:[],note:""})}
 return <div className="dashboard run-layout"><div className="stack">
 <section className="hero run-hero">
   <div className="hero-label"><Footprints/>跑步模式</div>
   <h2>{draft?"上次跑步":indoor?"室内跑步机":"户外跑步"}</h2>
   {draft?<div className="meta"><span>{sessionTime(draft.seconds)}</span><span>{km(draft.meters)} km</span></div>:<div className="choice mode-choice"><button onClick={()=>select(false)} aria-pressed={!indoor}><LocateFixed size={16}/>户外 GPS</button><button onClick={()=>select(true)} aria-pressed={indoor}>跑步机</button></div>}
   <div className="actions"><button disabled={!ready} className="btn primary" onClick={launch}><Play fill="currentColor"/>{draft?"恢复跑步":indoor?"开始计时":"开始户外跑"}</button></div>
 </section>
 <section className="panel block run-prep"><WarmLinks run open={warm}/><details className="precautions"><summary><MapPin/>定位与配速说明</summary>
 <p>点击开始户外跑后才申请位置权限。首次定位准确度在 35 米内时开始计时。请在开阔处保持页面可见，锁屏或切换应用会自动暂停户外跑，回来后请点继续。</p>
 <p>当前配速根据近 20 秒有效轨迹估算。信号不足、静止或刚起跑时显示短横线。平均配速使用不含暂停的时间除以距离。室内模式可以在结束时填跑步机里程。</p>
 <p>轨迹只在本次跑步页面绘制，刷新后原始定位点就会消失。保存和导出只包含跑步数据与选填的笔记。</p></details></section></div>
 <div className="stack"><section className="panel block"><h2>本周跑步</h2><RunStats items={week}/></section>
 <section className="panel block"><h2>最近跑步</h2>{runs.length?runs.slice(0,6).map(x=><button className="day-row" key={x.id} onClick={()=>open(x)}><div className="flex1"><b>{km(x.meters)} km</b><small>{dayStr(x.date)} · {sessionTime(x.seconds)}</small></div><span>{pace(x.seconds,x.meters)} /km</span><ChevronRight/></button>):<div className="empty"><Route size={32}/><span>跑完第一程，在这里回看配速</span></div>}</section></div></div>
}
export function Splits({splits}:{splits:number[]}){
 if(!splits.length)return null;
 const best=Math.min(...splits);
 return <details className="precautions"><summary>每公里分段 · {splits.length} km</summary>
 {splits.map((s,i)=><div key={i} className="split"><span>{i+1} km</span><div><div style={{width:best/s*100+"%"}}/></div><b>{pace(s,1000)}</b></div>)}</details>
}
export function RunForm({r,today,close,save,pending,edit=false,cool}:{r:Run,today:string,edit?:boolean,cool?:()=>void}&Base){
 const [date,setDate]=useState(r.date),[meters,setMeters]=useState(r.meters?km(r.meters):""),[mins,min]=useState(String(Math.floor(r.seconds/60)||"")),[secs,sec]=useState(String(r.seconds%60||"")),[note,memo]=useState(r.note),[confirm,ask]=useState(false);
 const m=Math.round(Number(meters.replace(/[,，]/g,"."))*1000),s=Number(mins)*60+Number(secs);
 const changed=m!==r.meters||s!==r.seconds;
 const valid=Number.isInteger(s)&&Number.isInteger(+mins)&&Number.isInteger(+secs)&&s>=1&&s<=172800&&+mins>=0&&+secs>=0&&+secs<60&&m>=1&&m<=500000&&date&&date<=today&&date>="1900-01-01";
 async function commit(wantCool:boolean){
   if(!valid)return;
   const ok=await save({...r,date,mode:changed&&r.mode==="gps"?"manual":r.mode,meters:m,seconds:s,splits:changed?[]:r.splits,note});
   if(ok){close();if(wantCool)cool?.()}
 }
 return <Sheet name={edit?"跑步详情":cool?"结束跑步":"补记跑步"} close={close} footer={<>
   {cool&&<button className="btn soft" disabled={!valid||pending} onClick={()=>commit(true)}>保存并放松</button>}
   <button className="btn primary flex1" disabled={!valid||pending} onClick={()=>commit(false)}><Check/>{edit?"保存修改":"保存跑步"}</button>
 </>}>
 <div className="record-fields run-fields">
 <label>日期<input aria-label="跑步日期" min="1900-01-01" max={today} type="date" value={date} onChange={e=>setDate(e.target.value)}/></label>
 <label>距离<span><input type="text" placeholder="0.00" aria-label="距离（公里）" inputMode="decimal" value={meters} onChange={e=>{if(/^\d{0,3}([.,，]\d{0,3})?$/.test(e.target.value))setMeters(e.target.value)}}/> 公里</span></label>
 <div className="between timing"><b>时长</b><span><input type="number" inputMode="numeric" aria-label="跑步分钟" placeholder="0" value={mins} min={0} max={2880} onChange={e=>min(e.target.value)}/> 分 <input aria-label="跑步秒数" type="number" min={0} max={59} inputMode="numeric" placeholder="00" value={secs} onChange={e=>sec(e.target.value)}/> 秒</span></div>
 <div className="pace-preview"><span>平均配速</span><b>{valid?pace(s,m):"—"} <small>/ km</small></b></div>
 {+secs>59&&<p className="warn">秒数请填 0–59。</p>}
 {r.mode==="gps"&&changed&&<p className="hint">修正时间或距离后，记录会改为手动，并移除原来的分段。</p>}
 {!changed&&<Splits splits={r.splits}/>}
 <h3>跑步笔记 <small>选填</small></h3><textarea value={note} onChange={e=>memo(e.target.value)} maxLength={500} placeholder="体感、节奏或下次想调整的地方…" aria-label="跑步笔记"/>
 {edit&&<Remove asking={confirm} ask={ask} disabled={pending} remove={async()=>{if(await save(r,true))close()}}/>}
 </div></Sheet>
}
function Remove({asking,ask,disabled,remove}:{asking:boolean,ask:(v:boolean)=>void,disabled:boolean,remove:()=>void}){
 return asking?<div className="notice between"><span>删除后无法恢复</span><button onClick={()=>ask(false)}>取消</button><button disabled={disabled} className="danger" onClick={remove}>确认删除</button></div>:<button className="link danger" onClick={()=>ask(true)}><Trash2/>删除本次记录</button>
}
export function MobilityHistory({item,save,pending,close}:Base&{item:Mobility}){
 const [ask,confirm]=useState(false);
 return <Sheet name={activityTitle(item)} close={close}><h3>{item.date} · {sessionTime(item.seconds)}</h3><p className="hint">此处为单独记录的实际跟练时长。</p><Remove asking={ask} ask={confirm} disabled={pending} remove={async()=>{if(await save(item,true))close()}}/></Sheet>
}
export function LiveRun({seed,save,pending,close,music,cool}:{seed:Run,music:()=>void,cool:()=>void}&Base){
 const tracker=useRef(emptyTrack(seed.meters,seed.splits));
 const [mode,changeMode]=useState(seed.mode);
 const [status,render]=useState<Status>(seed.seconds?"paused":seed.mode==="gps"?"wait":"running");
 const state=useRef(status);
 const [elapsed,show]=useState(seed.seconds),base=useRef(seed.seconds),zero=useRef(Date.now());
 const [message,msg]=useState(seed.seconds?"已恢复上次暂停的数据，继续后重新记录。":""),[acc,accuracy]=useState(0),[discard,ask]=useState(false);
 const [lastFix,fixAt]=useState(0);
 const gps=mode==="gps",live=status==="running",waiting=status==="wait",listening=gps&&(live||waiting);
 const lit=useWakeLock(live||waiting);
 const track=tracker.current;
 function transition(s:Status){state.current=s;render(s)}
 function seconds(){return base.current+(state.current==="running"?Math.max(0,Date.now()-zero.current)/1000:0)}
 function summary():Run{return {...seed,mode,seconds:Math.round(seconds()),meters:Math.round(track.meters),splits:[...track.splits]}}
 function checkpoint(){const r=summary();if(r.seconds>0)putLocal("run",r)}
 function pause(reason="",next:Status="paused"){
   base.current=seconds();show(base.current);transition(next);breakSegment(track);accuracy(0);msg(reason);checkpoint();
 }
 function resume(timed=false){
   if(timed)changeMode("manual");
   msg("");accuracy(0);fixAt(0);zero.current=Date.now();transition(gps&&!timed?"wait":"running")
 }
 function quit(){if(state.current==="review"){transition("paused");return}pause();ask(true)}
 useEffect(()=>{
  if(!live)return;
  const id=setInterval(()=>{show(seconds());checkpoint()},500);
  return()=>clearInterval(id);
 },[live,mode]);
 useEffect(()=>{
   if(!listening)return;
   if(!navigator.geolocation||!window.isSecureContext){pause("此浏览器暂时无法定位。可在 Safari 中打开，或切换至仅计时。","lost");return}
   let cancelled=false,token:number|undefined;
   const valid=()=>!cancelled&&(state.current==="running"||state.current==="wait");
   try{
     token=navigator.geolocation.watchPosition(pos=>{
       if(!valid()||document.hidden)return;
       const c=pos.coords;
       const f:Fix={time:pos.timestamp,lat:c.latitude,lon:c.longitude,speed:c.speed,accuracy:c.accuracy};
       if(!usable(f)||Date.now()-f.time>15000){msg("定位精度较低，已忽略不可靠的定位点。请移至开阔处。");return}
       if(state.current==="wait"){zero.current=Date.now();transition("running")}
       const t=seconds();
       if(acceptFix(track,f,t)){show(t);accuracy(Math.round(f.accuracy));fixAt(Date.now());msg("")}
     },err=>{
       if(!valid())return;
       const text=err.code===1?"未获得位置权限。可在浏览器设置中允许定位后重试，或切换至仅计时。":"暂时无法获取可靠位置。请移至开阔处重试，或切换至仅计时。";
       pause(text,"lost")
     },{enableHighAccuracy:true,timeout:18000,maximumAge:0});
   }catch{pause("浏览器无法启用定位，请允许位置权限或改用仅计时。","lost")}
   return()=>{cancelled=true;if(token!=null)navigator.geolocation.clearWatch(token)}
 },[listening]);
 useEffect(()=>{
    const hidden=()=>{
      if(document.hidden&&gps&&["running","wait"].includes(state.current))pause("页面离开前台，定位已暂停。准备好后点继续，不会把中断的路程连成直线。")
      else if(document.hidden)checkpoint()
    };
    document.addEventListener("visibilitychange",hidden);window.addEventListener("pagehide",hidden);
    return()=>{document.removeEventListener("visibilitychange",hidden);window.removeEventListener("pagehide",hidden)}
 },[mode]);
 const recent=recentPace(track,elapsed),path=routePath(track.trail);
 const idle=status==="paused"||status==="lost";
 const weak=live&&gps&&lastFix>0&&Date.now()-lastFix>17000;
 return <Sheet name={gps?"户外跑步":mode==="indoor"?"跑步机":"仅计时"} close={quit} wide footer={<div className="run-controls">
   <div className="inline">
     {live?<button className="btn primary flex1" onClick={()=>pause()}><Pause fill="currentColor"/>暂停跑步</button>:
       waiting?<button className="btn soft flex1" onClick={()=>pause()}>暂停定位</button>:<button className="btn primary flex1" onClick={()=>resume()}><Play fill="currentColor"/>{status==="lost"?"重试定位":"继续跑步"}</button>}
     <button className="btn soft" onClick={()=>pause("","review")} disabled={elapsed<1}><Square size={16}/>结束</button>
   </div>
   <div className="between"><button className="link danger" onClick={quit}>放弃本次</button>{gps&&(idle||waiting)&&<button className="link" onClick={()=>resume(true)}>切换至仅计时</button>}</div>
 </div>}>
 <div className="between run-signal"><span className="inline"><Satellite size={18}/>{waiting?"寻找 GPS 信号…":idle?"已暂停":gps?weak?"等待位置更新":"GPS · ±"+acc+" m":"手动填写距离"}</span><button className="icon soft" onClick={music} aria-label="跑步音乐"><Headphones/></button></div>
 <div className="distance-live"><strong>{gps?(track.meters/1000).toFixed(2):sessionTime(Math.floor(elapsed))}</strong><small>{gps?"距离 / km":"跑步时长"}</small></div>
 {gps&&<div className="run-stats active-metrics">
   <div><b>{sessionTime(Math.floor(elapsed))}</b><small>跑步时长</small></div>
   <div><b>{live&&recent?pace(recent.seconds,recent.meters):"—"}</b><small>当前配速 / km</small></div>
   <div><b>{pace(elapsed,track.meters)}</b><small>平均配速 / km</small></div>
 </div>}
 {gps&&<div className="run-plot">{path?<svg viewBox="0 0 340 150" role="img" aria-label="实时相对轨迹"><path d={path.d} fill="none" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round"/><circle cx={path.first.x} cy={path.first.y} r="4" fill="var(--panel)" stroke="currentColor" strokeWidth="2"/><circle cx={path.end.x} cy={path.end.y} r="6" fill="currentColor" stroke="var(--panel)" strokeWidth="2"/></svg>:<><LocateFixed size={28}/><span>{waiting?"定位成功后开始计时":"暂无轨迹"}</span></>}</div>}
 {message&&<p role="status" className="notice">{message}</p>}
 <p className="hint">{gps?(weak?"信号中断期间可能少记距离。":"")+(lit?"屏幕常亮。":"")+"请保持前台，切到后台会暂停定位。轨迹仅本次可见。":"结束时填入实际跑步距离，即可计算平均配速。"}</p>
 <Splits splits={track.splits}/>
 {discard&&<Sheet name="放弃本次跑步？" close={()=>ask(false)} footer={<><button className="btn soft danger" onClick={()=>{putLocal("run",null);close()}}>确认放弃</button><button className="btn primary flex1" onClick={()=>ask(false)}>保留进度</button></>}><p>放弃后将清除本次计时和未保存的路程。</p></Sheet>}
 {status==="review"&&<RunForm r={summary()} today={todayKey()} pending={pending} close={()=>transition("paused")} save={async a=>{const ok=await save(a);if(ok){putLocal("run",null);close()}return ok}} cool={cool}/>}
 </Sheet>
}
