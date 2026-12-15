import {memo, type ReactNode} from "react";

// Anatomical landmarks in the sagittal plane, with the hip as origin.
type Pt = [number,number];
type Limb = [Pt,Pt,number?];
const skin="#efaa7b", shade="#c87354", light="#ffd0a1", ink="#18344a", hair="#152d41", teal="#009c9f", mint="#7ce2d3";
function place([x,y]:Pt,a=0){return "translate("+x+" "+y+") rotate("+a+")"}
function dir(a:Pt,b:Pt){return Math.atan2(b[1]-a[1],b[0]-a[0])*180/Math.PI}
function segment(a:Pt,b:Pt,r:number,t:number,bulge:number,fill:string,low:string){
 const len=Math.hypot(b[0]-a[0],b[1]-a[1]),m=len*.36;
 return <g transform={place(a,dir(a,b))}>
   <path d={`M0 ${-r} Q${m} ${-r-bulge} ${len} ${-t} A${t} ${t} 0 0 1 ${len} ${t} Q${m} ${r+bulge} 0 ${r} A${r} ${r} 0 1 1 0 ${-r}Z`} fill={fill}/>
   <path d={`M0 ${-r} Q${m} ${-r-bulge} ${len} ${-t} Q${m} ${-r-bulge+5} 0 ${-r+2}Z`} fill={low} opacity=".68"/>
  </g>
}
function hand(p:Pt,a:number,far=false){
 return <g transform={place(p,a)} fill={far?shade:skin}>
   <path d="M-1 -3Q4 -5 7 -3L13 -2Q15 -1 13 0L8 0L12 1Q14 3 11 3L3 4L-1 3Z"/>
   <path d="M0 -2Q3 -3 5 -6Q7 -6 6 -4L5 -2" />
   <path d="M6 0L12 0" stroke={shade} strokeWidth=".65"/>
 </g>
}
function arm(p:Pt,[e,w,h]:Limb,far=false){
 const color=far?shade:skin,shadow=far?"#a35241":shade;
 return <g>{segment(p,e,8,5.3,1.1,color,shadow)}{segment(e,w,5.2,3.3,3.2,color,shadow)}
  {hand(w,h??dir(e,w),far)}
 </g>
}
function shoe(p:Pt,a=0,far=false){
 return <g transform={place(p,a)}>
  <path fill="#f1faf7" d="M-4 -6H4L5 4H-4Z"/>
  <path fill={far?"#35526b":ink} d="M-6 -1L-1 1L3 -1L11 4Q14 5 18 5Q22 6 21 10H-7L-6 -1Z"/>
  <path fill={far?"#719ead":"#fafffa"} d="M-7 7Q3 10 21 7L21 10Q14 12 -7 11Z"/>
  <path fill={far?"#438590":mint} d="M-4 3L7 2L11 4L2 6Z"/>
 </g>
}
function leg(p:Pt,[k,f,a]:Limb,far=false){
 const col=far?"#243e57":"#34516d",deep=far?"#152e45":"#223e58";
 return <g>
  {segment(p,k,13,7.1,2.7,col,deep)}
  {segment(k,f,6.7,3.9,5.2,col,deep)}
  <g transform={place(p,dir(p,k))}>
   <path d="M-4 -10Q12 -12 32 -9L33 -7Q14 -9 -4 -8Z" fill={far?"#437482":"#6396a5"}/>
  </g>
  {shoe(f,a,far)}
 </g>
}
function profileHead(p:Pt,a:number){
 return <g transform={place(p,a)}>
  <path d="M-6 -14L-7 -4L-13 1L6 4L6 -14Z" fill={skin}/>
  <path d="M-6 -17L5 -14V-6L-5 -10Z" fill={shade}/>
  <path d="M-11 -23Q-11 -37 2 -37Q14 -37 14 -23L17 -19L14 -18Q14 -10 10 -10Q-3 -10 -9 -17Z" fill={skin}/>
  <path d="M14 -27L13 -23L16 -19H13L11 -23Z" fill={light}/>
  <path d="M-10 -13Q-17 -22 -14 -33L-17 -34L-9 -38L-11 -41L-1 -40Q7 -44 16 -38Q18 -34 13 -31L5 -30L2 -25L3 -20L-3 -21Q-5 -15 -10 -13" fill={hair}/>
  <path d="M-13 -33Q-6 -38 12 -38Q2 -36 -2 -33L-7 -33L-9 -31Z" fill="#33506b"/>
  <circle cx="-2" cy="-21" r="3.3" fill={skin}/>
  <path d="M7 -25L12 -25M11 -15L14 -15" stroke={hair} strokeWidth="1" fill="none"/><circle cx="11" cy="-22.5" r="1" fill={hair}/>
 </g>
}
function logo(x:number,y:number){
 return <path d="M0 4L2 0H3.4L1.4 4ZM2.4 4L4.4 0H5.8L3.8 4ZM4.8 4L6.8 0H8.2L6.2 4Z" fill="#d7ffff" transform={place([x,y])}/>
}
function sideBody(h:Pt,tilt:number){
 return <g transform={place(h,tilt)}>
  <path fill="#34516d" d="M-16 -10L14 -10L15 0L13 9L2 12Q-23 20 -16 -10"/>
  <path fill={teal} d="M-18 -4Q-14 -25 -20 -46Q-26 -72 -7 -74Q14 -77 20 -51Q22 -46 16 -40L13 -24L17 -6Q1 -1 -18 -4Z"/>
  <path fill="#007884" d="M-19 -40Q-13 -41 -6 -47Q-4 -23 6 -4H-18Q-14 -25 -19 -40Z"/>
  <path fill="#46c7bd" d="M7 -71Q15 -68 20 -50L14 -46L10 -59Z"/>
  <path fill="none" d="M-17 -7Q0 -4 16 -9" stroke={mint} strokeWidth="1.4"/>
  {logo(8,-58)}
  {profileHead([0,-71],-tilt*.58)}
  <path fill="#00848e" d="M-13 -70L-7 -75L7 -69L12 -67Q8 -61 -13 -70"/>
 </g>
}
type Pose={legs:[Limb,Limb],arms:[Limb,Limb],tilt?:number};
function person(h:Pt,pose:Pose){
 const tilt=pose.tilt||0,rad=tilt*Math.PI/180,shoulder:Pt=[h[0]+63*Math.sin(rad),h[1]-63*Math.cos(rad)];
 const limb=([a,b,c]:Limb,[x,y]:Pt):Limb=>[[a[0]+x,a[1]+y],[b[0]+x,b[1]+y],c];
 return <g>
  {arm([shoulder[0]+4,shoulder[1]],limb(pose.arms[0],shoulder),true)}
  {leg(h,limb(pose.legs[0],h),true)}
  {sideBody(h,tilt)}
  {leg([h[0]-2,h[1]+1],limb(pose.legs[1],h))}
  {arm([shoulder[0]-4,shoulder[1]],limb(pose.arms[1],shoulder))}
 </g>
}
function arrow(d:string,end:Pt,angle:number,width=2.8){
 return <g stroke="currentColor" fill="none" strokeWidth={width} strokeLinejoin="round" strokeLinecap="round">
  <path d={d}/><path transform={place(end,angle)} d="M-6 -5L0 0L-6 5"/>
 </g>
}
function halo(cx:number,cy:number,r:number){
 return <circle cx={cx} cy={cy} r={r} fill="currentColor" opacity=".077"/>
}
function floor(x:number,y:number,r:number){
 return <ellipse cx={x} cy={y} rx={r} ry="5" fill="#204f66" opacity=".17"/>
}
const standing:Limb=[[4,50],[0,100],0],hang:Limb=[[-3,35],[6,66],73];
const idle:Pose={legs:[[[16,49],[16,100]],standing],arms:[[[12,34],[16,65]],hang]};
const poses:Record<string,[Pose,number,ReactNode]>={
 "踏步摆臂":[{legs:[standing,[[34,35],[21,82],10]],arms:[[[21,24],[45,2]], [[-29,23],[-4,44]]]},119,
  <>{arrow("M61 88Q72 61 57 40",[57,40],-120)}{arrow("M48 205Q65 186 54 159",[54,159],-116)}</>],
 "交替脚跟点地":[{legs:[[[3,49],[-17,95]],[[21,46],[43,93],-34]],arms:[[[20,30],[47,14]],[[-25,28],[1,49]]]},124,
  <>{arrow("M63 216Q78 203 69 186",[69,186],-117)}<path d="M34 230H46" stroke="currentColor" strokeWidth="3"/></>],
 "交替提膝":[{legs:[standing,[[48,7],[44,56],16]],arms:[[[23,28],[47,59],86],[[-23,29],[-7,56]]],tilt:3},119,
  <>{arrow("M66 171Q76 148 65 125",[65,125],-112)}</>],
 "踏步绕肩":[{legs:[standing,[[26,42],[15,90],12]],arms:[[[20,29],[26,62]],[[-17,30],[-6,59]]]},119,
  <>{arrow("M-26 53C-23 28 20 31 19 56C19 80 -18 86 -26 65",[-26,65],-115)}</>],
 "浅屈膝":[{legs:[[[44,26],[31,76]],[[38,32],[21,83]]],arms:[[[39,-5],[73,-7],0],[[31,0],[65,0],0]],tilt:18},136,
  <>{arrow("M-27 89V130",[-27,130],90)}</>],
 "轻松走":[{legs:[[[-7,50],[-34,91],18],[[18,47],[35,95],-11]],arms:[[[23,28],[45,49]],[[-19,32],[-17,65]]],tilt:3},122,
  <>{arrow("M-10 194H14",[14,194],0)}</>],
 "逐渐快走":[{legs:[[[-18,48],[-53,83],30],[[28,43],[47,91],-13]],arms:[[[25,23],[49,0]],[[-32,19],[-14,48]]],tilt:7},126,
  <>{arrow("M-67 75H-40",[-40,75],0)}{arrow("M-74 88H-46",[-46,88],0)}</>],
 "逐渐放慢":[{legs:[[[-6,51],[-22,97],8],[[12,49],[25,99],-6]],arms:[[[16,31],[36,55]],[[-13,33],[-9,66]]]},120,
  <>{arrow("M54 91Q67 111 55 133",[55,133],123)}</>]
};
function sequence(n:string,thumb:boolean){
 const [pose,height,cue]=poses[n];
 const from= n==="浅屈膝"?{...idle,arms:pose.arms}:n==="逐渐放慢"?poses["逐渐快走"][0]:n==="逐渐快走"?poses["轻松走"][0]:idle;
 return <>
  {!thumb&&<g>
    {halo(83,116,78)}{floor(83,230,61)}
    {person([80,n==="逐渐放慢"?126:n==="逐渐快走"?122:119],from)}
    {arrow("M153 125H186",[186,125],0,3.5)}
  </g>}
  <g transform={place([n==="浅屈膝"?230:264,0])}>
   {halo(n==="浅屈膝"?37:5,116,78)}{floor(9,230,75)}
   {person([0,height],pose)}
   {cue}
  </g>
 </>
}
function frontBody(lying=false){
 return <g>
  <path fill="#33506c" d={lying?"M-21 57H21L23 74Q11 86 -23 76Z":"M-21 57H21L27 104H1L0 85L-1 104H-27Z"}/>
  <path fill={skin} d="M-7 -18L-8 -9L-28 -3L-23 21H23L28 -3L8 -9L7 -18Z"/>
  <path fill={shade} d="M-7 -17L8 -18L7 -8L-6 -4Z"/>
  <path fill={teal} d="M-16 -7L-22 -4Q-19 9 -26 19L-20 49L-23 66Q0 70 23 66L20 50L26 19Q19 11 22 -4L16 -7Q0 11 -16 -7Z"/>
  <path fill="#007986" d="M-21 -3L-17 -6Q-11 26 17 49L1 45L9 50L-16 53L-13 67L-23 66L-20 48L-26 18Q-19 12 -21 -3Z"/>
  <path fill="#33bfb4" d="M19 -4Q11 26 -7 24L17 30L21 18Z"/>
  <path fill="none" stroke={mint} strokeWidth="1.3" d="M-23 63Q0 67 23 63"/>
  {logo(8,8)}
 </g>
}
function frontHead(){
 return <g>
  <circle cx="-13" cy="-24" r="3" fill={skin}/><circle cx="13" cy="-24" r="3" fill={skin}/>
  <path fill={skin} d="M-14 -31Q-13 -40 0 -40Q15 -40 14 -29L11 -18L4 -11Q0 -9 -4 -11L-11 -18Z"/>
  <path fill="#da865e" d="M-10 -31L-8 -19L-3 -11L-11 -18L-14 -31Z"/>
  <path fill={hair} d="M-12 -23L-16 -34L-13 -33L-17 -38L-11 -38Q-6 -46 6 -43L14 -44L12 -41Q19 -38 13 -24L10 -25L9 -33Q0 -31 -8 -33L-10 -25Z"/>
  <path fill="#36536d" d="M-10 -38Q-5 -43 10 -41L-1 -37L-2 -39Z"/>
  <path fill="none" stroke={hair} strokeWidth=".95" d="M-9 -26L-4 -27M4 -27L9 -26M-3 -16Q0 -15 3 -16"/>
  <path fill={shade} d="M0 -25L-2 -19L1 -19Z"/>
  <circle cx="-6" cy="-23.5" r="1" fill={hair}/><circle cx="6" cy="-23.5" r="1" fill={hair}/>
 </g>
}
function upper(n:string){
 const left:Pt=[25,3],right:Pt=[-25,3];
 if(n==="横臂拉肩")return <>
  {frontBody()}{frontHead()}
  {segment(right,[-28,32],8,5,1.5,shade,"#b05a44")}
  {arm(left,[[-10,9],[-44,10],182])}
  {segment([-28,32],[-12,3],5.4,3.8,2.7,skin,shade)}
  {hand([-12,3],-64)}
  <g color="#b6ffeb">{arrow("M15 30Q0 33 -10 24",[-10,24],-150,2)}</g>
 </>;
 if(n==="上臂后侧拉伸")return <>
  {arm(left,[[20,-34],[5,-4],82],true)}
  {segment(right,[-31,-31],8,5,1.1,skin,shade)}
  {frontBody()}{frontHead()}
  {segment([25,3],[20,-34],8.1,5,1.2,skin,shade)}
  {segment([-31,-31],[6,-47],5.2,3.3,3.2,skin,shade)}{hand([7,-46],41)}
  {arrow("M40 -40Q34 -46 25 -47",[25,-47],187,2)}
 </>;
 return <>
  {arm(left,[[58,9],[23,-16],-145])}
  <g transform="scale(-1 1)">{arm(left,[[58,9],[23,-16],-145])}</g>
  {frontBody()}{frontHead()}
  {arrow("M38 23Q54 29 65 20",[65,20],-36,2)}
  {arrow("M-38 23Q-54 29 -65 20",[-65,20],216,2)}
 </>
}
function calf(){
 return <>
  {halo(175,118,100)}
  {floor(179,227,117)}
  <path d="M275 19H291V227H275Z" fill="#93b6be" opacity=".6"/>
  <path d="M275 19V227" stroke="#739eab" strokeWidth="3"/>
  {person([171,138],{tilt:24,arms:[[[43,-4],[74,-4],-90],[[36,5],[73,5],-90]],legs:[[[50,28],[43,78]], [[-32,40],[-65,78]]]})}
  {arrow("M77 165V215",[77,215],90)}
  {arrow("M217 28H257",[257,28],0)}
 </>
}
function quad(){
 return <>
  {halo(165,116,100)}{floor(173,163,142)}
  <rect x="24" y="161" width="308" height="5" rx="2.5" fill="#6ca6ac"/>
  {leg([181,143],[[235,143],[287,146],-90],true)}
  {arm([110,148],[[76,155],[47,149],-95],true)}
  <g transform="translate(111 131) rotate(-90)">
   {frontBody(true)}{frontHead()}
  </g>
  {leg([180,115],[[231,121],[197,81],-75])}
  {arm([112,104],[[151,90],[189,79],-5])}
  {arrow("M239 74Q224 50 205 51",[205,51],180)}
 </>
}
function hamstring(){
 return <>
  {halo(173,113,102)}{floor(176,174,148)}
  <rect x="18" y="174" width="324" height="6" rx="3" fill="#6ca6ac"/>
  {leg([163,151],[[212,122],[245,163]],true)}
  {arm([103,145],[[130,120],[151,128],0],true)}
  <g transform="translate(163 155) rotate(-90)">{sideBody([0,0],0)}</g>
  {leg([163,151],[[145,102],[137,50],-85])}
  {arm([100,156],[[123,120],[155,116],-110])}
  {arrow("M119 71Q103 78 101 92",[101,92],98)}
 </>
}
function plate(n:string,thumb:boolean){
 const [movement,side]=n.split(" · ");
 // In a right-facing profile the viewer sees the right side, in the
 // frontal view the athlete’s left arm is on the viewer’s right.
 const profile=movement==="扶墙拉小腿"||movement==="大腿后侧拉伸";
 const mirror=side===(profile?"左侧":"右侧");
 if(movement in poses)return sequence(movement,thumb);
 const flip=mirror?"translate(360 0) scale(-1 1)":undefined;
 if(movement==="扶墙拉小腿")return <g transform={flip}>{calf()}</g>;
 if(movement==="大腿前侧拉伸")return <g transform={flip}>{quad()}</g>;
 if(movement==="大腿后侧拉伸")return <g transform={flip}>{hamstring()}</g>;
 return <>
   {halo(180,118,109)}
   <g transform={"translate(180 113) scale("+(mirror?-2:2)+" 2)"}>{upper(movement)}</g>
 </>
}
export const MotionPlate=memo(function MotionPlate({name,thumb=false}:{name:string,thumb?:boolean}){
 const crop=(name in poses)?"176 0 184 244":name.startsWith("扶墙")?"51 0 258 244":name.startsWith("大腿")?"20 0 320 225":"30 0 300 244";
 return <svg role="img" aria-label={name+" · 示意图"} className={thumb?"mob-thumb":"mob-plate"} xmlns="http://www.w3.org/2000/svg" viewBox={thumb?crop:name.startsWith("大腿")?"0 13 360 189":"0 0 360 244"}>
   {plate(name,thumb)}
 </svg>
});
