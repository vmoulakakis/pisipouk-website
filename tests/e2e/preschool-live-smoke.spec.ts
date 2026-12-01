import {test,expect} from "@playwright/test";
const base=new URL(process.env.PISIPOUK_QA_ORIGIN||"https://www.pisipouk.com");
if(base.protocol!=="https:"||base.username||base.password||base.pathname!=="/"||base.search||base.hash||!(base.hostname==="www.pisipouk.com"||/^pisipouk-[a-z0-9-]+-vassilis-projects-3bf8541b\.vercel\.app$/.test(base.hostname)))throw Error("Unapproved QA origin");
for(const path of ["/","/virtual-preschool"]){
 test("rendered live smoke "+path,async({page})=>{
  const errors:string[]=[];page.on("pageerror",e=>errors.push(e.message.slice(0,200)));page.on("console",m=>{if(m.type()==="error")console.log("browser console error observed");});
  // Synthetic navigation only. No live form or analytics submission.
  await page.route("**/*",route=>{const r=route.request(),u=new URL(r.url());if(u.origin!==base.origin||!["GET","HEAD"].includes(r.method()))return route.abort();return route.continue();});
  const response=await page.goto(new URL(path,base).href,{waitUntil:"domcontentloaded"});
  expect(response?.ok()).toBeTruthy();await expect(page.locator("h1").first()).toBeVisible({timeout:15000});
  await expect(page.getByText("Something went wrong",{exact:true})).toHaveCount(0);
  if(path==="/virtual-preschool")await expect(page.getByRole("button",{name:/Παιχνίδια/}).first()).toBeVisible();
  expect(errors).toEqual([]);
 });
}
