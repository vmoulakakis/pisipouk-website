import { readFileSync,readdirSync } from "node:fs";
import assert from "node:assert/strict";
const root=".github/workflows/";
for(const file of readdirSync(root).filter(f=>/\.ya?ml$/.test(f))){
 const text=readFileSync(root+file,"utf8");
 assert.ok(!/git\s+push[^\n]*(?:HEAD:main|refs\/heads\/main|origin\s+main\b)/i.test(text),file+": direct main push");
 assert.ok(!/\bvercel\s+(?:deploy[^\n]*--prod|promote|rollback)\b/i.test(text),file+": direct release action");
}
for(const file of ["weekly-preschool-refresh.yml","pisipouk-daily-blog.yml","privacy-face-stickers.yml"]){
 const text=readFileSync(root+file,"utf8");
 assert.ok(/contents:\s*read/.test(text)&&!/contents:\s*write/.test(text),file+": write access");
 assert.ok(/persist-credentials:\s*false/.test(text),file+": checkout credentials");
 assert.ok(!/\bgit\s+push\b|\bgh\s+pr\s+merge\b/.test(text),file+": publication");
 assert.ok(text.includes("prepare-release-candidate.mjs"),file+": no candidate scope gate");
}
const weekly=readFileSync("scripts/weekly_preschool_refresh.mjs","utf8");
assert.ok(!/SUPABASE_SERVICE_ROLE_KEY|pisipouk_events|analytics-14d/.test(weekly),"Weekly job must not use historical child analytics");
const conf=JSON.parse(readFileSync("vercel.json","utf8"));
for(const path of ["/virtual-preschool","/virtual-preschool/:path*","/virtual-preschool-final","/virtual-preschool-grace","/virtual-preschool-world","/learning-games","/learning-games/:path*","/seasonal-packs","/seasonal-packs/:path*"]){
 const headers=Object.fromEntries((conf.headers.find(h=>h.source===path)?.headers??[]).map(h=>[h.key.toLowerCase(),h.value]));
 assert.ok(headers["content-security-policy"]?.includes("connect-src 'self'"),path+": missing connection policy");
 for(const k of ["camera=()","microphone=()","geolocation=()"])assert.ok(headers["permissions-policy"]?.includes(k),path+": "+k);
}
console.log("Release policy source checks passed; platform enforcement still requires admin settings.");
