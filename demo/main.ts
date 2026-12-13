import hljs from "highlight.js/lib/core";
import typescript from "highlight.js/lib/languages/typescript";
import xml from "highlight.js/lib/languages/xml";
import { maya } from "./model";

hljs.registerLanguage("typescript", typescript);
hljs.registerLanguage("xml", xml);

const examples = {
  vue: {
    file: "Profile.vue",
    source: () => import("./vue/Profile.vue?raw"),
    app: () => import("./vue/main"),
  },
  svelte: {
    file: "Profile.svelte",
    source: () => import("./svelte/Profile.svelte?raw"),
    app: () => import("./svelte/main.svelte.js"),
  },
  angular: {
    file: "Profile.ts",
    source: () => import("./angular/Profile.ts?raw"),
    app: () => import("./angular/dist/angular/main.js"),
  },
  react: {
    file: "Profile.tsx",
    source: () => import("./react/Profile.tsx?raw"),
    app: () => import("./react/main"),
  },
};

const namedExamples = {
  vue: { file: "Named.vue", source: () => import("./vue/Named.vue?raw") },
  react: { file: "Named.tsx", source: () => import("./react/Named.tsx?raw") },
  angular: { file: "Named.html", source: () => import("./angular/Named.html?raw") },
  svelte: { file: "Named.svelte", source: () => import("./svelte/Named.svelte.in?raw") },
};

const siblingExamples = {
  vue: { file: "Siblings.vue", source: () => import("./vue/Siblings.vue?raw") },
  react: { file: "Siblings.tsx", source: () => import("./react/Siblings.tsx?raw") },
  angular: { file: "Siblings.html", source: () => import("./angular/Siblings.html?raw") },
  svelte: { file: "Siblings.svelte", source: () => import("./svelte/Siblings.svelte.in?raw") },
};

const params = new URLSearchParams(location.search);
const framework = params.get("framework") ?? "react";
const requested = params.get("example");
const mode = requested === "siblings" || requested === "named" ? requested : "shared";
const key = Object.hasOwn(examples, framework) ? framework as keyof typeof examples : "react";
const example = { shared: examples, named: namedExamples, siblings: siblingExamples }[mode][key];
for (const link of document.querySelectorAll<HTMLAnchorElement>("nav a, .mode a")) {
  const url = new URL(link.href);
  const target = url.searchParams.get("example") ?? mode;
  const tab = url.searchParams.get("framework") ?? key;
  if (target === mode && tab === key) link.setAttribute("aria-current", "page");
  link.href = `?framework=${tab}&example=${target}`;
}
document.querySelector("figcaption")!.textContent = example.file;
const [source, app] = await Promise.all([example.source(), examples[key].app()]);
document.querySelector("code")!.innerHTML = hljs.highlight(source.default, { language: key === "svelte" || key === "vue" || (mode !== "shared" && key === "angular") ? "xml" : "typescript" }).value;
const host = document.querySelector<HTMLElement>("profile-demo")!;
host.dataset.example = mode;
const render = await app.start(host, mode);
const buttons = document.querySelectorAll("button");
function select(state: string) {
  for (const button of buttons) button.setAttribute("aria-pressed", String(button.textContent === state));
  const missing = state === "Loading";
  render({
    user: missing ? null : maya,
    users: missing ? null : [maya, { ...maya, name: "Sam Lee" }],
    refreshing: state === "Refreshing",
  });
}
// Animate only the example, leaving the controls and source panel in place.
// The layout and image handoff must also work with transitions disabled.
let selection = 0;
for (const button of buttons) button.onclick = () => {
  const current = ++selection;
  const state = button.textContent!;
  if (state !== "Loaded" || !document.startViewTransition ||
      matchMedia("(prefers-reduced-motion: reduce)").matches || !host.querySelector("[aria-busy]")) {
    select(state);
    return;
  }
  document.startViewTransition(() => {
    if (current === selection) select(state);
  });
};
select("Loading");
