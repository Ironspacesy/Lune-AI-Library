// GPS fixes live in memory only. The journal receives aggregate data and split durations.
export type Fix={lat:number;lon:number;accuracy:number;time:number;speed:number|null};
type Point={x:number;y:number;start:boolean};
export type Segment={last:Fix|null,origin:Fix|null,previousTime:number,anchorSecond:number,meters:number,splits:number[],trail:Point[],samples:{sec:number,m:number}[]};
export const emptyTrack=(meters=0,splits:number[]=[]):Segment=>({last:null,origin:null,previousTime:-1,anchorSecond:0,meters,splits:[...splits],trail:[],samples:[]});
export function breakSegment(s:Segment){s.last=null;s.samples=[]}
const rad=Math.PI/180;
const earth=6371000;
export function distance(a:Fix,b:Fix) {
 const v=Math.sin((b.lat-a.lat)*rad/2)**2+Math.cos(a.lat*rad)*Math.cos(b.lat*rad)*Math.sin((b.lon-a.lon)*rad/2)**2;
 return 2*earth*Math.asin(Math.sqrt(Math.min(1,v)));
}
function point(t:Segment,f:Fix,start:boolean){
 const o=t.origin??=f;
 const dl=(f.lon-o.lon+540)%360-180;
 t.trail.push({x:earth*rad*dl*Math.cos(o.lat*rad),y:earth*rad*(o.lat-f.lat),start});
 if(t.trail.length>1800)t.trail=t.trail.filter((p,i)=>p.start||i%2===0||i===t.trail.length-1);
}
export function usable(f:Fix){
 return [f.lat,f.lon,f.time,f.accuracy].every(Number.isFinite)&&Math.abs(f.lat)<=90&&Math.abs(f.lon)<=180&&f.accuracy>0&&f.accuracy<=35;
}
export function acceptFix(t:Segment,f:Fix,sec:number) {
 if(!usable(f)||f.time<=t.previousTime)return false;
 const gap=f.time-t.previousTime;
 t.previousTime=f.time;
 if(!t.last||gap>20000){
   t.last=f;t.anchorSecond=sec;
   t.samples=[{m:t.meters,sec}];point(t,f,true);return true;
 }
 const seconds=(f.time-t.last.time)/1000;
 const length=distance(t.last,f);
 if(seconds<=0||length>seconds*12+2)return false;
 const threshold=Math.max(3,Math.min(16,Math.max(t.last.accuracy,f.accuracy)*.68));
 const stationary=f.speed!=null&&f.speed>=0&&f.speed<.4;
 if(length>=threshold&&!stationary){
   const target=t.meters+length;
   while(t.splits.length<500&&(t.splits.length+1)*1000<=target+1e-6){
     const boundary=(t.splits.length+1)*1000;
     const when=t.anchorSecond+(sec-t.anchorSecond)*((boundary-t.meters)/length);
     t.splits.push(Math.max(.01,Math.round((when-t.splits.reduce((a,b)=>a+b,0))*100)/100));
   }
   t.meters=target;t.anchorSecond=sec;t.last=f;point(t,f,false);
 }else if(stationary){
   t.anchorSecond=sec;
   if(length>threshold*2){t.last=f;point(t,f,true)}
 }
 t.samples.push({sec,m:t.meters});
 t.samples=t.samples.filter(q=>q.sec>=sec-20);
 return true;
}
export function recentPace(t:Segment,sec:number){
 const a=t.samples.find(q=>q.sec>=sec-20);
 if(!a||sec-a.sec<4||t.meters-a.m<5||sec-t.anchorSecond>9)return null;
 return {seconds:sec-a.sec,meters:t.meters-a.m};
}
export function routePath(points:Point[]){
 if(!points.length)return null;
 const xs=points.map(p=>p.x),ys=points.map(p=>p.y);
 const l=Math.min(...xs),r=Math.max(...xs),top=Math.min(...ys),bottom=Math.max(...ys);
 const k=Math.min(308/Math.max(1,r-l),118/Math.max(1,bottom-top));
 const pts=points.map(p=>({x:Math.round(170+(p.x-(r+l)/2)*k*10)/10,y:Math.round(75+(p.y-(top+bottom)/2)*k*10)/10,start:p.start}));
 return {d:pts.map(p=>(p.start?"M":"L")+p.x+" "+p.y).join(" "),first:pts[0],end:pts[pts.length-1]};
}
