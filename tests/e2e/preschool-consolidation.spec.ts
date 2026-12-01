import { test, expect } from "@playwright/test";
const BASE = process.env.PRESCHOOL_BASE_URL || "http://127.0.0.1:4173";
test("unified catalog age filter and recovered music player return", async ({page}) => {
  await page.goto(BASE + "/virtual-preschool");
  await page.getByRole("button", {name:/2–3 ετών/}).click();
  await page.getByRole("button", {name:"Παιχνίδια", exact:true}).click();
  await expect(page.getByRole("button", {name:/Ταΐζω τον Πισιπούκ/})).toBeVisible();
  await expect(page.getByRole("button", {name:/Το Κολιέ του Πισιπούκ/})).toHaveCount(0);
  await page.getByRole("button", {name:/Η Μπάντα του Πισιπούκ/}).click();
  await expect(page.getByRole("dialog", {name:"Η Μπάντα του Πισιπούκ"})).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("button", {name:/Το ουράνιο τόξο/})).toBeVisible();
  await page.getByRole("button", {name:/5–6 ετών/}).click();
  await expect(page.getByRole("button", {name:/Το Κολιέ του Πισιπούκ/})).toBeVisible();
  await expect(page.getByRole("button", {name:/Ταΐζω τον Πισιπούκ/})).toHaveCount(0);
});
test("family mission and recovered story exist in the canonical shell", async ({page}) => {
  await page.goto(BASE + "/virtual-preschool");
  await page.getByRole("button",{name:"Παίζουμε μαζί",exact:true}).click();
  const heading = page.getByRole("heading",{name:"Κυνήγι χρωμάτων"});
  await expect(heading).toBeVisible();
  await page.getByRole("button",{name:"Άλλη αποστολή"}).click();
  await expect(heading).toHaveCount(0);
  await page.getByRole("button",{name:"Ιστορίες",exact:true}).click();
  await page.getByRole("button",{name:"Το αστέρι που έχασε τον δρόμο",exact:true}).click();
  await expect(page.getByText("Ένα μικρό αστέρι προσγειώθηκε στον κήπο του Πισιπούκ.")).toBeVisible();
});
