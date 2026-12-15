import {readJournal,writeJournal} from "./journal";

type Member={id:string,name:string};
type PasswordRecord=Member&{salt:string,digest:string};
const encoder=new TextEncoder();
const lifetime=14*24*60*60;
const hex=(b:ArrayBuffer|Uint8Array)=>Array.from(new Uint8Array(b),v=>v.toString(16).padStart(2,"0")).join("");
const random=()=>hex(crypto.getRandomValues(new Uint8Array(32)));
const sha=async(value:string)=>hex(await crypto.subtle.digest("SHA-256",encoder.encode(value)));
const accountName=/^[a-z0-9_]{3,24}$/;
const proofRE=/^[0-9a-f]{64}$/;
const now=()=>Math.floor(Date.now()/1000);

function reply(data:unknown,status=200,cookie?:string){
 const headers=new Headers({"Cache-Control":"private, no-store","X-Content-Type-Options":"nosniff"});
 if(cookie)headers.set("Set-Cookie",cookie);
 return Response.json(data,{status,headers});
}
function cookieName(url:URL){
 return url.protocol==="http:"&&["localhost","127.0.0.1","[::1]"].includes(url.hostname)?"pace_local":"__Host-pace";
}
function cookie(url:URL,token:string){
 const name=cookieName(url);
 return name+"="+token+"; Path=/; HttpOnly; SameSite=Lax; Max-Age="+(token?lifetime:0)+(name==="pace_local"?"":"; Secure");
}
async function digest(proof:string,salt:string){
 // Input is already a browser-side PBKDF2 result. Treat it as a password-equivalent.
 const key=await crypto.subtle.importKey("raw",encoder.encode(proof),"PBKDF2",false,["deriveBits"]);
 return hex(await crypto.subtle.deriveBits({name:"PBKDF2",hash:"SHA-256",salt:encoder.encode(salt),iterations:20000},key,256));
}
function equal(a:string,b:string){
 if(a.length!==b.length)return false;
 let different=0;
 for(let i=0;i<a.length;i++)different|=a.charCodeAt(i)^b.charCodeAt(i);
 return different===0;
}
async function readSession(r:Request,db:D1Database,url:URL){
 const prefix=cookieName(url)+"=";
 const raw=r.headers.get("cookie")?.split(";").map(s=>s.trim()).find(s=>s.startsWith(prefix))?.slice(prefix.length);
 if(!raw||!proofRE.test(raw))return null;
 const hash=await sha(raw);
 const member=await db.prepare("SELECT m.id,m.name FROM sessions s JOIN members m ON m.id=s.owner WHERE s.hash=? AND s.expiry>?").bind(hash,now()).first<Member>();
 return member?{member,hash}:null;
}
async function withinLimit(db:D1Database,subject:string,limit:number){
 const window=Math.floor(now()/900);
 const key=await sha("pace-auth/"+window+"/"+subject);
 const count=await db.prepare("INSERT INTO counters (bucket,hits,expiry) VALUES (?,1,?) ON CONFLICT(bucket) DO UPDATE SET hits=hits+1 RETURNING hits")
   .bind(key,(window+1)*900).first<number>("hits");
 return count!=null&&count<=limit;
}
async function authenticate(r:Request,db:D1Database,url:URL,create:boolean){
 if(Number(r.headers.get("Content-Length")||0)>2048)return reply({error:"input"},413);
 const data=await r.json().catch(()=>null) as {name?:unknown;proof?:unknown}|null;
 const name=typeof data?.name==="string"?data.name.trim().toLowerCase():"";
 const proof=typeof data?.proof==="string"?data.proof:"";
 if(!accountName.test(name)||!proofRE.test(proof))return reply({error:"input"},400);
 const ip=r.headers.get("CF-Connecting-IP")||"unknown";
 const allowed=await withinLimit(db,(create?"registration:":"login:")+ip,create?10:50);
 if(!allowed||(!create&&!await withinLimit(db,"user:"+name,12)))return reply({error:"slow"},429);
 const found=create?null:await db.prepare("SELECT id,name,digest,salt FROM members WHERE name=?").bind(name).first<PasswordRecord>();
 const salt=found?.salt??random();
 const computed=await digest(proof,salt);
 if(!create&&(!equal(computed,found?.digest??"0".repeat(64))||!found))return reply({error:"invalid"},401);
 const id=found?.id??crypto.randomUUID();
 if(create){
    const inserted=await db.prepare("INSERT OR IGNORE INTO members (id,name,salt,digest,registered) VALUES (?,?,?,?,?)").bind(id,name,salt,computed,now()).run();
    if(!inserted.meta.changes)return reply({error:"name"},409);
 }
 const token=random();
 await db.batch([
   db.prepare("DELETE FROM sessions WHERE hash IN (SELECT hash FROM sessions WHERE expiry<=? LIMIT 100)").bind(now()),
   db.prepare("DELETE FROM counters WHERE bucket IN (SELECT bucket FROM counters WHERE expiry<=? LIMIT 100)").bind(now()),
   db.prepare("INSERT INTO sessions (hash,owner,expiry) VALUES (?,?,?)").bind(await sha(token),id,now()+lifetime)
 ]);
 return reply({member:{id,name}},200,cookie(url,token));
}
export async function api(r:Request,db:D1Database){
 const url=new URL(r.url),path=url.pathname;
 // Only same-origin, non-simple browser requests. No cross-origin preflight grants.
 if(r.headers.get("X-Pace-Client")!=="1"||
    (r.headers.has("Sec-Fetch-Site")&&!["same-origin","none"].includes(r.headers.get("Sec-Fetch-Site")!))||
    (r.headers.has("Origin")&&r.headers.get("Origin")!==url.origin))return reply({error:"origin"},403);
 if(r.method!=="GET"&&!r.headers.get("Content-Type")?.toLowerCase().startsWith("application/json"))return reply({error:"json"},415);
 if(Number(r.headers.get("Content-Length")||0)>512000)return reply({error:"size"},413);
 try{
   if(r.method==="POST"&&(path==="/api/login"||path==="/api/register"))return await authenticate(r,db,url,path.endsWith("register"));
   const session=await readSession(r,db,url);
   if(path==="/api/session"&&r.method==="GET")return reply({member:session?.member??null});
   if(!session||r.headers.get("X-Pace-Account")!==session.member.id)return reply({error:"session"},401);
   if(path==="/api/logout"&&r.method==="POST"){
     await db.prepare("DELETE FROM sessions WHERE hash=?").bind(session.hash).run();
     return reply({member:null},200,cookie(url,""));
   }
   if(path==="/api/journal"){
     if(r.method==="GET")return await readJournal(db,session.member.id);
     if(r.method==="PUT")return await writeJournal(db,session.member.id,r);
   }
   return reply({error:"route"},404);
 }catch{
   return reply({error:"unavailable"},503);
 }
}
