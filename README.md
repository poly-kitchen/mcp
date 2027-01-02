# poly.kitchen MCP Server

**Convert, inspect, repair, optimize, reverse-engineer, and visually preview 34+ 3D and CAD formats locally from your AI assistant, with zero file uploads.**

[![Install in Cursor](https://img.shields.io/badge/Cursor-Install_MCP-000000?style=flat-square)](https://cursor.com/en/install-mcp?name=polykitchen&config=eyJjb21tYW5kIjoibnB4IiwiYXJncyI6WyIteSIsIkBwb2x5a2l0Y2hlbi9tY3AiXX0%3D)
[![Install in VS Code](https://img.shields.io/badge/VS_Code-Install_MCP-0098FF?style=flat-square&logo=visualstudiocode&logoColor=white)](https://vscode.dev/redirect/mcp/install?name=polykitchen&config=%7B%22command%22%3A%22npx%22%2C%22args%22%3A%5B%22-y%22%2C%22%40polykitchen%2Fmcp%22%5D%7D)
[![npm](https://img.shields.io/npm/v/%40polykitchen%2Fmcp?style=flat-square)](https://www.npmjs.com/package/@polykitchen/mcp)
[![Website](https://img.shields.io/badge/poly.kitchen-docs-ff6b35?style=flat-square)](https://poly.kitchen/docs/agents/)

`poly.kitchen` runs as a local `stdio` MCP server (`plk mcp`) on macOS, Linux, and Windows. Your CAD assemblies, meshes, scans, and BIM files **never leave your machine**: no cloud upload, no CAD software license required.

---

## Why poly.kitchen MCP?

- **Reads 34+ 3D & CAD families natively:** STEP, IGES, Parasolid (`X_T`), SolidWorks (`SLDPRT`/`SLDASM`), CATIA (`CATPart`/`CATProduct`/`3DXML`), Inventor (`IPT`/`IAM`), Fusion (`F3D`), NX & Creo (`PRT`), Solid Edge, JT, Rhino (`3DM`), SketchUp (`SKP`), AutoCAD (`DWG`/`DXF`), BIM (`IFC`/`RVT`), Meshes (`STL`, `OBJ`, `FBX`, `GLB`/`glTF`, `3MF`, `USD`/`USDZ`, `PLY`), and Point Clouds (`E57`, `LAS`/`LAZ`, `PTS`/`PTX`).
- **Writes 15+ formats:** `GLB`/`glTF` (with `meshopt`, quantization, WebP textures), `STEP`, `IGES`, `X_T`, `STL`, `3MF`, `OBJ`, `FBX`, `USDZ`, `PLY`, `DWG`, `DXF`, and lossless `.plk`.
- **Full 3D processing pipeline:** CAD tessellation, **Mesh-to-CAD** exact B-Rep reconstruction (`STL`/`OBJ` -> `STEP`), mesh repair for 3D printing, hidden-part removal, material merging, error-bounded & perceptual decimation, UV unwrapping, PBR materials & weathering, texture baking, and file-adaptive **Rhai scripts**.
- **Visual feedback loop:** `preview` renders multi-angle PNGs and returns them **inline** to your AI assistant; `compare` runs perceptual **FLIP** diffs with error heatmaps.
- **100% local & private:** npm installs the native `plk` binary of your system with the package, and everything runs on your machine over `stdio`. No 3D file is ever uploaded.

---

## Quick Start

### Claude Code

```bash
claude mcp add polykitchen -- npx -y @polykitchen/mcp
```

Or install as a **Claude Code Plugin** (bundles both the MCP server and the `polykitchen` agent skill):

```text
/plugin marketplace add poly-kitchen/mcp
/plugin install polykitchen@poly-kitchen
```

### ChatGPT (desktop app)

**Settings > MCP servers > Add server**, type **STDIO**, command `npx`, then two arguments, `-y` and `@polykitchen/mcp`. **Save**, then **Restart**. ChatGPT in a browser or on a phone only connects to online servers.

### Claude Desktop / Cursor / Windsurf / VS Code

Add this to your MCP configuration (`claude_desktop_config.json`, `.cursor/mcp.json`, `.vscode/mcp.json`, or Windsurf MCP settings):

```json
{
  "mcpServers": {
    "polykitchen": {
      "command": "npx",
      "args": ["-y", "@polykitchen/mcp"]
    }
  }
}
```

> **VS Code** uses `"servers"` instead of `"mcpServers"` in `.vscode/mcp.json`.

### Codex / Agent Skills

Install the `polykitchen` skill directly:

```bash
npx skills add poly-kitchen/mcp
```

### Command line

The same engine without MCP, for agents with a terminal, scripts and CI ([@polykitchen/plk](https://www.npmjs.com/package/@polykitchen/plk)):

```bash
npx -y @polykitchen/plk convert gearbox.step gearbox.glb
```

### Direct native binary (no Node.js required)

If you already installed `plk` via [poly.kitchen/docs/cli](https://poly.kitchen/docs/cli/) (`curl -fsSL https://poly.kitchen/install.sh | sh` or `irm https://poly.kitchen/install.ps1 | iex`), point any MCP client straight at:

```json
{
  "mcpServers": {
    "polykitchen": {
      "command": "plk",
      "args": ["mcp"]
    }
  }
}
```

---

## Example Prompts

Once connected, just ask your assistant with a local file or folder path:

- *"Inspect `gearbox.step`: how many parts, triangles, materials, and what are its dimensions?"*
- *"Make `pump.CATProduct` ready for the web under 5 MB: remove hidden internal parts, merge by material, decimate cleanly, export a meshopt GLB, and show me a preview."*
- *"Convert `bracket.sldprt` to 3MF for 3D printing, repair any holes or non-manifold edges, and verify it is watertight."*
- *"Reconstruct `scan.stl` into an editable B-Rep CAD `STEP` solid."*
- *"Compare `v1.step` and `v2.step`: is the difference visible, and where?"*
- *"Give `chair.glb` brushed steel and matte black plastic materials with light edge wear, and render a preview."*
- *"Write a Rhai recipe to optimize every STEP file in `./catalog` into `./web` as GLB."*

---

## Tools

| Tool | Description | Auth |
|---|---|---|
| `info` | Inspect stats, dimensions (m), materials, object tree, watertightness `checks`, `metadata`, or `select` scope | **Free, no sign-in** |
| `validate` | Import and validate scene structure and geometry | **Free, no sign-in** |
| `ops` | List all available operations or inspect full parameter schemas, defaults, units, ranges, and presets | **Free, no sign-in** |
| `license` | Check the free days left on this machine, or its Chef plan | **Free, no sign-in** |
| `login` | Open Google sign-in in your browser to use your Chef plan on this machine | Browser OAuth |
| `convert` | Convert formats and run ordered `steps`, an inline Rhai `script`, or a `.rhai` `recipe` file | 30 free days, then the Chef plan |
| `preview` | Render named camera angles to PNG (returned **inline** as an image to the AI, optionally saved to disk) | 30 free days, then the Chef plan |
| `compare` | Perceptual FLIP diff between two files or before/after operations, with inline error heatmap PNG | 30 free days, then the Chef plan |
| `run_batch` | Batch-convert files or folders with assembly-aware companion skipping and `dry_run` support | 30 free days, then the Chef plan |

### Resources & Prompts

- **Resources:** `polykitchen://guide/workflow` (format & recipe guide) and `polykitchen://guide/rhai` (complete Rhai scripting API).
- **Prompts:** `optimize-for-web`, `prepare-for-3d-printing`, and `mesh-to-cad`.

---

## Pricing & Free Days

- **`info`, `validate`, `ops`, and `license` are always free with no sign-in.**
- **`convert`, `preview`, `compare`, and `run_batch`** are **free for 30 days with no sign-in and no card**, starting on the first conversion on each machine. After the 30 days, they take the **Chef plan**, 49 € a month or 490 € a year for one user (sign in via `login`). See [poly.kitchen/#pricing](https://poly.kitchen/#pricing).
- Your agent runs on your own LLM subscription: `poly.kitchen` does not charge AI credits for MCP usage.

---

## Supported Platforms

| OS | Architecture |
|---|---|
| macOS | Apple Silicon (`arm64`), Intel (`x64`) |
| Linux (glibc 2.30 or later) | `x64`, `arm64` |
| Windows | `x64` |

Requires Node.js >= 18 when using `npx -y @polykitchen/mcp` (or no Node.js at all when running `plk mcp` directly).

---

## Privacy

- All 3D parsing, tessellation, mesh repair, decimation, rendering, and export happen **exclusively on your local machine**.
- No 3D files, filenames, part names, or rendered previews are ever sent to poly.kitchen servers.
- `plk` only calls poly.kitchen to sign in and to renew a license.

---

## Links

- Website & browser editor: https://poly.kitchen
- AI agent docs: https://poly.kitchen/docs/agents/
- CLI reference: https://poly.kitchen/docs/cli/
- Rhai scripting guide: https://poly.kitchen/docs/scripting/
- Supported formats: https://poly.kitchen/formats/

## License

The launchers, the scripts, the manifests and the skill of this repository are MIT licensed. The `plk` engine they run is not open source: it is proprietary software, under the [poly.kitchen Terms](https://poly.kitchen/terms/).
