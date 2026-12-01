import { test } from "node:test";
import assert from "node:assert/strict";
import { allowedCandidatePath,candidatePaths } from "../../scripts/prepare-release-candidate.mjs";
test("candidate scopes deny workflow, secret, route and traversal changes",()=>{
 for(const kind of ["weekly","blog","gallery"])for(const p of [".github/workflows/build.yml",".env","src/routes/__root.tsx","../public/preschool-weekly.json","/etc/passwd","package.json"])assert.equal(allowedCandidatePath(kind,p),false);
 assert.equal(allowedCandidatePath("weekly","public/preschool-weekly.json"),true);
 assert.equal(allowedCandidatePath("blog","src/content/blogArticles.ts"),true);
 assert.equal(allowedCandidatePath("gallery","src/assets/gallery-jpg/test.jpg"),true);
});
test("status gate includes untracked files and rejects rename/delete",()=>{
 assert.deepEqual(candidatePaths(" M public/preschool-weekly.json\0","weekly"),["public/preschool-weekly.json"]);
 assert.deepEqual(candidatePaths("","weekly"),[]);
 for(const s of ["?? .env\0"," D public/preschool-weekly.json\0","R  public/preschool-weekly.json\0old.json\0"," M public/preschool-weekly.json\0?? other.txt\0"])assert.throws(()=>candidatePaths(s,"weekly"));
});
