import { test,expect } from "@playwright/test";
const BASE=process.env.PRESCHOOL_BASE_URL||"http://127.0.0.1:4174";
test("20 real 3D resets release previous engine, scene and physics bodies",async({page})=>{
 test.setTimeout(180000);const errors:string[]=[];page.on("pageerror",e=>errors.push(e.message));
 await page.goto(BASE+"/virtual-preschool?lab=physics");
 const status=page.getByTestId("physics-status");
 const diagnostics=()=>page.evaluate(()=>(window as unknown as {__pisipoukLabDiagnostics:{created:number;disposed:number;active:number;lastDisposedEngine:boolean;lastDisposedScene:boolean;lastPhysicsBodies:number}}).__pisipoukLabDiagnostics);
 await expect(status).toHaveAttribute("data-state","contact",{timeout:20000});
 const cdp=await page.context().newCDPSession(page);
 const heap=async()=>{await cdp.send("HeapProfiler.collectGarbage");return (await cdp.send("Runtime.getHeapUsage")).usedSize;};
 let baseline=0;
 for(let n=0;n<20;n++){
  await page.getByRole("button",{name:"Νέα δοκιμή"}).click();
  await expect(status).toHaveAttribute("data-state","contact",{timeout:20000});
  const d=await diagnostics();expect(d.active).toBe(1);expect(d.created-d.disposed).toBe(1);expect(d.lastDisposedEngine).toBe(true);expect(d.lastDisposedScene).toBe(true);expect(d.lastPhysicsBodies).toBe(0);if(n===4)baseline=await heap();
 }
 const final=await heap();console.log(JSON.stringify({heapBaselineBytes:baseline,heapFinalBytes:final,heapDeltaBytes:final-baseline}));expect(final-baseline).toBeLessThan(32*1024*1024);await cdp.detach();
 expect(errors).toEqual([]);console.log("20 real scene reset cycles verified; GPU byte accounting not exposed");
});
