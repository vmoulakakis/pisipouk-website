import {test,expect} from "@playwright/test";
import {workshopMission} from "../../src/components/preschool/engine/workshopMission";
const BASE=process.env.PRESCHOOL_BASE_URL||"http://127.0.0.1:4173";
for(const [kind,name,age,ageName,action] of [["catch","Τα σχήματα στον ουρανό",1,/3–4 ετών/,"Άφησε το σχήμα"],["build","Χτίζω το χωριό",2,/4–5 ετών/,"Άφησε το τουβλάκι"]] as const){
 test(kind+" genuine physical gameplay, completion and replay",async({page})=>{
  test.setTimeout(150000);const errors:string[]=[];page.on("pageerror",e=>errors.push(e.message));
  await page.goto(BASE+"/virtual-preschool");await page.getByRole("button",{name:ageName}).click();await page.getByRole("button",{name:"Παιχνίδια",exact:true}).click();await page.getByRole("button",{name:new RegExp(name)}).click();
  const g=page.getByTestId("workshop-3d"),phase=g.getByTestId("workshop-phase");await expect(g.locator("canvas")).toBeVisible();await expect(phase).toHaveAttribute("data-state","idle",{timeout:30000});
  const m=workshopMission(kind,age,Number(await g.getAttribute("data-seed")));
  const choices=kind==="catch"?m.targets:m.heights.flatMap((n,i)=>Array(n).fill(i) as number[]);
  if(kind==="catch"){await g.locator('[data-lane="'+((m.targets[0]+1)%m.lanes)+'"]').click();await g.getByRole("button",{name:action}).click();await expect(phase).toHaveAttribute("data-state","miss",{timeout:15000});}
  for(let i=0;i<choices.length;i++){await g.locator('[data-lane="'+choices[i]+'"]').click();await g.getByRole("button",{name:action}).click();await expect(phase).toHaveAttribute("data-state",i===choices.length-1?"complete":"success",{timeout:15000});}
  await g.getByRole("button",{name:"Νέα αποστολή 3D"}).click();await expect(phase).toHaveAttribute("data-state","idle",{timeout:30000});expect(workshopMission(kind,age,Number(await g.getAttribute("data-seed"))).signature).not.toBe(m.signature);
  await g.getByRole("button",{name:/Όλα τα παιχνίδια/}).click();await expect(g).toHaveCount(0);expect(errors).toEqual([]);
 });
}
