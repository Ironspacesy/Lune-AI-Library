import "./buddy-art.css";

const ink="#152e39", bone="#fff8df", shade="#dbccb6", white="#fffef7";
const mint="#4ce6c0", jade="#14ac9e", deep="#087f7c";
const warm="#ff906d", light="#ffb994", shadow="#dc5a50";
const sides=[-1,1];
// Ease the first few check-ins into visible changes; keep zero fully skeletal.
const size=(v:number)=>Number.isFinite(v)?Math.pow(Math.max(0,Math.min(v,1)),.82):0;

function Head({back,active}:{back:boolean,active:boolean}){
 return <g className="buddy-head">
   <g transform="rotate(-5 0 72)">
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
        <g className="buddy-eye">
          <path fill={ink} d="M9 66Q10 58 21 56Q32 54 34 65Q37 78 23 79Q9 80 9 66"/>
          <circle cx="18" cy="63" r="4.1" fill={white} stroke="none"/>
          <circle cx="26" cy="70" r="2.1" fill={mint} stroke="none"/>
        </g>
        <path d="M6 63Q14 56 27 54" stroke={bone} strokeWidth="5"/>
        <path d="M7 62Q15 55 27 54" stroke={ink} strokeWidth="3.8"/>
        <ellipse cx="34" cy="78" rx="6" ry="3" fill="#ffaa87" stroke="none"/>
      </g>)}
      <path fill={ink} strokeWidth="1.2" d="M-5 79Q-2 70 0 72Q3 72 5 79Q5 82 0 80Q-5 82-5 79Z"/>
      <path fill={white} d="M-21 85Q0 90 21 84Q22 99 0 99Q-21 99-21 85Z"/>
      <path d="M-11 88V94M0 88V95M11 87V93" strokeWidth="2.2"/>
    </>}
    {active&&<path d="M39 59Q53 68 48 74Q39 81 38 70Z" fill="#83e1fa" strokeWidth="2.6"/>}
   </g>
 </g>
}

function Arm({arm,shoulder,back}:{arm:number,shoulder:number,back:boolean}){
 const b=arm*24, d=shoulder*18;
 return <g className="buddy-arm">
   <path fill={bone} d="M38 112Q47 103 55 115L93 124Q104 113 110 125L108 138Q102 146 93 137L51 127Q43 134 38 125Z"/>
   <path d="M53 124L94 134" stroke={shade} strokeWidth="3"/>
   <path fill={bone} d="M92 128L101 83L118 83L113 130Q113 143 100 140Q90 138 92 128Z"/>
   <path d="M104 93L99 124L104 126L109 94Z" fill={ink} strokeWidth="1.3"/>
   {arm>0&&<g fill={warm}>
    <path d={`M47 114Q56 ${114-b*.3} 60 ${115-b*.45}Q${81-b*.2} ${119-1.7*b} 96 ${123-b*.2}L105 129Q${98+b*.1} ${143+b*.6} 76 ${136+b*.8}Q56 ${135+b*.6} 44 126Z`}/>
    <path d={`M55 128Q83 ${131+b*.6} 101 131Q86 ${145+b*.3} 56 ${130+b*.35}Z`} fill={shadow} stroke="none"/>
    <path d={`M68 ${122-b*.66}Q74 ${117-b*.77} 82 ${121-b*.7}`} stroke={light} strokeWidth="4" fill="none"/>
    <path d={back?`M78 ${125+b*.28}Q68 ${126-b*.3} 57 ${126-b*.3}`:`M75 ${129+b*.3}Q85 ${130+b*.25} 94 125`} fill="none" strokeWidth="2.4"/>
    <path d={`M101 84L118 86Q${116+b*1.04} 137 104 139Q${90-b*.65} 139 101 84Z`}/>
    <path d={`M109 131Q${112+b*.5} 125 ${111+b*.3} 99Q${116+b*.7} 125 109 131Z`} stroke="none" fill={shadow}/>
   </g>}
   {shoulder>0&&<g>
     <path d={`M${36-d*.15} 111Q${43+d*.25} ${101-d} ${56+d*.5} ${114-d*.47}Q${64+d*.4} ${122+d*.1} ${58+d*.3} ${129+d*.54}Q47 ${140+d*.22} ${37-d*.16} 128Z`} fill={warm}/>
     <path d={`M39 ${113-d*.3}Q46 ${107-d*.5} 53 ${112-d*.34}`} stroke={light} strokeWidth="4" fill="none"/>
   </g>}
   <path fill={bone} d="M100 83Q88 79 90 67L99 55Q104 49 110 54Q114 46 122 53Q130 51 132 59Q139 61 135 71L128 82L114 90Z"/>
   <path fill={shade} stroke="none" d="M98 79L128 72L122 82L113 87Z"/>
   <path d="M111 54L108 61M122 53L118 62M132 59L128 66" strokeWidth="2.6"/>
   <path fill={bone} d={back?"M93 66Q98 63 101 71L99 79L95 77":"M93 75Q87 72 96 62Q101 56 112 66Q115 75 104 72L104 76"} strokeWidth="3"/>
   <path d="M99 79L123 85Q125 86 121 97L97 92Q93 91 99 79Z" fill={mint}/>
   <path d="M99 88L120 93" stroke={deep} strokeWidth="3.4"/>
 </g>
}

function Leg({leg,back}:{leg:number,back:boolean}){
 const q=leg*23;
 return <>
  <path fill={bone} d="M13 208L27 232Q22 243 35 245L44 244Q54 238 44 230L32 197Q24 188 13 208Z"/>
  <path fill={bone} d="M39 231Q52 231 51 241L54 274L38 275L32 244Q25 232 39 231Z"/>
  <path fill={ink} d="M40 246L42 266L46 266L44 246Z" strokeWidth="1.5"/>
  <path fill={bone} d="M37 233Q48 233 46 240Q43 246 38 245Q30 244 31 237Z" strokeWidth="2.6"/>
  {leg>0&&<g fill={warm}>
    <path d={`M12 202L34 192Q${47+q} ${217-q*.3} ${45+q*.25} 239Q${26-q*.27} ${247+q*.2} ${18-q*.37} 222Z`}/>
    <path d={`M${31-q*.4} 213Q${32-q*.3} 221 ${36-q*.3} 227`} fill="none" stroke={light} strokeWidth="4"/>
    <path d={`M${38+q*.25} 216Q${44+q*.24} 227 ${40+q*.2} 233`} strokeWidth="2.3" fill="none"/>
    <path d={`M31 239Q34 242 48 237Q${52+q} 248 54 275L36 276Q${25-q*.27} 251 31 239Z`}/>
    <path d={`M48 244Q${47+q*.6} 251 51 265L47 265Q${47+q*.3} 252 48 244`} fill={shadow} stroke="none"/>
    <path d="M35 248L36 255" stroke={light} strokeWidth="3"/>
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

function Trunk({chest,lats,core,legs,back}:{chest:number,lats:number,core:number,legs:number,back:boolean}){
 const c=chest*18, l=lats*18, a=core*16, p=legs*12;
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
    {back&&c>0&&<path fill={warm} d={`M1 111Q${19+c} ${112-c*.5} ${24+c} 120Q${21+c*1.25} ${138+c} ${13+c*.6} ${134+c}Q3 ${135+c} 1 ${130+c}Z`}/>}
    {l>0&&<g>
      <path fill={warm} d={`M${back?0:18} 111L35 ${114-l*.44}Q${35+l*1.1} 134 ${24+l*.8} 154L${12+l*1.06} 181L${back?1:16} ${142+l*.78}Z`}/>
      <path fill={shadow} stroke="none" d={`M${23+l*.8} 132L${28+l*.6} 130L${15+l*.9} 172Z`}/>
      {back&&<path fill="none" d={`M4 127Q${15+l*.4} 145 ${24+l*.55} 123M7 138L12 147`} strokeWidth="2.5"/>}
    </g>}
  </g>)}
  {a>0&&<g>
    <path fill={warm} d={`M${-11-a} 145Q0 ${142-a*.66} ${11+a} 145L${10+a*.9} 184H${-10-a*.9}Z`}/>
    {sides.map(s=><g key={s} transform={"scale("+s+" 1)"}>
      <path d={`M${8+a*.5} 146L${10+a*.91} 146L${9+a*.8} 178H${8+a*.35}Z`} stroke="none" fill={shadow}/>
      {!back&&[155,165,175].map(y=><path d={`M1 ${y}Q8 ${y+1} ${7+a*.46} ${y-2}`} fill="none" strokeWidth="2.2" key={y}/>)}
    </g>)}
    <path d="M0 149V176" strokeWidth="2.6"/>
  </g>}
  {!back&&c>0&&sides.map(s=><g key={s} transform={"scale("+s+" 1)"}>
    <path fill={warm} d={`M0 113Q${24+c*.5} ${109-c*.3} ${24+c} 122Q${23+c*1.2} ${136+c*.6} ${16+c*.6} ${134+c}Q7 ${137+c*.9} 0 ${132+c}Z`}/>
    <path fill="none" stroke={light} strokeWidth="4" d={`M8 119L${15+c*.46} 117`}/>
    <path fill="none" strokeWidth="2.2" d={`M6 ${128+c}Q16 ${131+c*.84} ${18+c*.65} ${126+c*.63}`}/>
  </g>)}
  <path fill={bone} fillRule="evenodd" d="M-6 181Q-44 168-28 197Q-12 215 0 211Q12 215 28 197Q44 168 6 181ZM-21 189Q-14 190-7 201Q-21 201-21 189ZM21 189Q14 190 7 201Q21 201 21 189Z"/>
  {p>0&&<path fill={ink} d={`M-31 180H31L${32+p} 207L13 ${212+p*.37}L0 209L-13 ${212+p*.37}L${-32-p} 207Z`}/>}
  {sides.map(s=><g key={s} transform={"scale("+s+" 1)"}>
    {p>0&&<path stroke={mint} d={`M25 191L${23+p} 204`} strokeWidth="3.6"/>}
  </g>)}
  <path fill={mint} d={`M${-23-a*.4} 178Q0 182 ${23+a*.4} 178L${24+a*.4} 187Q0 192 ${-24-a*.4} 187Z`}/>
  <rect x="-6" y="179" width="12" height="11" rx="3" fill={white} strokeWidth="3"/>
 </>;
}

export function BuddyArt({power,back=false,active=false}:{power:number[],back?:boolean,active?:boolean}){
 const [chest,arm,lats,shoulder,legs,core]=Array.from({length:6},(_,i)=>size(power[i]));
 return <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 320" role="img"
  aria-label={"训练搭档 · "+(back?"背面":"正面")+(active?" · 加油中":"")}
  className={"buddy-art"+(active?" buddy-boost":"")} stroke={ink} strokeWidth="3.7" strokeLinecap="round" strokeLinejoin="round">
  <ellipse cx="160" cy="299" rx="98" ry="11" stroke="none" fill="#143448" opacity=".15"/>
  <g transform="translate(160 0)">
    {sides.map(s=><g key={s} transform={"scale("+s+" 1)"}>
      {active&&<g className="buddy-spark" fill="#ffd365" strokeWidth="2.7">
        <path d="M135 106L150 101L145 115L154 112L137 133L141 120L132 122Z"/>
        <path d="M90 164Q93 176 101 177Q93 178 90 189Q87 179 79 177Q87 176 90 164Z"/>
      </g>}
      <Leg leg={legs} back={back}/>
    </g>)}
    <Trunk chest={chest} lats={lats} core={core} legs={legs} back={back}/>
    {sides.map(s=><g key={s} transform={"scale("+s+" 1)"}><Arm arm={arm} shoulder={shoulder} back={back}/></g>)}
    <Head back={back} active={active}/>
  </g>
 </svg>
}
