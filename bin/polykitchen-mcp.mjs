#!/usr/bin/env node
/**
 * Local stdio MCP launcher for poly.kitchen (`plk mcp`).
 *
 * Downloads and caches the native `plk` binary for this platform on first run
 * from https://poly.kitchen/dl/plk/, then execs `plk mcp` with inherited stdio.
 *
 * Stdout is reserved strictly for MCP JSON-RPC traffic; all diagnostics go to
 * stderr.
 */

import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const pkg = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "package.json"), "utf8"));

const PLATFORMS = {
  "darwin:arm64": { dir: "darwin-arm64", exe: "plk" },
  "darwin:x64": { dir: "darwin-x64", exe: "plk" },
  "linux:x64": { dir: "linux-x64", exe: "plk" },
  "linux:arm64": { dir: "linux-arm64", exe: "plk" },
  "win32:x64": { dir: "win32-x64", exe: "plk.exe" },
};

function cacheBaseDir() {
  if (process.env.PLK_CACHE_DIR) {
    return process.env.PLK_CACHE_DIR;
  }
  if (process.platform === "win32") {
    const base = process.env.LOCALAPPDATA || path.join(os.homedir(), "AppData", "Local");
    return path.join(base, "polykitchen", "cache");
  }
  const base = process.env.XDG_CACHE_HOME || path.join(os.homedir(), ".cache");
  return path.join(base, "polykitchen");
}

function platformSpec() {
  const key = `${process.platform}:${process.arch}`;
  const spec = PLATFORMS[key];
  if (!spec) {
    throw new Error(
      `Unsupported platform ${key}. Supported platforms: ${Object.keys(PLATFORMS).join(", ")}.`
    );
  }
  return spec;
}

async function downloadBinary(url, dest) {
  const res = await fetch(url, {
    headers: { "User-Agent": `polykitchen-mcp/${pkg.version}` },
    redirect: "follow",
  });
  if (!res.ok) {
    const err = new Error(`HTTP ${res.status} downloading ${url}`);
    err.status = res.status;
    throw err;
  }
  if (!res.body) {
    throw new Error(`Empty response body downloading ${url}`);
  }
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  const tmp = `${dest}.tmp.${process.pid}.${Date.now()}`;
  try {
    const out = fs.createWriteStream(tmp, { mode: 0o755 });
    await pipeline(Readable.fromWeb(res.body), out);
    if (process.platform !== "win32") {
      fs.chmodSync(tmp, 0o755);
    }
    fs.renameSync(tmp, dest);
  } catch (err) {
    try {
      fs.unlinkSync(tmp);
    } catch {
      // ignore cleanup failure
    }
    throw err;
  }
}

async function resolveBinary() {
  if (process.env.PLK_BIN) {
    if (!fs.existsSync(process.env.PLK_BIN)) {
      throw new Error(`PLK_BIN does not exist: ${process.env.PLK_BIN}`);
    }
    return process.env.PLK_BIN;
  }

  const spec = platformSpec();
  const explicitVersion = process.env.PLK_VERSION;
  const version = explicitVersion || pkg.version;
  const server = (process.env.PLK_SERVER || "https://poly.kitchen").replace(/\/+$/, "");

  const dest = path.join(cacheBaseDir(), "plk", version, spec.dir, spec.exe);
  if (fs.existsSync(dest)) {
    return dest;
  }

  const primaryUrl = `${server}/dl/plk/${version}/${spec.dir}/${spec.exe}`;
  process.stderr.write(`[polykitchen-mcp] Downloading plk ${version} (${spec.dir})...\n`);
  try {
    await downloadBinary(primaryUrl, dest);
    return dest;
  } catch (err) {
    if (!explicitVersion && err.status === 404 && version !== "latest") {
      const fallbackDest = path.join(cacheBaseDir(), "plk", "latest", spec.dir, spec.exe);
      const fallbackUrl = `${server}/dl/plk/latest/${spec.dir}/${spec.exe}`;
      process.stderr.write(
        `[polykitchen-mcp] Version ${version} not yet published; falling back to latest...\n`
      );
      await downloadBinary(fallbackUrl, fallbackDest);
      return fallbackDest;
    }
    throw err;
  }
}

async function main() {
  const args = process.argv.slice(2);
  if (args.includes("--version") || args.includes("-V")) {
    process.stdout.write(`${pkg.name} ${pkg.version}\n`);
    return;
  }
  if (args.includes("--help") || args.includes("-h")) {
    process.stdout.write(
      `Usage: polykitchen-mcp [--which | --version | --help]\n\n` +
        `Starts the local poly.kitchen MCP server (plk mcp) over stdio.\n` +
        `Environment variables:\n` +
        `  PLK_BIN        Use an existing local plk binary path\n` +
        `  PLK_VERSION    Override the plk version to download (default: ${pkg.version})\n` +
        `  PLK_CACHE_DIR  Override the local binary cache directory\n`
    );
    return;
  }

  const bin = await resolveBinary();
  if (args.includes("--which")) {
    process.stdout.write(`${bin}\n`);
    return;
  }

  const child = spawn(bin, ["mcp"], {
    stdio: "inherit",
    windowsHide: true,
  });

  const forward = (sig) => {
    if (!child.killed) {
      child.kill(sig);
    }
  };
  process.on("SIGINT", () => forward("SIGINT"));
  process.on("SIGTERM", () => forward("SIGTERM"));

  child.on("error", (err) => {
    process.stderr.write(`[polykitchen-mcp] Failed to start ${bin}: ${err.message}\n`);
    process.exit(1);
  });

  child.on("exit", (code, signal) => {
    if (signal) {
      process.kill(process.pid, signal);
    } else {
      process.exit(code ?? 0);
    }
  });
}

main().catch((err) => {
  process.stderr.write(`[polykitchen-mcp] Error: ${err.message}\n`);
  process.exit(1);
});
