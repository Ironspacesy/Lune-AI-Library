"use client";
import {useId,useState} from "react";
import {Maximize2,Minimize2} from "lucide-react";
import {regions} from "./muscles";
import {plates} from "./figure";
import "./anatomy.css";

const muscles=regions.flat();
const landmarks=[
 "锁骨下方，沿着上胸向腋前延伸","胸前中下部，向上臂内侧汇拢",
 "上臂正面，屈肘时隆起的位置","上臂背面，肩和肘之间","肱二头肌深面，靠近肘部两侧","肘与手腕之间",
 "后背两侧，从腋下延伸至腰部","颈后至肩、背部中线两侧","肩胛骨内缘与脊柱之间，位于斜方肌深面","沿着脊柱两侧纵向分布",
 "肩膀前侧，靠近上胸","肩峰下方，肩膀最外侧","肩膀后侧，靠近肩胛骨","环绕肩关节，图中标出肩胛骨后侧的代表区域","分布在肩胛骨周围，图中以前锯肌等区域示意",
 "大腿正面，从髋部下方向膝盖汇拢","大腿背面，从臀下方向膝后延伸","臀部后侧的主要隆起","臀部外上方，靠近髋部外侧","大腿内侧","膝盖下方，以小腿后侧为主",
 "腹部正中，沿中线两侧纵向排列","腹部两侧，从下肋延伸到骨盆","腹壁深层，像腰带一样环绕腹部","髋关节前方，从骨盆延伸至大腿上端"
];
const rearView=new Set([3,6,7,8,9,12,13,16,17,18,20]);
const level=[62,65,82,82,94,114,93,64,63,109,57,57,57,65,85,170,175,144,132,166,235,108,108,107,138];
const behind=new Set([4,8,13,23,24]);
const palette=[
 ["#5c6266","#eff1f1","#9da4a8","#43494d"],
 ["#01565c","#55e4d0","#0daea6","#015e61"],
 ["#a65313","#ffdb83","#ffb848","#a95818"],
 ["#373e43","#a0a9ac","#70787e","#32393d"],
];
const recoveryPalette=[
 ...palette,
 ["#8e303a","#ffad9e","#f35854","#9c2638"],
 ["#9b6511","#ffe991","#ffc535","#b27206"],
 ["#12663f","#94f1af","#30bd75","#166849"],
];
const swatch={gray:3,red:4,yellow:5,green:6};
type RecoveryLayer={
 states:Record<string,{color:keyof typeof swatch}>;
 deep:boolean;
};
type Diagram={
 groups?:number[];main?:string[];assist?:string[];
 focus?:string;pickable?:string[];onPick?:(muscle:string)=>void;
};

function face(back:boolean,fill:string){
 return <g stroke="#3b4247" strokeWidth=".82" strokeLinejoin="round" pointerEvents="none">
   <path fill={fill} d="M0 2Q15 2 13 19Q16 16 14 24L12 27Q11 34 5 38Q0 41 -5 38Q-11 34 -12 27L-14 24Q-16 16 -13 19Q-15 2 0 2Z"/>
   <path fill="#414649" d={back?"M-12 20Q-16 1 0 2Q16 1 12 20L9 27Q0 31 -9 27Z":"M-13 20Q-14 15 -13 10L-15 8L-10 7L-11 4L-5 5L-4 2L1 3L7 2L10 6Q15 6 13 17L11 21L10 13L5 12L0 14L-7 12L-10 14L-11 21Z"}/>
   {!back&&<path d="M-10 20L-3 22L-6 23L-9 22M10 20L3 22L6 23L9 22M1 22L2 28L-2 28M-4 32L0 31.4L4 32M-10 26L-6 28L-7 32M10 26L6 28L7 32" fill="none" opacity=".75"/>}
 </g>
}

export function Anatomy({groups=[],main=[],assist=[],focus="",pickable,onPick,recovery}:Diagram&{recovery?:RecoveryLayer}){
 const key="body"+useId().replace(/[^a-zA-Z0-9_-]/g,"");
 const paint=(i:number)=>"url(#"+key+i+")";
 const active=main.length?main:groups.flatMap(n=>regions[n]??[]);
 const selected=muscles.indexOf(focus);
 const zoom=selected<0?1:2.55;
 const center=rearView.has(selected)?246:82;
 const offset=selected<0?"translate(0px,0px) scale(1)":"translate("+(164-center*zoom)+"px,"+(155-(level[selected]+2)*zoom)+"px) scale("+zoom+")";
 function half(view:number,side:number){
   return plates[view].map(([n,shape,lines,projection],i)=>{
     const name=muscles[n],role=n<0?"rest":active.includes(name)?"main":assist.includes(name)?"assist":"rest";
     const highlighted=n>=0&&(selected===n||!!recovery&&role==="main");
     // Keep superficial muscles tappable on the opposite side of the body.
     if(projection&&(recovery?(!recovery.deep||side<0):role==="rest"&&!highlighted))return null;
     const canTap=!!onPick&&n>=0&&(!pickable||pickable.includes(name));
     const index=role==="main"?1:role==="assist"?2:3;
     const status=n<0?undefined:recovery?.states[name]?.color;
     const color=status?swatch[status]:highlighted&&role==="rest"?0:index;
     return <g key={i} data-muscle={name} data-role={role} data-status={status} className={canTap?"body-tap":undefined}
       opacity={focus&&!highlighted&&role!=="rest" ? .53 : 1}
       onClick={canTap?()=>onPick(name):undefined}>
       {canTap&&<title>{name}</title>}
       <path d={shape} fill={paint(color)} stroke={highlighted?"#fff":projection?"#f5ffff":"#242a30"} strokeWidth={highlighted?1.5:.76} strokeDasharray={projection?"2 1":undefined}/>
       {lines&&<g fill="none" pointerEvents="none" strokeWidth=".49">
         <path d={lines} transform="translate(0 -.42)" stroke="#fff" opacity=".36"/>
         <path d={lines} stroke="#15191b" opacity=".46"/>
       </g>}
     </g>;
   });
 }
 const desc=[active.length?(recovery?"已选 ":"主练 ")+active.join("、"):"",assist.length?"辅助 "+assist.filter(n=>!active.includes(n)).join("、"):""].filter(Boolean);
 return <svg className="anatomy" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 328 310" role="img" aria-label={["正背面肌群示意",...desc].join("，")}>
   <defs>{(recovery?recoveryPalette:palette).map((colors,i)=><linearGradient id={key+i} key={i} x1="0%" y1="25%" x2="100%" y2="43%">
     {colors.map((c,j)=><stop key={j} offset={[0,.34,.65,1][j]} stopColor={c}/>)}
   </linearGradient>)}</defs>
   <g className="body-zoom" style={{transform:offset}} strokeLinecap="round" strokeLinejoin="round">
   {[0,1].map(v=><g key={v} transform={"translate("+(82+v*164)+" 2)"}>
     <ellipse cx="0" cy="299.5" rx="42" ry="3.5" fill="#263643" opacity=".12"/>
     {[1,-1].map(s=><g key={s} transform={"scale("+s+" 1)"}>
       <path fill="#393e42" d="M0 32L10 37L28 46L40 58L46 74L48 95L61 138L57 136L43 104L34 76L25 93L23 113L30 138L31 165L25 210L26 241L22 282L15 284L10 230L11 211L5 162L0 157Z"/>
       {half(v,s)}
     </g>)}
     {face(v===1,paint(0))}
   </g>)}
   </g>
 </svg>;
}

export function MuscleMap({groups=[],main=[],assist=[],onPick,pickable}:Diagram){
 const [focused,inspect]=useState(""),[last,point]=useState("");
 const primary=main.length?main:groups.flatMap(i=>regions[i]??[]);
 const other=assist.filter(name=>!primary.includes(name));
 const zoom=onPick&&!primary.includes(focused)?"":focused;
 const active=zoom||(last&&onPick&&primary.includes(last)?last:"");
 const i=muscles.indexOf(active);
 const side=rearView.has(i)?"背面":"正面";
 const kind=primary.includes(zoom)?(onPick?"已选":"主练"):other.includes(zoom)?"辅助":"位置参考";
 function view(name:string){inspect(name===zoom?"":name);point("")}
 function tap(name:string){
   if(!onPick)return view(name);
   point(name);inspect("");onPick(name);
 }
 function line(names:string[],kind:string,label:string){
   if(!names.length)return null;
   return <div className={"map-key "+kind}><strong><i/>{label}</strong><div>
     {names.map(name=><button type="button" key={name} aria-label={(zoom===name?"还原":"定位")+name} aria-pressed={zoom===name} onClick={()=>view(name)}>{name}</button>)}
   </div></div>
 }
 return <section className="muscle-map" aria-label="肌群位置">
   <div className="map-stage">
    <div className="map-orientation">{zoom?<span>{side} · {active} · {kind}</span>:<><span>正面</span><span>背面</span></>}</div>
    <Anatomy main={primary} assist={other} focus={zoom} pickable={pickable} onPick={tap}/>
    {zoom&&<button type="button" className="map-restore" onClick={()=>view(zoom)}><Minimize2 size={14}/>全身</button>}
   </div>
   <div className="map-info" aria-live="polite">{i>=0?<><b>{active}</b> · {landmarks[i]}{behind.has(i)?"（深层位置示意）":""}</>:<><Maximize2 size={13}/>{onPick?"点图选择肌群，点已选名称放大":"点图或肌群名称，放大查看位置"}</>}</div>
   {line(primary,"direct",onPick?"已选":"主练")}
   {line(other,"secondary","辅助")}
   {[...primary,...other].some(n=>[8,23].includes(muscles.indexOf(n)))&&<small className="map-note">虚线表示深层肌群的大致位置。</small>}
 </section>
}
