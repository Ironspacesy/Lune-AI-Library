// Step count imports must be local, one row per day and never combine raw samples.
const fs=require("node:fs"),ts=require("typescript"),assert=require("node:assert/strict");
for(const ext of [".ts",".tsx"]) require.extensions[ext]=(mod,file)=>mod._compile(ts.transpileModule(fs.readFileSync(file,"utf8"),{
 compilerOptions:{jsx:ts.JsxEmit.ReactJSX,target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}
}).outputText,file);
require.extensions[".css"]=()=>{};
const {createElement}=require("react"),{renderToStaticMarkup}=require("react-dom/server");
const {WalkSheet,readDailySteps}=require("../app/walk.tsx");
const today="2026-12-16";
const parse=s=>readDailySteps(s,today);
assert.deepEqual(parse('\uFEFF日期,步数\r\n2026-12-16,"9,000"\r\n2026-12-15，200000\n2024-02-29\t0 步'),{
 rows:[{date:today,value:9000},{date:"2026-12-15",value:200000},{date:"2024-02-29",value:0}],error:""
});
assert.deepEqual(parse("date,steps\n"+today+",15000").rows,[{date:today,value:15000}]);
const thirtyOne=Array.from({length:31},(_,i)=>"2026-10-"+String(i+1).padStart(2,"0")+",9000").join("\n");
assert.equal(parse(thirtyOne).rows.length,31);
for(const bad of [thirtyOne+"\n"+today+",500","2026-02-29,99","2026-12-17,1",today+",-10",today+",9,900",today+",2.5",today+",200001",today+",=2+2",today+" 09:00,10","2026-01-01,10\n2026-01-01,20","x".repeat(16385)]){
 const result=parse(bad);assert.ok(result.error,bad);assert.equal(result.rows.length,0);
}
const html=renderToStaticMarkup(createElement(WalkSheet,{today,initial:today,walks:{[today]:0,"2026-12-14":3100},pending:false,save:async()=>true,close:()=>{}}));
for(const text of ["2 天有记录","3,100 步",today+" 0 步","未记录","更新当天步数","删除记录","批量导入"])assert.ok(html.includes(text),text);
console.log("Daily steps: 31-day cap, strict CSV, duplicate and invalid dates, zero and unknown counts passed.");
