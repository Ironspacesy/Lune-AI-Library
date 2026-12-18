"use client";
import {useEffect,useRef,useState} from 'react';
import {Pause,Play,SkipForward,Check,ChevronRight,ChevronDown,Flame,Wind,Clock3} from 'lucide-react';
import {type Drill,type Mobility,labels,newId,sessionTime} from './activities';
import {Sheet} from './widgets';
import {useWakeLock} from './wake';
import {MotionPlate} from './mobility-art';
import './mobility-ui.css';
import {todayKey} from './fitness';
type Motion=[string,number,string];
const sides=(name:string,cue:string):Motion[]=>["左","右"].map(side=>[name+" · "+side+"侧",20,cue.replaceAll("这侧",side+"侧")]);
const upper:Motion[]=[
 ...sides("横臂拉肩","将这侧手臂横过胸前，另一只手托住上臂轻靠身体，保持躯干朝前。"),
 ...sides("上臂后侧拉伸","举起这侧手臂，屈肘让手掌靠近上背，另一只手轻扶肘部。"),
 ["舒展胸部",20,"双手轻放在脑后，手肘缓缓向后打开，肩胛骨轻收，别拉扯颈部。"]
];
const lower:Motion[]=[
 ...sides("扶墙拉小腿","这侧脚向后迈一步，脚跟踩稳，前膝微屈，身体缓慢向前倾。"),
 ...sides("大腿前侧拉伸","侧卧，让这侧腿朝上，握住上侧脚背，脚跟轻靠臀部，双膝靠拢。"),
 ...sides("大腿后侧拉伸","仰卧屈膝，抬起这侧腿，双手扶住大腿后侧缓慢靠近胸口。")
];
const programs:Record<Drill,Motion[]>={
 liftWarm:[["踏步摆臂",180,"原地轻松踏步，屈肘自然摆臂，逐渐加快节奏。"],["交替脚跟点地",60,"左右脚跟交替向前轻点地面，脚尖向上，支撑腿微屈。"],["交替提膝",30,"站直并收紧腹部，左右交替抬膝，用对侧手轻触膝盖。"],["踏步绕肩",60,"继续轻松踏步，肩膀向前、向后各绕 5 圈，做两轮。"],["浅屈膝",30,"双脚与肩同宽，向前伸臂，轻轻屈膝再站直，缓慢做约 10 次。"]],
 runWarm:[["轻松走",120,"先用舒服的速度走，肩颈放松，双臂自然摆动。"],["逐渐快走",180,"慢慢加快步频，保持呼吸平稳。需要更多时间时，可继续走一会儿再起跑。"]],
 runCool:[["逐渐放慢",300,"从跑步减速到轻松步行，让呼吸逐渐平缓。还没恢复时可以延长步行，再进行拉伸。"],...lower],
 upper,lower,full:[...upper,...lower]
};
export function WarmLinks({run=false,open}:{run?:boolean,open:(p:Drill)=>void}){
 return <div className="warm-links">
 <button onClick={()=>open(run?"runWarm":"liftWarm")}><Flame/><span>{run?"跑前热身":"练前热身"}<small>{run?"5":"6"} 分钟</small></span><ChevronRight/></button>
 <button onClick={()=>open(run?"runCool":"full")}><Wind/><span>{run?"跑后放松":"练后拉伸"}<small>{run?"7 分钟":"可选部位"}</small></span><ChevronRight/></button>
 </div>
}
function PreviewSteps({list,begin}:{list:Motion[],begin?:(at:number)=>void}){
 const [open,toggle]=useState(-1);
 const part=useRef<HTMLDivElement>(null);
 useEffect(()=>{if(open!==-1)part.current?.scrollIntoView({block:"nearest"})},[open]);
 return <div className="mob-list">{list.map(([name,duration,cue],idx)=>{
   const showing=open===idx;
   return <div className="mob-item" key={name} ref={showing?part:undefined}>
    <button className="mob-row" aria-expanded={showing} aria-label={name+" "+sessionTime(duration)} onClick={()=>toggle(showing?-1:idx)}>
     <MotionPlate name={name} thumb/><b>{name}</b><small>{sessionTime(duration)}</small><ChevronDown size={17}/>
    </button>
    {showing&&<div className="mob-show">
      <MotionPlate name={name}/><p className="hint">{cue}</p>
      {idx>0&&begin&&<button className="link" onClick={()=>begin(idx)}><Play size={15}/>从这一步开始</button>}
    </div>}
   </div>
 })}</div>
}
export function MobilityOutline({program}:{program:Drill}){
 const ref=useRef<HTMLDivElement>(null);
 const [open,toggle]=useState(false);
 useEffect(()=>{
   const details=ref.current?.closest("details");
   if(!details)return;
   const sync=()=>toggle(details.open);
   sync();details.addEventListener("toggle",sync);
   return ()=>details.removeEventListener("toggle",sync);
 },[]);
 return <div ref={ref}>{open&&<PreviewSteps list={programs[program]} key={program}/>}</div>;
}
export function MobilityCoach({initial,close,save,pending,autoStart=false}:{autoStart?:boolean,initial:Drill,close:()=>void,save:(a:Mobility)=>Promise<boolean>,pending:boolean}){
 const [program,pick]=useState<Drill>(initial),[i,index]=useState(0),[mode,setMode]=useState<"preview"|"play"|"pause"|"done">(autoStart?"play":"preview");
 const [id]=useState(newId),[date]=useState(todayKey);
 const list=programs[program],total=list.reduce((a,m)=>a+m[1],0),[name,seconds,cue]=list[i];
 const [elapsed,time]=useState(0),[banked,bank]=useState(0);
 const ref=useRef(autoStart?Date.now():0),live=mode==="play",preview=mode==="preview",done=mode==="done";
 useWakeLock(live);
 function begin(at:number){index(at);ref.current=Date.now();setMode("play")}
 function start(){ref.current=Date.now()-elapsed;setMode("play")}
 function current(){return Math.max(0,Math.min(seconds*1000,live?Date.now()-ref.current:elapsed))}
 function pause(){time(current());setMode("pause")}
 function next(auto=false){
   bank(banked+(auto?seconds*1000:current()));time(0);ref.current=Date.now();
   if(i===list.length-1)setMode("done");else{index(i+1);setMode(live?"play":"pause")}
 }
 useEffect(()=>{
   if(!live)return;
   function hidden(){if(document.hidden)pause()}
   const tick=setInterval(()=>{const ms=current();if(ms>=seconds*1000){clearInterval(tick);next(true)}else time(ms)},200);
   document.addEventListener("visibilitychange",hidden);
   return()=>{clearInterval(tick);document.removeEventListener("visibilitychange",hidden)};
 },[live,i]);
 const currentStep=useRef<HTMLDivElement>(null);
 useEffect(()=>{
    const scroll=currentStep.current?.closest(".scroll");
    if(scroll)scroll.scrollTop=0;
 },[i,preview,done]);
 const actual=Math.round(banked/1000);
 const finish=()=>{bank(banked+current());time(0);setMode("done")};
 const restart=()=>{time(0);bank(0);index(0);setMode("preview")};
 const [asking,ask]=useState(false);
 const quit=()=>{if(preview||done&&!actual)return close();if(live)pause();ask(true)};
 return <Sheet name={labels[program]} close={quit} footer={preview?<button className="btn primary full" onClick={start}><Play fill="currentColor"/>开始跟练</button>:done?<button className="btn primary full" disabled={pending} onClick={()=>actual?save({id,date,kind:"mobility",program,seconds:actual,note:""}):restart()}>{actual?"保存练习":"重新开始"}</button>:<><button className="btn soft" onClick={finish}>提前结束</button><button className="btn primary flex1" onClick={live?pause:start}>{live?<Pause/>:<Play/>}{live?"暂停":"继续"}</button></>}>
 {preview&&<>
  {["upper","lower","full"].includes(program)&&<div className="choice grid3">{(["full","upper","lower"] as const).map(p=><button key={p} aria-pressed={p===program} onClick={()=>pick(p)}>{labels[p]}</button>)}</div>}
  <div className="mob-overview"><Clock3 size={16}/>{sessionTime(total)} · {list.length} 步 · 自动切换<small>点开看图解</small></div>
  <PreviewSteps list={list} key={program} begin={begin}/>
  <p className="hint">按自己的节奏做，换姿势时可暂停。拉伸只到微紧，不弹振，疼痛时停止。练习单独计时，不计入跑步配速。</p>
  <details><summary>动作参考</summary><div className="links routine-time"><a target="_blank" rel="noreferrer" href="https://www.nhs.uk/live-well/exercise/how-to-warm-up-before-exercising/">NHS 热身</a><a target="_blank" rel="noreferrer" href="https://www.nhs.uk/live-well/exercise/how-to-stretch-after-exercising/">NHS 拉伸</a><a target="_blank" rel="noreferrer" href="https://www.mayoclinic.org/healthy-lifestyle/adult-health/multimedia/shoulder-stretches/vid-20084699">上肢示范</a><a href="https://www.mayoclinic.org/healthy-lifestyle/fitness/in-depth/exercise/art-20045517" target="_blank" rel="noreferrer">热身与放松</a></div></details>
 </>}
 {done?<div className="routine-center"><Check className="green" size={40}/><h2>本次练习 {sessionTime(actual)}</h2><p className="hint">按实际跟练时间记录，暂停和跳过的时间已扣除。</p><button className="link" onClick={restart}>再练一次</button></div>:!preview&&<div className="mob-active" ref={currentStep}>
 <div className="between mob-top">
  <div><small>{live?"跟练中":"已暂停"} · 第 {i+1} / {list.length} 步</small>
   <h2 aria-live="polite">{name}</h2></div>
  <strong>{sessionTime(Math.ceil(seconds-elapsed/1000))}</strong>
 </div>
 <div className="mob-progress" aria-hidden>{list.map(([n],j)=><i key={n}><span style={{transform:"scaleX("+(j<i?1:j===i?elapsed/(seconds*1000):0)+")"}}/></i>)}</div>
 <MotionPlate name={name}/>
 <p>{cue}</p>
 <button className="mob-next" aria-label={i<list.length-1?"下一步 · "+list[i+1][0]:"结束本步"} onClick={()=>next()}>
   {i<list.length-1?<><MotionPlate name={list[i+1][0]} thumb/><span><small>下一步</small>{list[i+1][0]}</span></>:<span>结束本步</span>}
   <SkipForward size={18}/>
 </button>
 </div>}
 {asking&&<Sheet name="离开跟练？" close={()=>ask(false)} footer={<><button className="btn soft" onClick={close}>不保存离开</button><button className="btn primary flex1" onClick={()=>ask(false)}>返回练习</button></>}><p>如需保留时长，请返回练习并选择{done?"保存练习":"提前结束"}。</p></Sheet>}
 </Sheet>
}
