// Writes work/film/plan.json: every shot with its line, set, start and end frame. Needs no browser.
import { build } from "esbuild"; import fs from "node:fs"; import path from "node:path"; import { pathToFileURL } from "node:url";
fs.mkdirSync("work/film", { recursive: true }); fs.writeFileSync("work/film/_p.ts", 'export { ALL } from "../../src/film/all"; export { plan, TOTAL_F, makeAt } from "../../src/film/kit";');
await build({ entryPoints: ["work/film/_p.ts"], bundle: true, format: "esm", platform: "node", outfile: "work/film/_p.mjs", logLevel: "error" });
const m = await import(pathToFileURL(path.resolve("work/film/_p.mjs")).href), P = m.plan(m.ALL); fs.writeFileSync("work/film/plan.json", JSON.stringify(P.map((s, i) => ({ i, l: s.l, u: s.u, set: s.set, a: s.a, b: s.b }))));
const at = m.makeAt(m.ALL); let bad = 0; for (let f = 0; f < P[P.length - 1].b && f < m.TOTAL_F; f += 3) { const q = at(f), n = JSON.stringify([q.cam, q.actors.map((a) => [a.pos, a.pose, a.face]), q.args]); if (/null/.test(n) && bad++ < 8) console.log("NaN at", f, n.match(/.{40}null.{20}/)?.[0]); }
const short = P.filter((s) => s.b - s.a < 14), long = P.filter((s) => s.b - s.a > 200); console.log(P.length, "shots, total", m.TOTAL_F, "bad", bad, "| very short:", short.map((s) => s.l + "@" + s.u + ":" + (s.b - s.a)).join(" "), "| long:", long.map((s) => s.l + "@" + s.u + ":" + (s.b - s.a)).join(" "));
