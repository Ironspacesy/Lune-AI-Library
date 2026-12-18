// node tests/body-status.cjs
const fs=require("node:fs"), ts=require("typescript"), assert=require("node:assert/strict");
const {createElement}=require("react"), {renderToStaticMarkup}=require("react-dom/server");
for(const ext of [".ts",".tsx"])require.extensions[ext]=(mod,file)=>mod._compile(ts.transpileModule(fs.readFileSync(file,"utf8"),{
  compilerOptions:{jsx:ts.JsxEmit.ReactJSX,target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}
}).outputText,file);
require.extensions[".css"]=()=>{};
const {readiness,waiting,intervalFor}=require("../app/readiness");
const {regions}=require("../app/muscles");
const {step,shift,duration,initial,wd}=require("../app/fitness");
const {buddyPower}=require("../app/buddy");
const {Demo}=require("../app/demo");
const {PlanForm}=require("../app/planner");
const {scheduleIssues,recoveryIssues,workload}=require("../app/plan-check");
const {readStepLink}=require("../app/walk");
const {lastSessions}=require("../app/loads");
const {muscleRows}=require("../app/focus-detail");
const {muscleHighlights}=require("../app/coach");
const {BuddyArt}=require("../app/buddy-art");
const {MoveRow}=require("../app/widgets");
const today="2026-12-16",prior=shift(today,-1);
const end=Date.parse(prior+"T18:30:00+08:00");
const leg={date:prior,groups:[4],moves:[step(7,3)],ended:"18:30",effort:"hard",minutes:20,note:""};
const logs={[prior]:leg};
const stage=(h,records=logs)=>readiness(records,end+h*3600000);
assert.deepEqual(regions.flat().sort(),Object.keys(readiness({})).sort());
for(const n of regions.flat()){
  const [min,max]=intervalFor(n);
  assert.ok(min<max && intervalFor(n,"hard")[1]>=max && intervalFor(n,"light")[1]<=max);
  assert.equal(readiness({})[n].color,"gray");
}
assert.equal(stage(24).股四头肌.color,"red");
assert.equal(stage(48).股四头肌.color,"yellow");
assert.equal(stage(72).股四头肌.color,"green");
assert.equal(stage(24).股四头肌.remaining,48);
assert.equal(stage(8).臀大肌.kind,"main");
assert.equal(stage(8).竖脊肌.kind,"assist");
assert.equal(stage(8).腘绳肌.color,"gray");
const vague=stage(24,{[prior]:{...leg,moves:[],ended:undefined}});
assert.equal(vague.小腿肌群.kind,"group");
assert(vague.小腿肌群.estimated && !vague.小腿肌群.sets);
assert.equal(vague.小腿肌群.elapsed,30.5);
const quick={...leg,ended:"15:30",date:today,groups:[4],moves:[{id:9,reps:0,sets:0}],effort:"light"};
assert.equal(stage(26,{...logs,[today]:quick}).股四头肌.date,prior);
assert.equal(stage(26,{[today]:quick}).股四头肌.sets,undefined);
assert.equal(waiting(stage(26),1).股四头肌,22);
assert(muscleHighlights(muscleRows(quick.moves)).main.includes("股四头肌"));
assert.doesNotMatch(renderToStaticMarkup(createElement(MoveRow,{m:quick.moves[0]})),/0 组/);
assert.deepEqual(lastSessions({[today]:quick},shift(today,1)),{});
const score=(days,walks={},activities=[])=>buddyPower(shift(prior,days),logs,activities,walks).power[4];
assert(score(0)>0 && score(3)===score(0) && score(4)<score(3) && score(41)>0 && score(42)===0);
const later=shift(prior,18);
const run=[{date:later,kind:"run",meters:4000}];
assert(score(18,{[later]:8000})>score(18));
assert.equal(score(18,{[later]:8000},run),score(18,{},run));
assert(buddyPower(today,{[today]:quick},[],{}).power[4]>0);
const render=(fn,p)=>renderToStaticMarkup(createElement(fn,p));
const skeleton=render(BuddyArt,{power:Array(6).fill(0)});
for(let i=0;i<6;i++){
 const power=Array.from({length:6},(_,j)=>Number(i===j));
 assert.notEqual(render(BuddyArt,{power}),skeleton);
}
const plan={...initial(today),effort:"hard",sets:5,minutes:10,slots:[{day:6,moves:[step(7,6)]},{day:0,moves:[step(7)]}]};
assert(scheduleIssues(plan).some(t=>t.includes("周日到周一")));
assert(workload([step(7,8)],10,"light").length>=2);
assert.equal(duration([{id:15,sets:2,reps:30}]),10);
assert(recoveryIssues({...plan,slots:[{day:wd(today),moves:[step(7)]}]},today,stage(24),[today]).length===1);
assert.match(render(PlanForm,{today,plan,logs,states:stage(24),seed:["股四头肌"]}),/超出/);
assert.match(render(Demo,{loggedIn:false}),/认识小骨/);
assert.deepEqual(readStepLink("#steps="+today+",0",today),{date:today,value:0});
assert.equal(readStepLink("#steps=2026-12-17,5012",today),undefined);
assert.equal(readStepLink("#steps="+today+",300000",today),undefined);
console.log("Recovery windows, assisted loads, rough logs, buddy aging / travel, planning feedback and shortcut import passed.");
