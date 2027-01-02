#!/usr/bin/env node
// The poly.kitchen MCP server over stdio: `plk mcp`.
import { run } from "@polykitchen/plk";

run(["mcp", ...process.argv.slice(2)]);
