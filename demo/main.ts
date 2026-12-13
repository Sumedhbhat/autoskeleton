import hljs from "highlight.js/lib/core";
import typescript from "highlight.js/lib/languages/typescript";
import xml from "highlight.js/lib/languages/xml";
import { frameworks, frameworkNames } from "./frameworks";
import { maya } from "./model";

hljs.registerLanguage("typescript", typescript);
hljs.registerLanguage("xml", xml);

const params = new URLSearchParams(location.search);
const key = frameworkNames.find((name) => name === params.get("framework")) ?? "react";
const requested = params.get("example");
const mode = requested === "siblings" || requested === "named" ? requested : "shared";
const nav = document.querySelector("nav")!;
for (const name of frameworkNames) {
  const link = document.createElement("a");
  link.textContent = frameworks[name].label;
  link.href = `?framework=${name}&example=${mode}`;
  if (name === key) link.setAttribute("aria-current", "page");
  nav.append(link);
}
for (const link of document.querySelectorAll<HTMLAnchorElement>(".mode a")) {
  const target = new URL(link.href).searchParams.get("example");
  if (target === mode) link.setAttribute("aria-current", "page");
  link.href = `?framework=${key}&example=${target}`;
}
const framework = frameworks[key];
const example = framework[mode];
document.querySelector("figcaption")!.textContent = example.file;
const [source, app] = await Promise.all([example.source(), framework.app()]);
const language = /\.tsx?$/.test(example.file) ? "typescript" : "xml";
document.querySelector("code")!.innerHTML = hljs.highlight(source.default, { language }).value;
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
