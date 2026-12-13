import type { Example, ExampleProps } from "./model";

type Render = (props: ExampleProps) => void;
type App = { start(host: HTMLElement, mode: Example): Render | Promise<Render> };
type Source = { file: string; source: () => Promise<{ default: string }> };
type Framework = Record<Example, Source> & { label: string; app: () => Promise<App> };

// Keep imports lazy so switching tabs only loads the selected framework.
export const frameworks = {
  react: {
    label: "React",
    app: () => import("./react/main"),
    shared: { file: "Profile.tsx", source: () => import("./react/Profile.tsx?raw") },
    named: { file: "Named.tsx", source: () => import("./react/Named.tsx?raw") },
    siblings: { file: "Siblings.tsx", source: () => import("./react/Siblings.tsx?raw") },
  },
  angular: {
    label: "Angular",
    app: () => import("./angular/dist/angular/main.js"),
    shared: { file: "Profile.ts", source: () => import("./angular/Profile.ts?raw") },
    named: { file: "Named.html", source: () => import("./angular/Named.html?raw") },
    siblings: { file: "Siblings.html", source: () => import("./angular/Siblings.html?raw") },
  },
  svelte: {
    label: "Svelte",
    app: () => import("./svelte/main.svelte.js"),
    shared: { file: "Profile.svelte", source: () => import("./svelte/Profile.svelte?raw") },
    named: { file: "Named.svelte", source: () => import("./svelte/Named.svelte.in?raw") },
    siblings: { file: "Siblings.svelte", source: () => import("./svelte/Siblings.svelte.in?raw") },
  },
  vue: {
    label: "Vue",
    app: () => import("./vue/main"),
    shared: { file: "Profile.vue", source: () => import("./vue/Profile.vue?raw") },
    named: { file: "Named.vue", source: () => import("./vue/Named.vue?raw") },
    siblings: { file: "Siblings.vue", source: () => import("./vue/Siblings.vue?raw") },
  },
} satisfies Record<string, Framework>;

export const frameworkNames = Object.keys(frameworks) as (keyof typeof frameworks)[];
