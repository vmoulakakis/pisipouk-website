import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { createHash } from "node:crypto";
import { pathToFileURL } from "node:url";

export function allowedCandidatePath(kind, file) {
  if (typeof file !== "string" || file.includes("..") || file.includes("\\") || file.startsWith("/")) return false;
  if (kind === "weekly") return file === "public/preschool-weekly.json";
  if (kind === "blog") return ["src/content/blogArticles.ts","public/sitemap.xml","public/robots.txt"].includes(file);
  if (kind === "gallery") return /^src\/assets\/gallery-jpg\/[A-Za-z0-9._-]+\.jpg$/i.test(file);
  return false;
}
export function candidatePaths(status, kind) {
  if (!["weekly","blog","gallery"].includes(kind)) throw Error("Unknown candidate kind");
  const entries = status.split("\0").filter(Boolean);
  return entries.map(entry => {
    const mode = entry.slice(0,2);
    const file = entry.slice(3);
    if (!/^( M|M |MM| A|A |AM|\?\?)$/.test(mode) || !allowedCandidatePath(kind,file)) throw Error("Disallowed candidate change: "+entry);
    return file;
  });
}
function main() {
  const kind=process.argv[2];
  const git=(...args)=>execFileSync("git",args,{encoding:"utf8"});
  const paths=candidatePaths(git("status","--porcelain=v1","-z","--untracked-files=all"),kind);
  const base=git("rev-parse","HEAD").trim();
  const out=process.env.RUNNER_TEMP;
  if(!out)throw Error("RUNNER_TEMP is required; no output into source tree");
  const dir=join(out,"pisipouk-candidate");mkdirSync(dir,{recursive:true});
  if(paths.length)git("add","--",...paths);
  const patch=git("diff","--cached","--binary","--full-index","HEAD");
  // Gallery changes can contain images of children. Do not retain or export the patch.
  if(kind!=="gallery")writeFileSync(join(dir,"candidate.patch"),patch);
  writeFileSync(join(dir,"manifest.json"),JSON.stringify({kind,base,paths,sha256:createHash("sha256").update(patch).digest("hex"),state:paths.length?"REVIEW_REQUIRED":"NO_CHANGE",publication:false,galleryBinaryExported:false},null,2)+"\n");
  console.log("Candidate recorded:",kind,paths.length,"changes; no push, merge or deploy.");
}
if(process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)main();
