const fs=require("node:fs"),ts=require("typescript"),assert=require("node:assert/strict");
for(const ext of [".ts",".tsx"]) require.extensions[ext]=(mod,file)=>mod._compile(ts.transpileModule(fs.readFileSync(file,"utf8"),{
  compilerOptions:{jsx:ts.JsxEmit.ReactJSX,target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}
}).outputText,file);
require.extensions[".css"]=()=>{};
const {projectBuddy,PlanBuddy}=require("../app/plan-buddy.tsx");
const {createElement}=require("react"),{renderToStaticMarkup}=require("react-dom/server");
const {lunePlan,withCore}=require("../app/lune.ts");
const {step,shift,wd}=require("../app/fitness.ts");
const {buddyPower}=require("../app/buddy.ts");
const today="2026-12-17",next=shift(today,7);
const plan={start:today,level:2,sets:4,groups:[0],slots:[{day:wd(today),moves:[step(0,4)]}]};
const props={today,plan,logs:{},activities:[],walks:{[today]:8500}};
const weekly=projectBuddy(props);
assert.deepEqual(weekly.before,buddyPower(today,{},[],props.walks));
assert.equal(weekly.right,"跟练 3 次");
assert(weekly.after.power[0]>weekly.before.power[0]);
assert.equal(projectBuddy(props,"follow",true).before.power[4],0);
const rest=projectBuddy(props,"rest");
assert.deepEqual(weekly.after,rest.before);
assert(rest.after.power[0]<rest.before.power[0]);
const repeat=projectBuddy(props,"repeat");
assert.deepEqual(repeat.before,weekly.after);
assert(repeat.after.fatigued.includes(0));

// Today's recorded leg session cannot be replaced by a simulated chest session.
// Next week's rest override and one-time core session must both take priority.
const actual={date:today,moves:[step(7,4)],groups:[4],minutes:35,note:"fixture"};
const once=shift(today,1);
const edited={...props,plan:{...plan,exceptions:{[next]:[],[once]:[step(8,2)]}},logs:{[today]:actual}};
const snapshot=structuredClone(edited);
const single=projectBuddy({...edited,once});
assert.deepEqual(single.before,buddyPower(once,edited.logs,[],edited.walks));
assert.equal(single.after.power[0],0);
assert(single.after.power[5]>0);
assert.equal(projectBuddy(edited).right,"跟练 2 次");
assert.equal(projectBuddy({...edited,once:today}),null);
assert.equal(projectBuddy({...edited,once:next}),null);
assert.equal(projectBuddy({...edited,once:shift(today,-1)}),null);
assert.equal(projectBuddy({...edited,plan:{...plan,slots:[]}}),null);
for(const mode of ["follow","rest","repeat"])projectBuddy(edited,mode);
assert.deepEqual(edited,snapshot);
const pack=lunePlan(plan,today),lune={...props,plan:pack};
const without=projectBuddy(lune);
assert.equal(without.right,"跟练 9 次");
assert.deepEqual(without.after.fatigued,[]);
const core={...pack,slots:pack.slots.map((s,i)=>i?s:{...s,moves:withCore(s.moves)})};
assert(projectBuddy({...lune,plan:core}).after.power[5]>without.after.power[5]);
const ui=renderToStaticMarkup(createElement(PlanBuddy,lune));
assert.equal((ui.match(/role="img"/g)||[]).length,2);
for(const label of ["小骨试练","不计入打卡","跟练 3 周","再歇 10 天","连练同一套","从零看"])assert(ui.includes(label));
console.log("Plan buddy: schedule overrides, daily previews, rest, fatigue, step boosts and data isolation passed.");
