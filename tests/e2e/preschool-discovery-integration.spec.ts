import { test, expect } from "@playwright/test";
test("integrated discovery lab preserves the live preschool navigation", async ({page})=>{
 await page.goto("/virtual-preschool");
 await page.getByRole("button",{name:"Εργαστήρια",exact:true}).click();
 await expect(page.getByRole("heading",{name:"Τα εργαστήρια του Πισιπούκ"})).toBeVisible();
 await page.getByRole("button",{name:"Νότα Ντο",exact:true}).click();
 await expect(page.getByRole("status").filter({hasText:"Άκουσες: Ντο"})).toBeVisible();
 await page.getByRole("button",{name:"Ολοκλήρωσα τη δραστηριότητα",exact:true}).click();
 await page.getByRole("button",{name:"Φτιάχνω ιστορία",exact:true}).click();
 await page.getByRole("button",{name:"Δημιούργησε ιστορία"}).click();
 await expect(page.getByText("Το ταξίδι τους τελείωσε με χαρά.",{exact:false})).toBeVisible();
 await page.getByRole("button",{name:"Για μεγάλους",exact:true}).last().click();
 await page.getByRole("button",{name:"Συνέχεια για ενήλικο"}).click();
 await expect(page.getByText("Ολοκληρωμένες: 1 / 4")).toBeVisible();
 await page.getByRole("button",{name:"Αρχική",exact:true}).click();
 await expect(page.getByRole("heading",{name:"Κάθε μέρα, μια μικρή μαγική ανακάλυψη!"})).toBeVisible();
});