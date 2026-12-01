import { test,expect,type Locator } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { buildMission } from "../../src/components/preschool/engine/infinitePlay.mjs";
const BASE=process.env.PRESCHOOL_BASE_URL||"http://127.0.0.1:4173";
const games=[["colors","Το ουράνιο τόξο"],["shapes","Σχήματα στη φωλιά"],["pattern","Το μονοπάτι των μοτίβων"],["count","Ο κήπος με τα μήλα"],["feelings","Πώς νιώθει ο φίλος μου."],["garden","Μεγαλώνω τον Σπορούλη"]] as const;
test("30 full solve / replay / exit cycles per browser profile",async({page},info)=>{
 const errors:string[]=[];page.on("pageerror",e=>errors.push(e.message));const touch=Boolean(info.project.use.hasTouch);
 const act=async(l:Locator)=>{if(touch)await l.tap();else await l.click();};
 await page.goto(BASE+"/virtual-preschool");await expect(page.getByRole("heading",{name:/μαγική ανακάλυψη/i})).toBeVisible();
 await act(page.getByRole("button",{name:/5–6 ετών/}));await act(page.getByRole("button",{name:"Παιχνίδια",exact:true}));
 for(let i=0;i<30;i++){
  const [kind,name]=games[i%games.length],button=page.getByRole("button",{name:new RegExp(name)});
  await act(button);const stage=page.getByTestId("mission-stage");await expect(stage).toHaveAttribute("data-mission-kind",kind);
  const read=async()=>buildMission(kind,3,Number(await stage.getAttribute("data-mission-seed")));
  const first=await read();
  for(const round of first.rounds){await expect(stage.getByText(round.prompt,{exact:true})).toBeVisible();await act(stage.locator('[data-answer-id="'+round.correct+'"]'));}
  await expect(stage.getByRole("heading",{name:/Τα κατάφερες/})).toBeVisible();
  await act(stage.getByRole("button",{name:/Παίζω ξανά/}));expect((await read()).signature).not.toBe(first.signature);
  await act(page.getByRole("button",{name:/Όλα τα παιχνίδια/}));await expect(stage).toHaveCount(0);await expect(button).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth-window.innerWidth)).toBeLessThanOrEqual(1);
 }
 expect(errors).toEqual([]);console.log(info.project.name+": 30 completed gameplay/navigation cycles");
});
test("four recovered games keyboard or touch, rhythm and exit",async({page},info)=>{
 await page.goto(BASE+"/virtual-preschool");const touch=Boolean(info.project.use.hasTouch);
 const act=async(l:Locator)=>{if(touch)await l.tap();else{await l.focus();await l.press("Enter");}};
 await act(page.getByRole("button",{name:/3–4 ετών/}));await act(page.getByRole("button",{name:"Παιχνίδια",exact:true}));
 const food={apple:"μήλο",banana:"μπανάνα",carrot:"καρότο",berry:"φράουλα",cookie:"μπισκότο"} as Record<string,string>;
 const sort={r1:["κόκκινο μήλο","Κόκκινο καλάθι"],r2:["κόκκινο λουλούδι","Κόκκινο καλάθι"],b1:["μπλε ψάρι","Μπλε καλάθι"],b2:["μπλε σταγόνα","Μπλε καλάθι"],y1:["κίτρινος ήλιος","Κίτρινο καλάθι"],y2:["κίτρινο αστέρι","Κίτρινο καλάθι"]} as Record<string,string[]>;
 for(const [kind,name] of [["feed","Ταΐζω τον Πισιπούκ"],["sort","Τα Καλάθια των Χρωμάτων"],["necklace","Το Κολιέ του Πισιπούκ"],["music","Η Μπάντα του Πισιπούκ"]] as const){
  await act(page.getByRole("button",{name:new RegExp(name,"i")}));
  const h=page.getByTestId("legacy-mission");await expect(h.getByRole("dialog")).toBeVisible();
  const m=buildMission(kind,1,Number(await h.getAttribute("data-mission-seed")));
  if(kind==="feed"){for(const id of m.targets)await act(h.getByRole("button",{name:food[id],exact:true}));await expect(h.getByText(/Χόρτασα/)).toBeVisible();}
  if(kind==="sort"){for(const id of m.targets){await act(h.getByRole("button",{name:sort[id][0],exact:true}));await act(h.getByRole("button",{name:sort[id][1],exact:true}));}await expect(h.getByText(/Τα βρήκες όλα/)).toBeVisible();}
  if(kind==="necklace"){for(let n=0;n<m.goal;n++)await act(h.getByRole("button",{name:"Χάντρα",exact:true}).first());await act(h.getByRole("button",{name:/Δένω το κολιέ/}));await act(h.getByRole("button",{name:/Το δίνω στον Πισιπούκ/}));await expect(h.getByText(/Το φοράω/)).toBeVisible();}
  if(kind==="music"){await act(h.getByRole("button",{name:/Αντέγραψε τον ρυθμό/}));await expect(h.locator("[data-note-id]").first()).toBeEnabled({timeout:8000});for(const id of m.sequence)await act(h.locator('[data-note-id="'+id+'"]'));await expect(h.getByText(/Το έπαιξες!/)).toBeVisible();}
  await act(h.getByRole("button",{name:"Πίσω",exact:true}));await expect(h).toHaveCount(0);
 }
});
test("accessibility serious and critical findings block",async({page})=>{
 await page.goto(BASE+"/virtual-preschool");await expect(page.getByRole("heading",{name:/μαγική ανακάλυψη/i})).toBeVisible();
 for(const step of [0,1]){
  if(step){await page.getByRole("button",{name:"Παιχνίδια",exact:true}).click();await page.getByRole("button",{name:/Το ουράνιο τόξο/}).click();}
  const result=await new AxeBuilder({page}).withTags(["wcag2a","wcag2aa","wcag21a","wcag21aa","wcag22aa"]).analyze();
  expect(result.violations.filter(v=>v.impact==="serious"||v.impact==="critical").map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.map(n=>n.target)}))).toEqual([]);
 }
});
