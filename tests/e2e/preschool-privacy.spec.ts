import { test, expect } from "@playwright/test";
const BASE=process.env.PRESCHOOL_BASE_URL||"http://127.0.0.1:4173";
const origin=new URL(BASE).origin;
for(const path of ["/virtual-preschool","/virtual-preschool?analytics=on","/virtual-preschool?analytics=off","/virtual-preschool-final","/virtual-preschool-grace","/virtual-preschool-world","/learning-games","/learning-games/count?age=5-6","/seasonal-packs","/virtual-preschool/november-17-activities"]){
 test("child route no external traffic or identifiers: "+path,async({page})=>{
  const external:string[]=[];
  await page.route("**/*",route=>{const url=new URL(route.request().url());if(/^https?:$/.test(url.protocol)&&url.origin!==origin){external.push(url.origin+url.pathname);return route.abort();}return route.continue();});
  await page.addInitScript(()=>{localStorage.setItem("pisipouk_child_first_name","TEST_ONLY");});
  const response=await page.goto(BASE+path);
  expect(response?.ok()).toBeTruthy();
  await expect(page.getByText("Something went wrong",{exact:true})).toHaveCount(0);
  await expect(page.locator("body")).not.toBeEmpty();
  await expect.poll(()=>page.evaluate(()=>localStorage.getItem("pisipouk_child_first_name"))).toBeNull();
  const ids=await page.evaluate(()=>[localStorage.getItem("pisipouk_session_id"),localStorage.getItem("pisipouk_visitor_id"),localStorage.getItem("pisipouk_internal_traffic")]);
  expect(ids).toEqual([null,null,null]);expect(external).toEqual([]);
  await expect(page.locator("#child-first-name")).toHaveCount(0);
  await expect(page.getByText("Μικρό όνομα παιδιού",{exact:true})).toHaveCount(0);
 });
}
test("canonical game, local voice and scoped data reset",async({page})=>{
 const requests:string[]=[];
 await page.route("**/*",route=>{const u=new URL(route.request().url());if(/^https?:$/.test(u.protocol)&&u.origin!==origin){requests.push(u.origin+u.pathname);return route.abort();}return route.continue();});
 await page.addInitScript(()=>{
  Object.defineProperty(window,"__voiceCalls",{value:[],writable:true});
  const synth={getVoices:()=>[{lang:"el-GR",localService:false,name:"Remote Greek"}],cancel:()=>{},speak:(u:SpeechSynthesisUtterance)=>(window as unknown as {__voiceCalls:string[]}).__voiceCalls.push(u.text)};
  Object.defineProperty(window,"speechSynthesis",{value:synth,configurable:true});
  if(!("SpeechSynthesisUtterance" in window))Object.defineProperty(window,"SpeechSynthesisUtterance",{value:class{constructor(public text:string){}}});
 });
 await page.goto(BASE+"/virtual-preschool");
 await page.getByRole("button",{name:"Παιχνίδια",exact:true}).click();
 await page.getByRole("button",{name:/Το ουράνιο τόξο/}).click();
 await page.getByRole("button",{name:"Άκουσε τις οδηγίες στα ελληνικά"}).click();
 await expect(page.getByText(/Δεν υπάρχει διαθέσιμη τοπική ελληνική φωνή/)).toBeVisible();
 expect(await page.evaluate(()=>(window as unknown as {__voiceCalls:string[]}).__voiceCalls)).toEqual([]);
 await page.evaluate(()=>{localStorage.setItem("pisipouk-world-progress","{}");localStorage.setItem("pisipouk_visitor_id","ADULT_TEST");});
 await page.getByRole("button",{name:/Για μεγάλους/}).click();
 page.once("dialog",d=>d.accept());
 await page.getByRole("button",{name:"Διαγραφή τοπικών δεδομένων Preschool"}).click();
 await expect(page.getByRole("heading",{name:/μαγική ανακάλυψη/i})).toBeVisible();
 expect(await page.evaluate(()=>({progress:localStorage.getItem("pisipouk-world-progress"),adult:localStorage.getItem("pisipouk_visitor_id"),mission:Object.keys(sessionStorage).filter(k=>k.startsWith("pisipouk-mission-v"))}))).toEqual({progress:null,adult:"ADULT_TEST",mission:[]});
 expect(requests).toEqual([]);
});
test("leaving child area requires adult reminder",async({page})=>{
 await page.goto(BASE+"/virtual-preschool");
 page.once("dialog",d=>d.dismiss());
 await page.getByRole("link",{name:/Πίσω στον παιδικό σταθμό Πισιπούκ/}).click();
 await expect(page).toHaveURL(BASE+"/virtual-preschool");
});

test("adult website tracking still works outside protected routes, with synthetic response only",async({page})=>{
 const events:string[]=[];
 await page.route("https://**/*",route=>route.abort());
 // Register event handler last, so it takes precedence over the external block.
 await page.route("**/functions/v1/pisipouk-event",async route=>{if(route.request().method()==="POST")events.push(route.request().postDataJSON().event_type);await route.fulfill({status:200,headers:{"access-control-allow-origin":"*","access-control-allow-headers":"apikey, content-type","access-control-allow-methods":"POST, OPTIONS"},contentType:"application/json",body:"{}"});});
 await page.goto(BASE+"/");
 await expect.poll(()=>events.includes("page_view")).toBeTruthy();
 await page.goto(BASE+"/virtual-preschool?analytics=on");
 const count=events.length;
 await page.getByRole("button",{name:"Παιχνίδια",exact:true}).click();
 await page.getByRole("button",{name:/Το ουράνιο τόξο/}).click();
 expect(events.length).toBe(count);
});

test("November child route renders its own content instead of the parent shell",async({page})=>{
 await page.goto(BASE+"/virtual-preschool/november-17-activities");
 await expect(page.getByRole("heading",{name:/17 Νοεμβρίου|Πολυτεχνείο|Ειρήνη/i}).first()).toBeVisible();
 await expect(page.getByRole("heading",{name:/μαγική ανακάλυψη/i})).toHaveCount(0);
});
