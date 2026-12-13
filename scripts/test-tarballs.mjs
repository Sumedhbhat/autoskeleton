// Reuse the actual server-rendering suite with packed dependencies. The
// consumer inherits framework peers from the root, never workspace symlinks.
import { execFileSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { join } from "node:path";
import root from "../package.json" with { type: "json" };
import { version } from "@autoskeleton/core";

const folder = process.argv[2] ?? "dist";
mkdirSync("dist", { recursive: true });
const consumer = mkdtempSync("dist/consumer-");
try {
  for (const dir of root.workspaces) {
    const name = dir.slice("packages/".length);
    const destination = join(consumer, "node_modules/@autoskeleton", name);
    mkdirSync(destination, { recursive: true });
    const archive = join(folder, `autoskeleton-${name}-${version}.tgz`);
    execFileSync("tar", ["-xzf", archive, "--strip-components=1", "-C", destination]);
  }
  for (const path of ["package.json", "demo", "tests/ssr.test.mjs"]) {
    cpSync(path, join(consumer, path), { recursive: true });
  }
  execFileSync(process.execPath, ["--test", "tests/ssr.test.mjs"], { cwd: consumer, stdio: "inherit" });
} finally {
  rmSync(consumer, { recursive: true, force: true });
}
