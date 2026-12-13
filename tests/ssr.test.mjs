import assert from "node:assert/strict";
import { test } from "node:test";
import { frameworkNames } from "../demo/frameworks.ts";
import { makeUser, maya } from "../demo/model.ts";
import { fake } from "@autoskeleton/core";
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { Element, HtmlParser, Text } from "@angular/compiler";
import { bootstrapApplication } from "@angular/platform-browser";
import { renderApplication } from "@angular/platform-server";
import { Profile as AngularProfile } from "../demo/angular/dist/angular/Profile.js";
import { Named as AngularNamed } from "../demo/angular/dist/angular/Named.js";
import { h } from "vue";
import { renderToString as renderVue } from "vue/server-renderer";
import { Skeleton as VueSkeleton } from "@autoskeleton/vue";
import vue from "@vitejs/plugin-vue";
import { build } from "vite";
import { svelte } from "@sveltejs/vite-plugin-svelte";
import { render } from "svelte/server";
import root from "../package.json" with { type: "json" };

// Use the same components as the playground. Angular is compiled by demo:compile.
await build({
  configFile: false,
  plugins: [svelte(), vue()],
  build: {
    ssr: true, outDir: "tests/dist/ssr",
    rolldownOptions: { input: {
      react: "demo/react/Profile.tsx",
      reactNamed: "demo/react/Named.tsx",
      svelte: "demo/svelte/Profile.svelte",
      svelteNamed: "demo/svelte/Named.generated.svelte",
      vue: "demo/vue/Profile.vue",
      vueNamed: "demo/vue/Named.vue",
    } },
  },
  ssr: { noExternal: ["@autoskeleton/svelte"] },
  logLevel: "error",
});
const { Profile: ReactProfile } = await import("./dist/ssr/react.js");
const { Named: ReactNamed } = await import("./dist/ssr/reactNamed.js");
const { default: SvelteProfile } = await import("./dist/ssr/svelte.js");
const { default: SvelteNamed } = await import("./dist/ssr/svelteNamed.js");
const { default: VueProfile } = await import("./dist/ssr/vue.js");
const { default: VueNamed } = await import("./dist/ssr/vueNamed.js");

function renderAngular(Component, props) {
  return renderApplication(async (context) => {
    const app = await bootstrapApplication(Component, {}, context);
    for (const [key, value] of Object.entries(props)) app.components[0].setInput(key, value);
    app.tick();
    return app;
  }, { document: "<profile-demo></profile-demo>", url: "http://localhost/", allowedHosts: ["localhost"] });
}

const profiles = {
  react: (props) => renderToString(createElement(ReactProfile, props)),
  angular: (props) => renderAngular(AngularProfile, props),
  svelte: (props) => render(SvelteProfile, { props }).body,
  vue: (props) => renderVue(h(VueProfile, props)),
};

// Frameworks insert hydration comments between text nodes. Read the live
// region's text from parsed HTML without rewriting the server output.
function statusText(html) {
  const { rootNodes, errors } = new HtmlParser().parse(html, "profile.html");
  assert.deepEqual(errors, []);
  const statuses = [];
  function visit(nodes) {
    for (const node of nodes) {
      if (!(node instanceof Element)) continue;
      if (node.attrs.some((attr) => attr.name === "role" && attr.value === "status")) {
        statuses.push(node);
      }
      visit(node.children);
    }
  }
  visit(rootNodes);
  assert.equal(statuses.length, 1, html);
  return statuses[0].children.filter((node) => node instanceof Text).map((node) => node.value).join("");
}

test("status text ignores multiline hydration comments and preserves escaped text", () => {
  const html = '<span role="status">Loading<!-- marker\ncontinued --> &lt;profile&gt;</span>';
  assert.equal(statusText(html), "Loading <profile>");
});

test("all adapter workspaces have playground, browser and server coverage", () => {
  const adapters = root.workspaces.filter((dir) => dir !== "packages/core");
  assert.deepEqual(new Set(frameworkNames.map((name) => "packages/" + name)), new Set(adapters));
  assert.deepEqual(new Set(Object.keys(profiles)), new Set(frameworkNames));
});

for (const framework of frameworkNames) {
  test(`${framework} server rendering preserves the loading, loaded and refresh contract`, async () => {
    for (const [user, refreshing] of [[null, false], [maya, false], [maya, true]]) {
      const html = await profiles[framework]({ user, refreshing });
      const busy = !user || refreshing;
      const wrapper = html.match(/<div\b[^>]*\bdata-autoskeleton(?=[\s=>])[^>]*>/)?.[0];
      assert.ok(wrapper, html);
      assert.match(wrapper, /display:\s*contents/);
      assert.ok(html.includes(user?.name ?? fake.name()), html);
      assert.equal(html.includes("data-autoskeleton-layer"), busy, html);
      assert.equal(statusText(html), busy ? "Loading profile" : "", html);
      assert.doesNotMatch(html, /data-bone|data-measured/);
      if (busy) {
        assert.match(wrapper, /aria-busy="true"/);
        assert.match(wrapper, /aria-hidden="true"/);
        assert.match(wrapper, /\binert\b/);
        assert.match(wrapper, /visibility:\s*hidden/);
      } else {
        assert.doesNotMatch(wrapper, /aria-busy|aria-hidden|inert|visibility:\s*hidden/);
      }
    }
  });
}

test("Vue exposes the selected value and busy state to the slot", async () => {
  for (const loading of [false, true]) {
    const html = await renderVue(h(VueSkeleton, { data: "Ada", placeholder: fake.name(), loading }, {
      default: ({ value, loading }) => h("strong", { "data-busy": loading }, value),
    }));
    assert.ok(html.includes(`<strong data-busy="${loading}">Ada</strong>`), html);
  }
});

function checkNamed(html) {
  assert.equal(html.match(/aria-busy="true"/g)?.length, 2);
  assert.equal(html.match(/<li\b/g)?.length, 2);
  for (const { name } of fake.list(2, makeUser)) assert.ok(html.includes(name), html);
  assert.match(html, /Team/);
  assert.doesNotMatch(html, /Maya Rao|data-measured/);
}

test("named props reach the server renderers before the first child render", async () => {
  const props = { user: null, users: null, refreshing: false };
  checkNamed(await renderAngular(AngularNamed, props));
  checkNamed(renderToString(createElement(ReactNamed, props)));
  checkNamed(render(SvelteNamed, { props }).body);
  checkNamed(await renderVue(h(VueNamed, props)));
});
