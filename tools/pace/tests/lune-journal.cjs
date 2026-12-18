// Exercise the same read, validation, optimistic revision and write paths as D1.
// The database and the account exist only in memory for this test.
const fs = require("node:fs");
const path = require("node:path");
const {DatabaseSync} = require("node:sqlite");
const assert = require("node:assert/strict");
const ts = require("typescript");
require.extensions[".ts"] = (mod, file) => mod._compile(ts.transpileModule(
  fs.readFileSync(file, "utf8"),
  {compilerOptions:{module:ts.ModuleKind.CommonJS, target:ts.ScriptTarget.ES2022}}
).outputText, file);
const {readJournal, writeJournal} = require("../worker/journal");
const {slotFor, step} = require("../app/fitness");
const {lastSessions} = require("../app/loads");
const {changeDates, undoDates} = require("../app/calendar-plan");
const {lunePlan, restoreWeek} = require("../app/lune");

const sql = new DatabaseSync(":memory:");
const dir = path.resolve(__dirname, "../migrations");
for (const name of fs.readdirSync(dir).filter(n=>n.endsWith(".sql")).sort())
  sql.exec(fs.readFileSync(path.join(dir, name), "utf8"));
const owner = "lune-fixture";
sql.prepare("INSERT INTO members (id,name,salt,digest,registered) VALUES (?,?,?,?,?)")
  .run(owner, owner, "", "", 0);
const db = {prepare(text) {
  const stmt = sql.prepare(text);
  return {bind: (...args) => ({
    first: () => stmt.get(...args),
    all: () => ({results:stmt.all(...args)}),
    run: () => ({meta:stmt.run(...args)})
  })};
}};
const read = async () => (await readJournal(db,owner)).json();
const unrelated = () => sql.prepare("SELECT * FROM journal WHERE entry_key <> 'plan' ORDER BY entry_key").all();
async function save(key,data,revision=0,status=200) {
  const res = await writeJournal(db,owner,new Request("https://pace.test/api/journal", {
    method:"PUT", headers:{"Content-Type":"application/json"},
    body:JSON.stringify({key,data,revision})
  }));
  assert.equal(res.status,status);
  if(status===200) assert.equal((await res.json()).revision,revision+1);
}

async function test() {
  const today="2024-03-11", prior="2024-03-08", tue="2024-03-12", thu="2024-03-14";
  const weekly = {
    start:"2024-02-01", sets:3, level:1, minutes:35, effort:"light", groups:[1,4],
    targets:["肱二头肌"], slots:[{day:1,moves:[step(2,3)]},{day:4,moves:[step(7,3)]}]
  };
  const old = changeDates({...weekly,exceptions:{[tue]:[step(8)]}},{[tue]:[],[thu]:[step(15)]});
  await save("plan",old);
  const set={reps:6,kg:45,load:{mode:"plates",bar:20,increment:2.5}};
  await save(prior,{date:prior,note:"旧训练",minutes:49,groups:[0],moves:[{...step(39,1),details:[set]}]});
  await save("walk-"+prior,12911);
  for(const event of [
    {kind:"mobility",program:"liftWarm",seconds:360},
    {kind:"run",mode:"gps",seconds:590,meters:2000,splits:[290,300]}
  ]){
    const id="act-"+crypto.randomUUID();
    await save(id,{id,date:prior,note:"",...event});
  }
  const before=await read(), untouched=unrelated();
  assert.deepEqual(before.plan,old);
  const imported=lunePlan(before.plan,today);
  assert.deepEqual(before.plan,old,"preview must be pure");
  await save("plan",{...imported,previousWeek:{...weekly,slots:[]}},before.versions.plan,400);
  assert.deepEqual(await read(),before);
  await save("plan",imported,before.versions.plan);
  await save("plan",old,before.versions.plan,409);
  const active=await read();
  assert.equal(active.plan.pack,"lune");
  assert.deepEqual(active.plan.previousWeek,weekly);
  assert.deepEqual(active.plan.slots.map(s=>s.day),[1,3,5]);
  assert.deepEqual(active.plan.exceptions,old.exceptions);
  assert.deepEqual(active.plan.lastChange,old.lastChange);
  assert.deepEqual(slotFor(active.plan,prior),slotFor(old,prior));
  assert.equal(slotFor(active.plan,"2024-01-30"),undefined);
  assert.equal(slotFor(active.plan,tue),undefined);
  assert.deepEqual(slotFor(active.plan,thu).moves,[step(15)]);
  assert.deepEqual(slotFor(undoDates(active.plan),tue).moves,[step(8)]);
  assert.deepEqual(unrelated(),untouched);
  assert.deepEqual(lastSessions(active.logs,today)[39].sets,[set]);

  // Re-import and a subsequent one-date edit must not overwrite the original
  // weekly backup. A restore from a stale tab must not erase the newer edit.
  const sunday=lunePlan(active.plan,today,6);
  await save("plan",sunday,active.versions.plan);
  const switched=await read();
  assert.deepEqual(switched.plan.previousWeek,weekly);
  assert.deepEqual(switched.plan.slots.map(s=>s.day),[1,3,6]);
  const patch={"2024-03-13":[step(16,2)]};
  await save("plan",changeDates(switched.plan,patch),switched.versions.plan);
  await save("plan",restoreWeek(switched.plan),switched.versions.plan,409);
  const latest=await read();
  assert.deepEqual(latest.plan,changeDates(switched.plan,patch));
  await save("plan",restoreWeek(latest.plan),latest.versions.plan);
  const restored=await read();
  assert.deepEqual(restored.plan,changeDates(old,patch));
  assert.deepEqual(unrelated(),untouched);
  assert.deepEqual(restored.logs,before.logs);
  assert.deepEqual(restored.walks,before.walks);
  assert.deepEqual(restored.activities,before.activities);
  console.log("Lune import, weekend changes, revision conflicts and restore preserved prior records and individual dates.");
}
test().catch(err=>{console.error(err);process.exitCode=1}).finally(()=>sql.close());
