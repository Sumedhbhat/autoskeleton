import { readFileSync, writeFileSync } from "node:fs";
import { transformAngular, transformSvelte } from "../demo/named/transform.mjs";

for (const name of ["Named", "Siblings"]) {
  const angular = `demo/angular/${name}`;
  const svelte = `demo/svelte/${name}`;
  writeFileSync(`${angular}.generated.html`, transformAngular(readFileSync(`${angular}.html`, "utf8")));
  writeFileSync(`${svelte}.generated.svelte`, transformSvelte(readFileSync(`${svelte}.svelte.in`, "utf8")));
}
