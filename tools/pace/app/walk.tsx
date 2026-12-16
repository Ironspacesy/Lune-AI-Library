"use client";
import {useState} from "react";
import {Check,FileUp,Footprints,Trash2} from "lucide-react";
import {Sheet} from "./widgets";
import {shift,weeks,wd} from "./fitness";
import "./walk.css";

type WalkProps={
 prefill?:number;today:string;initial:string;walks:Record<string,number>;pending:boolean;
 save:(date:string,value:number|null)=>Promise<boolean>;close:()=>void;
};
type DaySteps={date:string,value:number};
const earliest="1900-01-01";
const print=(n:number)=>n.toLocaleString("zh-CN");
const cap=16384;
function validDay(s:string,today:string){
 if(!/^\d{4}-\d\d-\d\d$/.test(s)||s<earliest||s>today)return false;
 const ms=Date.parse(s+"T00:00:00Z");
 return Number.isFinite(ms)&&new Date(ms).toISOString().slice(0,10)===s;
}
function steps(input:string){
 const s=input.trim().replace(/\s*步$/,"");
 if(!/^(?:\d+|\d{1,3}(?:,\d{3})+)$/.test(s))return;
 const n=Number(s.replaceAll(",",""));
 if(n<=200000)return n;
}

// Accept only a daily summary, never timestamped samples from overlapping devices.
export function readDailySteps(text:string,today:string){
 const rows:DaySteps[]=[];
 const fail=(error:string)=>({rows:[] as DaySteps[],error});
 if(text.length>cap)return fail("内容太长，请只保留最多 31 天的日期和每日总步数。");
 const lines=text.trim().split(/\r\n?|\n/);
 const seen=new Set<string>();
 for(const [i,line] of lines.entries()){
   const clean=line.trim();
   if(!clean)continue;
   if(i===0&&/^(日期|date)\s*[,，\t]\s*(步数|总步数|steps)$/i.test(clean))continue;
   const row=clean.match(/^(\d{4}-\d{2}-\d{2})[ ]*[,，\t][ ]*(\d+\s*步?|"\d{1,3}(?:,\d{3})+"|\d{1,3}(?:,\d{3})+步)$/);
   const tag="第 "+(i+1)+" 行";
   if(!row)return fail(tag+"格式有误，请只填日期和每日总步数，用逗号或制表符分隔。");
   const date=row[1],value=steps(row[2].replaceAll('"',""));
   if(!validDay(date,today))return fail(tag+"日期无效或晚于今天。");
   if(value===undefined)return fail(tag+"请填写 0 至 200000 的整数步数。");
   if(seen.has(date))return fail(date+" 重复了，每天只保留一行总步数。");
   seen.add(date);
   rows.push({date,value});
   if(rows.length>31)return fail("每次最多导入 31 天，请分批添加。");
 }
 return {rows,error:text.trim()&&!rows.length?"请在标题下添加每日总步数。":""};
}

function SevenDays({today,walks,date,pick}:{today:string;walks:Record<string,number>;date:string;pick:(date:string)=>void}){
 const days=Array.from({length:7},(_,i)=>shift(today,i-6));
 const values=days.map(d=>walks[d]).filter(n=>n!=null);
 const peak=Math.max(1,...values);
 return <div className="walk-seven">
   <div className="between"><b>近 7 天</b><small>{values.length?values.length+" 天有记录 · 共 "+print(values.reduce((a,b)=>a+b,0))+" 步":"点选日期补记"}</small></div>
   <div className="walk-chart">{days.map(d=>{
      const v=walks[d];
      return <button key={d} aria-pressed={d===date} onClick={()=>pick(d)} aria-label={d+(v==null?" 未记录":" "+v+" 步")}>
        <span>{v==null?"—":v>=10000?+(v/10000).toFixed(1)+"万":v}</span>
        <i>{v!=null&&<i style={{height:Math.max(4,v/peak*100)+"%"}}/>}</i>
        <span>{d===today?"今天":"周"+weeks[wd(d)]}</span>
      </button>
   })}</div>
 </div>;
}

export function readStepLink(hash:string,today:string){
 const match=/^#steps=(\d{4}-\d{2}-\d{2}),(\d{1,6})$/.exec(hash);
 if(!match||!validDay(match[1],today)||+match[2]>200000)return;
 return {date:match[1],value:+match[2]};
}

export function WalkSheet({today,initial,walks,save,close,pending,prefill}:WalkProps){
 const first=validDay(initial,today)?initial:today;
 const [date,setDate]=useState(first),[input,edit]=useState(String(prefill??walks[first]??""));
 const [bulk,tab]=useState(false),[raw,paste]=useState(""),[fileError,failFile]=useState("");
 const [deleting,askDelete]=useState(false),[message,notify]=useState("");
 const [progress,setProgress]=useState(""),[reading,read]=useState(false);
 const busy=!!progress||pending||reading;
 const value=steps(input),stored=walks[date];
 const {rows,error}=readDailySteps(raw,today);
 const changed=rows.filter(r=>walks[r.date]!==r.value);
 const overwrite=changed.filter(r=>walks[r.date]!=null);
 function pick(d:string){
   setDate(d);edit(String(walks[d]??""));askDelete(false);notify("");
 }
 async function upload(file:File){
   paste("");failFile("");notify("");
   if(file.size>cap){failFile("文件过大，请选择仅含日期和每日总步数的 CSV，最多 31 天。");return}
   read(true);
   try{paste(await file.text())}catch{failFile("读取失败，请粘贴每天的总步数。")}finally{read(false)}
 }
 const invalid=bulk?!changed.length||!!fileError:!validDay(date,today)||(deleting?stored==null:value==null||value===stored);
 async function commit(){
   if(busy||invalid)return;
   const records=bulk?changed:[{date,value:deleting?null:value!}];
   notify("");
   for(const [i,r] of records.entries()){
     setProgress(bulk?"保存中 "+(i+1)+" / "+records.length:"保存中…");
     try{if(await save(r.date,r.value))continue}catch{}
     setProgress("");notify((i?"已保存 "+i+" 天。":"")+r.date+" 未保存，请核对后重试。");return;
   }
   setProgress("");close();
 }
 const action=bulk?changed.length?"确认导入 "+changed.length+" 天"+(overwrite.length?" · 覆盖 "+overwrite.length+" 天":""):"确认导入":deleting?"确认删除这天的步数":stored!=null?"更新当天步数":"保存步数";
 return <Sheet name="每日步数" close={()=>{if(!progress)close()}} footer={
   <button className={"btn full "+(deleting?"soft danger":"primary")} disabled={busy||invalid} onClick={commit}>
     {deleting?<Trash2/>:<Check/>}{progress||action}
   </button>}>
   <fieldset className="walk" disabled={busy}>
     <div className="choice">{["记录一天","批量导入"].map((name,i)=><button key={name} aria-pressed={bulk===!!i}
       onClick={()=>{tab(!!i);askDelete(false);notify("")}}>{name}</button>)}</div>
     {!bulk?<><SevenDays {...{today,walks,date,pick}}/>
       {prefill!=null&&first===date&&<p className="hint">已从步数链接预填。请核对日期和手机健康应用中的总数，确认后才会保存。</p>}
       <label className="between"><b>日期</b><input type="date" min={earliest} max={today} value={date} onChange={e=>pick(e.target.value)}/></label>
       <label className="walk-total"><Footprints size={23}/><input aria-label="当天总步数" inputMode="numeric" autoComplete="off" placeholder="当天总步数" value={input}
         onChange={e=>{edit(e.target.value);askDelete(false);notify("")}}/><span>步</span></label>
       {!validDay(date,today)?<p className="warn">请选择今天或更早的日期。</p>:input.trim()&&value==null&&<p className="warn">请输入 0 至 200000 的整数。</p>}
       {stored!=null&&<div className="between walk-stored">
          <span>{deleting?"删除此记录？":"已记录 "+print(stored)+" 步"}</span>
          <button className="link danger" onClick={()=>askDelete(!deleting)}>{deleting?"取消删除":"删除记录"}</button>
       </div>}
     </>:<>
       <p className="hint">粘贴每日汇总或选择 CSV，每次最多 31 天。请用手机健康应用显示的当日总数，避免重复计算手表和手机的分段数据。</p>
       <textarea aria-label="每日步数汇总" value={raw} spellCheck={false} placeholder={"日期,步数\n"+shift(today,-1)+",8750\n"+today+",6028"} onChange={e=>{paste(e.target.value);failFile("");notify("")}}/>
       <label className="walk-file"><FileUp size={17}/>选择 CSV 文件<input type="file" accept=".csv,text/csv" onChange={e=>{
         const file=e.currentTarget.files?.[0];e.currentTarget.value="";if(file)void upload(file);
       }}/></label>
       {(fileError||error)&&<p role="alert" className="warn">{fileError||error}</p>}
       {rows.length>0&&<section className="walk-preview">
          <b>预览 · {rows.length} 天</b>
          <small>{overwrite.length?"标记的日期将替换原有步数。":!changed.length?"步数都与记录一致。":"已有的相同步数将跳过。"}</small>
          {rows.map(({date:d,value:n})=>{
            const prev=walks[d];
            return <div className="between" key={d}><span>{d}</span>
             <span className={prev!=null&&prev!==n?"walk-change":""}>{prev===n?"已记录":prev!=null?"覆盖 "+print(prev)+" → ":"新增 "}{prev!==n&&print(n)+" 步"}</span></div>
          })}
       </section>}
     </>}
     {message&&<p className="warn" role="alert">{message}</p>}
     <details className="time-explain">
      <summary>用手机快捷指令带入步数</summary>
      <p>在设备端授权健康应用或快捷指令读取步数。取得已去重的每日总数和日期，用「打开 URL」将它们填入下方模板。日期用 yyyy-MM-dd，步数用不带逗号的整数。</p>
      <code style={{display:"block",overflowWrap:"anywhere"}}>{typeof location==="undefined"?"":location.origin}/#steps=日期,步数</code>
      <p>在 PACE 核对后点保存。只选一个统计来源，别把手表和手机的原始样本相加。链接含步数，请勿公开分享。</p>
     </details>
     <small className="walk-info">按北京时间记录。旅行时，步数能帮搭档保持活力，力量组数单独统计。这里不会自动读取手机健康数据，仅在确认后同步日期和步数。</small>
   </fieldset>
 </Sheet>;
}
