import { expect, test } from "@playwright/test";
import { frameworkNames } from "../demo/frameworks";
import { makeUser } from "../demo/model";

for (const framework of frameworkNames) {
  for (const example of ["named", "siblings"]) {
    test(`${framework} ${example} stays in place while the avatar is pending`, async ({ page }) => {
      const siblings = example === "siblings";
      const errors: string[] = [];
      page.on("pageerror", (error) => errors.push(error.message));
      // A pending response must not leave a transparent hole after the
      // layer is gone. Keep it pending until we inspect the handoff.
      let release!: () => void;
      const pending = new Promise<void>((resolve) => { release = resolve; });
      await page.route("**/avatar.svg", async (route) => {
        await pending;
        await route.continue();
      });
      await page.goto(`/?framework=${framework}&example=${example}`);
      const host = page.locator("profile-demo");
      const image = host.locator("img");
      const layers = host.locator("[data-autoskeleton-layer]");
      const rows = host.locator("li");
      const heading = host.locator("h2");
      const title = siblings ? "Friends" : "Team";
      const initialImage = await image.elementHandle();
      try {
        await expect(layers).toHaveCount(siblings ? 1 : 2);
        await expect(host.locator("[data-bone=text]")).toHaveCount(6);
        await expect(heading).toHaveText(makeUser(0).name);
        await expect(rows).toHaveText([makeUser(0).name, makeUser(1).name]);
        await expect(host.locator("h3")).toHaveText(title);
        await expect(image).toHaveAttribute("src", makeUser(0).avatar);
        await expect(host.locator("article")).toHaveCount(siblings ? 0 : 1);

        for (const width of [1280, 375]) {
          await page.setViewportSize({ width, height: 900 });
          await page.emulateMedia({ reducedMotion: width === 375 ? "reduce" : "no-preference" });
          await expect(host.locator("[data-bone=block]").first()).toBeVisible();
          const samples = await page.evaluate(async () => {
            const root = document.querySelector("profile-demo")!;
            const next = () => new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
            const sample = () => {
              const image = root.querySelector("img")!;
              const hidden = getComputedStyle(image).visibility === "hidden";
              const covered = hidden
                ? root.querySelector("[data-bone=block]") !== null
                : getComputedStyle(image).backgroundColor !== "rgba(0, 0, 0, 0)";
              const boxes = ["profile-demo", "img", "h2", "aside", "ul"].map((selector) => {
                const { x, y, width, height } = document.querySelector(selector)!.getBoundingClientRect();
                return [x, y, width, height];
              });
              return { boxes, covered, hidden };
            };
            await next();
            await next();
            const frames = [sample()];
            document.querySelectorAll("button")[1]!.click();
            for (let i = 0; i < 14; i++) {
              await next();
              frames.push(sample());
            }
            return frames;
          });
          expect(samples[0]!.hidden).toBe(true);
          expect(samples.at(-1)!.hidden).toBe(false);
          for (const sample of samples) {
            expect(sample.boxes).toEqual(samples[0]!.boxes);
            expect(sample.covered).toBe(true);
          }
          await expect(layers).toHaveCount(0);
          await expect(heading).toHaveText("Maya Rao");
          await expect(rows).toHaveText(["Maya Rao", "Sam Lee"]);
          await expect(image).toHaveAttribute("data-autoskeleton-image", "");
          if (width === 1280) {
            await page.getByRole("button", { name: "Refreshing" }).click();
            await expect(image).not.toHaveAttribute("data-autoskeleton-image");
            await expect(heading).toBeHidden();
          }
        }
      } finally {
        release();
      }
      await expect(image).not.toHaveAttribute("data-autoskeleton-image");
      await image.evaluate((img) => (img as HTMLImageElement).decode());
      await expect(image).toHaveCSS("width", "64px");
      expect(await initialImage!.evaluate((el) => el.isConnected)).toBe(true);
      expect(errors).toEqual([]);
    });
  }
}

test("a failed avatar request releases the temporary fill", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  let fail!: () => void;
  const pending = new Promise<void>((resolve) => { fail = resolve; });
  await page.route("**/avatar.svg", async (route) => {
    await pending;
    await route.abort();
  });
  await page.goto("/?framework=react&example=siblings");
  await expect(page.locator("[data-bone=block]").first()).toBeVisible();
  const avatar = page.locator("profile-demo img");
  try {
    await page.getByRole("button", { name: "Loaded" }).click();
    await expect(avatar).toHaveAttribute("data-autoskeleton-image", "");
    await expect(page.locator("h2")).toBeVisible();
  } finally {
    fail();
  }
  await expect(avatar).not.toHaveAttribute("data-autoskeleton-image");
  await expect(avatar).toHaveJSProperty("naturalWidth", 0);
});
