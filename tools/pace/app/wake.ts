import {useEffect,useState} from 'react';
export function useWakeLock(active:boolean){
 const [lit,setLit]=useState(false);
 useEffect(()=>{
   if(!active||!navigator.wakeLock)return;
   let lock:WakeLockSentinel|undefined;
   let stopped=false;
   const request=async()=>{
     if(document.hidden||lock&&!lock.released)return;
     try{
       const next=await navigator.wakeLock.request("screen");
       if(stopped){await next.release();return}
       lock=next;setLit(true);lock.addEventListener("release",()=>{if(next===lock&&!stopped)setLit(false)});
     }catch{if(!stopped)setLit(false)}
   };
   request();
   document.addEventListener("visibilitychange",request);
   return()=>{stopped=true;document.removeEventListener("visibilitychange",request);lock?.release().catch(()=>{});setLit(false)};
 },[active]);
 return lit;
}
