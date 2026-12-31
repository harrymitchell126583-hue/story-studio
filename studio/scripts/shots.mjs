// writes work/shots.json (id, first frame, end frame) from the TypeScript timeline
import { build } from "esbuild"; import fs from "node:fs"; import path from "node:path"; import { pathToFileURL } from "node:url";
await build({ entryPoints: ["src/trailer/shots.ts"], bundle: true, format: "esm", platform: "node", outfile: "work/shots.bundle.mjs", logLevel: "error" });
const m = await import(pathToFileURL(path.resolve("work/shots.bundle.mjs")).href + "?" + fs.statSync("work/shots.bundle.mjs").mtimeMs);
fs.writeFileSync("work/shots.json", JSON.stringify({ total: m.TOTAL, shots: m.SHOTS })); if (process.argv[2] !== "-q") console.log(m.TOTAL, m.SHOTS.map((s) => `${s.id}:${s.a}-${s.b}(${s.b - s.a})`).join(" "));
