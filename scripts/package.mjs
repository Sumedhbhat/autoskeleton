import { copyFileSync, cpSync, readFileSync, writeFileSync } from "node:fs";
import { autoskeletonCss, version } from "@autoskeleton/core";
import manifest from "../package.json" with { type: "json" };

// Code and screenshots live in the repo, outside the published tarballs.
const readme = readFileSync("README.md", "utf8").replace(
  /\]\((demo|assets)\//g,
  "](https://github.com/Sumedhbhat/autoskeleton/blob/main/$1/",
);
for (const dir of manifest.workspaces) {
  const pkg = JSON.parse(readFileSync(`${dir}/package.json`, "utf8"));
  if (pkg.version !== version || (pkg.dependencies && pkg.dependencies["@autoskeleton/core"] !== version)) {
    throw new Error(`${dir} must match @autoskeleton/core ${version}`);
  }
  writeFileSync(`${dir}/dist/styles.css`, autoskeletonCss + "\n");
  writeFileSync(`${dir}/VERSION`, version + "\n");
  copyFileSync("LICENSE", `${dir}/LICENSE`);
  writeFileSync(`${dir}/README.md`, readme);
  cpSync("skill", `${dir}/skill`, { recursive: true });
}
