import {regions} from "../app/muscles";
import { z } from "zod/v4";
import { exercises, initial, todayKey } from "../app/fitness";


const day = z.iso.date().refine(d=>d>="1900-01-01" && d<=todayKey());
const groups=z.array(z.int().min(0).max(5)).min(1).max(6).refine(a=>new Set(a).size===a.length);
const weight=z.number().min(0).max(2000);
const load=z.object({mode:z.enum(["direct","plates"]),bar:z.number().min(0).max(500),increment:z.number().min(.01).max(100)});
const detail=z.object({reps:z.int().min(1).max(999),kg:weight.optional(),load:load.optional()})
 .refine(s=>s.load?.mode!=="plates"||s.kg==null||s.kg>=s.load.bar);
const movement=z.object({id:z.int().min(0).max(exercises.length-1),sets:z.int().min(1).max(12),reps:z.int().min(1).max(999),details:z.array(detail).max(12).optional()});
const moves=z.array(movement).max(15).refine(a=>new Set(a.map(x=>x.id)).size===a.length);
const quick=z.object({id:z.int().min(0).max(exercises.length-1),reps:z.literal(0),sets:z.int().min(0).max(99),
 roughMinutes:z.int().min(1).max(1440).optional(),details:z.never().optional()});
const effort=z.enum(["light","normal","hard"]).optional();
const targetDay=z.iso.date().refine(k=>k>="1900-01-01"&&k<="2099-12-31");
const weekly=z.object({minutes:z.int().min(10).max(180).optional(),effort,targets:z.array(z.string().refine(v=>regions.some(g=>g.includes(v)))).max(50).optional(),start:day,level:z.int().min(0).max(2),groups,sets:z.int().min(1).max(5),slots:z.array(z.object({day:z.int().min(0).max(6),moves:moves.refine(ms=>ms.length>0)})).min(1).max(7).refine(a=>new Set(a.map(x=>x.day)).size===a.length)});
const plan=weekly.extend({
 pack:z.literal("lune").optional(),previousWeek:weekly.optional(),
 exceptions:z.record(targetDay,moves).optional(),lastChange:z.record(targetDay,moves.nullable()).optional()
}).refine(p=>!p.pack||(p.previousWeek&&p.slots.length===3&&p.slots[0].day===1&&p.slots[1].day===3&&[5,6].includes(p.slots[2].day)));
const entry=z.object({date:day,groups,effort,ended:z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/).optional(),
 minutes:z.int().min(0).max(1440),note:z.string().max(500),
 moves:z.union([moves,z.array(quick).max(15).refine(a=>new Set(a.map(x=>x.id)).size===a.length)])
});
const activityKey=z.string().regex(/^act-[0-9a-f-]{36}$/);
const basic={id:activityKey,date:day,seconds:z.int().min(1).max(172800),note:z.string().max(500)};
const activity=z.discriminatedUnion("kind",[
  z.object({...basic,kind:z.literal("mobility"),program:z.enum(["liftWarm","runWarm","runCool","upper","lower","full"])}),
  z.object({...basic,kind:z.literal("run"),mode:z.enum(["gps","indoor","manual"]),meters:z.int().min(1).max(500000),splits:z.array(z.number().positive().max(172800)).max(500)})
]);
const revision=z.int().nonnegative();
const walkKey=z.string().regex(/^walk-\d{4}-\d{2}-\d{2}$/).refine(k=>day.safeParse(k.slice(5)).success);
const schema=z.union([
 z.object({key:walkKey,revision,data:z.int().min(0).max(200000).nullable()}),
 z.object({key:z.literal("plan"),revision,data:plan}),
 z.object({key:day,revision,data:entry.nullable()}).refine(b=>!b.data||b.data.date===b.key),
 z.object({key:activityKey,revision,data:activity.nullable()}).refine(b=>!b.data||b.data.id===b.key)
]);
const json=(data:unknown,status=200)=>Response.json(data,{status,headers:{"Cache-Control":"private, no-store"}});
export async function readJournal(db:D1Database,user:string){


  let {results:rows}=await db.prepare("SELECT entry_key,body,revision FROM journal WHERE owner=?").bind(user).all<{entry_key:string,body:string,revision:number}>();
  if(!rows.some(x=>x.entry_key==="plan")){
    const data=JSON.stringify(initial(todayKey()));
    await db.prepare("INSERT OR IGNORE INTO journal(owner,entry_key,body) VALUES (?,'plan',?)").bind(user,data).run();
    const stored=await db.prepare("SELECT entry_key,body,revision FROM journal WHERE owner=? AND entry_key='plan'").bind(user).first<{entry_key:string,body:string,revision:number}>();
    if(stored)rows.push(stored);
  }
  const walks:Record<string,number>={},activities:unknown[]=[],logs:Record<string,unknown>={},versions:Record<string,number>={};
  let current;
  for(const row of rows){
    const data=JSON.parse(row.body);
    versions[row.entry_key]=row.revision;
    if(row.entry_key==="plan")current=data;
    else if(row.entry_key.startsWith("walk-")){
      if(typeof data==="number")walks[row.entry_key.slice(5)]=data;
    }
    else if(data&&row.entry_key.startsWith("act-"))activities.push(data);
    else if(data) logs[row.entry_key]=data;
  }
  return json({plan:current,logs,versions,activities,walks});
}
export async function writeJournal(db:D1Database,user:string,r:Request){
  if(!r.headers.get("content-type")?.startsWith("application/json") || r.headers.get("sec-fetch-site")==="cross-site")return json({error:"invalid"},403);
  const parsed=schema.safeParse(await r.json().catch(()=>null));
  if(!parsed.success)return json({error:"data"},400);
  const {key,revision,data}=parsed.data;
  const encoded=JSON.stringify(data);
  if(encoded.length>180000)return json({error:"too_large"},413);
  const result=revision===0
    ?await db.prepare("INSERT OR IGNORE INTO journal(owner,entry_key,body) VALUES (?,?,?)").bind(user,key,encoded).run()
    :await db.prepare("UPDATE journal SET body=?, revision=revision+1 WHERE owner=? AND entry_key=? AND revision=?").bind(encoded,user,key,revision).run();
  if(!result.meta.changes)return json({error:"conflict"},409);
  return json({revision:revision+1});
}
