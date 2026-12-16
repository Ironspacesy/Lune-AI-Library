// Use the same TSX transpiler and renderer as the exercise tests. Emulate state
// slots to exercise RecordForm event handlers without a DOM dependency.
const ts=require("typescript"),fs=require("node:fs"),assert=require("node:assert/strict");
for(const ext of [".ts",".tsx"])require.extensions[ext]=(m,f)=>m._compile(ts.transpileModule(
  fs.readFileSync(f,"utf8"),{compilerOptions:{jsx:ts.JsxEmit.ReactJSX,target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}}
).outputText,f);
require.extensions[".css"]=()=>{};
const React=require("react"),{renderToStaticMarkup:render}=require("react-dom/server");
const {RecordForm,Performance,buildExport}=require("../app/records.tsx");
const {initial,shift}=require("../app/fitness.ts");
const day="2026-12-16",yesterday=shift(day,-1),plan=initial(day);
let saved;
const props={
  mode:"quick",entry:{date:day,moves:[],minutes:50,groups:[0,5],note:""},today:day,
  suggested:date=>[{id:date===day?0:33,sets:3,reps:10}],logs:{},pending:false,save:e=>{saved=e}
};
assert.match(render(React.createElement(RecordForm,props)),/当天计划/);
const original=React.useState;
let state=[],cursor=0;
React.useState=initial=>{
  const slot=cursor++;
  if(slot>=state.length)state[slot]=typeof initial==="function"?initial():initial;
  return [state[slot],next=>state[slot]=typeof next==="function"?next(state[slot]):next];
};
const all=n=>Array.isArray(n)?n.flatMap(all):n?.props?[n,...all(n.props.children)]:[];
const text=n=>Array.isArray(n)?n.map(text).join(""):typeof n==="string"?n:textOfChildren(n);
const textOfChildren=n=>n?.props?text(n.props.children):"";
const ui=()=>{cursor=0;return RecordForm(props)};
const button=label=>all(ui()).find(n=>n.type==="button"&&text(n).includes(label));
const fill=(label,value)=>all(ui()).find(n=>n.props["aria-label"]===label).props.onChange({target:{value}});
const save=()=>{const btn=ui().props.footer;assert(!btn.props.disabled);btn.props.onClick();return saved};
let simple,richer;
try{
  assert(ui().props.footer.props.disabled);
  button("哑铃卧推").props.onClick();
  button("高强度").props.onClick();
  simple=save();
  assert.deepEqual(simple.groups,[0]);
  assert.equal(simple.minutes,0);
  assert.deepEqual(simple.moves,[{id:0,sets:0,reps:0}]);
  assert.equal(simple.effort,"hard");
  fill("哑铃卧推约分钟","14");
  assert.equal(save().minutes,14);
  fill("哑铃卧推约组数","4");
  fill("训练时长","15");
  assert.equal(save().moves[0].sets,4);
  assert.equal(save().minutes,15);
  fill("哑铃卧推约组数","0");assert(ui().props.footer.props.disabled);
  fill("哑铃卧推约组数","100");assert(ui().props.footer.props.disabled);
  fill("哑铃卧推约组数","99");assert.equal(save().moves[0].sets,99);
  fill("哑铃卧推约组数","3");
  richer={...save(),date:yesterday,note:"private"};
  state=[];
  button("手臂").props.onClick();
  assert.deepEqual(save().groups,[1]);
  state=[];
  props.mode="past";
  fill("训练日期",yesterday);
  button("蝴蝶机夹胸").props.onClick();
  assert.equal(save().ended,undefined);
  assert.equal(save().moves[0].id,33);
  state=[];
  props.mode="edit";props.entry={...simple,ended:undefined};
  assert.deepEqual(save(),props.entry);
  state=[];
  props.mode="session";props.entry={...simple,moves:[{id:0,reps:10,sets:1,details:[{kg:10,reps:8}]}],minutes:18};
  assert.deepEqual(save().moves,props.entry.moves);
}finally{React.useState=original}
assert.match(render(React.createElement(Performance,simple)),/仅记动作/);
const walks={[day]:4500,[yesterday]:0,[shift(day,-7)]:9999};
const data={[day]:simple,[yesterday]:richer};
const exp=(format,notes=false)=>buildExport(data,plan,day,7,notes,format,[
  {date:day,kind:"mobility",program:"full",seconds:30,note:"test"}
],walks).body;
const json=JSON.parse(exp("json"));
assert.equal(json.力量记录[1].动作[0].组数,null);
assert.equal(json.力量记录[1].时长分钟,null);
assert.equal(json.力量记录[0].动作[0].约分钟,14);
assert.equal(json.力量记录[0].整体强度,"高强度");
assert.equal(json.活动总秒数,930);
assert.deepEqual(json.每日步数,[{日期:yesterday,步数:0},{日期:day,步数:4500}]);
assert.match(exp("md"),/约 3 组，约 14 分钟/);
assert.match(exp("md"),/4500 步/);
for(const fmt of ["json","md","csv"]){
  assert(!exp(fmt).includes("private"));
  assert(exp(fmt,true).includes("private"));
  const alone=buildExport({},plan,day,1,false,fmt,[],walks);
  assert.equal(alone.count,0);assert.equal(alone.stepDays,1);
  assert(alone.body.includes("4500"));
}
for(const notes of [true,false]){
  const rows=exp("csv",notes).split("\r\n").map(r=>r.split('","'));
  assert.equal(new Set(rows.map(r=>r.length)).size,1);
  const col=rows[0].indexOf("每日步数");
  assert.deepEqual(rows.slice(-2).map(row=>row[col]),["0","4500"]);
}
console.log("Quick logs: optional duration and sets, history, intensity, detailed logs and independent daily steps passed.");
