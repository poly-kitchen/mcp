// The npm packages of this repository, in the order they must be published:
// a package only names versions that already exist.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
export const json = (file) => JSON.parse(readFileSync(join(ROOT, file), "utf8"));
export const VERSION = json("package.json").version;

const SYSTEMS = { darwin: "macOS", linux: "Linux", win32: "Windows" };

/** One package per system, each with its `plk` binary: `build.mjs` writes them in dist/. */
export const BUILDS = Object.keys(json("plk/package.json").optionalDependencies).map((name) => {
  const system = name.slice("@polykitchen/plk-".length);
  const [os, cpu] = system.split("-");
  return { name, system, os, cpu, label: `${SYSTEMS[os]} ${cpu}`, exe: os === "win32" ? "plk.exe" : "plk", dir: join(ROOT, "dist", system) };
});

export const PACKAGES = [...BUILDS, { name: "@polykitchen/plk", dir: join(ROOT, "plk") }, { name: "@polykitchen/mcp", dir: ROOT }];
