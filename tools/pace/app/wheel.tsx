"use client";
import {useRef,useState,useEffect} from "react";
import {ChevronUp,ChevronDown} from "lucide-react";

type WheelProps={label:string,kg?:boolean,increment?:number,limit?:number,value?:number,disabled?:boolean,onValue:(n:number|undefined)=>void};
type Frame={base?:number;position:number};
type Drag={pointer:number;start:number;last:number;time:number;speed:number;moved:boolean;base?:number};
const pitch=24;
const clamp=(v:number,low:number,high:number)=>Math.max(low,Math.min(high,v));
const reduced=()=>typeof window!=="undefined"&&window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

// Work in hundredths so a custom starting weight stays on its own scale.
function dial(base:number|undefined,kg:boolean,increment:number,limit:number){
 const step=kg?Math.max(1,Math.round(increment*100)):100;
 const min=kg?0:100,max=kg?Math.round(limit*100):99900;
 const anchor=base==null?0:clamp(Math.round(base*100),min-step,max+step);
 const low=base==null?(kg?-1:0):Math.min(0,Math.floor((min-anchor)/step));
 const high=Math.max(0,Math.ceil((max-anchor)/step));
 const at=(i:number)=>i===0?base:clamp(anchor+i*step,min,max)/100;
 return {low,high,at};
}
function offset(d:Drag,y:number,low:number,high:number){
 const p=(d.start-y)/pitch;
 const edge=clamp(p,low,high);
 // Light resistance at either end of the scale.
 return edge+Math.tanh(p-edge)*.22;
}
function snap(d:Drag,p:number,time:number,motion:boolean){
 // A deliberate flick can add one detent at most. Holding still cancels it.
 const coast=motion&&time-d.time<65&&Math.abs(p)>1.3&&Math.abs(d.speed)>.65&&Math.sign(d.speed)===Math.sign(p)
   ?clamp(d.speed*.56,-1,1):0;
 return Math.round(p+coast);
}

export function NumberWheel({label,kg=false,increment=2.5,limit=2000,value,disabled=false,onValue}:WheelProps){
 const container=useRef<HTMLDivElement>(null),field=useRef<HTMLInputElement>(null);
 const [typing,setTyping]=useState(false),[buffer,setBuffer]=useState("");
 const [preview,show]=useState<Frame|null>(null);
 const drag=useRef<Drag|null>(null),frame=useRef(0);
 const max=kg?limit:999,min=kg?0:1;
 function stop(){cancelAnimationFrame(frame.current);frame.current=0}
 function reset(){stop();drag.current=null;show(null)}
 useEffect(()=>{reset();return stop},[kg,increment,limit,disabled,label]);

 function settle(base:number|undefined,from:number,target:number){
   stop();
   const scale=dial(base,kg,increment,limit);
   const to=clamp(target,scale.low,scale.high),num=scale.at(to);
   // Only the view coasts. Completing a set immediately must see its final value.
   if(num!==value){setBuffer(num==null?"":String(num));onValue(num)}
   if(typing||reduced()||Math.abs(from-to)<.01){show(null);return}
   const start=performance.now(),duration=115+Math.min(85,Math.abs(to-from)*56);
   show({base,position:from});
   function tick(now:number){
     const t=clamp((now-start)/duration,0,1);
     if(t===1){frame.current=0;show(null);return}
     show({base,position:to+(from-to)*(1-t)**3});
     frame.current=requestAnimationFrame(tick);
   }
   frame.current=requestAnimationFrame(tick);
 }
 function nudge(direction:number){
   if(disabled||drag.current)return;
   settle(value,0,direction);
 }
 const nudger=useRef(nudge);nudger.current=nudge;
 useEffect(()=>{
   const el=container.current;
   if(!el||disabled||typing)return;
   let last=-Infinity,seen=-Infinity,delta=0;
   function wheel(e:WheelEvent){
     if(e.ctrlKey||e.metaKey||drag.current||Math.abs(e.deltaX)>Math.abs(e.deltaY)||!e.deltaY)return;
     e.preventDefault();
     // Combine the tiny deltas of one trackpad gesture.
     if(e.timeStamp-seen>180||Math.sign(delta)!==Math.sign(e.deltaY))delta=0;
     seen=e.timeStamp;
     if(e.timeStamp-last<95)return;
     delta+=e.deltaY*(e.deltaMode?36:1);
     if(Math.abs(delta)<32)return;
     last=e.timeStamp;delta=0;
     nudger.current(e.deltaY<0?1:-1);
   }
   el.addEventListener("wheel",wheel,{passive:false});
   return()=>el.removeEventListener("wheel",wheel);
 },[disabled,typing]);

 const view=preview??{base:value,position:0};
 const scale=dial(view.base,kg,increment,limit);
 const center=Math.round(view.position);
 function track(d:Drag,y:number,t:number){
   if(Math.abs(d.start-y)>7)d.moved=true;
   const dt=t-d.time;
   if(dt>0&&y!==d.last){
     d.speed=dt>80?0:d.speed*.45+.55*(d.last-y)/dt;
     d.time=t;d.last=y;
   }
   const range=dial(d.base,kg,increment,limit);
   return offset(d,y,range.low,range.high);
 }
 return <div ref={container} className={"n-wheel "+(typing?"is-input":"")+(disabled?" locked":"")}>
  {!disabled&&!typing&&<div aria-hidden className="wheel-track" style={{display:"block",height:pitch,marginTop:-pitch/2}}>
    {[-2,-1,0,1,2].map(n=>{
      const i=center+n;
      if(i<scale.low||i>scale.high)return null;
      const y=i-view.position,fade=Math.min(1,Math.abs(y));
      return <b key={i} style={{
        position:"absolute",inset:0,whiteSpace:"nowrap",textAlign:"center",
        opacity:1-.51*fade,transform:"translate3d(0,"+y*pitch+"px,0) scale("+(1-.24*fade)+")"
      }}>{scale.at(i)??"—"}</b>
    })}
  </div>}
  <input ref={field} aria-label={label} type="text" autoComplete="off" inputMode={kg?"decimal":"numeric"} enterKeyHint="done" disabled={disabled}
    value={typing?buffer:(value??"")} placeholder="—"
    onFocus={e=>{reset();setBuffer(value==null?"":String(value));setTyping(true);e.currentTarget.select()}}
    onBlur={()=>setTyping(false)}
    onChange={e=>{
      const raw=e.target.value.normalize("NFKC").replace(/[,。]/g,".");
      if(!(kg?/^\d{0,4}(\.\d{0,2})?$/:/^\d{0,3}$/).test(raw))return;
      setBuffer(raw);onValue(raw===""||raw==="."?undefined:Number(raw))}}
    onKeyDown={e=>{if(e.key==="Enter"){e.preventDefault();e.currentTarget.blur()}if(e.key==="ArrowUp"||e.key==="ArrowDown"){e.preventDefault();nudge(e.key==="ArrowUp"?1:-1)}}}/>
  {!disabled&&!typing&&<div className="wheel-hit" aria-hidden
    onPointerDown={e=>{
      if(!e.isPrimary||e.button!==0)return;
      e.preventDefault();e.currentTarget.setPointerCapture(e.pointerId);
      reset();
      drag.current={pointer:e.pointerId,start:e.clientY,last:e.clientY,time:e.timeStamp,speed:0,moved:false,base:value};
    }}
    onPointerMove={e=>{
      const d=drag.current;if(!d||d.pointer!==e.pointerId)return;
      const position=track(d,e.clientY,e.timeStamp);
      if(d.moved)show({base:d.base,position});
    }}
    onLostPointerCapture={e=>{if(drag.current?.pointer===e.pointerId)reset()}}
    onPointerCancel={e=>{if(drag.current?.pointer===e.pointerId)reset()}}
    onPointerUp={e=>{
      const d=drag.current;if(!d||d.pointer!==e.pointerId)return;
      const p=track(d,e.clientY,e.timeStamp);
      drag.current=null;
      if(!d.moved){e.preventDefault();field.current?.focus();field.current?.select()}
      else settle(d.base,p,snap(d,p,e.timeStamp,!reduced()));
    }}
   />}
  {!disabled&&!typing&&<div className="wheel-arrows">
    <button type="button" aria-label={"增加"+label} disabled={value!=null&&value>=max} onClick={()=>nudge(1)}><ChevronUp size={15}/></button>
    <button type="button" aria-label={"减少"+label} disabled={value==null?!kg:value<=min} onClick={()=>nudge(-1)}><ChevronDown size={15}/></button>
  </div>}
 </div>
}
