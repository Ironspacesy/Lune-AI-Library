// node tests/buddy-progress.cjs
const fs=require("node:fs"), ts=require("typescript"), assert=require("node:assert/strict");
require.extensions[".ts"]=(mod,file)=>mod._compile(ts.transpileModule(fs.readFileSync(file,"utf8"),{
  compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}
}).outputText,file);
const {buddyPower}=require("../app/buddy");
const {shift,step,groupList}=require("../app/fitness");
const date=n=>shift("2026-12-01",n);
function entry(n,ids=[0],extra={}){
 const moves=ids.map(id=>step(id,4));
 return {[date(n)]:{date:date(n),ended:"12:00",groups:groupList(moves),minutes:30,note:"",moves,...extra}};
}
const sessions=(...days)=>Object.assign({},...days.map(d=>entry(d)));
const score=(day,logs,walks={},activities=[])=>buddyPower(date(day),logs,activities,walks);
const logs=sessions(0,7,14),original=JSON.stringify(logs);
const first=score(0,logs),second=score(7,logs),third=score(14,logs);
assert.deepEqual(first,score(0,sessions(0))); // Future training is never a real reward.
assert(first.power[0]>.35 && second.power[0]>first.power[0] && second.power[0]<third.power[0]);
assert.equal(third.power[0],1);
assert.deepEqual(third.fatigued,[]);
assert.equal(third.power[4],0);
assert.deepEqual(score(17,logs).power,third.power);
assert(score(21,logs).power[0]<.7 && score(24,logs).power[0]<.45);
assert.deepEqual(score(56,logs).power,[0,0,0,0,0,0]);
assert.equal(JSON.stringify(logs),original);
const crowded=sessions(0,1,2);
assert.deepEqual(score(2,crowded).fatigued,[0]);
assert.equal(score(2,crowded).power[0],first.power[0]);
assert.deepEqual(score(4,crowded).fatigued,[]);
assert(score(4,{...crowded,...entry(4)}).power[0]>first.power[0]);
assert.deepEqual(score(1,{...entry(0,[2]),...entry(1,[4])}).fatigued,[]); // biceps vs triceps
assert.deepEqual(score(1,{...entry(0,[0]),...entry(1,[4,6])}).fatigued,[]); // previous assistance only
const easy=score(1,{...entry(0),...entry(1,[0],{effort:"light"})});
assert.deepEqual(easy.fatigued,[]);
assert.equal(easy.power[0],first.power[0]);
assert.deepEqual(score(1,{...entry(0,[],{groups:[0]}),...entry(1)}).fatigued,[0]);
assert.deepEqual(score(2,{...entry(0),...entry(2,[0],{ended:"11:59"})}).fatigued,[0]);
assert.deepEqual(score(2,sessions(0,2)).fatigued,[]);
assert.deepEqual(score(2,{...entry(0,[0],{effort:"hard"}),...entry(2)}).fatigued,[0]);
const trip=Object.fromEntries(Array.from({length:10},(_,i)=>[date(15+i),8000]));
const runs=Object.keys(trip).map(d=>({date:d,kind:"run",meters:4000}));
const walk=score(24,logs,trip);
assert(walk.travel && walk.power[0]>score(24,logs).power[0] && walk.power[4]>0);
assert.deepEqual(walk,score(24,logs,trip,runs));
assert.deepEqual(walk,score(24,logs,{},runs));
assert.deepEqual(walk.fatigued,[]);
console.log("Buddy progression: split, peak, aging, fatigue, recovery, travel and replay passed.");
