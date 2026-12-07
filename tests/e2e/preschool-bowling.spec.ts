import {test,expect} from "@playwright/test";
import {bowlingMission} from "../../src/components/preschool/engine/bowlingMission";
const BASE=process.env.PRESCHOOL_BASE_URL||"http://127.0.0.1:4173";
test("canonical catalog opens real 3D bowling, misses, hits, replays",async({page})=>{
 test.setTimeout(120000);
 const errors:string[]=[];page.on("pageerror",e=>errors.push(e.message));
 await page.goto(BASE+"/virtual-preschool");await page.getByRole("button",{name:/2[,.]5.?[–-]3 ετών|2[–-]3 ετών/}).first().click();await page.getByRole("button",{name:"Παιχνίδια",exact:true}).click();
 await page.getByRole("button",{name:/Οι μαγικές μπάλες/}).click();
 const game=page.getByTestId("magic-bowling"),phase=game.getByTestId("bowling-phase");
 await expect(game.locator("canvas")).toBeVisible();await expect(phase).toHaveAttribute("data-state","ready",{timeout:30000});
 const m=bowlingMission(0,Number(await game.getAttribute("data-seed")));
 await game.locator('[data-lane="'+((m.rounds[0].targetLane+1)%m.lanes)+'"]').click();await game.getByRole("button",{name:"Κύλησε την μπάλα"}).click();
 await expect(phase).toHaveAttribute("data-state","miss",{timeout:20000});await game.getByRole("button",{name:"Δοκιμάζω ξανά"}).click();
 for(let i=0;i<m.rounds.length;i++){await expect(phase).toHaveAttribute("data-state","ready",{timeout:30000});await game.locator('[data-lane="'+m.rounds[i].targetLane+'"]').click();await game.getByRole("button",{name:"Κύλησε την μπάλα"}).click();await expect(phase).toHaveAttribute("data-state","hit",{timeout:20000});await game.getByRole("button",{name:i===m.rounds.length-1?"Ολοκλήρωση":"Επόμενος πύργος"}).click();}
 await expect(game.getByRole("heading",{name:"Τα κατάφερες!"})).toBeVisible();await game.getByRole("button",{name:"Νέα αποστολή 3D"}).click();await expect(phase).toHaveAttribute("data-state","ready",{timeout:30000});expect(bowlingMission(0,Number(await game.getAttribute("data-seed"))).signature).not.toBe(m.signature);
 await game.getByRole("button",{name:/Όλα τα παιχνίδια/}).click();await expect(game).toHaveCount(0);expect(errors).toEqual([]);
});
