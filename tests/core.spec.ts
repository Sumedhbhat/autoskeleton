import { expect, test } from "@playwright/test";

test("the standalone core masks a long list and releases observers on cleanup", async ({ page }) => {
  await page.route("**/core.js", (route) => route.fulfill({
    path: "packages/core/dist/index.js", contentType: "text/javascript",
  }));
  await page.route("**/list.html", (route) => route.fulfill({
    contentType: "text/html",
    body: `<!doctype html>
      <style>li { height: 60px }</style>
      <div data-autoskeleton aria-busy="true" style="display:contents;visibility:hidden"><ul></ul></div>
      <span data-autoskeleton-layer aria-hidden="true"></span>
      <button>Stop</button>
      <script type="module">
        import { fake, mountSkeleton } from "./core.js";
        const content = document.querySelector("div");
        const layer = document.querySelector("span");
        const rows = fake.list(100, i => fake.name(i));
        for (const row of rows) {
          const item = document.createElement("li");
          item.textContent = row;
          content.firstChild.append(item);
        }
        const stop = mountSkeleton(content, layer, { animation: "pulse", nonce: "test-nonce" });
        document.querySelector("button").onclick = stop;
      </script>`,
  }));
  await page.goto("/list.html");
  const bars = page.locator("[data-bone=text]");
  await expect(bars.first()).toBeVisible();
  expect(await bars.count()).toBeLessThan(100);
  await expect(bars.first()).toHaveCSS("animation-name", "autoskeleton-pulse");
  expect(await page.locator("#autoskeleton-styles").evaluate((el) => el.nonce)).toBe("test-nonce");
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await expect(bars.last()).toBeInViewport();
  await page.getByRole("button", { name: "Stop" }).click();
  await page.locator("ul").evaluate((el) => { el.textContent = "Changed"; });
  await page.setViewportSize({ width: 640, height: 480 });
  await page.evaluate(() => new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
  await expect(bars).toHaveCount(0);
});
