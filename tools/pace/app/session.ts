export type Member={id:string,name:string};
let scope="";
export function setStorageFor(id:string){scope=id?"pace:"+id+":":""}
export function deviceKey(key:string){return scope?scope+key:""}
export function clearDrafts(id:string){
 try{for(const key of ["run","active","timer"]) localStorage.removeItem("pace:"+id+":"+key)}catch{}
}
export async function request(path:string,member?:Member,body?:unknown,method=body===undefined?"GET":"POST"){
 const r=await fetch("/api/"+path,{
   method,credentials:"same-origin",cache:"no-store",redirect:"error",
   headers:{"X-Pace-Client":"1",...(member?{"X-Pace-Account":member.id}:{}),...(body!==undefined?{"Content-Type":"application/json"}:{})},
   body:body===undefined?undefined:JSON.stringify(body)
 });
 if(r.status===401&&member)window.dispatchEvent(new Event("pace-expired"));
 return r;
}
export async function proofFor(name:string,password:string){
 const encoder=new TextEncoder();
 const key=await crypto.subtle.importKey("raw",encoder.encode(password),"PBKDF2",false,["deriveBits"]);
 const salt=encoder.encode("PACE/v1/"+location.origin+"/"+name);
 const value=await crypto.subtle.deriveBits({name:"PBKDF2",salt,iterations:600000,hash:"SHA-256"},key,256);
 return Array.from(new Uint8Array(value),n=>n.toString(16).padStart(2,"0")).join("");
}
