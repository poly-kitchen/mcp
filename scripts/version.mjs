// node scripts/version.mjs 0.1.16: the same version in every file.
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { ROOT, VERSION } from "./packages.mjs";

const to = process.argv[2];
if (!/^\d+\.\d+\.\d+$/.test(to)) throw new Error("usage: node scripts/version.mjs <x.y.z>");
for (const file of ["package.json", "plk/package.json", "server.json", ".claude-plugin/plugin.json", ".claude-plugin/marketplace.json"]) {
  const text = readFileSync(join(ROOT, file), "utf8");
  writeFileSync(join(ROOT, file), text.replaceAll(`"${VERSION}"`, `"${to}"`));
}
