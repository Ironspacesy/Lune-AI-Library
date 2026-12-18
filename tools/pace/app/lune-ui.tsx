import {useState} from "react";
import {ArrowLeftRight,CalendarCheck,Check,ChevronRight,Clock3,Flame,Gift,Undo2,Wind} from "lucide-react";
import {type Activity,labels} from "./activities";
import {type Entry,type Plan,type Slot,type Step,dayStr,shift,duration,exercises,groupList,weeks,restSeconds} from "./fitness";
import {type States} from "./readiness";
import {Notes} from "./planning-ui";
import {scheduleIssues,recoveryIssues,upcoming} from "./plan-check";
import {CoreButton} from "./core-pack";
import {PlanBuddy} from "./plan-buddy";
import {coolFor,editSlot,countSets,lunePlan,packName,restoreWeek,sessions,sessionIndex,setWeekend} from "./lune";
import {MoveDetail,Sheet} from "./widgets";
import {MobilityOutline} from "./mobility";
import "./lune.css";

export function LuneEntry({plan,open,disabled}:{plan:Plan,open:()=>void,disabled?:boolean}){
 return <button type="button" className="lune-entry" onClick={open} disabled={disabled}>
   <Gift aria-hidden/><span><b>{packName}</b>
   <small>周二 · 周四 · 周{plan.pack&&plan.slots[2]?.day===6?"日":"六"}　/　热身到拉伸</small></span>
   <strong>{plan.pack?"已启用":"预览"}<ChevronRight/></strong>
 </button>;
}
const options:Record<number,number>={62:64,64:62,76:80,80:76};
const highlight:Record<number,string>={6:"前束",78:"中束",76:"后束",80:"后束",107:"负重踮脚",48:"肱二头",4:"肱三头",100:"杠铃"};
export function RampNote({moves}:{moves:Step[]}){
 const index=sessionIndex(moves);
 if(index<0)return null;
 return <div className="lune-ramp">{sessions[index].ramp}<small>热身组不计入正式组。</small></div>;
}
function LuneDay({moves,change,open}:{moves:Step[],change:(ms:Step[])=>void,open:(id:number)=>void}){
 const cool=coolFor(moves),index=sessionIndex(moves);
 const main=moves.filter(m=>exercises[m.id].part!==5);
 const [baseline]=useState(main);
 const full=main.every(m=>m.sets===4),short=main.every(m=>m.sets===3);
 function adjust(n:3|4){
    change(moves.map(m=>exercises[m.id].part===5?m:{...m,sets:n}));
 }
 const swap=(id:number)=>change(moves.map(m=>m.id===id?{...m,id:options[id]}:m));
 const cue=index===1&&moves.some(m=>m.id===80)?"推举练前束，器械侧平举练中束，绳索面拉练后束。肩颈放松，拉向眉间，不要仰身借力。":sessions[index]?.cue;
 return <div className="lune-day">
  <CoreButton moves={moves} onChange={change}/>
  <details className="lune-phase">
   <summary><Flame/>热身<small>6 分钟跟练{main.length?" + 轻重量热身":""}</small></summary>
   <MobilityOutline program="liftWarm"/><RampNote moves={moves}/>
  </details>
  <div className="between lune-label">
   <strong>主要动作 · {countSets(main)} 组</strong>
   {main.length>0&&<div className="lune-toggle" aria-label="当天非核心动作组数">
     <button aria-pressed={short} onClick={()=>adjust(3)}>3 组</button>
     <button aria-pressed={!short&&!full} onClick={()=>change(moves.map(m=>{
       const before=baseline.find(b=>b.id===m.id||b.id===options[m.id]);
       return before?{...m,sets:before.sets}:m;
     }))}>原组数</button>
     <button aria-pressed={full} onClick={()=>adjust(4)}>4 组</button>
   </div>}
  </div>
  {cue&&<p className="lune-cue">{cue}</p>}
  {moves.map(m=>{
    const ex=exercises[m.id],alt=options[m.id];
    return <div className="lune-move" key={m.id}>
      {ex.part===5&&m===moves.find(x=>exercises[x.id].part===5)&&<strong className="lune-core-title">核心 · {countSets(moves)-countSets(main)} 组</strong>}
      <button className="lune-lift" onClick={()=>open(m.id)}>
        <img alt="" src={"/motions/"+m.id+"-b.svg"}/>
        <span className="flex1"><b>{ex.name}</b>
          <small>{highlight[m.id]?highlight[m.id]+" · ":""}组间约 {restSeconds(m.id)} 秒</small>
        </span>
        <span>{m.sets} × {m.reps} {ex.unit}</span>
        <ChevronRight size={15}/>
      </button>
      {!!alt&&!moves.some(x=>x.id===alt)&&<button className="lune-swap" onClick={()=>swap(m.id)}>
        <ArrowLeftRight size={14}/>换成{exercises[alt].name}
      </button>}
    </div>;
  })}
  <details className="lune-phase">
   <summary><Wind/>{labels[cool]}<small>{cool==="full"?"3 分 40 秒":cool==="upper"?"1 分 40 秒":"2 分钟"}跟练</small></summary>
   <MobilityOutline program={cool}/>
  </details>
 </div>;
}

type Props={
 today:string,plan:Plan,logs:Record<string,Entry>,states:States,activities:Activity[],walks:Record<string,number>,
 pending:boolean,close:()=>void,save?:(plan:Plan,msg:string)=>void,login?:(choice:Slot[])=>void,choice?:Slot[],active?:boolean
};
export function LuneSheet({today,plan,logs,states,activities,walks,pending,close,save,login,choice,active}:Props){
 const [draft,edit]=useState(()=>{
   // Reopening an imported plan keeps personal edits and the first backup.
   if(plan.pack==="lune"&&!choice)return plan;
   const template=lunePlan(plan,today);
   return choice?{...template,slots:choice,groups:groupList(choice.flatMap(s=>s.moves))}:template;
 });
 const [day,index]=useState(0),[detail,inspect]=useState<number|null>(null),[undo,ask]=useState(false);
 const slots=draft.slots,weekend=slots[2].day;
 const preserved=Array.from({length:7},(_,n)=>shift(today,n)).filter(d=>plan.exceptions?.[d]!==undefined);
 const warnings=[...scheduleIssues(draft),...recoveryIssues(draft,today,states,upcoming(today).filter(d=>!logs[d]))];
 const isSame=plan.pack==="lune"&&JSON.stringify(slots)===JSON.stringify(plan.slots);
 const overtime=slots.some(s=>duration(s.moves,"lune")>(draft.minutes??90));
 const caution=warnings.find(t=>t.startsWith("周"+weeks[slots[day].day]))??warnings[0];
 return <Sheet name={packName} wide close={pending?()=>{}:close} footer={
   <div className="lune-foot">
     {overtime&&<small className="warn">部分训练超出时间预算，可在当天减少组数。</small>}
     <small>{login?"免登录预览 · 选择会带到登录后确认":plan.pack?"只改固定安排，保留单日调整和打卡":"从今天起启用，保留原周计划、单日调整和打卡"}</small>
     <button className="btn primary full" disabled={pending} onClick={()=>{
       if(login)return login(slots);
       if(isSame)return close();
       save?.(draft,plan.pack?"已更新 Lune 周计划":"已导入 "+packName);
     }}>
       {isSame?<Check/>:<CalendarCheck/>}{pending?"正在保存…":login?"登录后导入":isSame?"完成":plan.pack?"保存调整":"导入每周计划"}
     </button>
   </div>}>
   {choice&&plan.pack&&<p className="lune-cue">账号已启用 Lune。保存会用刚才的预览替换固定动作，关闭可保留现有设置。</p>}
   <div className="lune-top"><span><Clock3 size={16}/>每周 3 练 · 含热身拉伸</span>
     <div className="lune-toggle" aria-label="周末训练日">{[5,6].map(n=>
      <button key={n} aria-pressed={weekend===n} onClick={()=>{edit(setWeekend(draft,n));index(2)}}>周{weeks[n]}</button>)}</div>
   </div>
   <div className="lune-tabs">{slots.map((s,i)=>
      <button key={i} onClick={()=>index(i)} aria-pressed={i===day}>
        <small>周{weeks[s.day]} · {duration(s.moves,"lune")} 分</small>
        <b>{sessions[i].name}</b>
      </button>)}</div>
   <PlanBuddy {...{today,logs,activities,walks}} plan={draft} focusDay={slots[day].day}/>
   {slots.map((s,i)=><div hidden={i!==day} key={i}>
      <LuneDay moves={s.moves} change={moves=>edit(editSlot(draft,i,moves))} open={inspect}/>
   </div>)}
   {caution&&<Notes items={[caution,...warnings.filter(t=>t!==caution)]}/>}
   <details className="time-explain"><summary><Clock3 size={15}/>时长与组数说明</summary>
     <p>时长含 6 分钟跟练、主项约 5 分钟轻重量准备和练后拉伸。计次动作按每次 3 秒，单侧算两边，另计换器械和组间休息。以实际节奏为准。</p>
     <p>上面的组数按钮只改当天主项，核心单独安排。量大时可选 3 组，动作不稳就减量，不必做到力竭。</p>
   </details>
   {!!preserved.length&&<div className="hint">{preserved.map(dayStr).join("、")}保留原来的单日安排，优先于固定计划。</div>}
   {active&&<p className="hint">正在进行的训练会沿用开始时的动作和组数。</p>}
   {plan.previousWeek&&<button className="pref" onClick={()=>ask(true)}><Undo2/>恢复导入前的周计划<ChevronRight/></button>}
   {undo&&plan.previousWeek&&<Sheet name="恢复原周计划？" close={()=>ask(false)} footer={<>
     <button className="btn soft" disabled={pending} onClick={()=>ask(false)}>取消</button>
     <button className="btn primary flex1" disabled={pending} onClick={()=>save?.(restoreWeek(plan),"已恢复原周计划")}>恢复原周计划</button>
   </>}>
     <p>恢复到导入前的每周{plan.previousWeek.slots.map(s=>weeks[s.day]).join("、")}。本次周计划的自定义动作将被替换，单日调整、打卡和训练草稿都会保留。</p>
   </Sheet>}
   {detail!==null&&<MoveDetail id={detail} close={()=>inspect(null)}/>}
 </Sheet>
}

export function BeforeLift({moves,change,skip,warm,close}:{
 moves:Step[],change:(list:Step[])=>void,skip:()=>void,warm:()=>void,close:()=>void
}){
 const cool=coolFor(moves);
 return <Sheet name="先热身，再上重量" close={close} footer={<>
   <button className="btn soft" onClick={skip}>已热身</button>
   <button className="btn primary flex1" onClick={warm}><Flame/>开始热身</button>
 </>}>
   <div className="lune-intro">
     <div className="between"><b>01　热身</b><small>6 分钟跟练</small></div>
     <details className="lune-phase"><summary>查看热身动作</summary><MobilityOutline program="liftWarm"/></details>
     <RampNote moves={moves}/>
     <div className="between"><b>02　主要动作</b><small>{moves.length} 项 · {countSets(moves)} 组</small></div>
     <p className="lune-cue">{moves.map(m=>exercises[m.id].name).join("、")}</p>
     <CoreButton moves={moves} onChange={change}/>
     <div className="between"><b>03　{labels[cool]}</b><small>练后跟练</small></div>
   </div>
   <div className="lune-start-note">全程约 {duration(moves,"lune")} 分钟。保存热身后进入力量训练，临时加练只对本次生效。</div>
 </Sheet>;
}
