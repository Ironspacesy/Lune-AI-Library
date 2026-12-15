import {useId} from 'react';
import {parts} from './fitness';
export function Anatomy({groups}:{groups:number[]}){
  const key=useId().replaceAll(":","");
  const gray="url(#"+key+"g)",green="url(#"+key+"l)";
  const color=(id:number)=> groups.includes(id)?green:gray;
  function half(back:boolean){
    return <>
      <path d="M0 35L9 27L11 38L22 44L9 50L0 49" fill="#505255"/>
      <path d="M0 48L10 31L12 39L26 44L20 47L5 49L0 54" fill={back?color(2):gray}/>
      <path d="M12 39Q16 44 33 45L21 47L5 49Z" fill={color(2)}/>
      <g fill={color(3)}>
        <path d="M20 48Q30 41 40 50Q46 55 47 72Q41 67 34 68Q29 56 20 48Z"/>
        <path d={back?"M16 51Q25 44 35 55L39 65L30 61Z":"M26 48Q39 48 43 61L38 60Z"} opacity=".65"/>
      </g>
      <g fill={color(1)}>
      {back?<>
        <path d="M34 63Q42 66 47 72L50 95L44 102L39 88L34 82Z"/>
        <path d="M33 65Q31 77 36 89L42 102L42 88L39 72Z"/>
        <path d="M48 76Q53 84 52 98L48 94Z"/>
      </>:<>
        <path d="M34 66Q43 64 47 75L47 95L43 103Q31 90 34 66Z"/>
        <path d="M47 72Q52 80 51 94L48 98Z"/>
        <path d="M33 71Q30 87 40 98Q35 88 33 71Z"/>
      </>}
      </g>
      <g fill={gray}>
        <path d="M51 93Q59 101 59 117L64 138L58 140L44 110Z"/>
        <path d="M43 99Q40 106 46 117L58 140Q54 124 51 113Z"/>
        <path d="M51 93Q55 104 54 111L62 136L55 119L48 102Z" opacity=".7"/>
        <path d="M58 140L64 137L71 145L72 155L70 160L68 151L67 164L65 165L64 153L62 163L60 161L59 147L55 151L54 148Z"/>
      </g>
      {back?<>
        <path d="M0 45L10 35Q13 43 24 48L11 62L0 88Z" fill={color(2)}/>
        <path d="M21 49L34 63L32 75L23 68L10 64Z" fill={color(2)}/>
        <path d="M10 63L31 73L33 82L25 98L15 108L3 119L2 85Z" fill={color(2)}/>
        <path d="M32 83L26 100L24 116L14 128L4 128L11 109L22 101Z" fill={color(2)}/>
        <path d="M1 89L10 116L12 126L1 139Z" fill={color(2)}/>
        <path d="M25 104L25 122L19 132L10 131L21 116Z" fill={color(5)}/>
        <path d="M1 139Q18 120 25 125Q31 131 31 152Q28 165 6 161L1 156Z" fill={color(4)}/>
        <path d="M31 155Q33 176 29 189L24 212L15 189L20 167Z" fill={color(4)}/>
        <path d="M5 160Q17 165 23 160L18 184L21 201L15 220L9 189Z" fill={color(4)}/>
        <path d="M1 157L7 162L12 187L13 210L7 199L4 179Z" fill={color(4)}/>
        <path d="M8 199L16 214L23 201L25 222L18 235L9 226Z" fill="#525558"/>
        <path d="M16 214Q5 225 8 245Q12 255 18 252L20 234Z" fill={color(4)}/>
        <path d="M20 216Q29 224 30 239L26 260L20 253L18 232Z" fill={color(4)}/>
        <path d="M9 247L17 255L23 250L28 253L23 278L24 287L14 288L14 270Z" fill={gray}/>
      </>:<>
        <path d="M32 69L33 83L26 99L21 119L10 124L9 82Z" fill={color(2)}/>
        <path d="M24 87L25 108L24 121L16 132L7 135L13 99Z" fill={color(5)}/>
        {[0,1,2].map(j=><path key={j} d="M13 83L29 74L26 83L15 92Z" transform={'translate('+(-j*.7)+' '+(j*8)+')'} fill={color(5)}/>)}
        {[0,1,2].map(j=><path key={j} d="M1 80L12 78L15 84L13 92L1 93Z" transform={'translate(0 '+(j*13)+')'} fill={color(5)}/>)}
        <path d="M1 119L12 118L9 130L3 141H1Z" fill={color(5)}/>
        <path d="M1 54Q10 47 21 49L34 65Q27 82 7 79L1 76Z" fill={color(0)}/>
        <path d="M22 118L28 125L26 140L4 162L0 157L0 141Z" fill="#46484b"/>
        <path d="M25 127Q34 143 33 171L25 206L21 195L21 168Z" fill={color(4)}/>
        <path d="M24 133Q13 139 10 163L19 199Q31 178 24 133Z" fill={color(4)}/>
        <path d="M10 152L3 160L5 183L10 204L16 201L13 174Z" fill={color(4)}/>
        <path d="M9 168Q18 190 17 202L13 211L8 204L6 190Z" fill={color(4)}/>
        <path d="M11 204L19 199L25 204L25 217L21 227L11 219Z" fill="#55585d"/>
        <path d="M12 209L19 206L23 211L20 221L15 221Z" fill={gray}/>
        <path d="M11 218Q5 231 7 244L14 269L14 247Z" fill={color(4)}/>
        <path d="M23 219Q30 230 29 246L23 269L23 282L17 285L15 255L14 225L20 252Z" fill={gray}/>
        <path d="M24 218Q33 229 27 250L22 267L20 251Z" fill={color(4)}/>
        <path d="M12 225L17 267L21 282L14 283L14 261Z" fill="#64666a"/>
      </>}
      <path d={back?"M15 278H23L28 288L32 296L29 299L16 298L13 292Z":"M14 275L24 276L25 286L34 298Q34 302 27 302L16 299L12 295Z"} fill={gray}/>
    </>
  }
  return <svg className="anatomy" viewBox="0 0 326 310" role="img" aria-label={"训练部位 "+groups.map(g=>parts[g]).join("、")}>
    <defs>
      <linearGradient id={key+"g"} x1="0" x2="1" y2=".5"><stop stopColor="var(--an1)"/><stop offset=".65" stopColor="var(--an2)"/><stop offset="1" stopColor="var(--an1)"/></linearGradient>
      <linearGradient id={key+"l"} x1="0" x2="1" y2=".52"><stop stopColor="var(--muscle1)"/><stop offset=".65" stopColor="var(--muscle2)"/><stop offset="1" stopColor="var(--muscle1)"/></linearGradient>
    </defs>
    {[false,true].map((back,i)=><g key={i} transform={'translate('+(81+164*i)+' 2)'} stroke="var(--an-edge)" strokeWidth="1.16" strokeLinejoin="round">
      <g>{half(back)}</g><g transform="scale(-1 1)">{half(back)}</g>
      <path fill={gray} d="M0 2C-10 2 -14 8 -13 19Q-17 16 -14 25L-11 28L-9 34L-4 39H4L9 34L11 28L14 25Q17 16 13 19C14 8 10 2 0 2Z"/>
      {back&&<path fill="#5b5e62" d="M-11 27Q0 34 11 27L8 38L0 47L-8 38Z"/>}
    </g>)}
  </svg>;
}
