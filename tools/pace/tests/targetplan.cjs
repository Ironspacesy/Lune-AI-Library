// node tests/targetplan.cjs — exercise filtering, targeted planning and rendered details.
const fs = require("node:fs"), assert = require("node:assert/strict"), ts = require("typescript");
const {createElement} = require("react"), {renderToStaticMarkup} = require("react-dom/server");
for (const extension of [".ts", ".tsx"]) {
 require.extensions[extension] = (mod,file) => mod._compile(ts.transpileModule(fs.readFileSync(file,"utf8"), {
    compilerOptions:{jsx:ts.JsxEmit.ReactJSX, target:ts.ScriptTarget.ES2022, module:ts.ModuleKind.CommonJS}
 }).outputText,file);
}
require.extensions[".css"] = () => {};
const {findMoves,generate,exercises,targetList,compatibleTargets,initial} = require("../app/fitness.ts");
const {regions,primary} = require("../app/muscles.ts");
const {PlanForm,PlanView} = require("../app/planner.tsx");
const {MoveDetail,Catalogue} = require("../app/widgets.tsx");
const today="2026-12-15", all=[0,1,2,3,4,5];
const render=(component,props)=>renderToStaticMarkup(createElement(component,props));
const plan=(groups,level,names,days=[1,4])=>generate(today,groups,days,level,3,names);
const plain=initial(today);
assert(!plain.targets);
assert(plain.slots.some(s=>s.moves.some(m=>m.id===33)));
assert.deepEqual(plan([3],1),plan([3],1,[]));
for (const g of all) for (const name of regions[g]) for (const level of [0,1,2]){
 const eligible=findMoves("",g,-1,level,name);
 assert(eligible.every(m=>m.level<=level && m.part===g && primary(m.id).includes(name)));
 if (level===2) assert(eligible.length>0,name);
 const p=plan([g],level,[name,name,"不存在的肌群"]);
 assert.deepEqual(p.targets,eligible.length?[name]:undefined);
 for(const slot of p.slots) {
   assert(slot.moves.length>0,name);
   for(const m of slot.moves){
     assert(exercises[m.id].level<=level && exercises[m.id].part===g);
     if(eligible.length) assert(primary(m.id).includes(name));
   }
 }
}
const focus=["肱二头肌","肱三头肌","前臂","三角肌前束","三角肌中束","三角肌后束"];
const mixed=plan([0,1,3],2,focus,[1]);
assert.deepEqual(mixed.targets,focus);
assert(focus.every(n=>targetList(mixed.slots[0].moves).includes(n)));
assert(mixed.slots[0].moves.some(m=>exercises[m.id].part===0));
for(const level of [0,1,2]) for(let n=1;n<=7;n++){
 const p=plan(all,level,regions.flat(),Array.from({length:n},(_,i)=>i));
 assert.deepEqual(p.targets,compatibleTargets(all,level,regions.flat()));
 for (const {moves} of p.slots){
   assert(moves.length>0 && moves.length<=15);
   assert.equal(new Set(moves.map(m=>m.id)).size,moves.length);
   assert(moves.every(m=>exercises[m.id].level<=level));
 }
 if (n>=3) assert(p.targets.every(t=>targetList(p.slots.flatMap(s=>s.moves)).includes(t)));
}
for (const term of ["前束","侧三角","后束","上胸","二头","三头","小臂","蝴蝶机","肩外旋"]) assert(findMoves(term).length>0,term);
assert(findMoves("蝴蝶机").some(m=>m.id===33));
assert(!findMoves("蝴蝶机",-1,-1,0).length);
assert(!findMoves("",1,-1,2,"三角肌前束").length);
const props={plan:mixed,today,logs:{}};
const form=render(PlanForm,props),week=render(PlanView,props);
assert(form.includes("细分肌群"));
for (const n of focus) assert(form.includes(n) && week.includes(n));
const detail=render(MoveDetail,{id:0});
for (const label of ["主练","辅助","胸大肌胸肋部","三角肌前束"]) assert(detail.includes(label));
const cards=render(Catalogue,{});
assert(cards.includes("三角肌后束") && cards.includes("/motions/33-b.svg"));
console.log("Targeted plans and exercise search passed for every region and equipment level.");
