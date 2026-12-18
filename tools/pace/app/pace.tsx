"use client";
import {useEffect,useMemo,useRef,useState} from "react";
import {Footprints,Sun,Moon,CalendarDays,CalendarCheck,ClipboardList,Check,CheckCheck,ChevronRight,Settings2,Dumbbell,Plus,ChartColumn,Headphones,Timer,Play,Download,SlidersHorizontal,Clock3,Activity,Zap,Menu,Flame,AudioLines,Info,NotebookPen,CloudCheck,ChartNoAxesColumn,CalendarPlus,CalendarCheck2,LayoutGrid,CircleCheck,RefreshCw,Pencil,Music2,Smartphone,MapPin} from "lucide-react";
import {type Plan,type Entry,type Step,todayKey,yearMonth,pad,weeks,parts,initial,title,groupList,shift,at,wd,dayStr,slotFor,weekStart,duration,gear} from "./fitness";
import {Sheet,MoveDetail,Calendar,MoveRow,Catalogue,Precautions} from "./widgets";
import {BeforeLift,LuneSheet} from "./lune-ui";
import {coolFor,coreMoves} from "./lune";
import {type Slot} from "./fitness";
import {PlanView,SlotEditor,PlanForm} from "./planner";
import {RecordForm,ExportForm,History,Performance} from "./records";
import {Training,Player,TimerDialog,useTimer,clock,begin,type Workout,putLocal,getLocal} from "./training";
import {Recovery,datePairs} from "./recovery";
import {lastSessions} from "./loads";
import {FocusDetail,muscleRows} from "./focus-detail";
import {request,type Member} from "./session";
import {LogOut} from "lucide-react";
import {Anatomy,MuscleMap} from "./anatomy";
import {type Activity as Event, type Run,type Drill,labels,newId,activityTitle,sessionTime} from "./activities";
import {RunPage,LiveRun,RunForm,MobilityHistory} from "./running";
import {MobilityCoach,WarmLinks} from "./mobility";
import {report} from "./week";
import {nextSession,missedBefore,transfer,undoDates} from "./calendar-plan";
import {Reschedule,dateLabel} from "./reschedule";
import {CalendarClock,ArrowRight,Undo2} from "lucide-react";
import "./schedule.css";
import {Companion} from "./companion";
import {WalkSheet,readStepLink} from "./walk";
import {effortLabels,readiness} from "./readiness";
import {Notes} from "./planning-ui";
import {recoveryIssues} from "./plan-check";
import {Pulse,Coach,muscleHighlights} from "./coach";
type Form={entry:Entry,mode:"quick"|"edit"|"session"|"past"};
type Page="home"|"run"|"plan"|"library"|"history";
type Panel="prep"|"walk"|"adjust"|"once"|"setup"|"coach"|"editor"|"export"|"prefs"|"muscles"|"choose"|"day"|"session"|"closed";
const nav:[Page,string,typeof CalendarDays][]=[["home","训练打卡",CalendarCheck2],["plan","训练计划",ClipboardList],["run","跑步",Footprints],["library","动作库",Dumbbell],["history","训练记录",ChartNoAxesColumn]];
const caption={run:"跑步",home:"训练打卡",plan:"训练计划",library:"动作库",history:"训练记录"};
export default function PACE({member,logout,requestPack,choice,dismissPack}:{requestPack?:boolean,choice?:Slot[],dismissPack?:()=>void,member:Member,logout:()=>Promise<void>}){
 const [askExit,confirmExit]=useState(false),[exitError,failedExit]=useState(false);
 async function leave(){
   if(pending)return;
   failedExit(false);busy(true);
   try{await logout()}catch{failedExit(true);busy(false)}
 }
 const [today,setToday]=useState(todayKey),[month,setMonth]=useState(today),[plan,setPlan]=useState<Plan>(()=>initial(today)),[logs,setLogs]=useState<Record<string,Entry>>({});
 const [prefill,fillSteps]=useState<number|undefined>();
 const [walks,setWalks]=useState<Record<string,number>>({});
 const [seed,setSeed]=useState<string[]|undefined>(),[time,tick]=useState(Date.now);
 const states=useMemo(()=>readiness(logs,time),[logs,time]);
 useEffect(()=>{
    const timer=setInterval(()=>tick(Date.now()),60000);
    const resume=()=>tick(Date.now());
    document.addEventListener("visibilitychange",resume);
    return()=>{clearInterval(timer);document.removeEventListener("visibilitychange",resume)};
 },[]);
 const versions=useRef<Record<string,number>>({}),[ready,setReady]=useState(false),[pending,busy]=useState(false),[error,setError]=useState(""),[alert,notify]=useState("");
 const [page,setPage]=useState<Page>("home"),[panel,setPanel]=useState<Panel>("closed"),[modal,setModal]=useState<number|null>(null),[day,setDay]=useState(today),[editDay,setEditDay]=useState(wd(today)),[form,setForm]=useState<Form|null>(null);
 const [showPack,setPack]=useState(false),[prep,prepare]=useState<Step[]>([]);
 const openPack=()=>setPack(true);
 function closePack(){setPack(false);dismissPack?.()}
 const [playing,setPlaying]=useState(false),[music,setMusic]=useState(false),[workout,setW]=useState<Workout|null>(null),t=useTimer();
 const [activities,setActivities]=useState<Event[]>([]),[routine,setRoutine]=useState<Drill|null>(null),[item,setItem]=useState<Event|null>(null),[race,setRace]=useState<Run|null>(null);
 const currentDay=workout?.date??today;
 const did=(p:Drill)=>activities.some(a=>a.date===currentDay&&a.kind==="mobility"&&a.program===p);
 const warmed=did("liftWarm"),stretched=did("full")||did("lower")||did("upper");
 const [dark,toggle]=useState(false),[sport,cover]=useState(false),[interval,remind]=useState(7);
 const w=useMemo(()=>report(today,logs,activities,plan,interval),[today,logs,activities,plan,interval]);
 const [practiceStart,setPracticeStart]=useState(0);
 function launchWarm(p:Drill){if(workout)setPracticeStart(Date.now());setRoutine(p)}
 function closeWarm(){if(workout&&practiceStart)setWorkout({...workout,start:workout.start+Math.max(0,Date.now()-practiceStart)});setPracticeStart(0);setRoutine(null)}
 function setTheme(d:boolean){toggle(d);putLocal("dark",d)}
 function setArt(d:boolean){cover(d);putLocal("sport",d)}
 function choose(n:number){remind(n);putLocal("reminder",n)}
 useEffect(()=>{toggle(getLocal("dark",false));cover(getLocal("sport",false));remind(getLocal("reminder",7))},[]);
 useEffect(()=>{
   document.documentElement.dataset.theme=dark?"dark":"light";
   document.documentElement.dataset.cover=sport?"sport":"still";
   document.querySelector('meta[name="theme-color"]')?.setAttribute("content",dark?"#233443":"#edf6f8");
 },[dark,sport]);
 function manual(k:string){setItem({date:k,id:newId(),kind:"run",mode:"manual",meters:0,seconds:0,splits:[],note:""})}
 const revision=useRef(0);
 const close=()=>setPanel("closed"),setup=()=>{setSeed(undefined);setPanel("setup")},edit=(d:number)=>{setEditDay(d);setPanel("editor")};
 function navigate(tab:Page){close();setPage(tab);setMonth(today);window.scrollTo({top:0})}
 function setWorkout(w:Workout|null){setW(w);putLocal("active",w)}
 function mapSetup(names:string[]=[]){setSeed(names);setPanel("setup")}
 function walking(date:string,value?:number){fillSteps(value);setDay(date);setPanel("walk")}
 useEffect(()=>{
    if(!ready)return;
    if(requestPack){setPage("plan");openPack()}
 },[ready,requestPack]);
 useEffect(()=>{
    if(!ready||showPack)return;
    function receive(){
      if(!location.hash.startsWith("#steps=")||pending||panel!=="closed"||form||item||race||routine)return;
      const stepLink=readStepLink(location.hash,today);
      window.history.replaceState(null,"",location.pathname+location.search);
      if(stepLink)walking(stepLink.date,stepLink.value);
      else notify("步数链接无效，请检查日期和总步数");
    }
    receive();window.addEventListener("hashchange",receive);
    return()=>window.removeEventListener("hashchange",receive);
 },[ready,today,panel,pending,form,item,race,routine,showPack]);
 async function saveWalk(date:string,value:number|null){
    if(!await write("walk-"+date,value))return false;
    setWalks(old=>{const copy={...old};if(value==null)delete copy[date];else copy[date]=value;return copy});
    return true;
 }
 async function load(){
   const version=++revision.current;
   try{
     const r=await request("journal",member);if(!r.ok)throw Error();
     const data=await r.json() as {walks?:Record<string,number>,plan:Plan,logs:Record<string,Entry>,activities:Event[],versions:Record<string,number>};if(!data.plan||!data.logs)throw Error();
     if(revision.current!==version)return;
     setPlan(data.plan);setWalks(data.walks??{});setLogs(data.logs);setActivities(data.activities||[]);versions.current=data.versions;setReady(true);setError("");
     const draft=getLocal<Workout|null>("active",null);
     if(draft&&!data.logs[draft.date])setW(draft);else if(draft)setWorkout(null);else setW(null);
   }catch{if(revision.current===version)setError("暂时无法读取训练数据，请检查网络后重试。")}
 }
 useEffect(()=>{load()},[]);
 useEffect(()=>{
    function refresh(){
      if(document.hidden)return;
      const now=todayKey();if(now!==today){setToday(now);setMonth(now)}
      if(panel==="closed"&&!showPack&&!pending&&!form&&!item&&!race&&!routine)load();
    }
    const id=setInterval(()=>{if(todayKey()!==today)refresh()},30000);
    document.addEventListener("visibilitychange",refresh);
    return()=>{document.removeEventListener("visibilitychange",refresh);clearInterval(id)};
 },[today,pending,form,panel,item,race,routine,showPack]);
 useEffect(()=>{if(!alert)return;const id=setTimeout(()=>notify(""),3000);return()=>clearTimeout(id)},[alert]);
 async function write(key:string,data:Entry|Plan|Event|number|null){
    if(!ready||pending)return false;
    busy(true);revision.current++;
    try{
     const r=await request("journal",member,{key,data,revision:versions.current[key]||0},"PUT");
     if(r.status===409){await load();if(showPack)closePack();close();setForm(null);setError("另一台设备更新了这条数据，已重新读取，请确认后再编辑。");return false}
     if(!r.ok)throw Error();
     const json=await r.json() as {revision:number};versions.current[key]=json.revision;setError("");return true;
    }catch{setError("保存未成功，输入内容已保留。请检查网络并重试。");return false}finally{busy(false)}
 }
 async function saveActivity(a:Event,remove=false){
   if(!await write(a.id,remove?null:a))return false;
   setActivities(old=>[...(remove?[]:[a]),...old.filter(x=>x.id!==a.id)]);
   setMonth(a.date);notify(remove?"已删除记录":a.kind==="run"?"跑步已保存":labels[a.program]+"已记录");
   if(remove)close();
   return true
 }
 const locked=(d:string)=>!!logs[d]||workout?.date===d;
 function editOnce(d:string){setDay(d);setPanel("once")}
 function adjust(d:string){setDay(d);setPanel("adjust")}
 async function savePlan(p:Plan,notice="每周训练计划已更新",to?:string){
    if(!await write("plan",p))return;
    if(showPack){closePack();setPage("plan")}
    setPlan(p);if(to)setMonth(to);close();notify(notice);
 }
 async function saveEntry(e:Entry,remove=false){
    if(!await write(e.date,remove?null:e))return;
    const result={...logs};if(remove)delete result[e.date];else result[e.date]=e;tick(Date.now());setLogs(result);
    if(!remove&&workout?.date===e.date){
      t.stop();setWorkout(null);
      if(workout.guided&&form?.mode==="session"&&!stretched&&e.date===today)setRoutine(coolFor(e.moves));
    }
    setForm(null);close();setMonth(e.date);notify(remove?"已删除这次打卡":form?.mode==="edit"?"已更新训练记录":dayStr(e.date)+"  打卡成功");
 }
 const log=workout?undefined:logs[today],slot=slotFor(plan,today),active=workout!==null;
 const memory=useMemo(()=>lastSessions(logs,workout?.date??today),[logs,workout?.date,today]);
 const previewDate=nextSession(plan,today);
 const missed=missedBefore(plan,today,today,locked)[0];
 const catchup=missed&&!slot&&!log&&!active?transfer(plan,missed,today,"move",today,locked):null;
 const missedGroups=catchup?groupList(slotFor(plan,missed)!.moves):[];
 const canUndo=!!plan.lastChange&&Object.keys(plan.lastChange).includes(day)&&!Object.keys(plan.lastChange).some(locked);
 const previewMoves=slotFor(plan,previewDate)?.moves||[];
 // A region-only check-in has no movements. Never substitute its planned sets.
 const moves=workout?.moves??log?.moves??previewMoves;
 const highlights=useMemo(()=>muscleHighlights(muscleRows(moves)),[moves]);
 const targets=workout?groupList(workout.moves):log?log.groups:groupList(moves);
 const weekCount=Object.keys(logs).filter(d=>d>=weekStart(today)&&d<=today).length;
 const rest=!slot&&!workout&&!log;
 const focusTitle=rest?"下次训练部位":log?"已练部位":workout?"本次计划部位":"今日计划部位";
 const heading=rest?"休息日":title(targets);
 function lift(list:Step[]){
   if(!workout)setWorkout({...begin(list,today,memory),...(plan.pack?{guided:true}:{})});
   setPanel("session")
 }
 function start(list:Step[]){
   if(!workout&&plan.pack&&!warmed){prepare(list);setPanel("prep");return}
   lift(list);
 }
 function quick(date:string,past=false){
   if(logs[date]){onDay(date);return}
   if(workout?.date===date){start(workout.moves);return}
   setForm({mode:past?"past":"quick",entry:{date,groups:[],minutes:0,note:"",moves:[]}});
 }
 function backfill(){
   let k=shift(today,-1);
   while(logs[k]||workout?.date===k)k=shift(k,-1);
   quick(k,true);
 }
 function onDay(k:string){
   setDay(k);
   if(k>today&&!slotFor(plan,k)&&!locked(k))setPanel("adjust");
   else setPanel("day")
 }
 const onDate=activities.filter(a=>a.date===day);
 const selected=logs[day],selectedSlot=slotFor(plan,day);
 const openTimer=()=>t.setShow(true),openMusic=()=>setMusic(true);
 const listLabel=workout?"本次动作":log?(log.moves.length?"已练动作":"打卡详情"):rest?"下次训练":"今日动作";
 const openDetail=(id:number)=>setModal(id);
 return <>
   <header><div className="wrap top"><button className="brand" onClick={()=>navigate("home")} aria-label="PACE 首页"><svg viewBox="0 0 48 32" aria-hidden><path fill="currentColor" d="M0 30L15 2h8L8 30zm12 0L27 2h8L20 30zm12 0L39 2h8L32 30z"/></svg>PACE</button>
     <nav>{nav.map(([key,label,Icon])=><button key={key} onClick={()=>navigate(key)} aria-current={page===key?"page":undefined}><Icon/>{label}</button>)}</nav>
     <div className="utilities">
       <button className={"icon "+(playing?"green":"")} onClick={openMusic} aria-label="音乐与播客" title="音乐与播客">{playing?<AudioLines/>:<Headphones/>}</button>
       <button className={"icon "+(t.active?"green wide-clock":"")} onClick={openTimer} aria-label="组间计时器" title="组间计时器"><Timer/>{t.active&&(t.done?"完成":clock(t.seconds))}</button>
       <button className="icon appearance" onClick={()=>setTheme(!dark)} aria-label={dark?"切换月青浅色":"切换深色模式"} title="切换外观">{dark?<Sun/>:<Moon/>}</button>
       <i/><button className="avatar" aria-label="个人设置与数据" onClick={()=>{confirmExit(false);failedExit(false);setPanel("prefs")}}>{member.name[0].toUpperCase()}</button>
     </div>
   </div></header>
   <main className="wrap">
     <div className="page-heading between">
       <div className="inline"><h1>{caption[page]}</h1>{page==="home"&&<span className="date"><CalendarDays/>{dayStr(today)}<span>星期{weeks[wd(today)]}</span></span>}</div>
       {page==="home"&&<button className="btn line compact" disabled={!ready} onClick={backfill}><Plus/>补记训练</button>}
       {page==="run"&&<button className="btn line compact" disabled={!ready} onClick={()=>manual(today)}><Plus/>补记跑步</button>}
       {page==="plan"&&<button className="btn primary compact" disabled={!ready} onClick={setup}><SlidersHorizontal/>制定计划</button>}
       {page==="history"&&<button className="btn primary compact" disabled={!ready} onClick={()=>setPanel("export")}><Download/>导出数据</button>}
     </div>
     {error&&<div className="notice between"><span>{error}</span><button className="link" onClick={load}>重新读取</button></div>}
     {page==="home"&&<div className="home-grid">
       <section className="hero">
        {!log&&!active&&<button className="change-date" disabled={!ready||pending} onClick={()=>adjust(today)}><CalendarClock size={16}/>{slot?"改期":"加练"}</button>}
        <div className="hero-label">{log?<CheckCheck/>:<Zap fill="currentColor"/>}{workout?(workout.date===today?"训练进行中":dayStr(workout.date)+" · 训练未结束"):log?"今日已打卡":rest?"恢复与休息":"今日计划"}</div>
        <h2 className={heading.length>9?"long":""}>{heading.split(" + ").map((text,i)=><span key={text}>{i>0&&<i>+</i>}{text}</span>)}</h2>
        <div className="meta">
          {rest?<span><CalendarDays/>{catchup?dayStr(missed)+" · "+(missedGroups.length>3?"力量训练":missedGroups.map(g=>parts[g]).join("、"))+"未打卡":"下次训练 · "+dayStr(previewDate)}</span>:<>
          {(!log||log.moves.length>0)&&<span><Dumbbell/>{moves.length} 个动作</span>}
          <span><Clock3/>{log?(log.minutes?log.minutes+" 分钟":"未计时"):"约 "+duration(moves,plan.pack)+" 分钟"}</span>
          {!log&&<span><MapPin/>{gear[plan.level]}</span>}
          </>}
        </div>
        <div className="actions">{log?<><button className="btn primary" onClick={()=>onDay(today)}><CircleCheck/>查看打卡</button><button className="btn ghost" onClick={()=>navigate("history")}>训练记录</button></>:<>
         <button disabled={!ready||pending} className="btn primary" onClick={()=>catchup?savePlan(catchup,"已移到今天，可开始训练",today):rest?setPanel("choose"):start(moves)}>{catchup?<CalendarClock/>:<Play className="play" fill="currentColor"/>}{workout?"继续训练":catchup?"移到今天":rest?"自主训练":"开始训练"}</button>
         {workout?<button className="btn ghost" onClick={openTimer}><Timer/>组间计时</button>:<button disabled={!ready} className="btn ghost" onClick={()=>quick(today)}><CircleCheck/>快速打卡</button>}
        </>}</div>
       </section>
       <Calendar {...{month,setMonth,today,logs,plan,onDay,activities}}/>
       <Pulse w={w} plan={plan} today={today} open={()=>setPanel("coach")}/>
       <section className="panel block moves">
        {!log&&!active&&slot&&<Notes items={recoveryIssues(plan,today,states,[today])}/>}
        <WarmLinks open={launchWarm}/>
        <div className="between"><h2>{listLabel}{(!log||log.moves.length>0)&&<span className="badge">{moves.length}</span>}</h2>
          {workout?<button className="link" onClick={()=>start(moves)}>继续训练</button>:log?<button className="link" onClick={()=>onDay(today)}><Pencil/>编辑记录</button>:<button className="link" onClick={()=>editOnce(previewDate)}><SlidersHorizontal/>调整动作</button>}</div>
        {log&&!log.moves.length?<div className="log-note"><h3>{title(log.groups)}{log.minutes?" · "+log.minutes+" 分钟":""}</h3><p>{log.note||"快速打卡，未记录分组明细。"}</p></div>:moves.map(m=><MoveRow key={m.id} m={m} open={openDetail}/>)}
        <Precautions/>
       </section>
       <aside className="stack buddy-side">
        {ready&&<Companion {...{today,logs,states,activities,walks}} onWalk={()=>walking(today)} onPlan={mapSetup}/>}
        <button className="panel block focus" onClick={()=>setPanel("muscles")}>
           <div className="between"><h2>{focusTitle}</h2><span className="link">查看详情<ChevronRight/></span></div>
           <div className="figures"><Anatomy groups={moves.length?targets:[]} {...highlights}/></div><div className="target-list">{targets.map(g=><span key={g}>{parts[g]}</span>)}</div>
        </button>
        <button className="panel progress block" onClick={()=>navigate("history")}><div className="between"><h2>力量计划进度</h2><span><b>{weekCount}</b>{w.goal?" / "+w.goal:""} 天</span></div><div className="weekly-bars">{Array.from({length:w.goal},(_,i)=><i key={i} className={i<weekCount?"hit":""}/>)}</div></button>
       </aside>
     </div>}
     {page==="run"&&<RunPage active={!!race} today={today} all={activities} start={setRace} open={setItem} warm={launchWarm} ready={ready}/>}
     {page==="plan"&&<PlanView lune={openPack} disabled={!ready||pending} {...{today,plan,edit,setup,onDay,logs,mapSetup:()=>mapSetup(),states}}/>}
     {page==="library"&&<Catalogue open={openDetail}/>}
     {page==="history"&&<><button className="btn soft compact walk-history" onClick={()=>walking(today)}><Footprints/>步数与导入</button><History {...{today,month,setMonth,plan,logs,onDay,activities}} add={backfill} open={setItem} weekly={()=>setPanel("coach")}/></>}
   </main>
   {alert&&<div role="status" className="toast"><CircleCheck size={19}/>{alert}</div>}
   {t.done&&!t.show&&panel==="closed"&&<button className="toast" onClick={t.stop}><Timer/>休息结束 · 知道了</button>}
   {panel==="prefs"&&<Sheet name="个人与数据" close={close}><div className="profile"><span className="avatar">{member.name[0].toUpperCase()}</span><div style={{overflowWrap:"anywhere"}}><h2>{member.name}</h2><small>{ready?"私人训练日志 · 北京时间":"正在同步…"}</small></div></div>
    {!askExit?<button className="pref" disabled={pending} onClick={()=>confirmExit(true)}><LogOut/>退出登录</button>:
     <div className="notice"><p>退出将清除本机未完成的训练草稿，已打卡记录会保留。</p>
      <div className="between"><button disabled={pending} onClick={()=>confirmExit(false)}>取消</button>
       <button className="btn soft danger" disabled={pending} onClick={leave}>确认退出</button></div></div>}
    {exitError&&<p className="warn">退出没有完成，请联网后重试。</p>}
    <h3>界面配色</h3><div className="choice"><button aria-pressed={!dark} onClick={()=>setTheme(false)}><Sun size={17}/>月青浅色</button><button aria-pressed={dark} onClick={()=>setTheme(true)}><Moon size={17}/>青灰深色</button></div>
    <h3>首页与跑步封面</h3><div className="choice covers"><button aria-pressed={!sport} onClick={()=>setArt(false)}><img alt="" src="/moon-gym.webp"/>静物</button><button aria-pressed={sport} onClick={()=>setArt(true)}><img alt="" src="/pace.webp"/>黑白人物</button></div>
    <button className="pref" onClick={()=>setPanel("coach")}><Activity/>本周反馈与间隔提醒<ChevronRight/></button>
    <button className="pref" onClick={setup}><SlidersHorizontal/>制定训练计划<ChevronRight/></button>
    <button className="pref" onClick={openTimer}><Timer/>组间休息 · {t.preset?t.preset+" 秒":"关闭"}<ChevronRight/></button>
    <button className="pref" onClick={openMusic}><Headphones/>音乐与播客<ChevronRight/></button>
    <button className="pref" onClick={()=>setPanel("export")}><Download/>导出数据给 AI<ChevronRight/></button>
    <details className="precautions"><summary><Smartphone/>添加到手机主屏幕</summary><p>用 iPhone 的 Safari 打开本站，轻点共享，选择「添加到主屏幕」。如果看到「作为网页 App 打开」请开启，再点「添加」。安卓可用浏览器菜单中的「添加到主屏幕」。</p></details>
    <p className="hint">计划和打卡记录按账号保存。未结束的训练、计时设置只保留在当前浏览器中。请联网使用。</p></Sheet>}
   {panel==="walk"&&<WalkSheet {...{today,walks,pending,close,prefill}} initial={day} save={saveWalk}/>}
   {panel==="export"&&<ExportForm {...{today,logs,plan,close,activities,walks}}/>}
   {panel==="setup"&&<PlanForm lune={openPack} {...{plan,close,pending,today,logs,seed,states,activities,walks}} save={savePlan}/>}
   {panel==="editor"&&<SlotEditor {...{plan,close,pending,logs,today,states,activities,walks}} day={editDay} save={savePlan} open={openDetail}/>}
   {panel==="adjust"&&<Reschedule {...{plan,today,locked,pending,editOnce,close,logs}} editRegular={edit} date={day} apply={savePlan}/>}
   {panel==="once"&&<SlotEditor {...{plan,close,pending,logs,today,states,activities,walks}} once={day} day={wd(day)} save={p=>savePlan(p,"已更新 "+dayStr(day)+" 的训练",day)} open={openDetail}/>}
   {panel==="muscles"&&<Sheet name={focusTitle} close={close} footer={<button className="btn primary full" onClick={setup}><SlidersHorizontal/>调整部位和频次</button>}>
     {!moves.length&&<p className="hint">本次打卡只记录了{targets.map(g=>parts[g]).join("、")}，没有标记具体肌群。</p>}
     <MuscleMap {...highlights}/>
     {moves.length>0&&<FocusDetail moves={moves}/>}
     <Recovery groups={targets}/><Precautions/>
   </Sheet>}
   {panel==="prep"&&<BeforeLift moves={prep} change={prepare} warm={()=>launchWarm("liftWarm")} skip={()=>lift(prep)} close={close}/>}
   {panel==="choose"&&<Sheet name="选择今天的训练" close={close}><button className="day-row" onClick={()=>start(coreMoves())}><div className="flex1"><b>核心大礼包</b><small>4 个动作 · 各 2 组</small></div><Play size={19}/></button>{plan.slots.map(s=><button key={s.day} className="day-row" onClick={()=>start(s.moves)}><div className="flex1"><b>{title(groupList(s.moves))}</b><small>周{weeks[s.day]}计划 · {s.moves.length} 个动作</small></div><Play size={19}/></button>)}<Recovery groups={plan.groups}/><p className="hint">自主训练不会更改每周安排。</p></Sheet>}
   {panel==="day"&&<Sheet name={dateLabel(day)} close={close} footer={<>
      {day<=today&&<button className="btn soft" onClick={()=>manual(day)}>补记跑步</button>}
      {selected?<button className="btn primary flex1" onClick={()=>setForm({entry:selected,mode:"edit"})}><Pencil/>编辑打卡</button>:
        workout?.date===day?<button className="btn primary flex1" onClick={()=>setPanel("session")}>继续训练</button>:
        day===today&&selectedSlot&&!workout?<button className="btn primary flex1" onClick={()=>start(selectedSlot.moves)}><Play/>开始训练</button>:
        day<=today?<button className="btn primary flex1" onClick={()=>quick(day,day<today)}>{day<today?"补记力量":"快速打卡"}</button>:
        <button className="btn primary flex1" onClick={()=>adjust(day)}><CalendarClock/>改期或复制</button>}
      </>}>
     {day<=today&&<button className="pref" onClick={()=>walking(day)}><Footprints/>{walks[day]!=null?walks[day].toLocaleString("zh-CN")+" 步":"补记步数"}<ChevronRight/></button>}
     {onDate.map(a=><button className="day-row" key={a.id} onClick={()=>setItem(a)}><div className="flex1"><b>{activityTitle(a)}</b><small>{sessionTime(a.seconds)}</small></div><ChevronRight/></button>)}
     {selected?<><div className="inline success"><CircleCheck/>已打卡{selected.minutes?" · "+selected.minutes+" 分钟":""}{selected.effort?" · "+effortLabels[selected.effort]:""}{selected.ended?" · "+selected.ended+" 结束":""}</div><h3>{title(selected.groups)}</h3><Performance moves={selected.moves}/><p className="note">{selected.note}</p></>:<>
       {selectedSlot?<><h3>{title(groupList(selectedSlot.moves))} <small>{workout?.date===day?"进行中":day<today?"未打卡":plan.exceptions?.[day]?"单次安排":"计划训练"}</small></h3>
        {!locked(day)&&<>
          {day<today&&!locked(today)&&!slot&&<button className="shortcut" disabled={pending} onClick={()=>{const p=transfer(plan,day,today,"move",today,locked);if(p)savePlan(p,"已移到今天",today)}}><CalendarClock/>移到今天<ArrowRight/></button>}
          <div className="day-tools">
            {day<=today&&<button className="btn soft flex1" onClick={()=>adjust(day)}><CalendarClock/>改期或复制</button>}
            {day>=today&&<button className="btn line flex1" onClick={()=>editOnce(day)}>调整本次动作</button>}

          </div>
        </>}
        {day>=today&&<Recovery groups={groupList(selectedSlot.moves)} pairs={datePairs(plan,[day],today,logs)}/>}
        {selectedSlot.moves.map(m=><MoveRow key={m.id} m={m} open={openDetail}/>)}</>:
         <>{!onDate.length&&<p className="hint">{day<plan.start?"这一天没有训练安排。":"这一天是休息日。"}</p>}
         {day>=today&&!locked(day)&&<button className="btn line full" onClick={()=>adjust(day)}><CalendarPlus/>添加单次训练</button>}</>}
         {canUndo&&<button className="pref" disabled={pending} onClick={()=>savePlan(undoDates(plan),"已撤销上次调整",day)}><Undo2/>撤销上次调整<ChevronRight/></button>}
     </>}
   </Sheet>}
   {panel==="coach"&&<Coach {...{w,interval,choose,close}}/>}
   {panel==="session"&&workout&&<Training guided={workout.guided} {...{warmed,stretched}} memory={memory} warm={launchWarm} w={workout} update={setWorkout} t={t} close={close} open={openDetail} music={openMusic} cancel={()=>{setWorkout(null);t.stop();close()}} finish={e=>setForm({entry:e,mode:"session"})}/>}
   {form&&<RecordForm suggested={d=>slotFor(plan,d)?.moves??[]} draftDate={workout?.date} {...{today,logs,pending,...form}} save={saveEntry} close={()=>setForm(null)}/>}
   {race&&<LiveRun seed={race} pending={pending} save={saveActivity} close={()=>setRace(null)} music={openMusic} cool={()=>launchWarm("runCool")}/>}
   {item?.kind==="run"&&<RunForm r={item} today={today} pending={pending} save={saveActivity} edit={activities.some(x=>x.id===item.id)} close={()=>setItem(null)}/>}
   {item?.kind==="mobility"&&<MobilityHistory item={item} pending={pending} save={saveActivity} close={()=>setItem(null)}/>}
   {routine&&<MobilityCoach initial={routine} autoStart={panel==="prep"} pending={pending} save={async a=>{
      const ok=await saveActivity(a);
      if(ok){
        closeWarm();
        if(panel==="prep"&&a.program==="liftWarm")lift(prep);
      }
      return ok
   }} close={closeWarm}/>}
   {showPack&&ready&&<LuneSheet {...{plan,today,logs,states,activities,walks,pending,active,choice}} save={savePlan} close={closePack}/>}
   {modal!==null&&<MoveDetail id={modal} close={()=>setModal(null)}/>}
   {t.show&&<TimerDialog t={t}/>}
   <Player visible={music} close={()=>setMusic(false)} onPlaying={setPlaying}/>
   {error&&(showPack||form||race||routine||item||panel==="adjust"||panel==="day"||panel==="once"||panel==="setup"||panel==="editor")&&<Sheet name="数据同步" close={()=>setError("")}><p>{error}</p><button className="btn soft full" onClick={()=>{setError("");if(!ready)load()}}>返回</button></Sheet>}
 </>
}
