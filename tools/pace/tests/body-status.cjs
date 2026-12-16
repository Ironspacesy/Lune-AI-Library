// node tests/body-status.cjs
const fs=require("node:fs"), ts=require("typescript"), assert=require("node:assert/strict");
const {createElement}=require("react"), {renderToStaticMarkup}=require("react-dom/server");
for(const ext of [".ts",".tsx"])require.extensions[ext]=(mod,file)=>mod._compile(ts.transpileModule(fs.readFileSync(file,"utf8"),{
  compilerOptions:{jsx:ts.JsxEmit.ReactJSX,target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}
}).outputText,file);
require.extensions[".css"]=()=>{};
const {BodyStatus,toggleMuscle}=require("../app/body-status.tsx");
const {Anatomy}=require("../app/anatomy.tsx");
const {regions}=require("../app/muscles.ts");
const names=regions.flat();
const states=Object.fromEntries(names.map(name=>[name,{color:"gray",range:[48,72]}]));
const view=(selected,plan)=>renderToStaticMarkup(createElement(BodyStatus,{states,selected,change:()=>{},plan}));
const empty=view([],()=>{});
assert.match(empty,/查看全部 25 个肌群/);
assert.match(empty,/disabled=""/);
assert.doesNotMatch(empty,/已过|距参考上限/);
Object.assign(states,{
  "股四头肌":{color:"red",date:"2026-12-15",elapsed:25,remaining:47,estimated:true,kind:"main",range:[48,72],sets:5},
  "臀中肌":{color:"yellow",date:"2026-12-15",elapsed:25,remaining:23,kind:"assist",range:[24,48],sets:3},
  "菱形肌":{color:"green",date:"2026-12-10",elapsed:145,remaining:0,kind:"group",range:[48,72]}
});
const start=Object.freeze(["菱形肌"]);
const mixed=toggleMuscle(toggleMuscle(start,"臀中肌"),"股四头肌");
assert.deepEqual(mixed,["菱形肌","臀中肌","股四头肌"]);
const html=view(mixed,()=>{});
for(const name of names){
  const tags=[...html.matchAll(new RegExp('data-muscle="'+name+'"[^>]+','g'))].map(m=>m[0]);
  assert(tags.length>0,name);
  for(const tag of tags){
    assert(tag.includes('data-status="'+states[name].color+'"'),name);
    assert(tag.includes('data-role="'+(mixed.includes(name)?"main":"rest")+'"'),name);
    assert(tag.includes('body-tap'),name);
  }
}
for(const s of ["48–72 小时","已过 25 小时","还需 47 小时","估算","根据已选肌群排课","移除股四头肌","主练 5 组","优先休息","逐步恢复","无记录","可考虑再练"])assert(html.includes(s),s);
assert(!html.includes('disabled=""'));
const fewer=toggleMuscle(mixed,"股四头肌");
assert.deepEqual(fewer,["菱形肌","臀中肌"]);
const picker=view(fewer);
assert.match(picker,/辅助 3 组/);
assert.doesNotMatch(picker,/根据已选肌群排课|移除股四头肌/);
const coarse=view(start);
assert.match(coarse,/按部位估算/);
assert.doesNotMatch(coarse,/距参考上限/);
const outer=renderToStaticMarkup(createElement(Anatomy,{recovery:{states,deep:false}}));
assert.doesNotMatch(outer,/data-muscle="(菱形肌|腹横肌)"/);
assert.match(outer,/data-muscle="斜方肌"/);
assert.match(outer,/data-muscle="腹斜肌"/);
console.log("Verified recovery diagram colors, timing, deep layers and multi-selection for 25 muscles.");
