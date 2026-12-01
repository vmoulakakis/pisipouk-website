import { test } from "node:test";
import assert from "node:assert/strict";
import { isChildPath, classifyChildLink, isPreschoolDataKey } from "../../src/lib/childPrivacy.ts";
import { localGreekVoices } from "../../src/lib/childVoice.ts";
test("child families are isolated and lookalike adult paths are not",()=>{
 for(const path of ["/virtual-preschool","/virtual-preschool/","/virtual-preschool/november-17-activities","/virtual-preschool-final","/virtual-preschool-grace","/virtual-preschool-world","/learning-games","/learning-games/count","/seasonal-packs","/seasonal-packs/christmas","/virtual%2Dpreschool"])assert.equal(isChildPath(path),true,path);
 for(const path of ["/","/contact","/admin","/parent-zone","/virtual-preschool-news","/learning-games-admin","/seasonal-packs-private"])assert.equal(isChildPath(path),false,path);
});
test("navigation blocks remote destinations and preserves local print downloads",()=>{
 const origin="https://www.pisipouk.com";
 for(const href of ["https://example.invalid/","//example.invalid/","mailto:test@example.invalid","javascript:void(0)","https://www.pisipouk.com.example.invalid/"])assert.equal(classifyChildLink(href,origin),"blocked",href);
 for(const href of ["/virtual-preschool","/learning-games/count","#today","/seasonal-packs/christmas"])assert.equal(classifyChildLink(href,origin),"local",href);
 assert.equal(classifyChildLink("/",origin),"adult");assert.equal(classifyChildLink("/parent-zone",origin),"adult");
 assert.equal(classifyChildLink("blob:https://www.pisipouk.com/test",origin,true),"local");
 assert.equal(classifyChildLink("data:image/png;base64,abc",origin,true),"local");
});
test("scoped reset preserves parent data and analytics preferences",()=>{
 for(const key of ["pisipouk_child_first_name","pisipouk-world-progress","pisipouk-mission-v2:colors:0","pisipouk_round_history_sort","pisipouk_preschool_progress_v1"])assert.equal(isPreschoolDataKey(key),true,key);
 for(const key of ["pisipouk_session_id","pisipouk_visitor_id","pisipouk_internal_traffic","pisipouk-lang","sb-project-auth-token","other-app"])assert.equal(isPreschoolDataKey(key),false,key);
});
test("voice allows only explicitly local Greek",()=>{
 const voices=[{lang:"el-GR",localService:false},{lang:"en-US",localService:true},{lang:"el",localService:true},{lang:"el-GR",localService:true},{lang:"el-GR"},{lang:"elvish",localService:true}];
 assert.deepEqual(localGreekVoices(voices),[voices[2],voices[3]]);
});
