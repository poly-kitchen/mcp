// Publishes every package that npm does not have in this version yet, in
// order. Run `build.mjs` first. Arguments go to `npm publish` (--dry-run).
import { spawnSync } from "node:child_process";
import { PACKAGES, VERSION } from "./packages.mjs";

const npm = (args, options) => spawnSync("npm", args, { shell: process.platform === "win32", encoding: "utf8", ...options });

for (const { name, dir } of PACKAGES) {
  if (npm(["view", `${name}@${VERSION}`, "version"]).stdout.trim() === VERSION) {
    console.log(`${name}@${VERSION} is already on npm`);
    continue;
  }
  const { status } = npm(["publish", ...process.argv.slice(2)], { cwd: dir, stdio: "inherit" });
  if (status) process.exit(status);
}
