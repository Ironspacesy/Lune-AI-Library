const fs=require("node:fs"),ts=require("typescript"),assert=require("node:assert/strict");
for(const ext of [".ts",".tsx"])require.extensions[ext]=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,"utf8"),{
 compilerOptions:{jsx:ts.JsxEmit.ReactJSX, target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}
}).outputText,f);
require.extensions[".css"]=()=>{};
const {createElement}=require("react"),{renderToStaticMarkup}=require("react-dom/server");
const {initial,shift,step,targetList,groupList,duration,slotFor,exercises,findMoves}=require("../app/fitness");
const {lunePlan,restoreWeek,editSlot,setWeekend,withCore,coreIds,coolFor,packName,sessionIndex}=require("../app/lune");
const {LuneSheet,BeforeLift}=require("../app/lune-ui.tsx");
const {PlanForm,SlotEditor,PlanView}=require("../app/planner.tsx");
const {RecordForm}=require("../app/records.tsx");
const {readiness}=require("../app/readiness");
const {projectBuddy}=require("../app/plan-buddy.tsx");
const {changeDates}=require("../app/calendar-plan");
const today="2026-12-15",tomorrow=shift(today,1),yesterday=shift(today,-1);
const original=changeDates(initial(yesterday),{[tomorrow]:[step(0)]});
const copy=structuredClone(original);
const plan=lunePlan(original,today);
assert.deepEqual(plan.slots.map(s=>s.day),[1,3,5]);
assert.deepEqual(plan.slots.map(s=>s.moves.map(m=>m.id)),[
 [39,0,34,33,48,47],[62,6,19,18,78,5,76],[100,90,102,7,107,4]
]);
assert.deepEqual(slotFor(plan,yesterday),slotFor(original,yesterday));
assert.deepEqual(slotFor(plan,tomorrow),slotFor(original,tomorrow));
assert.deepEqual(restoreWeek(plan),copy);
assert.deepEqual(setWeekend(plan,6).slots.map(s=>s.day),[1,3,6]);
assert.equal(setWeekend(plan,6).slots[2].moves,plan.slots[2].moves);
assert.equal(lunePlan(plan,shift(today,10),6).start,today);
assert.deepEqual(plan.slots.map(s=>coolFor(s.moves)),["upper","upper","full"]);
const shoulders=targetList(plan.slots[1].moves);
for(const area of ["前束","中束","后束"])assert(shoulders.includes("三角肌"+area));
assert(findMoves("负重踮脚").some(m=>m.id===107));
assert.deepEqual(coreIds,[8,16,117,17]);
for(const [i,slot] of plan.slots.entries()){
 const {moves}=slot;
 assert.equal(sessionIndex(moves),i);
 const added=withCore(moves);
 assert.equal(added.length,moves.length+4);
 assert.equal(withCore(added),added);
 assert(added.every(m=>m.reps>0&&m.sets>0&&m.sets<=4));
 assert.deepEqual(added.slice(-4).map(m=>m.sets),[2,2,2,2]);
 for(const list of [moves,added,withCore(moves.map(m=>({...m,sets:4})))]){
  const time=duration(list,plan.pack);
  assert(time>=60&&time<=90,"unrealistic session length "+time);
 }
 const changed=editSlot(plan,i,added);
 assert(changed.groups.includes(5));
 assert(!plan.groups.includes(5));
 assert.deepEqual(restoreWeek(changed),copy);
 const preview=projectBuddy({today,plan,logs:{},focusDay:slot.day},"repeat");
 assert.deepEqual(preview.after.fatigued,[...groupList(moves)].sort());
}
const prior={id:8,reps:52,sets:4,details:[{reps:52}]};
assert.equal(withCore([prior])[0],prior);
assert.equal(withCore([prior]).length,4);
assert.equal(withCore(Array.from({length:12},(_,i)=>step(20+i))),null);
assert.deepEqual(withCore([],true),coreIds.map(id=>({id,reps:0,sets:0})));
const props={today,logs:{},activities:[],walks:{},states:readiness({}),plan:original,pending:false};
const html=(c,options={})=>renderToStaticMarkup(createElement(c,{...props,...options}));
const guest=html(LuneSheet,{login(){throw Error("unexpected navigation")}});
for(const text of [packName,"登录后导入","小骨试练","热身","拉伸","核心大礼包","换成绳索面拉","换成辅助引体向上",...plan.slots.flatMap(s=>s.moves.map(m=>exercises[m.id].name))])assert(guest.includes(text),text);
const save=()=>{throw Error("unexpected mutation")};
assert(html(LuneSheet,{save}).includes("导入每周计划"));
assert(html(LuneSheet,{plan,save}).includes("恢复导入前的周计划"));
assert(html(BeforeLift,{moves:plan.slots[0].moves}).includes("开始热身"));
assert(html(PlanView,{lune(){}}).includes(packName));
assert(html(PlanForm,{lune(){}}).includes(packName));
assert(html(SlotEditor,{plan,day:1}).includes("小骨试练"));
assert(html(SlotEditor,{plan,day:0,once:shift(today,6)}).includes("核心大礼包"));
assert(html(RecordForm,{entry:{date:today,moves:[],groups:[],minutes:0,note:""},mode:"quick"}).includes("核心大礼包"));
assert.deepEqual(original,copy);
console.log("Lune template, realistic timing, shoulder coverage, core and fatigue, guest preview, editors and import safety passed.");
