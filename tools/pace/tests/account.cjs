// Node 22.13+. Run the actual Worker handlers with the repository migrations in RAM.
const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");
const {DatabaseSync} = require("node:sqlite");
const ts = require("typescript");
require.extensions[".ts"] = (mod, filename) => mod._compile(ts.transpileModule(
  fs.readFileSync(filename, "utf8"),
  {compilerOptions: {target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS}}
).outputText, filename);
const {api} = require("../worker/api.ts");

const sql = new DatabaseSync(":memory:");
const migrations = path.resolve(__dirname, "../migrations");
for (const file of fs.readdirSync(migrations).filter(s=>s.endsWith(".sql")).sort()) {
  sql.exec(fs.readFileSync(path.join(migrations, file), "utf8"));
}
const db = {
  prepare(source) {
    const query = sql.prepare(source);
    return {bind(...params) {
      return {
        first(column) {
          const row = query.get(...params);
          return (column == null ? row : row?.[column]) ?? null;
        },
        all: () => ({results: query.all(...params)}),
        run: () => ({meta: query.run(...params)}),
      };
    }};
  },
  batch(statements) {
    sql.exec("BEGIN");
    try {
      const results = statements.map(s=>s.run());
      sql.exec("COMMIT");
      return results;
    } catch (error) {
      sql.exec("ROLLBACK");
      throw error;
    }
  }
};

const origin = "https://pace.test";
function request(route, user, payload, headers={}) {
  const method = !payload ? "GET" : route==="journal" ? "PUT" : "POST";
  return api(new Request(origin+"/api/"+route, {method,
    headers: {Origin:origin,"X-Pace-Client":"1","Content-Type":"application/json",
      ...(user ? {Cookie:user.cookie,"X-Pace-Account":user.id} : {}), ...headers},
    body: payload ? JSON.stringify(payload) : undefined
  }), db);
}
async function json(response, status=200) {
  assert.equal(response.status, status);
  assert.match(response.headers.get("cache-control"), /no-store/);
  return response.json();
}
async function sign(route, credentials) {
  const res = await request(route,null,credentials);
  const {member} = await json(res);
  assert.deepEqual(Object.keys(member).sort(), ["id","name"]);
  assert.equal(member.name, credentials.name.toLowerCase());
  const cookie=res.headers.get("set-cookie");
  for(const flag of ["HttpOnly","Secure","SameSite=","Path=/"])assert(cookie.includes(flag));
  return {...member,cookie:cookie.split(";")[0]};
}

async function test() {
  const alice = {name:"Runner_A", proof:"a".repeat(64)};
  const bob = {name:"Runner_B", proof:"b".repeat(64)};
  const read = async user => json(await request("journal",user));
  const session = async user => (await json(await request("session",user))).member;
  assert.equal(await session(),null);
  await json(await request("journal"),401);
  await json(await request("register",null,alice,{Origin:"https://elsewhere.test"}),403);
  const a=await sign("register",alice);
  await json(await request("register",null,{...alice,name:"runner_a"}),409);
  await json(await request("login",null,{...alice,proof:bob.proof}),401);
  const b=await sign("register",bob);
  assert.notEqual(a.id,b.id);
  assert.equal((await session(a)).id,a.id);
  const stale={id:a.id,cookie:b.cookie};
  await json(await request("journal",stale),401);
  const first=await read(a);
  const plan={...first.plan,minutes:35,effort:"hard",targets:["肱二头肌"]};
  await json(await request("journal",a,{key:"plan",data:plan,revision:first.versions.plan}));
  assert.deepEqual((await read(a)).plan.targets,plan.targets);
  assert.notDeepEqual((await read(b)).plan.targets,plan.targets);
  assert.equal((await read(a)).plan.minutes,35);
  assert.equal((await read(a)).plan.effort,"hard");
  const sampleDay="2024-03-09";
  const quick={date:sampleDay,note:"",minutes:0,effort:"light",ended:"23:58",groups:[0,1],
    moves:[{id:33,reps:0,sets:0},{id:2,reps:0,sets:7,roughMinutes:14}]};
  const saveQuick=(data)=>request("journal",a,{key:sampleDay,revision:0,data});
  await json(await saveQuick({...quick,ended:"25:45"}),400);
  await json(await saveQuick({...quick,effort:"other"}),400);
  await json(await saveQuick({...quick,moves:[...quick.moves,quick.moves[1]]}),400);
  await json(await saveQuick(quick));
  assert.deepEqual((await read(a)).logs[sampleDay],quick);
  assert.equal((await read(b)).logs[sampleDay],undefined);
  const sendWalk=(data,revision=0,date=sampleDay)=>request("journal",a,{key:"walk-"+date,revision,data});
  await json(await sendWalk(7,0,"2024-02-30"),400);
  await json(await sendWalk(300000),400);
  await json(await sendWalk(-10),400);
  await json(await sendWalk(0));
  assert.equal((await read(a)).walks[sampleDay],0);
  await json(await sendWalk(8000,1));
  await json(await sendWalk(9000,1),409);
  assert.equal((await read(a)).walks[sampleDay],8000);
  assert.deepEqual((await read(b)).walks,{});
  await json(await sendWalk(null,2));
  assert.deepEqual((await read(a)).walks,{});
  const day="2024-03-10";
  const data=(note,revision=0)=>({key:day,revision,data:{date:day,note,groups:[1],moves:[],minutes:30}});
  await json(await request("journal",stale,data("stale")),401);
  await json(await request("journal",a,data("first")));
  assert.equal((await read(b)).logs[day],undefined);
  await json(await request("journal",b,data("second")));
  const another=await sign("login",alice);
  assert.equal(another.id,a.id);
  assert.notEqual(another.cookie,a.cookie);
  const current=await read(another);
  assert.equal(current.logs[day].note,"first");
  const rev=current.versions[day];
  const writers=await Promise.all([a,another].map((u,i)=>request("journal",u,data("edit"+i,rev))));
  assert.deepEqual(writers.map(r=>r.status).sort(),[200,409]);
  const after=await read(a);
  assert.equal(after.versions[day],rev+1);
  assert.equal(after.logs[day].note,"edit"+writers.findIndex(r=>r.status===200));
  assert.equal((await read(b)).logs[day].note,"second");
  const out=await request("logout",a,{});
  assert.match(out.headers.get("set-cookie"), /Max-Age=0/);
  assert.equal((await json(out)).member,null);
  assert.equal(await session(a),null);
  await json(await request("journal",a),401);
  await json(await request("journal",a,data("signed out",rev+1)),401);
  assert.equal((await session(b)).id,b.id);
  sql.prepare("UPDATE sessions SET expiry=0 WHERE owner=?").run(b.id);
  assert.equal(await session(b),null);
  await json(await request("journal",b),401);
  console.log("Account tests passed: registration, login, isolation, session expiry, logout and revision conflicts.");
}
test().catch(error=>{ console.error(error); process.exitCode=1; }).finally(()=>sql.close());
