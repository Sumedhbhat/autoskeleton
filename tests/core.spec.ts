import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.route("**/core.js", (route) => route.fulfill({
    path: "packages/core/dist/index.js", contentType: "text/javascript",
  }));
});

test("the standalone core masks a long list and releases observers on cleanup", async ({ page }) => {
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

test("a nested skeleton stays aligned when its parent resolves first", async ({ page }) => {
  await page.route("**/nested.html", (route) => route.fulfill({
    contentType: "text/html",
    body: `<!doctype html>
      <main style="padding: 200px 0 0 300px">
        <div data-autoskeleton aria-busy="true">
          <section>
            <div data-autoskeleton aria-busy="true"><span>Nested profile</span></div>
            <span data-autoskeleton-layer></span>
            <span data-autoskeleton-sr role="status">Loading profile</span>
          </section>
        </div>
        <span data-autoskeleton-layer></span>
      </main>
      <button>Reveal parent</button>
      <script type="module">
        import { mountSkeleton } from "./core.js";
        const [outer, inner] = document.querySelectorAll("div");
        const stop = mountSkeleton(outer, outer.nextElementSibling);
        mountSkeleton(inner, inner.nextElementSibling);
        document.querySelector("button").onclick = () => {
          outer.removeAttribute("aria-busy");
          stop();
          outer.nextElementSibling.remove();
        };
      </script>`,
  }));
  await page.goto("/nested.html");
  const inner = page.locator("section [data-bone=text]");
  await expect(inner).toHaveCount(1);
  await expect(inner).toBeHidden();
  await expect(page.locator("main > [data-autoskeleton-layer] [data-bone=text]")).toHaveCount(1);
  await expect(page.locator("section div")).toHaveCSS("display", "contents");
  await page.getByRole("button").click();
  await expect(inner).toBeVisible();
  const offset = await inner.evaluate((bone) => {
    const bar = bone.getBoundingClientRect();
    const text = document.querySelector("section div span")!.getBoundingClientRect();
    return {
      x: Math.abs(bar.left - text.left),
      y: Math.abs((bar.top + bar.bottom - text.top - text.bottom) / 2),
    };
  });
  expect(offset.x).toBeLessThan(1);
  expect(offset.y).toBeLessThan(1);
  await expect(page.locator("main > [data-autoskeleton-layer]")).toHaveCount(0);
});

test("scaled ancestors preserve geometry, corner radii and text gaps", async ({ page }) => {
  await page.route("**/scaled.html", (route) => route.fulfill({
    contentType: "text/html",
    body: `<!doctype html>
      <main style="transform:scale(.5,.75); transform-origin:top left; padding:48px">
        <div data-autoskeleton aria-busy="true">
          <img style="display:block;margin-left:40px;border-radius:12px" width="40" height="40" alt="">
          <section style="width:80px;overflow:hidden;border-radius:20%">
            <img style="display:block" width="80" height="80" alt="">
          </section>
          <p>First<span style="margin-left:30px">Second</span></p>
        </div>
        <span data-autoskeleton-layer></span>
      </main>
      <script type="module">
        import { mountSkeleton } from "./core.js";
        mountSkeleton(document.querySelector("div"), document.querySelector("[data-autoskeleton-layer]"));
      </script>`,
  }));
  await page.goto("/scaled.html");
  const bones = page.locator("[data-bone=block]");
  await expect(bones).toHaveCount(2);
  for (const [i, radius] of ["12px", "16px"].entries()) {
    const bone = bones.nth(i);
    await expect(bone).toBeVisible();
    expect(await bone.boundingBox()).toEqual(await page.locator("img").nth(i).boundingBox());
    expect.soft(await bone.evaluate((el) => getComputedStyle(el).borderTopLeftRadius)).toBe(radius);
  }
  expect(await page.locator("[data-bone=text]").count()).toBe(2);
});

test("the last busy wrapper to reveal covers pending images in either order", async ({ page }) => {
  let release!: () => void;
  const pending = new Promise<void>((resolve) => { release = resolve; });
  await page.route("**/avatar.svg", async (route) => {
    await pending;
    await route.continue();
  });
  await page.route("**/image.html", (route) => route.fulfill({
    contentType: "text/html",
    body: `<!doctype html>
      <div data-autoskeleton aria-busy="true">
        <div data-autoskeleton aria-busy="true"><img width="64" height="64" alt=""></div>
      </div>
      <button>Toggle parent</button><button>Toggle child</button>
      <script type="module">
        import { mountSkeleton } from "./core.js";
        const image = document.querySelector("img");
        document.querySelectorAll("div").forEach((content, i) => {
          const layer = document.createElement("span");
          layer.setAttribute("data-autoskeleton-layer", "");
          content.after(layer);
          let stop = mountSkeleton(content, layer);
          document.querySelectorAll("button")[i].onclick = () => {
            if (content.hasAttribute("aria-busy")) {
              if (!image.src) image.src = "/avatar.svg";
              content.removeAttribute("aria-busy");
              stop();
              layer.remove();
            } else {
              content.setAttribute("aria-busy", "true");
              content.after(layer);
              stop = mountSkeleton(content, layer);
            }
          };
        });
      </script>`,
  }));
  await page.goto("/image.html");
  const image = page.locator("img");
  const parent = page.getByRole("button", { name: "Toggle parent" });
  const child = page.getByRole("button", { name: "Toggle child" });
  try {
    await child.click();
    await expect(image).not.toHaveAttribute("data-autoskeleton-image");
    await parent.click();
    await expect(image).toHaveAttribute("data-autoskeleton-image", "");
    await parent.click();
    await expect(image).not.toHaveAttribute("data-autoskeleton-image");
    await child.click();
    await parent.click();
    await expect(image).not.toHaveAttribute("data-autoskeleton-image");
    await child.click();
    await expect(image).toHaveAttribute("data-autoskeleton-image", "");
  } finally {
    release();
  }
  await expect(image).not.toHaveAttribute("data-autoskeleton-image");
});

test("server CSS conceals embedded content before hydration", async ({ page }) => {
  await page.setContent(`<div data-autoskeleton aria-busy="true">
    <iframe srcdoc="<p>Embedded content</p>"></iframe><canvas></canvas>
  </div>`);
  await page.addStyleTag({ path: "packages/core/dist/styles.css" });
  for (const selector of ["iframe", "canvas"]) {
    await expect(page.locator(selector)).toHaveCSS("visibility", "hidden");
    expect(await page.locator(selector).evaluate((el) => el.getBoundingClientRect().width)).toBeGreaterThan(0);
  }
});
