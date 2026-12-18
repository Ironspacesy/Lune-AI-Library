import {useState} from "react";
import {ChevronLeft,RotateCcw} from "lucide-react";
import {BuddyArt} from "./buddy-art";
import {BodyStatus} from "./body-status";
import {readiness} from "./readiness";
import {type Entry,groupList,shift,step} from "./fitness";
import {buddyPower} from "./buddy";

const examples=[
 ["刚出发","我先把骨架带来了。",[]],
 ["只练上身","胳膊想举铁，腿还在等快递。",[0,2,18,6,16]],
 ["练腿后","昨天练了腿，今天慢点下楼。",[7,22,106]],
 ["全身训练","现在可以转身看背了！",[0,2,18,6,16,7,22,106]],
 ["连续练胸","连续猛推，连背心都想放假。",[39,0,33,48]]
] as const;
export function Demo({loggedIn}:{loggedIn:boolean}){
 const [index,set]=useState(2),[back,turn]=useState(false),[days,rest]=useState(1);
 const [choice,pick]=useState<string[]>([]);
 const [label,message,ids]=examples[index];
 const date="2026-12-01",today=shift(date,days);
 const logs:Record<string,Entry>={};
 if(ids.length)for(const n of index===4?[0,-1,-2,-8,-15]:[0,-4,-8]){
   const d=shift(date,n),moves=ids.map(id=>step(id,3));
   logs[d]={date:d,ended:"12:00",effort:"hard",groups:groupList(moves),minutes:45,note:"",moves};
 }
 const {power,fatigued}=buddyPower(today,logs,[],{});
 const states=readiness(logs,Date.parse(today+"T12:00:00+08:00"));
 return <main className="guest-moves buddy-demo">
  <header><a href="#login"><ChevronLeft size={18}/>{loggedIn?"回到训练":"返回登录"}</a><strong>PACE</strong></header>
  <div className="between"><h1>认识小骨</h1><a className="guest-link" href="#lune">试练 Lune 计划</a></div>
  <div className="dashboard">
   <section className="panel block">
    <div className="between"><h2>{label}</h2><small>示例 · 不写入账号</small></div>
    <div className="buddy-stage">
     <div className="buddy-speech">{days>=42?"回到骨架，随时再出发！":days>1?"休息第 "+days+" 天":message}</div>
     <div className="buddy-drawing"><BuddyArt power={power} fatigued={fatigued} back={back} active={index!==0&&days<=1}/></div>
     <button className="flip-buddy" onClick={()=>turn(!back)}><RotateCcw size={14}/>{back?"看正面":"看背面"}</button>
    </div>
    <div className="choice">{examples.map(([name],i)=><button key={i} aria-pressed={index===i} onClick={()=>{set(i);pick([]);rest(1)}}>{name}</button>)}</div>
    {index>0&&<><label className="between" htmlFor="off-days">模拟休息 <strong>{days} 天</strong></label>
    <input id="off-days" type="range" min="0" max="42" value={days} onChange={e=>rest(+e.target.value)}/>
    <p className="hint">拖动看看小骨和恢复图的变化。角色体型只用于游戏，不代表你的肌肉量。</p></>}
   </section>
   <section className="panel block"><h2>身体状态</h2>
    <BodyStatus states={states} selected={choice} change={pick}/>
   </section>
  </div>
 </main>;
}
