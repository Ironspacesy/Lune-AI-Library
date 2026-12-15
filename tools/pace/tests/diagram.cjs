// Run with node tests/diagram.cjs. Check the actual SVG rendered by React.
const fs = require("node:fs"), assert = require("node:assert/strict"), ts = require("typescript");
const {createElement} = require("react"), {renderToStaticMarkup} = require("react-dom/server");
for (const extension of [".ts", ".tsx"]) {
  require.extensions[extension] = (mod, file) => mod._compile(ts.transpileModule(fs.readFileSync(file, "utf8"), {
    compilerOptions: {jsx: ts.JsxEmit.ReactJSX, target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS}
  }).outputText, file);
}
require.extensions[".css"] = () => {};
const {plates} = require("../app/figure.ts");
const {regions, primary, secondary} = require("../app/muscles.ts");
const {exercises} = require("../app/fitness.ts");
const {Anatomy} = require("../app/anatomy.tsx");

// Lock down the landmarks independently of the numeric indices used by the art.
const labels = regions.flat();
const front = ["胸大肌锁骨部", "胸大肌胸肋部", "肱二头肌", "三角肌前束", "股四头肌", "腹直肌", "腹横肌", "髋屈肌群"];
const back = ["菱形肌", "竖脊肌", "三角肌后束", "肩袖肌群", "腘绳肌", "臀大肌", "臀中肌"];
const both = ["肱三头肌", "肱肌", "前臂", "背阔肌", "斜方肌", "三角肌中束", "肩胛稳定肌", "髋内收肌群", "小腿肌群", "腹斜肌"];
assert.equal(labels.length, 25);
assert.deepEqual(new Set(labels), new Set([...front, ...back, ...both]));
assert.equal(plates.length, 2);
for (const [side, faces] of plates.entries()) {
  const names = new Set();
  for (const [id, path] of faces) {
    assert.match(path, /^M.+[zZ]$/);
    if (id < 0) continue;
    assert.ok(Number.isInteger(id) && labels[id], "Invalid muscle index: " + id);
    names.add(labels[id]);
  }
  assert.deepEqual(names, new Set([...(side ? back : front), ...both]), side ? "Posterior map" : "Anterior map");
}

function check(main, assist, context) {
  const svg = renderToStaticMarkup(createElement(Anatomy, {main, assist, groups: []}));
  const seen = new Set();
  // The same region can have several muscle bellies, views and mirrored halves.
  for (const [tag] of svg.matchAll(/<g\b[^>]*>/g)) {
    const name = /\bdata-muscle="([^"]+)"/.exec(tag)?.[1];
    if (!name) continue;
    assert.ok(labels.includes(name), context + " unknown muscle: " + name);
    const role = /\bdata-role="([^"]+)"/.exec(tag)?.[1];
    const expected = main.includes(name) ? "main" : assist.includes(name) ? "assist" : "rest";
    assert.equal(role, expected, context + " " + name);
    seen.add(name);
  }
  // Projections of deeper muscles may be absent when inactive.
  for (const name of [...main, ...assist]) assert.ok(seen.has(name), context + " missing " + name);
  assert.ok(seen.size > 0, context + " blank anatomy");
}
check([], [], "No recorded sets");
check(["三角肌后束", "肱二头肌"], ["肱二头肌", "菱形肌"], "Overlap across exercises");
check(labels, labels, "All main takes precedence");
assert.equal(exercises.length, 124);
for (const {id, name} of exercises) check(primary(id), secondary(id), name);
console.log("Verified anterior/posterior muscle maps, empty and overlapping selections, and all 124 exercise highlights.");

const {Catalogue, MoveDetail}=require("../app/widgets.tsx");
const {MuscleMap}=require("../app/anatomy.tsx");
const preview=renderToStaticMarkup(createElement(Catalogue,{showMap:true}));
assert.match(preview,/肌群图谱/);
assert.match(preview,/查看 4 个主练动作/);
assert.match(preview,/定位三角肌后束/);
const fly=renderToStaticMarkup(createElement(MoveDetail,{id:76}));
for(const s of ["定位三角肌后束","定位菱形肌","定位斜方肌","76-b.svg","76.svg"])assert.ok(fly.includes(s),s);
const overlay=renderToStaticMarkup(createElement(MuscleMap,{main:["肱二头肌"],assist:["肱二头肌","前臂"]}));
assert.equal(overlay.split("定位肱二头肌").length-1,1);
assert.equal(overlay.split("定位前臂").length-1,1);
console.log("Checked the catalogue, illustrated exercise detail and primary/assist legend.");
