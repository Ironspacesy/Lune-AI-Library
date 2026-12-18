import {useEffect,useRef,useState} from "react";
import "./buddy-art.css";

const ink="#152e39", bone="#fff8df", shade="#dbccb6", white="#fffef7";
const mint="#4ce6c0", jade="#14ac9e", deep="#087f7c";
const warm="#ff906d", light="#ffb994", shadow="#dc5a50";
const sides=[-1,1];
// A single tween drives all six silhouettes. Resume from the last drawn frame
// when the slider moves again. Parent renders with unchanged numbers are free.
function useShape(power:number[]){
 const key=Array.from({length:6},(_,i)=>{
   const value=Number.isFinite(power[i])?Math.min(1,Math.max(0,power[i])):0;
   return Math.round(1000*value)/1000;
 }).join(",");
 const [shape,draw]=useState(()=>key.split(",").map(Number));
 const current=useRef(shape);
 useEffect(()=>{
   const next=key.split(",").map(Number),from=current.current;
   const distance=Math.max(...next.map((n,i)=>Math.abs(n-from[i])));
   if(!distance)return;
   const motion=window.matchMedia?.("(prefers-reduced-motion: reduce)");
   if(motion?.matches||typeof requestAnimationFrame==="undefined"){draw(current.current=next);return}
   const start=performance.now(),duration=280+375*Math.sqrt(distance);
   let frame:number;
   function advance(now:number){
     const t=motion?.matches?1:Math.min(1,Math.max(0,(now-start)/duration));
     const fraction=1-(1-t)**3;
     draw(current.current=t===1?next:from.map((v,i)=>v+(next[i]-v)*fraction));
     if(t<1)frame=requestAnimationFrame(advance);
   }
   frame=requestAnimationFrame(advance);
   return ()=>cancelAnimationFrame(frame);
 },[key]);
 return shape;
}

// Small remaining amounts show the bones through the dwindling muscle.
const cover=(v:number)=>Math.min(1,v*8);
const tone=(tired:boolean)=>tired?"#ef7296":warm;
const dark=(tired:boolean)=>tired?"#bb406c":shadow;
const shine=(tired:boolean)=>tired?"#ffc7cd":light;

function Head({back,active,tired,peak}:{back:boolean,active:boolean,tired:boolean,peak:boolean}){
 return <g className="buddy-head">
   <g transform={tired?"rotate(8 0 72)":"rotate(-5 0 72)"}>
    <g fill={mint} strokeWidth="3.5">
     <path d="M-42 44Q-65 14-79 28Q-77 33-69 35Q-73 39-61 43L-42 49Z"/>
     <path d="M-46 43Q-70 37-76 62Q-70 58-64 60Q-57 59-44 50Z"/>
     <path d="M-44 50L-62 51M-47 44L-59 37" fill="none" stroke={deep} strokeWidth="2.5"/>
    </g>
    <path fill={shade} d="M-28 86Q-49 80-48 56C-48-4 43-8 48 52Q51 79 30 86L29 93Q29 105 2 106Q-28 106-28 95Z"/>
    <path fill={bone} stroke="none" d="M-25 81Q-48 77-45 57C-46 8 37 4 44 52Q46 73 27 81L26 90Q26 99 0 100Q-25 99-25 91Z"/>
    <path d="M-34 29Q-27 19-9 17" stroke={white} strokeWidth="5"/>
    <path fill={jade} d="M-49 35Q-3 24 48 36Q53 38 50 54Q49 57 45 56Q1 46-47 55Q-52 56-52 49L-52 40Q-52 36-49 35Z"/>
    <path fill={mint} stroke="none" d="M-48 37Q-3 26 47 38L48 46Q0 35-49 45Z"/>
    <path d="M-41 39L-26 37" stroke={white} strokeWidth="2.6"/>
    {back?<g>
      <path d="M-12 34L-11 48M12 34L11 48" stroke={ink} strokeWidth="2.5"/>
      <path d="M-23 64Q-22 79-14 83" stroke={white} strokeWidth="5"/>
      <path d="M-5 42Q-19 27-29 30L-25 44L-15 47L-27 57Q-16 63-6 49L-3 50Q12 60 27 51L17 44Q29 42 29 30Q19 28 5 39Z" fill={jade}/>
      <rect x="-9" y="34" width="18" height="16" rx="6" fill={mint}/>
      <path d="M-6 89Q1 93 10 89" stroke={shade} strokeWidth="4"/>
    </g>:<>
      <path fill={white} strokeWidth="2.3" d="M5 28H-3L-10 42H-2L-6 53L10 37H2Z"/>
      {sides.map(s=><g key={s} transform={"scale("+s+" 1)"}>
        {tired?<g fill="none">
          <path d="M10 60Q16 54 25 55M29 62L12 69L28 75" strokeWidth="5"/>
          <path d="M14 75L18 78" stroke={shade} strokeWidth="2.5"/>
        </g>:<>
          <g className="buddy-eye">
            <path fill={ink} d="M9 66Q10 58 21 56Q32 54 34 65Q37 78 23 79Q9 80 9 66"/>
            {peak?<path fill="#ffdd66" stroke="none" d="M22 56Q23 65 33 67Q23 68 21 78Q20 69 11 68Q20 66 22 56Z"/>:<>
              <circle cx="18" cy="63" r="4.1" fill={white} stroke="none"/>
              <circle cx="26" cy="70" r="2.1" fill={mint} stroke="none"/>
            </>}
          </g>
          <path d="M6 63Q14 56 27 54" stroke={bone} strokeWidth="5"/>
          <path d="M7 62Q15 55 27 54" stroke={ink} strokeWidth="3.8"/>
        </>}
        <ellipse cx="34" cy="78" rx="6" ry="3" fill="#ffaa87" stroke="none"/>
      </g>)}
      <path fill={ink} strokeWidth="1.2" d="M-5 79Q-2 70 0 72Q3 72 5 79Q5 82 0 80Q-5 82-5 79Z"/>
      {tired?<g>
        <path fill={ink} d="M-17 94Q0 75 17 94Q14 100 0 97Q-14 100-17 94Z"/>
        <path fill="#f68a8c" d="M1 95Q12 91 16 96Q18 106 9 106Q2 106 1 95Z" strokeWidth="2.6"/>
      </g>:<>
        <path fill={white} d="M-21 85Q0 90 21 84Q22 99 0 99Q-21 99-21 85Z"/>
        <path d="M-11 88V94M0 88V95M11 87V93" strokeWidth="2.2"/>
      </>}
    </>}
    {tired&&<path d="M47 28Q69 42 61 51Q50 60 48 47Z M58 22Q69 19 73 29Q73 39 65 34Z" fill="#83e1fa" strokeWidth="3"/>}
    {(active||tired)&&<path d="M39 59Q53 68 48 74Q39 81 38 70Z" fill="#83e1fa" strokeWidth="2.6"/>}
   </g>
 </g>
}

function Arm({arm,shoulder,back,armTired,shoulderTired}:{
 arm:number,shoulder:number,back:boolean,armTired:boolean,shoulderTired:boolean
}){
 const b=arm*51,d=shoulder*35;
 return <g className="buddy-arm">
   <path fill={bone} d="M38 112Q47 103 55 115L93 124Q104 113 110 125L108 138Q102 146 93 137L51 127Q43 134 38 125Z"/>
   <path d="M53 124L94 134" stroke={shade} strokeWidth="3"/>
   <path fill={bone} d="M92 128L101 83L118 83L113 130Q113 143 100 140Q90 138 92 128Z"/>
   <path d="M104 93L99 124L104 126L109 94Z" fill={ink} strokeWidth="1.3"/>
   {arm>0&&<g fill={tone(armTired)} opacity={cover(arm)}>
    <path d={`M42 114Q49 109 55 114C53 ${113-b*1.1} 97 ${114-b*1.15} 99 121L107 132C96 ${141+b*.86} 65 ${140+b*.84} 41 126Z`}/>
    <path d={`M50 128Q78 ${139+b*.95} 104 128Q88 ${150+b*1.06} 50 128Z`} fill={dark(armTired)} stroke="none"/>
    <path d={`M68 ${118-b*.63}Q74 ${113-b*.8} 82 ${117-b*.67}`} stroke={shine(armTired)} strokeWidth="5" fill="none"/>
    <path d={back?`M84 ${132+b*.28}Q70 ${126-b*.3} 59 ${125-b*.3}`:`M66 ${129+b*.23}Q82 ${132+b*.32} 96 124`} fill="none" strokeWidth="2.6"/>
    {arm>.65&&<path d={`M83 ${113-b*.25}l-5 6 -4 -5m4 5 -3 6`} opacity={Math.min(1,(arm-.65)*5)} fill="none" strokeWidth="2.3"/>}
    <path d={`M101 84L117 84C${120+b*.54} 112 ${117+b*.45} 139 104 141Q${88-b*.55} 139 101 84Z`}/>
    <path d={`M107 134Q${113+b*.4} 125 ${111+b*.18} 99Q${122+b*.47} 131 107 134Z`} stroke="none" fill={dark(armTired)}/>
    <path d={`M${99-b*.12} 103L${98-b*.18} 111`} stroke={shine(armTired)} strokeWidth="3"/>
   </g>}
   {shoulder>0&&<g opacity={cover(shoulder)}>
     <path d={`M32 113C44 ${91-d*.86} ${62+d*.46} ${104-d*.56} ${61+d*.38} ${120+d*.18}Q${56+d*.4} ${136+d*.56} 35 132Z`} fill={tone(shoulderTired)}/>
     <path d={`M42 ${108-d*.43}Q49 ${102-d*.52} ${55+d*.12} ${107-d*.46}`} stroke={shine(shoulderTired)} strokeWidth="4.8" fill="none"/>
     <path d={`M41 131Q${55+d*.28} ${133+d*.13} ${58+d*.37} 115Q${61+d*.3} ${138+d*.52} 41 131Z`} fill={dark(shoulderTired)} stroke="none"/>
   </g>}
   <path fill={bone} d="M100 83Q88 79 90 67L99 55Q104 49 110 54Q114 46 122 53Q130 51 132 59Q139 61 135 71L128 82L114 90Z"/>
   <path fill={shade} stroke="none" d="M98 79L128 72L122 82L113 87Z"/>
   <path d="M111 54L108 61M122 53L118 62M132 59L128 66" strokeWidth="2.6"/>
   <path fill={bone} d={back?"M93 66Q98 63 101 71L99 79L95 77":"M93 75Q87 72 96 62Q101 56 112 66Q115 75 104 72L104 76"} strokeWidth="3"/>
   <path d="M99 79L123 85Q125 86 121 97L97 92Q93 91 99 79Z" fill={mint}/>
   <path d="M99 88L120 93" stroke={deep} strokeWidth="3.4"/>
 </g>
}

function Leg({leg,back,tired}:{leg:number,back:boolean,tired:boolean}){
 const q=leg*43;
 return <>
  <path fill={bone} d="M13 208L27 232Q22 243 35 245L44 244Q54 238 44 230L32 197Q24 188 13 208Z"/>
  <path fill={bone} d="M39 231Q52 231 51 241L54 274L38 275L32 244Q25 232 39 231Z"/>
  <path fill={ink} d="M40 246L42 266L46 266L44 246Z" strokeWidth="1.5"/>
  <path fill={bone} d="M37 233Q48 233 46 240Q43 246 38 245Q30 244 31 237Z" strokeWidth="2.6"/>
  {leg>0&&<g fill={tone(tired)} opacity={cover(leg)}>
    <path d={`M13 201L${33+q*.26} 193C${47+q*.62} 205 ${50+q*.55} 234 ${45+q*.18} 240Q${24-q*.37} ${247+q*.16} ${17-q*.31} 218Z`}/>
    <path d={`M${37+q*.24} 224Q${38+q*.5} 226 ${40+q*.51} 213Q${50+q*.46} 242 ${36+q*.22} 239Z`} fill={dark(tired)} stroke="none"/>
    <path d={`M${30-q*.19} 216L${34-q*.18} 224`} fill="none" stroke={shine(tired)} strokeWidth="5"/>
    <path d={`M${37+q*.25} 211Q${44+q*.22} 224 ${40+q*.12} 233`} strokeWidth="2.6" fill="none"/>
    <path d={`M31 239Q34 242 ${48+q*.14} 237Q${52+q*.93} 251 54 275L36 276Q${25-q*.54} 250 31 239Z`}/>
    <path d={`M48 244Q${47+q*.6} 253 51 265L47 265Q${47+q*.23} 252 48 244`} fill={dark(tired)} stroke="none"/>
    <path d={`M${35-q*.22} 247L${36-q*.23} 253`} stroke={shine(tired)} strokeWidth="3"/>
  </g>}
  <path fill={white} d="M32 264L56 261L59 277L35 280Z"/>
  <path d="M37 270L54 268" stroke={jade} strokeWidth="3.4"/>
  <path fill={jade} d="M30 278Q30 270 39 272L46 275Q53 266 61 271L66 278Q85 279 85 292L84 297L30 297Z"/>
  <path fill={mint} d="M46 287L63 278Q82 278 84 290L48 293Z" strokeWidth="2.6"/>
  {back?<path fill={deep} d="M31 276L52 277L56 291L30 291Z"/>:<>
    <path d="M54 276L61 280M49 281L55 285" stroke={white} strokeWidth="3"/>
    <path d="M38 278L43 285L34 283Z" fill={ink} strokeWidth="1"/>
  </>}
  <path fill={white} d="M30 291Q60 293 85 290Q88 300 82 301L33 301Q27 301 30 291Z"/>
 </>
}

function Trunk({chest,lats,core,legs,back,tired}:{
 chest:number,lats:number,core:number,legs:number,back:boolean,tired:boolean[]
}){
 const c=chest*39, l=lats*39, a=core*23, p=legs*21;
 return <>
  <path d="M-7 91H7V186H-7Z" fill={bone}/>
  {[100,109,149,157,165,173].map(y=><rect key={y} x="-9" y={y} width="18" height="9" rx="4" fill={shade} strokeWidth="2.7"/>)}
  {sides.map(s=><g key={s} transform={"scale("+s+" 1)"}>
    {[0,1,2,3].map(i=><path key={i} fill={bone} strokeWidth="3" transform={"translate(0 "+i*10+")"}
     d={`M2 117Q${42-i*2} 111 ${34-i*2} 128Q${32-i*2} 133 ${27-i*2} 128Q${25-i*2} 122 3 125Z`}/>)}
    <path d="M0 117Q29 111 41 113" fill="none" strokeWidth="12"/>
    <path d="M0 117Q29 111 41 113" fill="none" stroke={bone} strokeWidth="5"/>
  </g>)}
  <rect x="-5" y="114" width="10" height="40" rx="5" fill={bone} strokeWidth="2.8"/>
  {sides.map(s=><g key={s} transform={"scale("+s+" 1)"}>
    {back&&c>0&&<path opacity={cover(chest)} fill={tone(tired[0])} d={`M1 111Q${19+c} ${112-c*.5} ${24+c*.9} 120Q${21+c} ${138+c*.69} ${13+c*.6} ${134+c*.5}Q3 ${135+c*.42} 1 ${130+c*.5}Z`}/>}
    {l>0&&<g opacity={cover(lats)}>
      <path fill={tone(tired[2])} d={`M${back?0:18} 111Q${28+l*.85} ${111-l*.84} ${35+l*.76} 116Q${39+l*.89} 142 ${23+l*.6} 158L${14+l*.42} 182L${back?1:16} ${142+l*.78}Z`}/>
      <path fill={dark(tired[2])} stroke="none" d={`M${22+l*.66} 131L${33+l*.76} 125Q${29+l*.74} 150 ${13+l*.44} 175Z`}/>
      {back&&<>
        <path fill="none" d={`M4 127Q${15+l*.4} ${145+l*.3} ${24+l*.77} 115M7 137L${15+l*.21} 149M4 114L${16+l*.28} 121`} strokeWidth="3"/>
        <path d={`M${23+l*.74} ${115-l*.21}q-7 -6 -18 -4`} stroke={shine(tired[2])} fill="none" strokeWidth="4.5"/>
      </>}
    </g>}
  </g>)}
  {a>0&&<g opacity={cover(core)}>
    <path fill={tone(tired[5])} d={`M${-11-a} 145Q0 ${142-a*.66} ${11+a} 145L${10+a*.82} 184H${-10-a*.82}Z`}/>
    {sides.map(s=><g key={s} transform={"scale("+s+" 1)"}>
      <path d={`M${8+a*.5} 146L${10+a*.91} 146L${9+a*.72} 178H${8+a*.35}Z`} stroke="none" fill={dark(tired[5])}/>
      {!back&&[155,165,175].map(y=><path d={`M1 ${y}Q8 ${y+1} ${7+a*.46} ${y-2}`} fill="none" strokeWidth="2.3" key={y}/>)}
    </g>)}
    <path d="M0 149V176" strokeWidth="2.6"/>
  </g>}
  {!back&&c>0&&sides.map(s=><g key={s} transform={"scale("+s+" 1)"} opacity={cover(chest)}>
    <path fill={tone(tired[0])} d={`M0 113C${12+c*.14} ${104-c*.26} ${25+c*.84} ${110-c*.51} ${24+c*.96} 122C${26+c*1.12} ${134+c*.55} ${16+c*.55} ${137+c*.8} ${9+c*.27} ${134+c*.6}Q0 ${132+c*.63} 0 ${127+c*.5}Z`}/>
    <path fill={dark(tired[0])} stroke="none" d={`M4 ${125+c*.52}Q${15+c*.57} ${135+c*.64} ${21+c*.95} 125Q${20+c*.86} ${145+c*.87} 4 ${128+c*.59}Z`}/>
    <path fill="none" stroke={shine(tired[0])} strokeWidth="5" d={`M8 ${119-c*.14}Q${13+c*.31} ${116-c*.24} ${15+c*.6} ${117-c*.15}`}/>
    <path fill="none" strokeWidth="2.5" d={`M6 ${128+c*.52}Q${15+c*.45} ${134+c*.55} ${18+c*.72} ${126+c*.38}`}/>
  </g>)}
  <path fill={bone} fillRule="evenodd" d="M-6 181Q-44 168-28 197Q-12 215 0 211Q12 215 28 197Q44 168 6 181ZM-21 189Q-14 190-7 201Q-21 201-21 189ZM21 189Q14 190 7 201Q21 201 21 189Z"/>
  {p>0&&<path opacity={cover(legs)} fill={ink} d={`M-31 180H31L${32+p} 207L13 ${212+p*.37}L0 209L-13 ${212+p*.37}L${-32-p} 207Z`}/>}
  {sides.map(s=><g key={s} transform={"scale("+s+" 1)"}>
    {p>0&&<path opacity={cover(legs)} stroke={mint} d={`M25 191L${23+p} 204`} strokeWidth="3.6"/>}
  </g>)}
  <path fill={mint} d={`M${-23-a*.4} 178Q0 182 ${23+a*.4} 178L${24+a*.4} 187Q0 192 ${-24-a*.4} 187Z`}/>
  <rect x="-6" y="179" width="12" height="11" rx="3" fill={white} strokeWidth="3"/>
 </>;
}

const zones=["胸部","手臂","背部","肩部","臀腿","核心"];
// Stagger the marks to keep adjacent muscle groups legible at phone scale.
const marks=[[-29,130],[111,115],[42,150],[57,99],[-40,225],[-13,168]];
function Strain({zone}:{zone:number}){
 const [x,y]=marks[zone];
 return <g transform={`translate(${x} ${y})`}>
   <g className="buddy-strain" fill="none" stroke="#9c2045">
     <path d="M-10 -2Q-2 -2-3 -10M2 -10Q2 -2 10 -3M-10 3Q-2 2-2 10M3 10Q2 2 10 2" stroke={white} strokeWidth="6.2"/>
     <path d="M-10 -2Q-2 -2-3 -10M2 -10Q2 -2 10 -3M-10 3Q-2 2-2 10M3 10Q2 2 10 2" strokeWidth="3.2"/>
   </g>
 </g>
}

export function BuddyArt({power,back=false,active=false,fatigued=[]}:{
 power:number[],back?:boolean,active?:boolean,fatigued?:number[]
}){
 const shape=useShape(power);
 const [chest,arm,lats,shoulder,legs,core]=shape;
 const tired=zones.map((_,i)=>fatigued.includes(i)),weary=tired.some(Boolean);
 const peak=!weary&&shape.some(v=>v>=.93);
 const label=weary?tired.map((v,i)=>v?zones[i]:"").filter(Boolean).join("、")+"有点吃力":peak?"肌肉爆棚":active?"加油中":"";
 return <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 320" role="img"
  aria-label={"训练搭档 · "+(back?"背面":"正面")+(label?" · "+label:"")}
  className={"buddy-art"+(weary?" buddy-weary":active?" buddy-boost":"")} stroke={ink} strokeWidth="3.7" strokeLinecap="round" strokeLinejoin="round">
  <ellipse cx="160" cy="299" rx="98" ry="11" stroke="none" fill="#143448" opacity=".15"/>
  <g transform="translate(160 0)">
    {sides.map(s=><g key={s} transform={"scale("+s+" 1)"}>
      {(active||peak)&&!weary&&<g className="buddy-spark" fill="#ffd365" strokeWidth="2.7">
        <path d="M138 106L152 101L147 115L155 112L139 133L143 120L135 122Z"/>
        <path d="M96 173Q99 185 107 186Q99 187 96 198Q93 188 85 186Q93 185 96 173Z"/>
        {peak&&<path d="M100 12Q103 27 114 28Q103 29 100 43Q97 29 86 28Q97 27 100 12Z"/>}
      </g>}
      <Leg leg={legs} back={back} tired={tired[4]}/>
      <Arm arm={arm} shoulder={shoulder} armTired={tired[1]} shoulderTired={tired[3]} back={back}/>
    </g>)}
    <Trunk chest={chest} lats={lats} core={core} legs={legs} back={back} tired={tired}/>
    <Head back={back} active={active} tired={weary} peak={peak}/>
    {tired.map((on,i)=>on&&<Strain key={i} zone={i}/>)}
  </g>
 </svg>
}
