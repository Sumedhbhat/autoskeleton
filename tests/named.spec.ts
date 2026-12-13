import { expect, test } from "@playwright/test";
import { frameworkNames } from "../demo/frameworks";
import { makeUser } from "../demo/model";

for (const framework of frameworkNames) {
  test(`${framework} swaps named props before rendering and restores the same children`, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.goto(`/?framework=${framework}&example=named`);
    const name = page.locator("article h2");
    const rows = page.locator("aside li");
    const card = page.locator("article");
    const layers = page.locator("[data-autoskeleton-layer]");
    async function checkFake() {
      await expect(name).toHaveText(makeUser(0).name);
      await expect(name).toBeHidden();
      await expect(rows).toHaveText([makeUser(0).name, makeUser(1).name]);
      await expect(page.locator("aside h3")).toHaveText("Team");
      await expect(layers).toHaveCount(2);
      await expect(layers.first().locator("[data-bone=block]").first()).toBeVisible();
      await expect(layers.last().locator("[data-bone=text]")).toHaveCount(3);
    }
    await checkFake();
    const initialCard = await card.elementHandle();
    const initialList = await page.locator("ul").elementHandle();
    if (process.env.CAPTURE) {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.locator("section").screenshot({ path: `test-results/named-${framework}-loading.png` });
    }
    for (const state of ["Refreshing", "Loading"]) {
      await page.getByRole("button", { name: "Loaded" }).click();
      await expect(name).toBeVisible();
      await expect(name).toHaveText("Maya Rao");
      await expect(rows).toHaveText(["Maya Rao", "Sam Lee"]);
      await expect(layers).toHaveCount(0);
      if (process.env.CAPTURE && state === "Refreshing") {
        await page.locator("section").screenshot({ path: `test-results/named-${framework}-loaded.png` });
      }
      await page.getByRole("button", { name: state }).click();
      await checkFake();
      expect(await initialCard!.evaluate((el) => el.isConnected)).toBe(true);
      expect(await initialList!.evaluate((el) => el.isConnected)).toBe(true);
    }
    expect(errors).toEqual([]);
  });
}
