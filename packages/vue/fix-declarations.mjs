// vue-tsc emits Skeleton.vue.d.ts. NodeNext only finds that declaration
// through a .js specifier. The runtime component is bundled into index.js.
import { readFileSync, writeFileSync } from "node:fs";
import { URL } from "node:url";

const entry = new URL("./dist/index.d.ts", import.meta.url);
const types = readFileSync(entry, "utf8");
writeFileSync(entry, types.replace('"./Skeleton.vue"', '"./Skeleton.vue.js"'));
