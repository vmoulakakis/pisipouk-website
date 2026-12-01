import { test, expect, type Page, type Locator } from "@playwright/test";
import { buildMission } from "../../src/components/preschool/engine/infinitePlay.mjs";
const BASE=process.env.PRESCHOOL_BASE_URL||"http://127.0.0.1:4173";
async function drag(page:Page,source:Locator,target:Locator){
 const from=await source.boundingBox(),to=await target.boundingBox();
 if(!from||!to)throw new Error("Missing drag source or destination");
 await page.mouse.move(from.x+from.width/2,from.y+from.height/2);
 await page.mouse.down();await page.mouse.move(to.x+to.width/2,to.y+to.height/2,{steps:10});await page.mouse.up();
}
const food={apple:"μήλο",banana:"μπανάνα",carrot:"καρότο",berry:"φράουλα",cookie:"μπισκότο"} as Record<string,string>;
const sort={r1:["κόκκινο μήλο","red"],r2:["κόκκινο λουλούδι","red"],b1:["μπλε ψάρι","blue"],b2:["μπλε σταγόνα","blue"],y1:["κίτρινος ήλιος","yellow"],y2:["κίτρινο αστέρι","yellow"]} as Record<string,string[]>;
for(const [kind,name] of [["feed","Ταΐζω τον Πισιπούκ"],["sort","Τα Καλάθια των Χρωμάτων"],["necklace","Το Κολιέ του Πισιπούκ"],["music","Η Μπάντα του Πισιπούκ"]] as const){
 test(kind+" actual actions and replay variation",async({page})=>{
  await page.setViewportSize({width:1280,height:800});
  await page.goto(BASE+"/virtual-preschool");
  await page.getByRole("button",{name:/3–4 ετών/}).click();
  await page.getByRole("button",{name:"Παιχνίδια",exact:true}).click();
  await page.getByRole("button",{name:new RegExp(name,"i")}).click();
  const host=page.getByTestId("legacy-mission");
  await expect(host).toHaveAttribute("data-mission-kind",kind);
  await expect(host.getByRole("dialog")).toBeVisible();
  const read=async()=>buildMission(kind,1,Number(await host.getAttribute("data-mission-seed")));
  const initial=await read();
  if(kind==="feed"){
   for(const id of initial.targets)await drag(page,host.getByRole("button",{name:food[id],exact:true}),host.locator(".pv15-mouth-target"));
   await expect(host.getByText(/Χόρτασα/)).toBeVisible();
  }else if(kind==="sort"){
   for(const id of initial.targets){const [label,color]=sort[id];await drag(page,host.getByRole("button",{name:label,exact:true}),host.locator(".pv15-basket."+color));}
   await expect(host.getByText(/Τα βρήκες όλα/)).toBeVisible();
  }else if(kind==="necklace"){
   for(let i=0;i<initial.goal;i++)await drag(page,host.getByRole("button",{name:"Χάντρα",exact:true}).first(),host.locator(".pv15-thread-zone"));
   await host.getByRole("button",{name:/Δένω το κολιέ/}).click();
   await host.getByRole("button",{name:/Το δίνω στον Πισιπούκ/}).click();
   await expect(host.getByText(/Το φοράω/)).toBeVisible();
  }else{
   await host.getByRole("button",{name:/Αντέγραψε τον ρυθμό/}).click();
   const notes=host.locator("[data-note-id]");
   await expect(notes.first()).toBeEnabled({timeout:8000});
   for(const note of initial.sequence)await host.locator('[data-note-id="'+note+'"]').click();
   await expect(host.getByText(/Το έπαιξες!/)).toBeVisible();
  }
  await host.getByRole("button",{name:"Ξανά",exact:true}).click();
  expect((await read()).signature).not.toBe(initial.signature);
  await host.getByRole("button",{name:"Πίσω",exact:true}).click();
  await expect(page.getByRole("button",{name:new RegExp(name,"i")})).toBeVisible();
 });
}
