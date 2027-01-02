// Writes the package of each system in dist/, with the `plk` binary of this
// version: from poly.kitchen, or from a folder laid out the same way
// (<system>/plk) given as the argument.
import { copyFileSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { BUILDS, ROOT, VERSION, json } from "./packages.mjs";

const from = process.argv[2];

// One version everywhere: what npm, the MCP registry and the Claude plugin show.
const server = json("server.json");
const plugins = json(".claude-plugin/marketplace.json");
const versions = {
  "plk/package.json": json("plk/package.json").version,
  "plk/package.json optionalDependencies": Object.values(json("plk/package.json").optionalDependencies),
  "package.json dependencies": json("package.json").dependencies["@polykitchen/plk"],
  "server.json": [server.version, ...server.packages.map((p) => p.version)],
  ".claude-plugin/plugin.json": json(".claude-plugin/plugin.json").version,
  ".claude-plugin/marketplace.json": [plugins.metadata.version, ...plugins.plugins.map((p) => p.version)],
};
for (const [file, found] of Object.entries(versions)) {
  if ([found].flat().some((v) => v !== VERSION)) throw new Error(`${file} has ${[found].flat().join(", ")}, package.json ${VERSION}`);
}

async function binary({ system, exe }) {
  if (from) return readFileSync(join(from, system, exe));
  const url = `https://poly.kitchen/dl/plk/${VERSION}/${system}/${exe}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return Buffer.from(await res.arrayBuffer());
}

await Promise.all(
  BUILDS.map(async (build) => {
    const { name, os, cpu, label, exe, dir } = build;
    const bytes = await binary(build);
    rmSync(dir, { recursive: true, force: true });
    mkdirSync(join(dir, "bin"), { recursive: true });
    writeFileSync(join(dir, "bin", exe), bytes, { mode: 0o755 });
    const { homepage, repository, bugs, author, license, publishConfig } = json("plk/package.json");
    const pkg = {
      name,
      version: VERSION,
      description: `The plk binary of poly.kitchen for ${label}. Install @polykitchen/plk, which picks the right one.`,
      os: [os],
      cpu: [cpu],
      ...(os === "linux" && { libc: ["glibc"] }),
      files: ["bin/"],
      // Yarn keeps packages zipped, and a zipped binary does not run.
      preferUnplugged: true,
      publishConfig,
      license,
      author,
      homepage,
      repository: { type: repository.type, url: repository.url },
      bugs,
    };
    writeFileSync(join(dir, "package.json"), JSON.stringify(pkg, null, 2) + "\n");
    writeFileSync(
      join(dir, "README.md"),
      `# ${name}\n\nThe \`plk\` binary of [poly.kitchen](https://poly.kitchen) for ${label}. Install [@polykitchen/plk](https://www.npmjs.com/package/@polykitchen/plk) instead: it picks the binary of your system.\n`
    );
    copyFileSync(join(ROOT, "plk", "LICENSE"), join(dir, "LICENSE"));
    console.log(`${name}@${VERSION}: ${(bytes.length / 1e6).toFixed(1)} MB`);
  })
);
