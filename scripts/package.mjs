import { copyFileSync, cpSync, readFileSync, writeFileSync } from "node:fs";
import { autoskeletonCss, version } from "@autoskeleton/core";
import manifest from "../package.json" with { type: "json" };

// Code and screenshots live in the repo, outside the published tarballs.
const readme = readFileSync("README.md", "utf8").replace(
  /\]\((demo|assets)\//g,
  "](https://github.com/Sumedhbhat/autoskeleton/blob/main/$1/",
);
// npm builds in workspace order. Release CI uses the same order to publish.
if (manifest.workspaces[0] !== "packages/core") throw new Error("Build @autoskeleton/core first");
for (const dir of manifest.workspaces) {
  const pkg = JSON.parse(readFileSync(`${dir}/package.json`, "utf8"));
  const name = dir.slice("packages/".length);
  if (!/^packages\/[a-z][a-z0-9-]*$/.test(dir) || pkg.name !== `@autoskeleton/${name}`) {
    throw new Error(`Expected ${dir} to contain @autoskeleton/${name}`);
  }
  if (pkg.version !== version || (name !== "core" && pkg.dependencies?.["@autoskeleton/core"] !== version)) {
    throw new Error(`${dir} must match @autoskeleton/core ${version}`);
  }
  writeFileSync(`${dir}/dist/styles.css`, autoskeletonCss + "\n");
  writeFileSync(`${dir}/VERSION`, version + "\n");
  copyFileSync("LICENSE", `${dir}/LICENSE`);
  writeFileSync(`${dir}/README.md`, readme);
  cpSync("skill", `${dir}/skill`, { recursive: true });
}
