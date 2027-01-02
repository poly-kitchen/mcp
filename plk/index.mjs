import { spawn } from "node:child_process";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";

/** The `plk` binary of this system. npm installs the one optional dependency that fits it. */
function binary() {
  const system = `${process.platform}-${process.arch}`;
  const builds = Object.keys(JSON.parse(readFileSync(new URL("./package.json", import.meta.url), "utf8")).optionalDependencies);
  const build = `@polykitchen/plk-${system}`;
  if (!builds.includes(build)) {
    throw new Error(`there is no build for ${system}. Supported: ${builds.map((b) => b.slice("@polykitchen/plk-".length)).join(", ")}.`);
  }
  try {
    return createRequire(import.meta.url).resolve(`${build}/bin/${process.platform === "win32" ? "plk.exe" : "plk"}`);
  } catch {
    throw new Error(
      `${build} is missing. Install again without --omit=optional.` +
        (process.platform === "linux" ? " On Linux, plk needs glibc (Debian, Ubuntu, Fedora), which Alpine does not have." : "")
    );
  }
}

/**
 * Runs `plk` with these arguments in place of this process: same input and
 * output, same signals, same exit code. `plk mcp` speaks JSON-RPC on stdout,
 * so nothing else may be written there.
 */
export function run(args) {
  const fail = (err) => {
    process.stderr.write(`plk: ${err.message}\n`);
    process.exit(1);
  };
  let bin;
  try {
    bin = binary();
  } catch (err) {
    fail(err);
  }
  const child = spawn(bin, args, { stdio: "inherit", windowsHide: true });
  const signals = ["SIGINT", "SIGTERM", "SIGHUP"];
  for (const signal of signals) process.on(signal, () => child.kill(signal));
  child.on("error", fail);
  child.on("exit", (code, signal) => {
    if (!signal) process.exit(code);
    for (const s of signals) process.removeAllListeners(s);
    process.kill(process.pid, signal);
  });
}
