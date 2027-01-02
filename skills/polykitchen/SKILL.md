---
name: polykitchen
description: Convert, inspect, repair, optimize, reverse-engineer, and texture local 3D and CAD files with poly.kitchen (`plk` MCP server or CLI). Use whenever a task touches a 3D file (STEP, IGES, X_T, SLDPRT/SLDASM, CATPart/CATProduct, IPT/IAM, JT, IFC, STL, OBJ, FBX, GLB/glTF, USDZ, 3MF, PLY, E57, DWG, DXF, 3DM, SKP and more): to inspect parts/materials/watertightness, convert formats, reconstruct STEP solids from meshes, decimate for web/AR/games, fix meshes for 3D printing, remove hidden parts, apply materials/weathering, or render previews.
---

# poly.kitchen (`plk`)

poly.kitchen runs 100% locally on this machine: files are read and written on disk and **never uploaded**. Every length is in **meters** (`0.001` = 1 mm, `0.0003` = 0.3 mm). Y is up.

## Using the MCP server (preferred when connected)

- `info`: inspect part counts, triangles, B-Rep CAD faces, materials, bounding box, object tree, `checks: true` (watertightness / open edges / non-manifold edges), `metadata: true`, or `select` scope testing. **Start here.**
- `ops`: list all operations, or pass `id` (e.g. `decimate`, `tessellate`, `repair_mesh`, `mesh_to_cad`, `set_material`) to get exact parameter names, defaults, units, ranges, and presets.
- `convert`: read input, apply ordered `steps` (and/or inline Rhai `script` or `.rhai` `recipe`), and export to the output format inferred from the file extension.
- `preview`: render named camera angles (`iso`, `iso_back`, `front`, `top`, etc.) tiled into a PNG returned inline for visual verification.
- `compare`: perceptually compare a reference file against a candidate file or operations using FLIP, with worst-view heatmap PNG returned inline.
- `validate`: verify scene graph and geometry validity.
- `run_batch`: batch-convert files or directories (automatically skips sibling CAD companion parts next to assembly roots unless `all_files: true`).
- `license` / `login`: check the free days left on this machine or open browser Google sign-in once you have the Chef plan.

Read the MCP resource `polykitchen://guide/rhai` when writing file-adaptive Rhai scripts (byte budgets, loops, per-part decisions).

## Using the CLI directly (when MCP is not connected)

When `plk` is not installed, `npx -y @polykitchen/plk` runs it, with the same arguments.

- `plk info <file> [--checks] [--metadata] [--depth N] [--select '<scope>']`
- `plk convert <in> <out> [operation flags] [--recipe steps.rhai]`
- `plk preview <file> <out.png> [operation flags] [--views iso,front,top] [--size 512]`
- `plk compare <file> [operation flags] [--heatmap diff.png]`
- `plk validate <file>`
- `plk ops [<id>]`
- `plk run <folders or files> -o <out dir> --to <ext> --recipe steps.rhai`

## Workflow

1. Always inspect the input with `info` first: parts, triangles, CAD faces, materials, bounding box size, and names.
2. Check `ops` for exact parameter names and units before calling an operation.
3. For multi-step workflows, keep intermediate work in lossless `.plk` or pass an ordered `steps` array, exporting the final format at the end.
4. Visually check with `preview` and run `info` with `checks: true` after significant changes. Fix or redo a step that missed the goal.
5. For file-adaptive logic (target MB budget, per-part loops, conditional orientation fixes), use a Rhai `script` / `--recipe`.
6. Report the output file path and concrete numbers (file size, triangles, objects, dimensions, open edges).

## Typical recipes

- **CAD to web GLB:** `tessellate` (`max_deviation: 0.0002`) -> `remove_hidden` -> `merge_objects` (`by: "material"`) -> `decimate` (`by: "error"`, `error: 0.0004`) -> export `.glb` with `meshopt: true`.
- **3D printing repair:** `repair_mesh` (`tolerance: 0.00001`, `printable: true`) -> export `.3mf` or `.stl` -> verify with `info` (`checks: true`).
- **Mesh to editable CAD solid:** `mesh_to_cad` -> export `.step`, `.iges`, or `.x_t`.
- **Realistic look:** `set_material` per material (finish or texture) -> `add_weathering` across all objects -> export `.glb`.

## CAD or mesh

A part is CAD (exact surfaces) or a mesh (triangles only). Editing its triangles (`decimate`, `repair_mesh`, `cut`, etc.) makes it a mesh. When writing STEP, JT, IGES, or X_T for a CAD system, set `content: "cad"` (CLI: `--content cad`) so the command fails if a part ended as a mesh instead of writing triangles. Use `mesh_to_cad` to rebuild surfaces from triangles.

## License

`plk` is free for 30 days with no sign-in, from the first conversion. Then `convert`, `preview`, `compare`, and `run_batch` / `plk run` take the Chef plan, which some messages of `plk` still call the commercial license (https://poly.kitchen/#pricing); `info`, `validate`, `ops`, and `license` stay free. Once you have the plan, sign in with `login` / `plk login`. Docs: https://poly.kitchen/docs/agents/
