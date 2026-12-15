export type Drill="liftWarm"|"runWarm"|"runCool"|"upper"|"lower"|"full";
export const labels:Record<Drill,string>={liftWarm:"力量热身",runWarm:"跑前热身",runCool:"跑后放松",upper:"上肢拉伸",lower:"下肢拉伸",full:"全身拉伸"};
export type Run={id:string;date:string;kind:"run";mode:"gps"|"indoor"|"manual";seconds:number;meters:number;splits:number[];note:string};
export type Mobility={id:string;date:string;kind:"mobility";program:Drill;seconds:number;note:string};
export type Activity=Run|Mobility;
export const newId=()=>"act-"+crypto.randomUUID();
export const modeLabel={gps:"户外跑",indoor:"跑步机",manual:"手动记录"};
export const km=(m:number)=>(m/1000).toFixed(m%10!==0?3:2);
export function pace(seconds:number,meters:number) {
 if(seconds<=0||meters<=0)return "—";
 const sec=Math.round(seconds*1000/meters);
 if(!Number.isFinite(sec)||sec<=0)return "—";
 return Math.floor(sec/60)+"′"+String(sec%60).padStart(2,"0")+"″";
}
export function activityTitle(a:Activity){return a.kind==="run"?(a.mode==="indoor"?"跑步机":"跑步")+" · "+km(a.meters)+" km":labels[a.program]}
export function sessionTime(t:number){
 const hh=Math.floor(t/3600),mm=Math.floor(t/60)%60,ss=Math.floor(t%60);
 return [ ...(hh?[hh]:[]),mm,ss].map(n=>String(n).padStart(2,"0")).join(":")
}
