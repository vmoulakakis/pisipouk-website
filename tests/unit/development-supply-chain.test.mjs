import {test} from "node:test";
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {readFileSync} from "node:fs";
import {ESLint} from "eslint";
const require=createRequire(import.meta.url);
test("patched dev graph, scoped override leaves legacy minimatch intact",()=>{
 const l=JSON.parse(readFileSync("package-lock.json","utf8")),p=JSON.parse(readFileSync("package.json","utf8"));
 assert.equal(l.packages["node_modules/cross-spawn"].version,"7.1.0");
 assert.equal(l.packages["node_modules/@typescript-eslint/typescript-estree/node_modules/minimatch"].version,"11.0.4");
 assert.equal(l.packages["node_modules/minimatch"].version,"3.1.5");
 assert.equal(l.packages["node_modules/@isaacs/nonrecursive-glob-match"].version,"1.0.3");
 assert.equal(p.overrides["cross-spawn"],"7.1.0");
 assert.equal(p.overrides["@typescript-eslint/typescript-estree"].minimatch,"11.0.4");
 for(const k of ["node_modules/cross-spawn","node_modules/@typescript-eslint/typescript-estree/node_modules/minimatch","node_modules/@isaacs/nonrecursive-glob-match"]){assert.equal(l.packages[k].dev,true);assert.match(l.packages[k].integrity,/^sha512-/);}
});
test("cross-spawn normal subprocess argument transport",()=>{
 const spawn=require("cross-spawn");
 const output=spawn.sync(process.execPath,["-e","process.stdout.write(process.argv[1])","Pisipouk QA"],{encoding:"utf8",shell:false,timeout:10000});
 assert.ifError(output.error);assert.equal(output.status,0);assert.equal(output.stdout,"Pisipouk QA");
});
test("typescript-eslint resolved minimatch supports CommonJS named exports and ordinary glob patterns",()=>{
 const fromParser=createRequire(require.resolve("@typescript-eslint/typescript-estree"));
 const mod=fromParser("minimatch");
 assert.equal(typeof mod.minimatch,"function");assert.equal(mod.minimatch("src/routes/enrollment.tsx","src/**/*.tsx"),true);assert.equal(mod.minimatch("public/picture.png","src/**/*.tsx"),false);
 const legacy=require("minimatch");assert.equal(typeof legacy,"function");assert.equal(legacy("src/routes/enrollment.tsx","src/**/*.tsx"),true);
});
test("TypeScript ESLint parser and scoped lint still execute",async()=>{
 const eslint=new ESLint({overrideConfig:{rules:{"prettier/prettier":"off"}}});
 const results=await eslint.lintFiles(["src/components/preschool/wonder/PreschoolWonder.tsx","src/routes/virtual-preschool.tsx"]);
 assert.ok(results.length>=2);assert.equal(results.reduce((sum,r)=>sum+r.errorCount,0),0,JSON.stringify(results.flatMap(r=>r.messages.filter(m=>m.severity===2)).slice(0,5)));
});
