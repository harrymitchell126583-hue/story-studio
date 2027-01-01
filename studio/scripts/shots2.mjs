// writes work/scene2.json (shots, cue frames) from the scene timeline
import { build } from "esbuild"; import fs from "node:fs"; import path from "node:path"; import { pathToFileURL } from "node:url";
await build({ entryPoints: ["src/trailer_v2/scene.ts"], bundle: true, format: "esm", platform: "node", outfile: "work/scene2.bundle.mjs", logLevel: "error" });
const m = await import(pathToFileURL(path.resolve("work/scene2.bundle.mjs")).href + "?" + Date.now());
fs.writeFileSync("work/scene2.json", JSON.stringify({ start: m.START, total: m.T_TOTAL, shots: m.SHOTS, cue: m.CUE })); console.log(m.T_TOTAL, m.SHOTS.map((s) => `${s.id}:${s.a}-${s.b}(${s.b - s.a})`).join(" "), JSON.stringify(m.CUE));
