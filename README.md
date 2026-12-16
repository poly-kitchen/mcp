# poly.kitchen MCP Server

**Convert, inspect, repair, optimize, reverse-engineer, and visually preview 34+ 3D and CAD formats locally from your AI assistant — with zero file uploads.**

[![Install in Cursor](https://img.shields.io/badge/Cursor-Install_MCP-000000?style=flat-square)](https://cursor.com/en/install-mcp?name=polykitchen&config=eyJjb21tYW5kIjoibnB4IiwiYXJncyI6WyIteSIsIkBwb2x5a2l0Y2hlbi9tY3AiXX0%3D)
[![Install in VS Code](https://img.shields.io/badge/VS_Code-Install_MCP-0098FF?style=flat-square&logo=visualstudiocode&logoColor=white)](https://vscode.dev/redirect/mcp/install?name=polykitchen&config=%7B%22command%22%3A%22npx%22%2C%22args%22%3A%5B%22-y%22%2C%22%40polykitchen%2Fmcp%22%5D%7D)
[![npm](https://img.shields.io/npm/v/%40polykitchen%2Fmcp?style=flat-square)](https://www.npmjs.com/package/@polykitchen/mcp)
[![Website](https://img.shields.io/badge/poly.kitchen-docs-ff6b35?style=flat-square)](https://poly.kitchen/docs/agents/)

`poly.kitchen` runs as a local `stdio` MCP server (`plk mcp`) on macOS, Linux, and Windows. Your CAD assemblies, meshes, scans, and BIM files **never leave your machine** — no cloud upload, no CAD software license required.

---

## Why poly.kitchen MCP?

- **Reads 34+ 3D & CAD families natively:** STEP, IGES, Parasolid (`X_T`), SolidWorks (`SLDPRT`/`SLDASM`), CATIA (`CATPart`/`CATProduct`/`3DXML`), Inventor (`IPT`/`IAM`), Fusion (`F3D`), NX & Creo (`PRT`), Solid Edge, JT, Rhino (`3DM`), SketchUp (`SKP`), AutoCAD (`DWG`/`DXF`), BIM (`IFC`/`RVT`), Meshes (`STL`, `OBJ`, `FBX`, `GLB`/`glTF`, `3MF`, `USD`/`USDZ`, `PLY`), and Point Clouds (`E57`, `LAS`/`LAZ`, `PTS`/`PTX`).
- **Writes 15+ formats:** `GLB`/`glTF` (with `meshopt`, quantization, WebP textures), `STEP`, `IGES`, `X_T`, `STL`, `3MF`, `OBJ`, `FBX`, `USDZ`, `PLY`, `DWG`, `DXF`, and lossless `.plk`.
- **Full 3D processing pipeline:** CAD tessellation, **Mesh-to-CAD** exact B-Rep reconstruction (`STL`/`OBJ` -> `STEP`), mesh repair for 3D printing, hidden-part removal, material merging, error-bounded & perceptual decimation, UV unwrapping, PBR materials & weathering, texture baking, and file-adaptive **Rhai scripts**.
- **Visual feedback loop:** `preview` renders multi-angle PNGs and returns them **inline** to your AI assistant; `compare` runs perceptual **FLIP** diffs with error heatmaps.
- **100% local & private:** `@polykitchen/mcp` downloads and caches the native `plk` binary once on your machine and executes everything locally over `stdio`. No 3D file is ever uploaded.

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

- *"Inspect `gearbox.step` — how many parts, triangles, materials, and what are its dimensions?"*
- *"Make `pump.CATProduct` ready for the web under 5 MB: remove hidden internal parts, merge by material, decimate cleanly, export a meshopt GLB, and show me a preview."*
- *"Convert `bracket.sldprt` to 3MF for 3D printing, repair any holes or non-manifold edges, and verify it is watertight."*
- *"Reconstruct `scan.stl` into an editable B-Rep CAD `STEP` solid."*
- *"Compare `v1.step` and `v2.step` — is the difference visible, and where?"*
- *"Give `chair.glb` brushed steel and matte black plastic materials with light edge wear, and render a preview."*
- *"Write a Rhai recipe to optimize every STEP file in `./catalog` into `./web` as GLB."*

---

## Tools

| Tool | Description | Auth |
|---|---|---|
| `info` | Inspect stats, dimensions (m), materials, object tree, watertightness `checks`, `metadata`, or `select` scope | **Free, no sign-in** |
| `validate` | Import and validate scene structure and geometry | **Free, no sign-in** |
| `ops` | List all available operations or inspect full parameter schemas, defaults, units, ranges, and presets | **Free, no sign-in** |
| `account` | Check signed-in account and pass / trial status | **Free, no sign-in** |
| `login` | Open Google sign-in in your browser (starts a 7-day free trial on first sign-in, no card needed) | Browser OAuth |
| `convert` | Convert formats and run ordered `steps`, an inline Rhai `script`, or a `.rhai` `recipe` file | Pass / 7-day trial |
| `preview` | Render named camera angles to PNG (returned **inline** as an image to the AI, optionally saved to disk) | Pass / 7-day trial |
| `compare` | Perceptual FLIP diff between two files or before/after operations, with inline error heatmap PNG | Pass / 7-day trial |
| `run_batch` | Batch-convert files or folders with assembly-aware companion skipping and `dry_run` support | Chef pass / 7-day trial |

### Resources & Prompts

- **Resources:** `polykitchen://guide/workflow` (format & recipe guide) and `polykitchen://guide/rhai` (complete Rhai scripting API).
- **Prompts:** `optimize-for-web`, `prepare-for-3d-printing`, and `mesh-to-cad`.

---

## Pricing & Free Trial

- **`info`, `validate`, `ops`, and `account` are always free with no account.**
- **`convert`, `preview`, `compare`, and `run_batch`** include a **7-day free trial** on first sign-in (Google sign-in via `login`, no credit card required). After the trial, single-file operations use the **Kitchen pass** and batch folders (`run_batch`) use the **Chef pass**. See [poly.kitchen/#pricing](https://poly.kitchen/#pricing).
- Your agent runs on your own LLM subscription — `poly.kitchen` does not charge AI credits for MCP usage.

---

## Supported Platforms

| OS | Architecture |
|---|---|
| macOS | Apple Silicon (`arm64`), Intel (`x64`) |
| Linux | `x64`, `arm64` |
| Windows | `x64` |

Requires Node.js >= 18 when using `npx -y @polykitchen/mcp` (or no Node.js at all when running `plk mcp` directly).

---

## Privacy

- All 3D parsing, tessellation, mesh repair, decimation, rendering, and export happen **exclusively on your local machine**.
- No 3D files, filenames, part names, or rendered previews are ever sent to poly.kitchen servers.
- Network calls are only made to download the `plk` binary (cached locally in `~/.cache/polykitchen` or `%LOCALAPPDATA%\polykitchen\cache`) and to refresh your signed offline pass lease upon sign-in.

---

## Links

- Website & browser editor: https://poly.kitchen
- AI agent docs: https://poly.kitchen/docs/agents/
- CLI reference: https://poly.kitchen/docs/cli/
- Rhai scripting guide: https://poly.kitchen/docs/scripting/
- Supported formats: https://poly.kitchen/formats/

## License

The thin MCP launcher and manifests in this repository are MIT licensed. The native `plk` engine binary downloaded from `poly.kitchen` is proprietary software governed by the [poly.kitchen Terms](https://poly.kitchen/terms/).
