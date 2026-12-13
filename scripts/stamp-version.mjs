// Release CI runs this in its disposable checkout after npm ci.
import { readFileSync, writeFileSync } from "node:fs";
import root from "../package.json" with { type: "json" };

const version = process.argv[2];
if (!version) throw new Error("Pass the release version");
for (const workspace of root.workspaces) {
  const path = workspace + "/package.json";
  const pkg = JSON.parse(readFileSync(path, "utf8"));
  pkg.version = version;
  if (pkg.dependencies?.["@autoskeleton/core"]) pkg.dependencies["@autoskeleton/core"] = version;
  writeFileSync(path, JSON.stringify(pkg, null, 2) + "\n");
}
