// Used by GitHub Actions. node scripts/cloud.mjs plan <Comp> <chunks>  |  node scripts/cloud.mjs render <Comp> <first> <last> <outDir> [scale] [jobs]
import { bundle } from "@remotion/bundler"; import { renderFrames, selectComposition } from "@remotion/renderer"; import fs from "node:fs"; import path from "node:path";
const [mode, id, a, b, dir, scale = "1", jobs = "2"] = process.argv.slice(2), chromiumOptions = { gl: process.env.GL || "swangle" };
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") }), composition = await selectComposition({ serveUrl, id, chromiumOptions, logLevel: "error", timeoutInMilliseconds: 180000 }), total = composition.durationInFrames;
if (mode === "plan") {
  const n = Math.min(Number(a), total), parts = Array.from({ length: n }, (_, i) => ({ n: i, a: Math.floor((i * total) / n), b: Math.floor(((i + 1) * total) / n) - 1 }));
  fs.appendFileSync(process.env.GITHUB_OUTPUT || "/dev/stdout", `parts=${JSON.stringify(parts)}\ntotal=${total}\nfps=${composition.fps}\n`);
} else {
  fs.mkdirSync(dir, { recursive: true }); const t0 = Date.now(); let done = 0; const n = +b - +a + 1;
  await renderFrames({ composition, serveUrl, inputProps: {}, imageFormat: "png", outputDir: null, frameRange: [+a, +b], scale: +scale, concurrency: Math.min(+jobs, n), chromiumOptions, logLevel: "error", timeoutInMilliseconds: 300000, onStart: () => {}, onFrameUpdate: () => {},
    onFrameBuffer: (buf, f) => { fs.writeFileSync(path.join(dir, `f${String(f - +a).padStart(5, "0")}.png`), buf); done++; if (done % 10 === 0 || done === n) console.log(`${done}/${n} frames, ${((Date.now() - t0) / 1000 / done).toFixed(1)}s each`); },
    onBrowserLog: (l) => { if (l.type === "error") console.log(l.text.slice(0, 400)); } });
  if (fs.readdirSync(dir).length !== n) throw new Error("frames missing");
}
process.exit(0);
