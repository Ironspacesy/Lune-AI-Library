import {useMemo,useState} from "react";
import {Footprints,RotateCcw,ScanLine,ChevronRight} from "lucide-react";
import {type Entry,parts,dayStr} from "./fitness";
import {type Activity} from "./activities";
import {BodyStatus} from "./body-status";
import {BuddyArt} from "./buddy-art";
import {buddyPower} from "./buddy";
import {type States} from "./readiness";
import "./companion.css";

export function Companion({states,today,logs,activities,walks,onWalk,onPlan}:{
 states:States,today:string,logs:Record<string,Entry>,activities:Activity[],walks:Record<string,number>,
 onWalk:()=>void,onPlan:(names:string[])=>void
}){
 const [back,turn]=useState(false),[map,show]=useState(false),[names,select]=useState<string[]>([]);
 const {power,last,travel,fatigued}=useMemo(()=>buddyPower(today,logs,activities,walks),[today,logs,activities,walks]);
 const trained=power.filter(n=>n>0).length;
 const active=!!logs[today]||travel;
 const waiting=Object.values(states).filter(s=>s.remaining).length;
 const text=fatigued.length?parts[fatigued[0]]+"有点撑不住啦，让我歇歇！":
   !trained?"骨架就位，肌肉等你来拼！":
   travel&&!logs[today]?"今天靠双腿环游世界！":
   power[0]>.9?"胸肌把背心撑大了两号！":
   power.filter(n=>n>.65).length>=4?"再练下去，门框要加宽了！":
   power[1]>.45&&power[4]<.15?"胳膊想举铁，腿还在等快递。":
   power[4]>.5&&power[1]<.1?"底盘很稳，开瓶盖还得靠你。":
   active?"打卡收到，我又长了一点！":waiting?"今天我负责修复，你负责好好休息。":"电量不错，随时听你安排。";
 return <section className="panel block companion">
   <div className="between"><h2>{map?"身体状态":"搭档 · 小骨"}</h2>
    <button className="link" onClick={()=>show(!map)}><ScanLine size={17}/>{map?"返回小骨":"肌群恢复图"}</button>
   </div>
   {map?<BodyStatus states={states} selected={names} change={select} plan={()=>onPlan(names)}/>:<>
    <div className="buddy-stage">
     <div className="buddy-speech">{text}</div>
     <div className="buddy-drawing"><BuddyArt power={power} back={back} active={active} fatigued={fatigued}/></div>
     <button className="flip-buddy" onClick={()=>turn(!back)}><RotateCcw size={14}/>{back?"看正面":"看背面"}</button>
    </div>
    <button className="buddy-walk" onClick={onWalk}><Footprints size={17}/><span>{walks[today]!=null?"今天 "+walks[today].toLocaleString("zh-CN")+" 步":"记录步数"}</span><small>近 7 天 · 导入</small><ChevronRight size={15}/></button>
    <button className="buddy-walk" onClick={()=>show(true)}><ScanLine size={17}/><span>恢复中的肌群</span><small>{waiting?waiting+" 处":"查看状态"}</small><ChevronRight size={15}/></button>
    <details className="buddy-levels">
      <summary>小骨的成长记录</summary>
      {power.map((n,i)=><div key={i}><b>{parts[i]}</b><meter min={0} max={1} value={n} aria-label={parts[i]+"游戏进度"}/><small>{fatigued.includes(i)?"有点撑不住":last[i]?dayStr(last[i])+" 练过":i===4&&n?"步行或跑步":"暂无训练"}</small></div>)}
      <p>小骨的体型和表情是游戏效果，不代表实际肌肉量或身体状态。只记动作或部位也算，辅助部位长得少一点。</p>
      <p>每周规律主练，小骨会越长越壮。每个部位休息前 3 天保持体型，第 4 天开始变细。连续 42 天没有活动就回到骨架。</p>
      <p>在参考恢复时间上限前又主练同一块肌肉，该部位这次暂停增长。小骨会喊累两天，少量轻松练习时不喊累。</p>
      <p>旅行时，步数和跑步会减缓变化，给腿部加一点活力。同一天取较高的奖励，不叠加，也不计入力量组数。无需为了小骨加练。</p>
    </details>
   </>}
 </section>;
}
