import {useState} from "react";
import {Check,Plus,Undo2} from "lucide-react";
import {type Step,exercises} from "./fitness";
import {withCore} from "./lune";
import "./lune.css";

// Track only the individual rows inserted by this button. Never remove a
// matching exercise that was present before the click or edited afterwards.
export function CoreButton({moves,onChange,appendOnly=false,quick=false}:{
 moves:Step[],onChange:(next:Step[])=>void,appendOnly?:boolean,quick?:boolean
}){
 const [inserted,track]=useState<Step[]>([]);
 const next=withCore(moves,quick);
 const missing=next?.slice(moves.length)??[];
 const undo=!appendOnly&&inserted.length>0&&inserted.every(m=>moves.includes(m))&&next===moves;
 const label=undo?"撤销加入":!next?"空间不足":next===moves?"已加入":"加入";
 return <button type="button" className="core-pack" disabled={!next||next===moves&&!undo}
  aria-label={label+"核心大礼包"} onClick={()=>{
   if(undo){onChange(moves.filter(m=>!inserted.includes(m)));track([])}
   else if(next&&missing.length){track(missing);onChange(next)}
  }}>
   <span><b>核心大礼包</b>
    <small>{!next?"单日最多 15 个动作，先腾出位置":missing.length?missing.map(m=>exercises[m.id].name).join(" · ")+(quick?"":" 各 2 组"):"4 个核心动作都在清单里"}</small>
   </span>
   <strong>{undo?<Undo2/>:next===moves?<Check/>:next?<Plus/>:null}{label}</strong>
 </button>
}
