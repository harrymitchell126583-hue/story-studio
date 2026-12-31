// Reads the pose of every character on every frame and flags parts that move further in one frame than their neighbours allow.
import { build } from "esbuild"; import { pathToFileURL } from "node:url"; import path from "node:path";
await build({ entryPoints: ["src/trailer/shots.ts"], bundle: true, format: "esm", platform: "node", outfile: "work/shots.bundle.mjs", logLevel: "error", loader: { ".json": "json" }, external: ["three", "postprocessing", "n8ao"] });
const { at, SHOTS } = await import(pathToFileURL(path.resolve("work/shots.bundle.mjs")).href); const bad = [], seen = []; let n = 0;
for (const s of SHOTS) { const hist = {}; for (let f = s.a; f < s.b; f++) { const q = at(f), q2 = at(f); if (JSON.stringify(q) !== JSON.stringify(q2)) bad.push(`${s.id} f${f} not a pure function`);
  for (const a of q.actors) { const P = a.pose, H = a.s; const v = { x: a.pos[0], y: a.pos[1], Lx: P.L.to[0] * H, Ly: P.L.to[1] * H, Rx: P.R.to[0] * H, Ry: P.R.to[1] * H, hy: P.hip[1] * H, head: P.head * H * 0.5, yaw: (P.headYaw + P.yaw) * H * 0.3, s: H }; for (const k in v) { if (!Number.isFinite(v[k])) bad.push(`${s.id} f${f} ${a.key}.${k} is not a number`); (hist[a.key + "." + k] ??= []).push(v[k] / H); } }
  const c = [...q.cam.pos, ...q.cam.look]; c.forEach((v, i) => (hist["cam" + i] ??= []).push(v)); }
  for (const [k, h] of Object.entries(hist)) { for (let i = 2; i < h.length - 1; i++) { n++; const v = Math.abs(h[i] - h[i - 1]), nb = Math.max(Math.abs(h[i - 1] - h[i - 2]), Math.abs(h[i + 1] - h[i])); if (v > 0.12 && v > 6 * nb + 0.02) seen.push(`${s.id} f${s.a + i} ${k} ${v.toFixed(2)}`); } } }
console.log(bad.length || seen.length ? "FAIL" : "PASS", `part motion: ${n} steps checked`, [...bad, ...seen].slice(0, 20));
