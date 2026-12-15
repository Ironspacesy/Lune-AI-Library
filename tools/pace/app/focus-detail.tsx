"use client";
import {type Step,parts} from "./fitness";
import {primary,secondary,regions} from "./muscles";
import "./recovery.css";

type MuscleRow={name:string,part:number,main:number,assist:number};

// Count exposure per muscle. One exercise set can involve several muscles,
// so the reported total must always come from the original workout steps.
export function muscleRows(moves:Step[]):MuscleRow[]{
 const table=new Map<string,MuscleRow>();
 regions.forEach((labels,part)=>labels.forEach(name=>table.set(name,{name,part,main:0,assist:0})));
 for(const m of moves){
   const direct=new Set(primary(m.id));
   for(const name of direct){
     const row=table.get(name);
     if(row)row.main+=m.sets;
   }
   for(const name of new Set(secondary(m.id))){
     const row=table.get(name);
     if(row&&!direct.has(name))row.assist+=m.sets;
   }
 }
 return Array.from(table.values()).filter(row=>row.main||row.assist);
}

export function MuscleTable({rows,part}:{rows:MuscleRow[],part?:number}){
 if(!rows.length)return null;
 return <table className="pace-muscle-table" aria-label={(part==null?"":parts[part])+"细分肌群组数"}>
   <thead><tr><th scope="col">细分肌群</th><th scope="col">主练组数</th><th scope="col">辅助组数</th></tr></thead>
   <tbody>{rows.map(r=><tr key={r.name}>
     <th scope="row">{r.name}</th><td>{r.main||"—"}</td><td>{r.assist||"—"}</td>
   </tr>)}</tbody>
 </table>
}

export function FocusDetail({moves}:{moves:Step[]}){
 const rows=muscleRows(moves);
 if(!rows.length)return <p className="hint">没有动作明细，无法细分肌群。</p>;
 return <>
   <MuscleTable rows={rows}/>
   <p className="hint">共 {moves.reduce((n,m)=>n+m.sets,0)} 组。一个动作可能同时涉及多个肌群，表中各行不相加。辅助组单列，供参考。</p>
 </>;
}
