import {readdirSync} from "node:fs";
import {execFileSync} from "node:child_process";
for (const f of readdirSync("tests").filter(f=>f.endsWith(".cjs")).sort()) {
  execFileSync(process.execPath,["tests/"+f],{stdio:"inherit"});
}
