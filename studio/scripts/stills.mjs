// node scripts/stills.mjs <Comp> <outPrefix> <frames|a-b/step> [scale] [propsJson]   bundles once, renders many stills
import { bundle } from "@remotion/bundler";
import { openBrowser, renderStill, selectComposition } from "@remotion/renderer";
import fs from "node:fs"; import path from "node:path"; import os from "node:os";
const [id, prefix, frames, scale = "0.5", props = "{}"] = process.argv.slice(2);
const outDir = path.join(os.tmpdir(), "whatif-bundle-" + process.pid);
const list = frames.split(",").flatMap((s) => { const m = s.match(/^(\d+)-(\d+)\/(\d+)$/); if (!m) return [Number(s)]; const o = []; for (let f = +m[1]; f <= +m[2]; f += +m[3]) o.push(f); return o; });
const inputProps = JSON.parse(props), chromiumOptions = { gl: "angle" };
const serveUrl = await bundle({ entryPoint: path.resolve(process.env.ENTRY || "src/index.ts"), outDir });
const browser = await openBrowser("chrome", { chromiumOptions });
const composition = await selectComposition({ serveUrl, id, inputProps, chromiumOptions, puppeteerInstance: browser });
const seen = new Set();
const onBrowserLog = (l) => { const t = l.text.slice(0, 700); if (/deprecated|X3595/.test(t)) return; if ((l.type === "error" || l.type === "warning") && !seen.has(t)) { seen.add(t); console.log(`[${l.type}]`, t); } };
const queue = [...list], n = Math.min(Number(process.env.JOBS || 2), list.length); let failed = 0;
await Promise.all(Array.from({ length: n }, async () => { while (queue.length) { const f = queue.shift(), t0 = Date.now(); const output = list.length > 1 || prefix.endsWith("_") ? `${prefix}${String(f).padStart(4, "0")}.png` : `${prefix}.png`;
  try { await renderStill({ composition, serveUrl, frame: f, output, imageFormat: "png", scale: Number(scale), inputProps, chromiumOptions, puppeteerInstance: browser, logLevel: "error", timeoutInMilliseconds: 120000, onBrowserLog }); console.log("still", f, ((Date.now() - t0) / 1000).toFixed(1) + "s"); }
  catch (e) { failed++; console.log("FAIL", f, String(e.message).slice(0, 600)); } } }));
await browser.close({ silent: true }); fs.rmSync(outDir, { recursive: true, force: true }); process.exit(failed ? 1 : 0);
