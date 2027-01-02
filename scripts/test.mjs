// Uses the packages as a user does, with npx: the command line, then an MCP
// session. They come from a registry that only serves the ones built here, so
// nothing else can be needed. Run `build.mjs` first.
import assert from "node:assert/strict";
import { execFile, spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createInterface } from "node:readline";
import { promisify } from "node:util";
import { PACKAGES, VERSION } from "./packages.mjs";

const work = mkdtempSync(join(tmpdir(), "polykitchen-"));
const shell = process.platform === "win32";
const exec = promisify(execFile);

const tarballs = new Map();
const documents = new Map();
const registry = createServer((req, res) => {
  const path = decodeURIComponent(req.url);
  const body = tarballs.get(path) ?? documents.get(path);
  res.writeHead(body ? 200 : 404, { "Content-Type": tarballs.has(path) ? "application/octet-stream" : "application/json" });
  res.end(body ?? "{}");
});
await new Promise((ready) => registry.listen(0, "127.0.0.1", ready));
const url = `http://127.0.0.1:${registry.address().port}`;
for (const { name, dir } of PACKAGES) {
  const file = `${name.slice(1).replace("/", "-")}-${VERSION}.tgz`;
  await exec("npm", ["pack", "--pack-destination", work], { cwd: dir, shell });
  const bytes = readFileSync(join(work, file));
  tarballs.set(`/${file}`, bytes);
  const pkg = JSON.parse(readFileSync(join(dir, "package.json"), "utf8"));
  const dist = { tarball: `${url}/${file}`, integrity: `sha512-${createHash("sha512").update(bytes).digest("base64")}` };
  documents.set(`/${name}`, JSON.stringify({ name, "dist-tags": { latest: VERSION }, versions: { [VERSION]: { ...pkg, dist } } }));
  console.log(`${file}: ${(bytes.length / 1e6).toFixed(1)} MB`);
}

const options = {
  cwd: work,
  shell,
  env: { ...process.env, npm_config_registry: url, npm_config_cache: join(work, "npm"), npm_config_userconfig: join(work, "npmrc"), PLK_CONFIG: join(work, "plk") },
};
const plk = (...args) => exec("npx", ["-y", "@polykitchen/plk", ...args], options);

assert.equal((await plk("--version")).stdout.trim(), `plk ${VERSION}`);

// A tetrahedron, 1 m wide.
const corners = [[0, 0, 0], [1, 0, 0], [0, 1, 0], [0, 0, 1]];
const facets = [[0, 2, 1], [0, 1, 3], [1, 2, 3], [0, 3, 2]];
const loops = facets.map((f) => `facet normal 0 0 0\nouter loop\n${f.map((c) => `vertex ${corners[c].join(" ")}`).join("\n")}\nendloop\nendfacet`);
writeFileSync(join(work, "part.stl"), `solid part\n${loops.join("\n")}\nendsolid part\n`);
await plk("convert", "part.stl", "part.glb");
assert.equal(readFileSync(join(work, "part.glb")).toString("latin1", 0, 4), "glTF");
await assert.rejects(plk("info", "missing.stl"), (err) => err.code === 1);

const mcp = spawn("npx", ["-y", "@polykitchen/mcp"], { ...options, stdio: ["pipe", "pipe", "inherit"] });
const closed = new Promise((done) => mcp.on("exit", done));
const answers = createInterface({ input: mcp.stdout })[Symbol.asyncIterator]();
let id = 0;
async function ask(method, params) {
  mcp.stdin.write(JSON.stringify({ jsonrpc: "2.0", id: ++id, method, params }) + "\n");
  for (;;) {
    const { value, done } = await answers.next();
    assert(!done, `the server stopped before it answered ${method}`);
    const answer = JSON.parse(value);
    if (answer.id === id) return answer.result ?? assert.fail(answer.error.message);
  }
}
const { serverInfo } = await ask("initialize", { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "test", version: VERSION } });
mcp.stdin.write('{"jsonrpc":"2.0","method":"notifications/initialized"}\n');
const { tools } = await ask("tools/list", {});
assert(tools.some((t) => t.name === "convert"));
const info = await ask("tools/call", { name: "info", arguments: { path: join(work, "part.glb") } });
assert(!info.isError, JSON.stringify(info));
mcp.stdin.end();
assert.equal(await closed, 0);

console.log(`${process.platform} ${process.arch}: ${serverInfo.name} ${serverInfo.version}, ${tools.length} tools`);
registry.close();
rmSync(work, { recursive: true, force: true });
