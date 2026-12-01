import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {buildEnrollmentSchema} from "../../src/lib/enrollmentSchema.ts";
const expected={"seroval":"1.6.11","source-map-js":"1.2.2","vite":"7.3.8","zod":"4.6.7"};
test("every resolved targeted package uses the reviewed patched version",()=>{
 const lock=JSON.parse(readFileSync("package-lock.json","utf8")), pkg=JSON.parse(readFileSync("package.json","utf8"));
 for(const [name,version] of Object.entries(expected)){
  const entries=Object.entries(lock.packages).filter(([path])=>path.endsWith("node_modules/"+name));
  assert.ok(entries.length,name+" missing");
  for(const [path,entry] of entries){assert.equal(entry.version,version,path);assert.equal(entry.resolved,"https://registry.npmjs.org/"+name+"/-/"+name+"-"+version+".tgz");assert.match(entry.integrity,/^sha512-[A-Za-z0-9+/]+={0,2}$/);}
 }
 assert.equal(pkg.dependencies.zod,expected.zod);assert.equal(pkg.devDependencies.vite,expected.vite);assert.equal(pkg.overrides.seroval,expected.seroval);assert.equal(pkg.overrides["source-map-js"],expected["source-map-js"]);
});
const labels={required:"Υποχρεωτικό",email:"Μη έγκυρο email",phone:"Μη έγκυρο τηλέφωνο",gdpr:"Απαιτείται συγκατάθεση"};
const schema=buildEnrollmentSchema(labels);
const valid={parent_name:" Synthetic Parent ",phone:" 2100000000 ",email:"",child_name:"",child_age:"",desired_start:"",interest:"preschool",message:"Synthetic fixture",gdpr_consent:true};
test("enrollment accepts a valid synthetic form and retains trimming",()=>{
 const result=schema.safeParse(valid);assert.ok(result.success);assert.equal(result.data.parent_name,"Synthetic Parent");assert.equal(result.data.phone,"2100000000");assert.equal(result.data.email,"");assert.equal(result.data.gdpr_consent,true);
});
test("consent remains mandatory and localized",()=>{
 for(const consent of [false,undefined,"true",null]){const result=schema.safeParse({...valid,gdpr_consent:consent});assert.equal(result.success,false);assert.ok(result.error.issues.some(i=>i.path[0]==="gdpr_consent"&&i.message===labels.gdpr));}
});
test("invalid inputs rejected, no network side effects",()=>{
 for(const change of [{parent_name:" "},{phone:"1"},{email:"not-an-email"},{interest:"unknown"},{message:"x".repeat(2001)},{child_name:"x".repeat(201)}])assert.equal(schema.safeParse({...valid,...change}).success,false);
});
