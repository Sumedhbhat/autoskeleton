import assert from "node:assert/strict";
import { test } from "node:test";
import { makeUser } from "../demo/model.ts";
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { Skeleton, fake } from "@autoskeleton/react";
import "@angular/compiler";
import { bootstrapApplication } from "@angular/platform-browser";
import { renderApplication } from "@angular/platform-server";
import { Profile } from "../demo/angular/dist/angular/Profile.js";
import { h } from "vue";
import { renderToString as renderVue } from "vue/server-renderer";
import { Skeleton as VueSkeleton } from "@autoskeleton/vue";
import vue from "@vitejs/plugin-vue";
import { build } from "vite";
import { svelte } from "@sveltejs/vite-plugin-svelte";
import { render } from "svelte/server";

function checkLoading(html) {
  assert.ok(html.includes(fake.name()), html);
  assert.match(html, /aria-busy="true"/);
  assert.match(html, /aria-hidden="true"/);
  assert.match(html, /\binert\b/);
  assert.match(html, /visibility:\s*hidden/);
  assert.doesNotMatch(html, /data-bone|data-measured/);
}

test("React server rendering", () => {
  const profile = (data) => renderToString(createElement(Skeleton, {
    data, placeholder: fake.name(),
  }, (name) => createElement("strong", null, name)));
  checkLoading(profile(null));
  assert.match(profile("Ada"), /<strong>Ada<\/strong>/);
  assert.doesNotMatch(profile("Ada"), /aria-hidden|inert/);
});

test("Angular server rendering", async () => {
  const html = await renderApplication((context) => bootstrapApplication(Profile, {}, context), {
    document: "<profile-demo></profile-demo>",
    url: "http://localhost/",
    allowedHosts: ["localhost"],
  });
  checkLoading(html);
});

test("Svelte server rendering", async () => {
  await build({
    configFile: false,
    plugins: [svelte()],
    build: { ssr: "demo/svelte/Profile.svelte", outDir: "demo/svelte/dist" },
    ssr: { noExternal: ["@autoskeleton/svelte"] },
    logLevel: "error",
  });
  const { default: Component } = await import("../demo/svelte/dist/Profile.js");
  const { body } = render(Component, { props: { user: null, refreshing: false } });
  checkLoading(body);
});

test("Vue server rendering", async () => {
  const profile = (data, loading = false) => renderVue(h(VueSkeleton, {
    data, loading, placeholder: fake.name(),
  }, { default: ({ value, loading }) => h("strong", { "data-busy": loading }, value) }));
  checkLoading(await profile(null));
  const loaded = await profile("Ada");
  assert.match(loaded, /<strong data-busy="false">Ada<\/strong>/);
  assert.doesNotMatch(loaded, /aria-hidden|inert/);
  const refresh = await profile("Ada", true);
  assert.match(refresh, /<strong data-busy="true">Ada<\/strong>/);
  assert.match(refresh, /aria-busy="true"/);
});

function checkNamed(html) {
  assert.equal(html.match(/aria-busy="true"/g)?.length, 2);
  assert.equal(html.match(/<li\b/g)?.length, 2);
  for (const { name } of fake.list(2, makeUser)) assert.ok(html.includes(name), html);
  assert.match(html, /Team/);
  assert.doesNotMatch(html, /Maya Rao|data-measured/);
}

test("named props reach all four server renderers before the first child render", async () => {
  const { Named } = await import("../demo/angular/dist/angular/Named.js");
  checkNamed(await renderApplication((context) => bootstrapApplication(Named, {}, context), {
    document: "<profile-demo></profile-demo>", url: "http://localhost/", allowedHosts: ["localhost"],
  }));

  await build({
    configFile: false,
    plugins: [svelte(), vue()],
    build: {
      ssr: true, outDir: "demo/named/dist",
      rolldownOptions: { input: {
        react: "demo/react/Named.tsx",
        svelte: "demo/svelte/Named.generated.svelte",
        vue: "demo/vue/Named.vue",
      } },
    },
    ssr: { noExternal: ["@autoskeleton/svelte"] },
    logLevel: "error",
  });
  const { Named: ReactExample } = await import("../demo/named/dist/react.js");
  const { default: SvelteExample } = await import("../demo/named/dist/svelte.js");
  const { default: VueExample } = await import("../demo/named/dist/vue.js");
  const props = { user: null, users: null, refreshing: false };
  checkNamed(renderToString(createElement(ReactExample, props)));
  checkNamed(render(SvelteExample, { props }).body);
  checkNamed(await renderVue(h(VueExample, props)));
});
