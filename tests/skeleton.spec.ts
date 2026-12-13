import { expect, test } from "@playwright/test";
import { frameworkNames, frameworks } from "../demo/frameworks";

for (const framework of frameworkNames) {
  test.describe(framework, () => {
    test.beforeEach(async ({ page }) => {
      page.on("pageerror", (error) => { throw error; });
      await page.goto("/?framework=" + framework);
      await expect(page.locator("[data-bone=text]").first()).toBeVisible();
    });

    test("tracks new content, reflow and reduced motion", async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      const bars = page.locator("[data-bone=text]");
      expect(await bars.first().evaluate((el) => getComputedStyle(el, "::after").content)).toBe("none");
      await page.locator("p").evaluate((el) => {
        el.textContent = "one\ntwo\nthree";
      });
      await expect(bars).toHaveCount(4);
      await page.setViewportSize({ width: 375, height: 700 });
      await expect.poll(() => page.evaluate(() => {
        const image = document.querySelector("img")!.getBoundingClientRect();
        const block = document.querySelector("[data-bone=block]")!.getBoundingClientRect();
        return Math.abs(image.left - block.left) + Math.abs(image.top - block.top);
      })).toBeLessThan(1);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
      await page.locator("p").evaluate((el) => el.setAttribute("data-skeleton", "ignore"));
      await expect(bars).toHaveCount(1);
      await page.getByRole("button", { name: "Loaded" }).click();
      await expect(page.locator("[data-measured]")).toHaveCount(0);
    });

    test("measures the component, swaps in data and masks a refresh", async ({ page }) => {
      const content = page.locator("[data-autoskeleton]");
      const name = page.locator("h2");
      await expect(page.locator("nav [aria-current]")).toHaveText(frameworks[framework].label);
      await expect(page.locator("figcaption")).toHaveText(frameworks[framework].shared.file);
      await expect(page.locator("[data-autoskeleton] + [data-autoskeleton-layer] + [data-autoskeleton-sr]")).toHaveCount(1);
      await expect(content).toHaveCSS("display", "contents");
      await expect(content).toHaveAttribute("inert", "");
      await expect(content).toHaveAttribute("aria-busy", "true");
      const status = page.getByRole("status");
      await expect(status).toHaveText("Loading profile");
      const liveRegion = await status.elementHandle();
      await expect(name).toBeHidden();
      await expect(page.locator("[data-bone=text]")).toHaveCount(3);
      const avatar = page.locator("[data-bone=block]").first();
      await expect(avatar).toHaveCSS("border-radius", "9999px");
      const rect = await avatar.boundingBox();
      if (process.env.CAPTURE) {
        await page.emulateMedia({ reducedMotion: "reduce" });
        await page.locator("figure").screenshot({ path: `assets/${framework}.png` });
        await page.locator("main").screenshot({ path: `test-results/${framework}-demo.png` });
      }
      await page.getByRole("button", { name: "Loaded" }).click();
      await expect(name).toBeVisible();
      await expect(name).toHaveText("Maya Rao");
      expect(await page.locator("img").boundingBox()).toEqual(rect);
      await expect(status).toBeEmpty();
      await expect(page.locator("[data-autoskeleton] + [data-autoskeleton-sr]")).toHaveCount(1);
      await expect(page.locator("[data-autoskeleton-layer]")).toHaveCount(0);
      await expect(content).not.toHaveAttribute("inert");
      await expect(page.locator("[data-bone]")).toHaveCount(0);
      await page.getByRole("button", { name: "Refreshing" }).click();
      await expect(name).toHaveText("Maya Rao");
      await expect(name).toBeHidden();
      await expect(avatar).toBeVisible();
      await expect(status).toHaveText("Loading profile");
      expect(await liveRegion!.evaluate((el) => el.isConnected)).toBe(true);
      await page.getByRole("button", { name: "Loading" }).click();
      await expect(name).not.toHaveText("Maya Rao");
      await expect(page.locator("[data-autoskeleton-layer]")).toHaveCount(1);
    });
  });
}
