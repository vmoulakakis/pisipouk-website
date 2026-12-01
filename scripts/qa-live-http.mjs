import assert from "node:assert/strict";
const base=new URL(process.env.PISIPOUK_QA_ORIGIN||"https://www.pisipouk.com");
if(base.protocol!=="https:"||base.username||base.password||base.pathname!=="/"||base.search||base.hash||!(base.hostname==="www.pisipouk.com"||/^pisipouk-[a-z0-9-]+-vassilis-projects-3bf8541b\.vercel\.app$/.test(base.hostname)))throw Error("Unapproved QA origin");
const findings=[];
for(const path of ["/","/virtual-preschool","/virtual-preschool-final","/virtual-preschool-grace","/virtual-preschool-world","/learning-games","/seasonal-packs"]){
 try{
 const r=await fetch(new URL(path,base),{redirect:"manual",signal:AbortSignal.timeout(15000)});
 const h=r.headers,policy=h.get("permissions-policy")||"",csp=h.get("content-security-policy")||"";
 const ok=r.ok&&(path==="/"||(["camera=()","microphone=()","geolocation=()"].every(x=>policy.includes(x))&&csp.includes("connect-src 'self'")&&h.get("referrer-policy")==="no-referrer"));
 findings.push({path,status:r.status,privacyHeaders:ok,permissionsPolicy:policy,csp,referrer:h.get("referrer-policy")});
 }catch(e){findings.push({path,error:String(e),privacyHeaders:false});}
}
console.log(JSON.stringify({origin:base.origin,findings},null,2));
assert.ok(findings.every(f=>f.privacyHeaders),"HTTP check failed: missing headers, inaccessible or protected deployment");
