"use client";
import React,{useEffect,useRef,useState} from "react";
import {Timer,Pause,Play,Check,Plus,Flame,Wind,Dumbbell,Headphones,ChevronDown,ChevronRight,Info,SkipForward,SkipBack,AudioLines,Music2} from "lucide-react";
import {deviceKey} from "./session";
import {labels,type Drill} from "./activities";
import {actual,addSet,dropExtra,MAX_SETS,fillPending,profileOf,freshRows,type Workout,type Memory} from "./loads";
import {CoreButton} from "./core-pack";
import {coolFor} from "./lune";
import "./training-flow.css";
import {SetFields,LoadOptions,LoadStrip,PriorLabel,PriorSheet,setCaption} from "./load-ui";
export {begin,actual,type Workout} from "./loads";
import {editSet,nextMovement,setView,validSet,type Row} from "./sets";
import "./set-ui.css";
import {Catalogue,Sheet,Precautions} from "./widgets";
import {type Entry,type Step,type SetData,pad,step,exercises,groupList,restSeconds} from "./fitness";
export function getLocal<T,>(key:string,fallback:T):T {
  if(!deviceKey(key))return fallback;
  try{return JSON.parse(localStorage.getItem(deviceKey(key))??"null")??fallback}catch{return fallback}
}
export function putLocal(key:string,data:unknown){
  if(!deviceKey(key))return;
  try{if(data===null)localStorage.removeItem(deviceKey(key));else localStorage.setItem(deviceKey(key),JSON.stringify(data))}catch{}
}
export function clock(s:number){
  return (s>=3600?Math.floor(s/3600)+":":"")+pad(Math.floor(s/60)%60)+":"+pad(Math.floor(s%60))
}
type RestState={end:number,left:number,length:number};
const idle:RestState={end:0,left:0,length:0};
// Shift only the current countdown, keeping elapsed time and the user's preset.
export function retimeRest(value:RestState,total:number):RestState{
 if(!value.length)return value;
 const change=total-value.length;
 return {length:total,left:Math.max(0,value.left+change),end:value.end?value.end+change*1000:0};
}
export function useTimer(){
 const [preset,setPreset]=useState(90),[value,setValue]=useState(idle),[now,setNow]=useState(0);
 const [show,setShow]=useState(false);
 useEffect(()=>{setPreset(getLocal("preset",90));setNow(Date.now());const v=getLocal<RestState>("timer",idle);if(!v.end||v.end>Date.now()-300000)setValue(v)},[]);
 function update(r:RestState){setNow(Date.now());setValue(r);putLocal("timer",r)}
 function start(n=preset){if(n>0)update({end:Date.now()+n*1000,left:n,length:n});else update(idle)}
 function choose(n:number){setPreset(n);putLocal("preset",n)}
 const seconds=value.end?Math.max(0,Math.ceil((value.end-now)/1000)):value.left;
 const active=value.length>0,done=active&&!seconds;
 const last=useRef(0);
 useEffect(()=>{
   if(!value.end||done)return;
   function tick(){setNow(Date.now())}
   const id=setInterval(tick,300);document.addEventListener("visibilitychange",tick);return()=>{clearInterval(id);document.removeEventListener("visibilitychange",tick)}
 },[value.end,done]);
 useEffect(()=>{if(done&&value.end&&last.current!==value.end){last.current=value.end;try{navigator.vibrate?.([180,100,180])}catch{}}},[done,value.end]);
 function bump(n:number){const time=Math.max(1,Math.min(3600,seconds+n));update({length:Math.max(value.length,time),end:value.end?Date.now()+1000*time:0,left:time})}
 function pause(){update({...value,left:seconds,end:value.end?0:Date.now()+1000*seconds})}
 const stop=()=>update(idle);
 const retime=(total:number)=>update(retimeRest(value,total));
 return {show,setShow,preset,start,choose,active,done,seconds,pause,stop,bump,retime,paused:!value.end,ratio:value.length?seconds/value.length:1};
}
type TimerType=ReturnType<typeof useTimer>;
export function TimerDialog({t}:{t:TimerType}){
 const [custom,setCustom]=useState(String(t.preset||90));
 return <Sheet name="组间休息" close={()=>t.setShow(false)}>
   <div className={"timer-face "+(t.done?"finish":"")} style={{"--amount":t.ratio*360+"deg"} as React.CSSProperties}><div><strong>{clock(t.active?t.seconds:t.preset)}</strong><small>{t.done?"休息结束":t.active?t.paused?"已暂停":"休息中":t.preset?"默认时长":"自动计时已关闭"}</small></div></div>
   {t.active&&!t.done?<div className="transport"><button className="btn soft" onClick={()=>t.bump(-15)}>−15 秒</button><button className="icon primary" aria-label={t.paused?"继续倒计时":"暂停倒计时"} onClick={t.pause}>{t.paused?<Play fill="currentColor"/>:<Pause fill="currentColor"/>}</button><button className="btn soft" onClick={()=>t.bump(15)}>+15 秒</button></div>:<button className="btn primary full" disabled={!t.preset} onClick={()=>t.start()}><Play size={18} fill="currentColor"/>{t.done?"再休息一轮":"开始计时"}</button>}
   {t.active&&<button className="btn text full" onClick={()=>{t.stop();t.setShow(false)}}>{t.done?"完成":"结束休息"}</button>}
   <h3>每组完成后自动计时</h3><div className="choice">{[0,30,60,90,120].map(n=><button key={n} aria-pressed={n===t.preset} onClick={()=>{t.choose(n);setCustom(String(n||90));if(t.active)t.start(n)}}>{n?n+" 秒":"关闭"}</button>)}</div>
   <div className="custom-time inline"><span className="flex1">自定义时长</span><input aria-label="自定义休息秒数" type="number" inputMode="numeric" min="1" max="3600" value={custom} onChange={e=>setCustom(e.target.value)}/>秒<button className="link" disabled={!Number.isInteger(+custom)||+custom<1||+custom>3600} onClick={()=>{t.choose(+custom);if(t.active)t.start(+custom)}}>设为默认</button></div>
   <p className="hint">倒计时结束时页面会提示，支持振动的设备也会振动。锁屏或切到后台可能推迟提醒，返回后会自动校准。</p>
 </Sheet>
}
function SetValidation({row}:{row:SetData}){
 if(validSet(row))return null;
 return <p className="warn" role="alert">请填写 1–999 的整数完成量。重量可留空，换算后的总重不能超过 2000 kg。</p>;
}
function EditLoggedSet({id,index,row,unit,save,close}:{id:number,index:number,row:Row,unit:string,save:(p:Partial<SetData>)=>void,close:()=>void}){
 const [draft,edit]=useState<SetData>(row);
 return <Sheet name={"修改第 "+(index+1)+" 组"} close={close} footer={<>
    <button className="btn soft" onClick={close}>取消</button>
    <button className="btn primary flex1" disabled={!validSet(draft)} onClick={()=>{
      save({reps:draft.reps,...(draft.kg!==row.kg?{kg:draft.kg,load:profileOf(id,draft)}:{})});
      close();
    }}>保存修改</button>
  </>}>
   <LoadStrip id={id} row={draft}/>
   <div className="pair-input pair-edit">
     <SetFields id={id} index={index} row={draft} unit={unit} onChange={p=>edit({...draft,...p})}/>
   </div>
   <SetValidation row={draft}/>
 </Sheet>
}
// Never rebuild a running workout from a plan. Previously added exercises may
// already have custom weights, extra sets and completed rows in this draft.
export function appendWorkoutMoves(w:Workout,candidates:Step[],memory:Memory={},jump=false):Workout {
 const added:Step[]=[],data={...w.data};
 for(const m of candidates){
   if(data[m.id])continue;
   data[m.id]=freshRows(m,memory[m.id]);
   added.push(m);
 }
 if(!added.length||w.moves.length+added.length>15)return w;
 const activeId=jump?added[0].id:nextMovement(w.moves,w.data,w.activeId)??added[0].id;
 return {...w,moves:[...w.moves,...added],data,activeId};
}
export function Training({w,update,t,close,open,finish,cancel,music,warm,memory={},warmed=false,stretched=false,guided=false}:{memory?:Memory,warmed?:boolean,stretched?:boolean,guided?:boolean,warm:(p:Drill)=>void,w:Workout,update:(v:Workout)=>void,t:TimerType,close:()=>void,open:(id:number)=>void,finish:(e:Entry)=>void,cancel:()=>void,music:()=>void}){
 const [adding,add]=useState(false);
 const [options,configure]=useState(false),[prior,showPrior]=useState(false);
 const [expanded,expand]=useState(()=>nextMovement(w.moves,w.data,w.activeId)??w.lastDone?.id??w.moves[0].id);
 const [history,showHistory]=useState(false),[editing,edit]=useState<number|null>(null);
 const [now,setNow]=useState(Date.now()),[confirm,ask]=useState(false);
 const [addedCount,reportAdded]=useState(0);
 const [jump,requestJump]=useState(0);
 const [suggestion,suggest]=useState(0);
 useEffect(()=>{if(!t.active||t.show||t.done)suggest(0)},[t.active,t.show,t.done]);
 const card=useRef<HTMLDivElement>(null);
 const savedAt=useRef(-Infinity);
 useEffect(()=>{const id=setInterval(()=>setNow(Date.now()),1000);return()=>clearInterval(id)},[]);
 const secs=Math.max(0,Math.floor((now-w.start)/1000)),sets=Object.values(w.data).flat(),count=sets.filter(s=>s.done).length;
 const done=actual(w);
 const completeList=count===sets.length;
 const cool=coolFor(count?done:w.moves);
 function append(next:Step[],single=false){
   const result=appendWorkoutMoves(w,next,memory,single);
   if(result===w)return;
   update(result);
   if(!single)reportAdded(result.moves.length-w.moves.length);
   if(single||completeList){
     showHistory(false);expand(result.activeId!);
   }
 }
 function resume(){
   const id=nextMovement(w.moves,w.data,w.activeId);
   if(id==null)return;
   showHistory(false);expand(id);requestJump(n=>n+1);
 }
 const rows=w.data[expanded]??[];
 const {current,next,logged}=setView(rows);
 const showLog=history||current<0;
 const previous=memory[expanded];
 const canDrop=rows.length>(w.base?.[expanded]??rows.length)&&!rows.at(-1)?.done;
 function more(id:number){
    const next=addSet(w,id);
    if(next===w)return;
    const allDone=sets.every(s=>s.done);
    update(next);expand(id);showHistory(false);
    if(allDone&&!t.active)t.start();
 }
 useEffect(()=>{
   // New movements can be below the fold, particularly once the timer appears.
   if(expanded<0||current<0||editing!==null||(!jump&&!count&&expanded===w.moves[0].id))return;
   const frame=requestAnimationFrame(()=>{
     const lift=card.current,viewport=lift?.closest(".scroll");
     if(!lift||!viewport)return;
     const box=lift.getBoundingClientRect(),v=viewport.getBoundingClientRect();
     const distance=box.top<v.top||box.height>v.height?box.top-v.top-8:box.bottom>v.bottom?box.bottom-v.bottom+8:0;
     if(Math.abs(distance)>1)viewport.scrollBy({top:distance,behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth"});
   });
   return()=>cancelAnimationFrame(frame);
 },[expanded,current,editing,jump]);
 function select(id:number){
    showHistory(false);
    expand(id===expanded?-1:id);
    if(expanded!==id&&w.data[id].some(s=>!s.done))update({...w,activeId:id});
 }
 function withdraw(){
    const revised=dropExtra(w,expanded);
    if(Object.values(revised.data).flat().every(r=>r.done))t.stop();
    update(revised);
 }
 function change(i:number,p:Partial<SetData>){
    const data={...w.data,[expanded]:rows[i].done?rows.map((r,j)=>j===i?{...r,...p}:r):editSet(rows,i,p)};
    update({...w,data});
 }
 function undo(i:number){
    const data={...w.data,[expanded]:editSet(rows,i,{done:false})};
    const latest=w.lastDone?.id===expanded&&w.lastDone.index===i;
    if(latest||!w.lastDone)t.stop();
    update({...w,data,activeId:expanded,lastDone:latest?undefined:w.lastDone});
    showHistory(false);
 }
 function complete(){
    if(current<0||!validSet(rows[current]))return;
    // Suppress a double tap accidentally checking off the newly revealed set.
    const stamp=performance.now();
    if(stamp-savedAt.current<400)return;
    savedAt.current=stamp;
    const data={...w.data,[expanded]:editSet(rows,current,{done:true,load:profileOf(expanded,rows[current])})};
    const upcoming=nextMovement(w.moves,data,expanded);
    update({...w,data,activeId:upcoming,lastDone:{id:expanded,index:current}});
    suggest(guided&&upcoming===expanded&&t.preset?restSeconds(expanded):0);
    if(upcoming===undefined)t.stop();else t.start();
    showHistory(false);
    expand(upcoming??expanded);
 }
 return <Sheet name="训练中" close={close} wide footer={<div className="training-footer">
   {completeList&&<button className="finish-mobility" onClick={()=>warm(cool)}>
     {stretched?<Check size={18}/>:<Wind size={18}/>}{stretched?"已记录拉伸":"力量练完了 · "+labels[cool]}<ChevronRight size={16}/>
   </button>}
   {t.active&&<div className={"rest-strip training-rest "+(t.done?"finish":"")}>
     <button className="inline" onClick={()=>t.setShow(true)}><Timer/>{t.done?"休息结束，继续下一组":(t.paused?"已暂停 ":"休息 ")+clock(t.seconds)}</button>
     {!t.done&&suggestion>0&&suggestion!==t.preset&&suggestion>t.preset-t.seconds&&
       <button className="rest-pick" aria-label={"仅本次调整为 "+suggestion+" 秒，保留已休息时间"} onClick={()=>{t.retime(suggestion);suggest(0)}}>本组用 {suggestion} 秒</button>}
     <div className="inline">{!t.done&&<button onClick={()=>{t.bump(15);suggest(0)}}>+15 秒</button>}<button onClick={t.stop}>{t.done?"知道了":"跳过"}</button></div>
   </div>}
   <div className="inline"><button className="btn soft" onClick={close}>收起</button><button className="btn primary flex1" disabled={!count} onClick={()=>finish({date:w.date,moves:done,groups:groupList(done),minutes:Math.min(1440,Math.max(1,Math.round(secs/60))),note:""})}><Check/>结束训练并打卡</button></div>
 </div>}>
   <div className="between live"><b>{clock(secs)}</b><button className="inline" onClick={()=>t.setShow(true)}><Timer size={19}/>{t.preset?t.preset+" 秒":"手动"}</button><button className="icon soft" onClick={music} aria-label="播放音乐或播客"><Headphones/></button></div>
   <div className="between"><strong aria-live="polite" aria-atomic="true">已完成 {count} / {sets.length} 组<span className="set-announcement">{current>=0?"，"+exercises[expanded].name+"第 "+(current+1)+" 组":""}</span></strong><small>上下滑动 · 点数字输入</small></div><div className="meter"><div style={{width:count/sets.length*100+"%"}}/></div>
   <div className="training-flow" role="group" aria-label="训练流程">
     <button onClick={()=>warm("liftWarm")} data-status={warmed?"done":!count?"now":""}>
       {warmed?<Check/>:<Flame/>}<span>热身<small>{warmed?"已记录":"6 分钟"}</small></span>
     </button>
     <ChevronRight/>
     <button onClick={resume} disabled={completeList} data-status={completeList?"done":warmed||count?"now":""}>
       {completeList?<Check/>:<Dumbbell/>}<span>力量<small>{completeList?"已完成":count?"继续练":w.moves.length+" 项"}</small></span>
     </button>
     <ChevronRight/>
     <button onClick={()=>warm(cool)} data-status={stretched?"done":completeList?"now":""}>
       {stretched?<Check/>:<Wind/>}<span>拉伸<small>{stretched?"已记录":labels[cool].slice(0,2)}</small></span>
     </button>
   </div>
   {w.moves.map(m=>{
    const e=exercises[m.id],selected=expanded===m.id,doneN=w.data[m.id].filter(r=>r.done).length;
    return <div className={"lift set-lift "+(selected?"expanded":"")} key={m.id} ref={selected?card:null}>
     <div className="inline set-title">
       <button className="lift-guide" aria-label={"查看"+e.name+"图解"} onClick={()=>open(e.id)}><img className="pose" alt="" src={"/motions/"+e.id+"-b.svg"}/></button>
       <button className="inline flex1" onClick={()=>select(m.id)} aria-expanded={selected} aria-label={e.name+" "+doneN+"/"+m.sets}>
         <b>{e.name}</b>
         <span className={doneN===m.sets?"success":"muted"}>{selected&&current>=0?"第 "+(current+1)+" / "+m.sets+" 组":doneN+"/"+m.sets}</span>
         <ChevronDown size={17}/>
       </button>
       {(selected||doneN===m.sets)&&m.sets<MAX_SETS?
         <button className="one-more" aria-label={e.name+"再加一组"} onClick={()=>more(m.id)}><Plus/>加一组</button>:
         <button className="icon" onClick={()=>open(e.id)} aria-label={e.name+"详情"}><Info/></button>}
     </div>
     {selected&&<>
       {current>=0&&editing===null&&<>
         <LoadStrip id={m.id} row={rows[current]} open={()=>configure(true)}/>
         <div className="pair-input" role="group" aria-label={"第"+(current+1)+"组"}>
           <SetFields id={m.id} key={current} index={current} row={rows[current]} unit={e.unit} onChange={p=>change(current,p)}/>
           <div><span>完成</span>
             <button className="set-save" aria-label={"完成第"+(current+1)+"组"} disabled={!validSet(rows[current])} onClick={complete}><Check/></button>
           </div>
         </div>
         <SetValidation row={rows[current]}/>
         <div className="set-preview">
            <small>{next>=0?(next===current+1?"下一组":"第 "+(next+1)+" 组")+" · "+setCaption(rows[next],e.unit):"本动作最后一组"}</small>
            {logged.length>0&&<button onClick={()=>showHistory(!history)} aria-expanded={showLog}>
              已记 {logged.length} 组 <ChevronDown size={15}/>
            </button>}
         </div>
         {(previous||canDrop)&&<div className="load-secondary">
          {previous&&<PriorLabel previous={previous} index={current} unit={e.unit} open={()=>showPrior(true)}/>}
          {canDrop&&<button className="drop-extra" onClick={withdraw}>撤回加组</button>}
         </div>}
         {options&&<LoadOptions id={m.id} rows={rows} index={current} close={()=>configure(false)} save={list=>update({...w,data:{...w.data,[m.id]:list}})}/>}
         {previous&&prior&&<PriorSheet id={m.id} previous={previous} close={()=>showPrior(false)} save={replay=>{update(fillPending(w,m.id,replay?previous:undefined));showPrior(false)}}/>}
       </>}
       {showLog&&logged.map(i=><div className="set-log" key={i}>
          <small>第 {i+1} 组</small><b>{setCaption(rows[i],e.unit)}</b>
          <button onClick={()=>edit(i)} aria-label={"修改第"+(i+1)+"组"}>修改</button>
          <button onClick={()=>undo(i)} aria-label={"撤销第"+(i+1)+"组"}>撤销</button>
       </div>)}
       {editing!==null&&<EditLoggedSet id={m.id} index={editing} row={rows[editing]} unit={e.unit} close={()=>edit(null)} save={p=>change(editing,p)}/>}
     </>}
    </div>
   })}
   <CoreButton moves={w.moves} onChange={next=>append(next)} appendOnly/>
   {addedCount>0&&<div className="core-added">
     <span role="status">仅本次新增 {addedCount} 个核心动作</span>
     {!completeList&&<button className="link" onClick={resume}>回到当前组<ChevronRight size={15}/></button>}
   </div>}
   {w.moves.length<15&&<button className="btn line full" onClick={()=>add(true)}><Plus/>临时加动作</button>}
   {adding&&<Sheet name="仅加入本次训练" close={()=>add(false)}><Catalogue open={open} current={w.moves.map(x=>x.id)} choose={id=>{
     const move=step(id,w.moves[0]?.sets||3);
     append([move],true);add(false);
   }}/></Sheet>}
   <Precautions/>
   <p className="hint">打卡只保存已勾选的组。收起后可继续训练。</p>
   {!confirm?<button className="link danger" onClick={()=>ask(true)}>放弃本次训练</button>:<div className="notice between"><span>清除本次进度？</span><button onClick={()=>ask(false)}>取消</button><button className="danger" onClick={cancel}>放弃训练</button></div>}
 </Sheet>
}
type Track={name:string,url:string};
export function Player({visible,close,onPlaying}:{visible:boolean,close:()=>void,onPlaying:(p:boolean)=>void}){
 const audio=useRef<HTMLAudioElement>(null),input=useRef<HTMLInputElement>(null);
 const [queue,setQueue]=useState<Track[]>([]),[index,setIndex]=useState(0),[playing,playState]=useState(false),[msg,setMsg]=useState(""),[url,setUrl]=useState(""),[position,seek]=useState(0),[length,setLength]=useState(0),[rate,setRate]=useState(1);
 const current=queue[index];
 const latestQueue=useRef(queue);
 latestQueue.current=queue;
 useEffect(()=>{
  const el=audio.current;
  return ()=>{
   el?.pause();el?.removeAttribute("src");el?.load();
   for(const track of latestQueue.current)if(track.url.startsWith("blob:"))URL.revokeObjectURL(track.url);
   if("mediaSession" in navigator)navigator.mediaSession.metadata=null;
  }
 },[]);
 const [repeat,setRepeat]=useState(false);
 function sample(){
   const track={url:"/pulse.wav",name:"Pulse · 124 BPM"};
   const list=[...queue,track];
   setQueue(list);setRepeat(true);select(list.length-1,list);
 }
 function play(){
   const el=audio.current!;setMsg("");
   try{const s=(navigator as any).audioSession;if(s)s.type="playback"}catch{}
   el.playbackRate=rate;
   el.play().catch((e:Error)=>{if(e.name!=="AbortError")setMsg("无法播放。请检查音频格式或直链，并点播放重试。")});
 }
 function select(i:number,list=queue,start=true){
    if(!list[i])return;
    const a=audio.current!;setIndex(i);seek(0);setLength(0);setMsg("");a.src=list[i].url;a.load();if(start)play();
 }
 function add(tracks:Track[]){
   if(!tracks.length)return;
   const list=[...queue,...tracks];setQueue(list);if(!queue.length)select(0,list,false);if(list.length>1)setRepeat(false);setMsg("");
 }
 function link(){
   try{const u=new URL(url);if(u.protocol!=="https:")throw Error();add([{name:decodeURIComponent(u.pathname.split("/").pop()||u.hostname),url:u.href}]);setUrl("")}catch{setMsg("请输入以 https:// 开头的音频文件直链。")}
 }
 function clear(){
   const a=audio.current!;a.pause();a.removeAttribute("src");a.load();queue.forEach(q=>{if(q.url.startsWith("blob:"))URL.revokeObjectURL(q.url)});setQueue([]);setRepeat(false);setIndex(0);setMsg("");
   if("mediaSession" in navigator)navigator.mediaSession.metadata=null;
 }
 useEffect(()=>{
  if(!current||!("mediaSession" in navigator))return;
  const session=navigator.mediaSession;
  if("MediaMetadata" in window)session.metadata=new MediaMetadata({title:current.name,artist:"PACE",artwork:[{src:"/pace-512.png",sizes:"512x512",type:"image/png"}]});
  const actions:Partial<Record<MediaSessionAction,()=>void>>={play,pause:()=>audio.current?.pause(),nexttrack:()=>select((index+1)%queue.length),previoustrack:()=>select((index-1+queue.length)%queue.length)};
  for(const [k,v] of Object.entries(actions))try{session.setActionHandler(k as MediaSessionAction,v)}catch{}
  return ()=>{for(const k of Object.keys(actions))try{session.setActionHandler(k as MediaSessionAction,null)}catch{}};
 },[current,index,queue,rate]);
 return <><audio ref={audio} loop={repeat} playsInline preload="metadata" onPlay={()=>{playState(true);onPlaying(true)}} onPause={()=>{playState(false);onPlaying(false);try{const s=(navigator as any).audioSession;if(s)s.type="auto"}catch{}}} onEnded={()=>{if(index<queue.length-1)select(index+1)}} onTimeUpdate={e=>seek(e.currentTarget.currentTime)} onLoadedMetadata={e=>setLength(Number.isFinite(e.currentTarget.duration)?e.currentTarget.duration:0)} onError={()=>{if(audio.current?.getAttribute("src"))setMsg("当前音频无法读取，请更换文件或直链。")}}/>
 {visible&&<Sheet name="音乐与播客" close={close}>
   <div className="player-card">
    <AudioLines className="sound" size={54}/><h3>{current?.name||"选择训练时想听的音频"}</h3>
    <input type="range" aria-label="播放进度" min={0} max={length||1} step=".1" value={position} disabled={!length} onChange={e=>{audio.current!.currentTime=+e.target.value;seek(+e.target.value)}}/>
    <div className="between"><small>{clock(position)}</small><small>{clock(length)}</small></div>
    <div className="transport"><button aria-label="上一首" disabled={!queue.length} onClick={()=>select((index+queue.length-1)%queue.length)}><SkipBack/></button>
      <button aria-label={playing?"暂停播放":"播放"} className="icon primary" disabled={!current} onClick={()=>playing?audio.current?.pause():play()}>{playing?<Pause fill="currentColor"/>:<Play fill="currentColor"/>}</button>
      <button aria-label="下一首" disabled={!queue.length} onClick={()=>select((index+1)%queue.length)}><SkipForward/></button></div>
    <div className="choice">{[.75,1,1.25,1.5,2].map(r=><button key={r} aria-pressed={rate===r} onClick={()=>{setRate(r);audio.current!.playbackRate=r}}>{r}×</button>)}</div>
   </div>
   {!queue.length?<button className="sample" onClick={sample}><span><Music2 size={19}/>播放内置配乐</span><small>Pulse · 124 BPM</small></button>:<label className="checkbox"><input type="checkbox" checked={repeat} onChange={()=>setRepeat(!repeat)}/>单曲循环</label>}
   <input hidden type="file" ref={input} aria-label="选择本地音频" accept="audio/*,.m4a,.mp3,.wav,.aac" multiple onChange={e=>{add([...e.target.files||[]].map(f=>({name:f.name,url:URL.createObjectURL(f)})));e.target.value=""}}/>
   <button className="btn line full" onClick={()=>input.current?.click()}><Plus/>从设备添加音频</button>
   <div className="inline urlbar"><input aria-label="音频直链" className="flex1" type="url" placeholder="粘贴 HTTPS 音频直链" value={url} onChange={e=>setUrl(e.target.value)}/><button className="link" onClick={link}>添加</button></div>
   {msg&&<p className="warn">{msg}</p>}
   {queue.length>0&&<><div className="between"><strong>播放列表 · {queue.length}</strong><button onClick={clear} className="link">清空</button></div>{queue.map((q,i)=><button className={"track "+(i===index?"success":"")} key={i} onClick={()=>select(i)}><Music2 size={18}/><span className="ellipsis">{q.name}</span></button>)}</>}
   <p className="hint">可选手机「文件」中的音乐、播客，或添加可直接播放的音频链接。音频不上传，刷新页面后需重新添加。收起播放器仍可听，锁屏播放取决于系统。也可以直接用常用的音乐或播客 App，计时器不会发出提示音。</p>
 </Sheet>}</>
}
