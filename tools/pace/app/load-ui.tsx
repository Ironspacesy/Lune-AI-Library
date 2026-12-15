"use client";
import {useState} from "react";
import {Settings2,Check,History} from "lucide-react";
import {type Load,type SetData,exercises,dayStr} from "./fitness";
import {type Row} from "./sets";
import {type Previous,profileOf,defaultLoad,directLabel,convertLoad,inputKg,totalKg,sideLimit,breakdown} from "./loads";
import {NumberWheel} from "./wheel";
import {Sheet} from "./widgets";
import "./load-ui.css";

export function setCaption(row:SetData,unit:string){
 return (row.kg==null?"":row.kg+" kg × ")+(row.reps||"—")+" "+unit;
}

export function SetFields({id,index,row,unit,onChange}:{id:number,index:number,row:SetData,unit:string,onChange:(patch:Partial<SetData>)=>void}){
 const label="第"+(index+1)+"组",p=profileOf(id,row),plates=p.mode==="plates";
 const shown=inputKg(row.kg,p);
 return <>
   <div><span>{plates?"单侧片重":directLabel(id)} · kg</span>
     <NumberWheel label={label+(plates?"单侧片重":"重量")} kg increment={p.increment} limit={plates?sideLimit(p.bar):2000} value={shown} onValue={v=>onChange({kg:totalKg(v,p),load:p})}/>
   </div>
   <div><span>{unit}</span>
     <NumberWheel label={label+"完成量"} value={row.reps||undefined} onValue={n=>onChange({reps:n||0})}/>
   </div>
 </>
}

export function LoadStrip({id,row,open}:{id:number,row:SetData,open?:()=>void}){
 const p=profileOf(id,row),side=inputKg(row.kg,p);
 const step=<>{open&&<Settings2 size={15}/>}每格 {p.increment} kg</>;
 return <div className="load-strip">
    {open?<button onClick={open} aria-label={exercises[id].name+"重量设置"}>{step}</button>:<small>{step}</small>}
    {p.mode==="plates"&&<span className="equation">
      {side==null?<>空杆 {p.bar} kg · 空杆填 0</>:<>{p.bar} + {side} × 2 = <strong>{row.kg} kg</strong></>}
    </span>}
 </div>
}
const number=(s:string)=>/^\d{1,3}(?:\.\d{0,2})?$/.test(s)?Number(s):NaN;
const clean=(s:string)=>s.normalize("NFKC").replace(/[,。]/g,".");
export function LoadOptions({id,rows,index,close,save}:{id:number,rows:Row[],index:number,close:()=>void,save:(r:Row[])=>void}){
 const p=profileOf(id,rows[index]),fallback=defaultLoad(id);
 const [mode,setMode]=useState(p.mode),[weight,setWeight]=useState(String(p.bar)),[step,setStep]=useState(String(p.increment));
 const plates=mode==="plates",increment=number(step),bar=plates?number(weight):p.bar;
 const ok=bar>=0&&bar<=500&&increment>=.01&&increment<=100;
 const load={mode,increment,bar};
 const changed=ok?rows.map(r=>r.done?r:convertLoad(id,r,load)):rows;
 const cleared=changed.filter((r,i)=>r.kg==null&&rows[i].kg!=null).length;
 const over=changed.some(r=>!r.done&&(r.kg??0)>2000);
 const side=plates&&ok?inputKg(changed[index].kg,load)??10:0;
 function reset(){setMode(fallback.mode);setWeight(String(fallback.bar));setStep(String(fallback.increment))}
 return <Sheet name={exercises[id].name+" · 重量设置"} close={close} footer={<>
    <button className="btn soft" onClick={reset}>恢复默认</button>
    <button className="btn primary flex1" disabled={!ok||over} onClick={()=>{save(changed);close()}}><Check/>{cleared?"清空并应用":"应用设置"}</button>
  </>}>
   <div className="load-options">
    <div className="choice"><button aria-pressed={!plates} onClick={()=>setMode("direct")}>直接录入</button>
      <button aria-pressed={plates} onClick={()=>setMode("plates")}>单侧加片</button></div>
    {plates?<><label>空杆或器械基重 <span><input inputMode="decimal" aria-label="空杆或器械基重" value={weight} onChange={e=>setWeight(clean(e.target.value))}/> kg</span></label>
      <div className="choice">{[0,10,15,20].map(n=><button key={n} aria-pressed={bar===n} onClick={()=>setWeight(String(n))}>{n} kg</button>)}</div>
      <p className="hint">只填一侧所有杠铃片的合计重量。两侧等重时，系统会加上空杆或器械基重。请按器械实际标注填写。</p>
      {ok&&<div className="load-sample"><span>{changed[index].kg==null?"示例":"当前组"} · 单侧 {side} kg</span><b>{bar} + {side} × 2 = {totalKg(side,load)} kg</b></div>}
    </>:<p className="hint">{directLabel(id)==="单只"?"哑铃按单只重量记录。":id===64?"记录器械提供的助力重量。":"直接记录输入值，不额外加杆重或翻倍。"}</p>}
    <label>{plates?"单侧每格":"每格重量"} <span><input inputMode="decimal" aria-label="每格重量" value={step} onChange={e=>setStep(clean(e.target.value))}/> kg</span></label>
    <div className="choice">{[1,1.25,2.5,5,10].map(n=><button key={n} aria-pressed={increment===n} onClick={()=>setStep(String(n))}>{n}</button>)}</div>
    {!ok?<p className="warn">基重 0–500 kg，每格 0.01–100 kg，最多两位小数。</p>:over?<p className="warn">换算后总重超过 2000 kg，请调整。</p>:cleared>0?<p className="warn">有 {cleared} 组的重量低于基重或无法均分，应用后将清空这些未完成组的重量。</p>:null}
    <p className="hint">仅修改这个动作的未完成组。完成并打卡后，下次自动沿用。</p>
   </div>
 </Sheet>
}
export function PriorLabel({previous,index,unit,open}:{previous:Previous,index:number,unit:string,open:()=>void}){
 const set=previous.sets[index];
 return <button className="prior-label" onClick={open} title="查看上次训练并沿用组数"><History size={14}/>上次{set?"同组 · "+setCaption(set,unit):"共 "+previous.sets.length+" 组"}</button>
}
export function PriorSheet({id,previous,close,save}:{id:number,previous:Previous,close:()=>void,save:(replay:boolean)=>void}){
 const ex=exercises[id];
 return <Sheet name={"上次 · "+ex.name} close={close} footer={<>
   <button className="btn soft" onClick={()=>save(false)}>按计划重置</button>
   <button className="btn primary flex1" onClick={()=>save(true)}>沿用上次 {previous.sets.length} 组</button>
 </>}>
   <p className="hint">{dayStr(previous.date)} · 已完成 {previous.sets.length} 组</p>
   {previous.sets.map((s,i)=><div className="prior-row" key={i}><small>第 {i+1} 组</small><span>{breakdown(s)}</span><b>{setCaption(s,ex.unit)}</b></div>)}
   <p className="hint">开始时按计划组数带入上次的重量和次数。沿用上次可补齐额外组，按计划重置会清空预填重量。已完成的组保留。</p>
 </Sheet>
}
