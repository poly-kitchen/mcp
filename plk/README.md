# plk

Convert, inspect, repair and optimize 3D and CAD files from the command line. `plk` is the engine of [poly.kitchen](https://poly.kitchen): it runs on your machine, uploads nothing and needs no CAD software.

```bash
npx -y @polykitchen/plk info gearbox.step
npx -y @polykitchen/plk convert gearbox.step gearbox.glb
npx -y @polykitchen/plk convert bracket.sldprt bracket.stl
npx -y @polykitchen/plk convert scan.stl solid.step --mesh-to-cad
npx -y @polykitchen/plk run ./parts -o ./web --to glb
```

Or `npm install -g @polykitchen/plk`, then `plk`. npm installs the binary of your system with the package: no other download, no install script.

## Formats

- **Reads 35 families:** STEP, IGES, Parasolid, ACIS, SolidWorks, CATIA V5 and 3DXML, Inventor, Fusion, NX, Creo, Solid Edge, JT, Rhino, SketchUp, DWG, DXF, IFC, Revit, STL, OBJ, FBX, GLB, glTF, 3MF, USD, USDZ, PLY, VRML, U3D, E57, LAS, PTS, PTX and [more](https://poly.kitchen/formats/).
- **Writes 15:** STEP, IGES, Parasolid X_T, 3DXML, JT, DWG and DXF, STL, 3MF, OBJ, FBX, GLB and glTF, USD and USDZ, PLY, VRML, U3D.

`plk ops` lists the operations of `convert`: fewer triangles, mesh repair, hidden parts removal, mesh to CAD, materials, textures, LODs.

## For AI agents

`npx -y @polykitchen/plk setup --print` prints the guide: commands, units, recipes. For Claude, ChatGPT, Cursor, VS Code and other MCP clients, [@polykitchen/mcp](https://www.npmjs.com/package/@polykitchen/mcp) is the same engine as an MCP server.

## Systems

macOS (Apple silicon and Intel), Linux with glibc 2.30 or later (x64 and arm64) and Windows (x64), with Node.js 18 or later. Without Node.js: [install `plk` alone](https://poly.kitchen/docs/cli/).

## Price

Everything is free for 30 days, with no account and no card. Then `convert`, `run`, `preview` and `compare` take the [Chef plan](https://poly.kitchen/#pricing); `info`, `validate` and `ops` stay free.

`plk` is not open source: it is proprietary software, under the [poly.kitchen Terms](https://poly.kitchen/terms/).

Documentation: https://poly.kitchen/docs/cli/
