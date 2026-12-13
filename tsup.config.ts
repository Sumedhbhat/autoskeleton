import { readFileSync } from "node:fs";
import { defineConfig } from "tsup";

const { name, version } = JSON.parse(readFileSync("package.json", "utf8"));
const react = name === "@autoskeleton/react";

export default defineConfig({
  entry: [react ? "src/index.tsx" : "src/index.ts"],
  format: ["esm", "cjs"],
  dts: true,
  clean: true,
  sourcemap: true,
  external: ["@autoskeleton/core", "react", "react/jsx-runtime"],
  define: { __AUTOSKELETON_VERSION__: JSON.stringify(version) },
  banner: react ? { js: '"use client";' } : undefined,
});
