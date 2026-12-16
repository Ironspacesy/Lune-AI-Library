const fs=require("node:fs"), assert=require("node:assert/strict"), ts=require("typescript");
require.extensions[".ts"]=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,"utf8"),{
  compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}
}).outputText,f);
const {budgetPlan}=require("../app/budget");
const {duration,exercises,compatibleTargets,targetList,groupList}=require("../app/fitness");
const {regions}=require("../app/muscles");
const all=[0,1,2,3,4,5], monday="2026-12-14";
const make=(groups,targets=[],minutes=45,days=[0],mode="normal",avoid={})=>
  budgetPlan(monday,groups,days,2,3,targets,minutes,mode,avoid);
const covered=p=>targetList(p.slots.flatMap(s=>s.moves));
const count=p=>p.slots.reduce((n,s)=>n+s.moves.length,0);

// Compound exercises cover both targets in one movement, even on a short day.
const squat=["股四头肌","臀大肌"], quadChest=[...squat,"胸大肌胸肋部"];
const short=make([4],squat,12);
assert.equal(count(short),1);
assert(squat.every(n=>covered(short).includes(n)));
const urgent=make([4,0],quadChest,12,[0,2],"normal",{"股四头肌":36,"臀大肌":36});
assert.deepEqual(groupList(urgent.slots[0].moves),[0]);
assert.deepEqual(groupList(urgent.slots[1].moves),[4]);
const recovery=make([4],[],12,[0],"normal",{"股四头肌":36,"臀大肌":36});
assert(!covered(recovery).some(n=>squat.includes(n)));

// The following Monday is adjacent to Sunday regardless of day selection order.
const boundary=make([0,4],quadChest,60,[6,0]);
const [sun,mon]=boundary.slots.map(s=>targetList(s.moves));
assert(!sun.some(n=>mon.includes(n)));
assert(quadChest.every(n=>covered(boundary).includes(n)));

// Optional volume grows with time/intensity, without changing requested sets.
assert(count(make([0,4],[],12,[0,2]))<count(make([0,4],[],60,[0,2])));
const volumes=["light","normal","hard"].map(i=>count(make(all,[],100,[0,3],i)));
assert(volumes[0]<volumes[1]&&volumes[1]<volumes[2]);
const infeasible=make(all,[],10);
assert.equal(count(infeasible),all.length);
assert(duration(infeasible.slots[0].moves)>10);
const two=make([0,1,4],["肱二头肌","肱三头肌",...squat],30,[0,3]);
assert(two.slots.every(s=>duration(s.moves)<=30));
assert(two.targets.every(n=>covered(two).includes(n)));

// Keep required targets in the plan even if the caller needs to warn that
// they cannot all fit. Equipment-incompatible targets are reported separately.
for(const level of [0,1,2])for(let n=1;n<=7;n++){
  const days=Array.from({length:n},(_,i)=>i), targets=regions.flat();
  const p=budgetPlan(monday,all,days,level,3,targets,30,"normal");
  assert.deepEqual(p.targets,compatibleTargets(all,level,targets));
  assert.deepEqual(p.slots.map(s=>s.day),days);
  assert.deepEqual(groupList(p.slots.flatMap(s=>s.moves)).sort(),all);
  for(const {moves} of p.slots){
    assert(moves.length>0&&moves.length<=15);
    assert.equal(new Set(moves.map(m=>m.id)).size,moves.length);
    assert(moves.every(m=>exercises[m.id].level<=level&&m.sets===3));
  }
  if(n>1)assert(p.targets.every(name=>covered(p).includes(name)));
  if(n===1&&level===2)assert(p.targets.some(name=>!covered(p).includes(name)));
}
console.log("Training budgets, compound coverage, recovery-aware scheduling and equipment checks passed.");
