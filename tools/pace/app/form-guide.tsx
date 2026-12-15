"use client";
import {useState} from "react";
import {ArrowRight,ChevronLeft,ChevronRight,Maximize2,Minimize2} from 'lucide-react';
import {type Move} from './fitness';
import './form-guide.css';

export function ShowMove({exercise:m}:{exercise:Move}){
 const [focus,show]=useState<number|null>(null);
 const poses=["准备", [8,15,109,123].includes(m.id)?"保持":"动作"];
 const enlarged=focus!==null;
 return <section className="form-guide" aria-label="动作图解">
   <div className={"motion-pair"+(enlarged?" focus-pose":"")}>
   {poses.map((step,index)=><button key={index} aria-label={enlarged?"返回双图":("放大"+step+"图")} hidden={enlarged&&focus!==index} onClick={()=>show(enlarged?null:index)}>
      <img src={"/motions/"+m.id+(index?"-b":"")+".svg"} alt={m.name+" · "+step}/>
      <span><i>0{index+1}</i> {step}{enlarged?<Minimize2 size={13}/>:<Maximize2 size={13}/>}</span>
    </button>)}
    {!enlarged&&<ArrowRight className="between-arrow" size={17}/>}
   </div>
   {enlarged&&<div className="between diagram-focus">
    <button className="icon soft" onClick={()=>show(focus===1?0:1)} aria-label="上一张"><ChevronLeft/></button>
    <button onClick={()=>show(null)}>双图对照</button>
    <button className="icon soft" onClick={()=>show(focus===1?0:1)} aria-label="下一张"><ChevronRight/></button>
   </div>}
 </section>
}
