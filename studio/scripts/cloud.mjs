// Used by GitHub Actions.  plan <Comp> <machines>  |  render <Comp> <part> <parts> <outDir> [full|draft] [tabs] [maxFrames]
// Each machine takes every Nth frame, so all machines get an equal share of light and heavy shots.
import { bundle } from "@remotion/bundler"; import { renderFrames, selectComposition } from "@remotion/renderer"; import fs from "node:fs"; import path from "node:path";
const [mode, id, ...r] = process.argv.slice(2), chromiumOptions = { gl: process.env.GL || "swangle" }, T0 = Date.now(), sec = (t) => ((Date.now() - t) / 1000).toFixed(1);
const serveUrl = process.env.BUNDLE ? path.resolve(process.env.BUNDLE) : await bundle({ entryPoint: path.resolve("src/index.ts"), outDir: path.resolve("work/bundle") });
let composition = await selectComposition({ serveUrl, id, chromiumOptions, logLevel: "error", timeoutInMilliseconds: 180000 }); const total = composition.durationInFrames;
if (mode === "plan") {
  const n = Math.max(1, Math.min(Number(r[0]), 20, total));
  fs.appendFileSync(process.env.GITHUB_OUTPUT || "/dev/stdout", `parts=${JSON.stringify(Array.from({ length: n }, (_, i) => i))}\ncount=${n}\ntotal=${total}\nfps=${composition.fps}\n`);
} else {
  const part = +r[0], parts = +r[1], dir = r[2], draft = r[3] === "draft", tabs = +(r[4] || 2), max = +(r[5] || 1e9);
  if (draft) composition = { ...composition, width: composition.width / 2, height: composition.height / 2 }; // draws a quarter of the pixels
  const last = Math.min(total - 1, part + parts * (max - 1)), want = Math.floor((last - part) / parts) + 1; fs.mkdirSync(dir, { recursive: true }); const t0 = Date.now(); let done = 0; const got = new Set();
  await renderFrames({ composition, serveUrl, inputProps: {}, imageFormat: "png", outputDir: null, frameRange: [part, last], everyNthFrame: parts, concurrency: Math.min(tabs, want), chromiumOptions, logLevel: "error", timeoutInMilliseconds: 300000, onStart: () => {}, onFrameUpdate: () => {},
    onFrameBuffer: (buf, f) => { got.add(f); fs.writeFileSync(path.join(dir, `f${String(f).padStart(6, "0")}.png`), buf); done++; if (done % 5 === 0 || done === want) console.log(`${done}/${want} frames, ${((Date.now() - t0) / 1000 / done).toFixed(2)}s each`); },
    onBrowserLog: (l) => { if (l.type === "error") console.log(l.text.slice(0, 400)); } });
  for (let f = part; f <= last; f += parts) if (!got.has(f)) throw new Error("missing frame " + f);
  console.log(`RESULT part ${part}: ${want} frames, startup ${((t0 - T0) / 1000).toFixed(1)}s, render ${sec(t0)}s`);
}
process.exit(0);
