"use client";
import {Leaf,ChevronDown} from "lucide-react";
import {type Entry,type Plan,type Step,groupList,parts,weeks,slotFor,shift,dayStr} from "./fitness";
import {primary,regions} from "./muscles";
import "./recovery.css";

type Pair={when:string,groups:number[],names:string[]};
function focus(moves:Step[],reported:number[]=[]){
 const known=new Set(moves.flatMap(m=>primary(m.id)));
 return [...new Set([...groupList(moves),...reported])].map(group=>({
   group,labels:regions[group].filter(name=>known.has(name))
 }));
}

// Only compare primary targets. A quick check-in can identify a body region
// without telling us which individual muscles were worked.
function overlap(when:string,a:ReturnType<typeof focus>,b:ReturnType<typeof focus>):Pair[]{
 const groups:number[]=[],names:string[]=[];
 for(const left of a){
    const right=b.find(item=>item.group===left.group);
    if(!right)continue;
    const known=left.labels.length&&right.labels.length;
    const same=left.labels.filter(name=>right.labels.includes(name));
    if(known&&!same.length)continue;
    groups.push(left.group);
    names.push(parts[left.group]+(same.length?"（"+same.join("、")+"）":""));
 }
 return groups.length?[{when,groups,names}]:[];
}
export function weeklyPairs(p:Plan,only?:number):Pair[]{
 const on=(d:number)=>focus(p.slots.find(s=>s.day===d)?.moves??[]);
 return weeks.flatMap((name,i)=>{
    const j=(i+1)%7;
    if(only!=null&&only!==i&&only!==j)return [];
    return overlap("周"+name+"、周"+weeks[j],on(i),on(j));
 });
}
// Past days count only when logged. Future days reflect individual rescheduling.
export function datePairs(plan:Plan,dates:string[],today:string,logs:Record<string,Entry>):Pair[]{
 function on(d:string){
    const log=logs[d];
    if(log)return focus(log.moves,log.groups);
    if(d<today)return [];
    return focus(slotFor(plan,d)?.moves??[]);
 }
 const starts=[...new Set(dates.flatMap(d=>[shift(d,-1),d]))].sort();
 return starts.flatMap(d=>{
   const next=shift(d,1);
   if(next<today)return [];
   return overlap(dayStr(d)+"、"+dayStr(next),on(d),on(next));
 });
}

export function Recovery({pairs=[],groups=[],quiet=false}:{pairs?:Pair[],groups?:number[],quiet?:boolean}){
 if(quiet&&!pairs.length)return null;
 const first=pairs[0];
 const core=first?first.groups.includes(5):groups.length===1&&groups[0]===5;
 const names=first&&(first.names.length===1?first.names[0]:first.groups.map(g=>parts[g]).join("、"));
 const summary=first?first.when+"都练"+names:core?"核心训练怎么安排？":"同一肌群练完要休息多久？";
 const tip=core&&(!first||first.groups.length===1)
  ?"轻松的核心稳定练习可以更频繁。负重或接近力竭时，建议隔一天再练。"
  :"同一肌群两次较重的训练之间，建议留出一个完整休息日。";
 return <details className="recovery-note">
  <summary><Leaf size={17}/><span><b>{summary}</b><small>{tip}</small></span><ChevronDown size={16}/></summary>
  {first&&first.names.length>1&&<p>重复训练的部位有{first.names.join("、")}。</p>}
  {pairs.slice(1).map(p=><p key={p.when}>{p.when}也有重复部位，涉及{p.names.join("、")}。</p>)}
  <p>例如周一做了高强度卧推，周二可以换部位，周三再根据状态决定是否练胸。有动作明细时按主练肌群比较，只有打卡部位时按大类提醒。复合动作还可能带动其他肌群。</p>
  <p>腹肌也需要恢复。轻松做鸟狗式、死虫式，可以和较重的训练交替。负重卷腹或练到接近力竭时，可先留约 48 小时。如果仍明显酸痛、动作不稳，可以再休息。</p>
  <p>实际恢复时间受强度、总组数和个人状态影响。提示仅供参考，可以照常保存计划。</p>
  <div className="links"><a target="_blank" rel="noreferrer" href="https://www.mayoclinic.org/healthy-lifestyle/fitness/in-depth/strength-training/art-20046670">Mayo Clinic 力量训练</a><a target="_blank" rel="noreferrer" href="https://www.acefitness.org/continuing-education/prosource/april-2016/5865/functional-anatomy-series-the-abdominals/">ACE 核心训练</a><a target="_blank" rel="noreferrer" href="https://www.acefitness.org/certifiednewsarticle/1884/when-pigs-crunch-a-commonsense-approach-to-abdominal-training/">腹肌恢复间隔</a></div>
 </details>
}
