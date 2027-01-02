// node scripts/film_cues.mjs <out.json>: what happens when, read from the shots: cards that appear, props that stop, actors that fall asleep or walk
import { build } from "esbuild"; import { writeFileSync } from "fs"; import { pathToFileURL } from "url"; import path from "path";
const out = process.argv[2] ?? "work/film/cues.json", tmp = path.resolve("work/film/_c.mjs");
await build({ stdin: { contents: `export * from "./src/film/kit"; export { ALL } from "./src/film/all";`, resolveDir: process.cwd(), loader: "ts" }, bundle: true, format: "esm", outfile: tmp, logLevel: "error" });
const { makeAt, plan, ALL } = await import(pathToFileURL(tmp).href + "?" + Date.now()); const at = makeAt(ALL), Q = plan(ALL), ev = [];
for (const s of Q) {
  let pc = new Set(), pp = {}, pv = {}, pa = {}, key = s.l + "@" + s.u, mk = (f, k, x) => ev.push({ f, s: key, l: s.l, k, ...(x ?? {}) });
  for (let f = s.a; f < s.b; f++) {
    const o = at(f), cs = new Set((o.cards ?? []).map((c) => c.key)), first = f === s.a;
    for (const c of cs) if (!pc.has(c)) mk(f, "card:" + c, first ? { start: 1 } : {}); pc = cs;
    const P = {}; for (const k in o.args) { const m = k.match(/^@(\w+)\.([012])$/); if (m) (P[m[1]] ??= [])[+m[2]] = o.args[k]; }
    for (const k in P) if (pp[k]) { const v = Math.hypot(...P[k].map((q, i) => q - (pp[k][i] ?? q))), m = (pv[k] ??= { still: 1, peak: 0 }); m.peak = Math.max(m.peak, v); if (m.peak > 0.09 && v < m.peak * 0.35) { mk(f, "stop:" + k, { v: +m.peak.toFixed(2) }); m.peak = 0; } if (v < 0.01) m.still = 1; else if (m.still && v > 0.03) { mk(f, "go:" + k); m.still = 0; } } pp = P;
    for (const a of o.actors) { const z = a.face.open < 0.1 && a.face.mo > 0.1 && !a.face.happy ? 1 : 0, w = a.pose, b = pa[a.key], ft = [w.LL.to[1] < -0.06, w.RL.to[1] < -0.06]; if (b) { if (z && !b.z) mk(f, "sleep:" + a.key); if (Math.abs(a.pos[0] - b.x) > 0.004) { if (b.ft[0] && !ft[0]) mk(f, "step:" + a.key); if (b.ft[1] && !ft[1]) mk(f, "step:" + a.key); } } pa[a.key] = { z, x: a.pos[0], ft }; }
  }
}
writeFileSync(out, JSON.stringify({ shots: Q.map((s) => ({ l: s.l, u: s.u, set: s.set, a: s.a, b: s.b })), ev })); console.log(ev.length, "events");
