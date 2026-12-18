"use client";
import {useEffect,useState,useRef,type FormEvent} from "react";
import {ChevronLeft,Dumbbell,Eye,EyeOff,LockKeyhole,UserRound,LoaderCircle} from "lucide-react";
import {request,proofFor,type Member,setStorageFor,clearDrafts} from "./session";
import {Catalogue,MoveDetail} from "./widgets";
import PACE from "./pace";
import {type Slot,todayKey,initial} from "./fitness";
import {readiness} from "./readiness";
import {LuneSheet} from "./lune-ui";
import {Demo} from "./demo";
import "./account.css";

const notices:Record<string,string>={
 invalid:"用户名或密码不正确，请重试。",name:"这个用户名已被使用，试试另一个。",slow:"尝试次数较多，请过 15 分钟再试。",
 input:"请检查你的用户名和密码。",origin:"请在 PACE 原始网址打开并登录。",unavailable:"暂时无法连接，请稍后重试。"
};
function markChanged(){try{localStorage.setItem("pace:account-change",crypto.randomUUID())}catch{}}
function Brand(){return <div className="brand"><svg viewBox="0 0 48 32" aria-hidden><path fill="currentColor" d="M0 30L15 2h8L8 30zm12 0L27 2h8L20 30zm12 0L39 2h8L32 30z"/></svg>PACE</div>}

function PublicCatalogue({loggedIn,map}:{loggedIn:boolean,map:boolean}){
 const [id,open]=useState<number|null>(null);
 return <main className="guest-moves">
   <header><a href="#login"><ChevronLeft size={20}/>{loggedIn?"回到训练":"返回登录"}</a><Brand/></header>
   <h1>动作库</h1>
   <Catalogue open={open} showMap={map}/>
   {id!==null&&<MoveDetail id={id} close={()=>open(null)}/>}
 </main>
}

export default function AccountApp(){
 const [browse,showMoves]=useState("");
 const [choice,hold]=useState<Slot[]|undefined>();
 function dismissPack(){
   hold(undefined);
   if(location.hash==="#lune"){window.history.replaceState(null,"",location.pathname+location.search);showMoves("")}
 }
 useEffect(()=>{
    function route(){showMoves(["#moves","#muscles","#buddy","#lune"].includes(location.hash)?location.hash:"")}
    route();window.addEventListener("hashchange",route);
    return ()=>window.removeEventListener("hashchange",route);
 },[]);
 const [member,set]=useState<Member|null>(null),[loading,busy]=useState(true),[error,warn]=useState("");
 const active=useRef<Member|null>(null),version=useRef(0);
 const [signup,create]=useState(false),[show,reveal]=useState(false),[pending,wait]=useState(false);
 const [name,rename]=useState(""),[password,change]=useState(""),[repeat,check]=useState("");
 function switchTo(m:Member|null){
   version.current++;
   active.current=m;setStorageFor(m?.id??"");set(m);busy(false);warn("");change("");check("");reveal(false);create(false);
 }
 async function sync(){
   const v=++version.current;
   try{
     const r=await request("session");
     if(!r.ok)throw Error();
     const {member}=await r.json() as {member:Member|null};
     if(v!==version.current)return;
     if(active.current&&member?.id!==active.current.id){switchTo(null);warn("账号状态已改变，请重新登录。");return}
     if(member||active.current)switchTo(member);
     busy(false);
   }catch{if(v===version.current&&!active.current){busy(false);warn(notices.unavailable)}}
 }
 useEffect(()=>{
    sync();
    function invalidate(){switchTo(null);warn("登录状态已失效，请重新登录。")}
    function storage(e:StorageEvent){if(e.key==="pace:account-change"&&active.current)invalidate()}
    function resume(){if(!document.hidden&&active.current)sync()}
    const timer=setInterval(resume,120000);
    window.addEventListener("storage",storage);
    window.addEventListener("pace-expired",invalidate);
    window.addEventListener("pageshow",resume);
    document.addEventListener("visibilitychange",resume);
    return()=>{++version.current;clearInterval(timer);window.removeEventListener("storage",storage);window.removeEventListener("pace-expired",invalidate);window.removeEventListener("pageshow",resume);document.removeEventListener("visibilitychange",resume)};
 },[]);
 async function signin(e:FormEvent){
   e.preventDefault();
   if(pending)return;
   const account=name.trim().toLowerCase();
   if(!/^[a-z0-9_]{3,24}$/.test(account))return warn("用户名限 3–24 位，可用英文字母、数字和下划线。");
   if(password.length<12||password.length>128||!password.trim())return warn("请输入 12–128 位密码。");
   if(signup&&repeat!==password)return warn("两次输入的密码不一致。");
   if(!window.isSecureContext||!crypto.subtle)return warn("请通过 HTTPS 打开 PACE。");
   ++version.current;wait(true);warn("");
   try{
      const proof=await proofFor(account,password);
      const r=await request(signup?"register":"login",undefined,{name:account,proof});
      const data=await r.json() as {member?:Member,error?:string};
      if(!r.ok||!data.member)return warn(notices[data.error??""]??notices.unavailable);
      const confirm=await request("session");
      if(!confirm.ok||(await confirm.json() as {member:Member|null}).member?.id!==data.member.id)return warn("登录会话未保存，请允许本站使用 Cookie 后重新登录。");
      switchTo(data.member);rename("");markChanged();
   }catch{warn(notices.unavailable)}finally{wait(false)}
 }
 async function signout(){
   const current=active.current;
   if(!current)return;
   ++version.current;
   const result=await request("logout",current,{});
   if(!result.ok)throw Error();
   clearDrafts(current.id);switchTo(null);markChanged();
 }
 if(browse==="#buddy")return <Demo loggedIn={!!member}/>;
 if(browse&&browse!=="#lune")return <PublicCatalogue key={browse} loggedIn={!!member} map={browse==="#muscles"}/>;
 if(member)return <PACE requestPack={browse==="#lune"||!!choice} {...{choice,dismissPack}} key={member.id} member={member} logout={signout}/>;
 const today=todayKey();
 return <main className="account-screen">
  {!loading&&browse==="#lune"&&<LuneSheet today={today} plan={initial(today)} logs={{}} states={readiness({})}
    activities={[]} walks={{}} pending={false} close={dismissPack} login={slots=>{hold(slots);location.hash="#login"}}/>}
  <section className="account-frame">
    <div className="signin-art"><Brand/><div><strong>训练日志</strong><p>力量训练　·　跑步　·　恢复</p></div></div>
    {loading?<div className="auth-form"><LoaderCircle className="waiting" aria-label="加载账号"/></div>:
     <form className="auth-form" onSubmit={signin}>
       <div className="auth-head"><h1>{signup?"创建账号":"登录 PACE"}</h1>
       <button type="button" disabled={pending} onClick={()=>{create(!signup);change("");check("");warn("");reveal(false)}}>{signup?"返回登录":"注册账号"}</button></div>
       {choice&&<p className="auth-hint">已保留本次 Lune 预览，登录后再确认导入。<button className="green" type="button" onClick={dismissPack}>取消</button></p>}
       <label htmlFor="username">用户名</label>
       <div className="auth-field"><UserRound/><input id="username" name="username" placeholder={signup?"3–24 位字母、数字或下划线":"输入用户名"} value={name} onChange={e=>rename(e.target.value)} autoComplete="username" autoCapitalize="none" spellCheck={false} maxLength={24} required/></div>
       <label htmlFor="password">密码</label>
       <div className="auth-field"><LockKeyhole/><input id="password" type={show?"text":"password"} value={password} name="password" onChange={e=>change(e.target.value)} autoComplete={signup?"new-password":"current-password"} maxLength={128} placeholder={signup?"至少 12 位，建议使用独立密码":"输入密码"} required/><button type="button" aria-label={show?"隐藏密码":"显示密码"} onClick={()=>reveal(!show)}>{show?<EyeOff/>:<Eye/>}</button></div>
       {signup&&<><label htmlFor="again">确认密码</label><div className="auth-field"><LockKeyhole/><input id="again" type={show?"text":"password"} value={repeat} onChange={e=>check(e.target.value)} autoComplete="new-password" placeholder="再次输入密码" maxLength={128} required/></div></>}
       {error&&<p className="warn" role="alert">{error}</p>}
       <button disabled={pending} className="btn primary full signin-submit">{pending?<LoaderCircle className="waiting"/>:null}{pending?"正在验证…":signup?"创建账号并登录":"登录"}</button>
       <p className="auth-hint">{signup?"无需邮箱。请妥善保存密码，暂不支持找回。":"首次使用公开版，请先注册。私人版记录不会自动迁入。"}</p>
       <div className="guest-links"><a className="guest-link" href="#lune">Lune 三练计划</a><a className="guest-link" href="#buddy">认识小骨 · 恢复图</a><a className="guest-link" href="#moves"><Dumbbell size={17}/>先看动作库</a></div>
       <details><summary>数据和隐私</summary><p>训练记录和手动确认的每日步数按账号保存在 Cloudflare 数据库。登录凭据通过 HTTPS 传输，登录状态最长保留 14 天。跑步只同步汇总和分段，不保存 GPS 路线。未完成训练保留在当前浏览器，退出后清除本机草稿。请勿在笔记中填写敏感个人信息。</p></details>
     </form>}
  </section>
 </main>
}
