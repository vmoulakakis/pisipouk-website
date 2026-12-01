import { expect, test } from "@playwright/test";
const base = process.env.PRESCHOOL_BASE_URL || "http://127.0.0.1:4173";
test("3D physics lab contact and new seed, then exit", async ({page}) => {
  const errors: string[] = [];
  page.on("pageerror", e => errors.push(e.message));
  const remote: string[] = [];
  page.on("request", r => { if (r.url().includes("cdn.babylonjs.com")) remote.push(r.url()); });
  await page.goto(base + "/virtual-preschool?lab=physics");
  await expect(page.locator("canvas[aria-label='Δοκιμή 3D φυσικής']")).toBeVisible();
  await expect(page.getByTestId("physics-status")).toHaveAttribute("data-state","contact",{timeout:20000});
  const first = await page.getByTestId("physics-seed").innerText();
  await page.getByRole("button",{name:"Νέα δοκιμή"}).click();
  await expect(page.getByTestId("physics-seed")).not.toHaveText(first);
  await expect(page.getByTestId("physics-status")).toHaveAttribute("data-state","contact",{timeout:20000});
  await page.getByRole("link",{name:"Επιστροφή στον Πισιπούκ"}).click();
  await expect(page.getByRole("heading",{name:/μαγική ανακάλυψη/i})).toBeVisible();
  expect(remote).toEqual([]); expect(errors).toEqual([]);
});
