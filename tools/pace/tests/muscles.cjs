// node tests/muscles.cjs
const assert=require("node:assert/strict"), fs=require("node:fs"), ts=require("typescript");
require.extensions[".ts"]=(mod,file)=>mod._compile(ts.transpileModule(fs.readFileSync(file,"utf8"),
 {compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}}).outputText,file);
const {regions,primary,secondary,regionKeywords}=require("../app/muscles.ts");
const {parts,exercises}=require("../app/fitness.ts");
assert.equal(exercises.length,124);
assert.equal(regions.length,parts.length);
const known=new Set(regions.flat());
assert.equal(known.size,regions.flat().length);
const used=new Set();
for(const {id,name,part} of exercises){
 const main=primary(id),assist=secondary(id),all=main.concat(assist);
 assert(main.length>=1 && main.length<=2,name+" needs 1–2 targets");
 assert(main.every(s=>regions[part].includes(s)),name+" outside primary region");
 assert(assist.every(s=>known.has(s)),name+" unknown secondary");
 assert.equal(new Set(all).size,all.length,name+" duplicate tag");
 for(const s of main)used.add(s);
}
assert.deepEqual(used,known,"Some filters never match an exercise");
for(const [id,s] of [[2,"肱二头肌"],[4,"肱三头肌"],[56,"前臂"],[83,"三角肌前束"],[20,"三角肌中束"],[76,"三角肌后束"],[33,"胸大肌胸肋部"],[18,"背阔肌"],[91,"股四头肌"],[92,"腘绳肌"],[15,"腹斜肌"]]){
 assert(primary(id).includes(s),exercises[id].name);
}
assert(secondary(39).includes("肱三头肌"));
assert(secondary(39).includes("三角肌前束"));
assert(regionKeywords(primary(40)[0]).includes("上胸"));
assert(regionKeywords(primary(20)[0]).includes("侧三角"));
primary(20).pop();
assert.deepEqual(primary(20),["三角肌中束"]);
assert.deepEqual(primary(-1),[]);
assert.deepEqual(secondary(124),[]);
console.log(exercises.length+" exercises and "+known.size+" regions: coverage, primary/secondary labels, search terms and stable lookup passed.");
