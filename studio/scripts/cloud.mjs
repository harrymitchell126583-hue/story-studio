// Used by GitHub Actions.  plan <Comp> <machines>  |  render <Comp> <part> <parts> <outDir> [full|draft] [tabs] [maxBlocks]
// Each machine takes every Nth block of frames, so all machines get an equal share of light and heavy shots.
import { bundle } from "@remotion/bundler"; import { openBrowser, renderFrames, selectComposition } from "@remotion/renderer"; import fs from "node:fs"; import path from "node:path"; import { execFileSync } from "node:child_process";
const [mode, id, ...r] = process.argv.slice(2), chromiumOptions = { gl: process.env.GL || "swangle" }, T0 = Date.now(), sec = (t) => ((Date.now() - t) / 1000).toFixed(1);
const serveUrl = process.env.BUNDLE ? path.resolve(process.env.BUNDLE) : await bundle({ entryPoint: path.resolve("src/index.ts"), outDir: path.resolve("work/bundle") });
let composition = await selectComposition({ serveUrl, id, chromiumOptions, logLevel: "error", timeoutInMilliseconds: 180000 }); const total = composition.durationInFrames;
if (mode === "plan") {
  const n = Math.max(1, Math.min(Number(r[0]), 20, total));
  fs.appendFileSync(process.env.GITHUB_OUTPUT || "/dev/stdout", `parts=${JSON.stringify(Array.from({ length: n }, (_, i) => i))}\ncount=${n}\ntotal=${total}\nfps=${composition.fps}\n`);
} else {
  // short blocks of frames in turn; each block is stored as a near lossless clip, so a long film fits on the disk of the joining machine
  const part = +r[0], parts = +r[1], dir = r[2], draft = r[3] === "draft", tabs = +(r[4] || 2), maxB = +(r[5] || 1e9), BL = +(process.env.BLOCK || Math.max(8, Math.min(48, Math.ceil(total / parts / 8))));
  if (draft) composition = { ...composition, width: composition.width / 2, height: composition.height / 2 }; // draws a quarter of the pixels
  const mine = []; for (let b = part; b * BL < total; b += parts) mine.push(b); mine.length = Math.min(mine.length, maxB); fs.mkdirSync(dir, { recursive: true });
  const t0 = Date.now(), want = mine.reduce((n, b) => n + Math.min(BL, total - b * BL), 0), tmp = path.join(dir, "..", "png" + part); let done = 0, browser = await openBrowser("chrome", { chromiumOptions, logLevel: "error" });
  for (const [k, b] of mine.entries()) {
    const a = b * BL, z = Math.min(total, a + BL) - 1, name = path.join(dir, `b${String(b).padStart(5, "0")}.mp4`);
    for (let tries = 0; ; tries++) try {
      fs.rmSync(tmp, { recursive: true, force: true }); fs.mkdirSync(tmp, { recursive: true }); const got = new Set();
      await renderFrames({ composition, serveUrl, inputProps: {}, imageFormat: "png", outputDir: null, frameRange: [a, z], concurrency: Math.min(tabs, z - a + 1), chromiumOptions, puppeteerInstance: browser, logLevel: "error", timeoutInMilliseconds: 300000, onStart: () => {}, onFrameUpdate: () => {},
        onFrameBuffer: (buf, f) => { got.add(f); fs.writeFileSync(path.join(tmp, `f${String(f - a).padStart(6, "0")}.png`), buf); },
        onBrowserLog: (l) => { if (l.type === "error") console.log(l.text.slice(0, 400)); } });
      for (let f = a; f <= z; f++) if (!got.has(f)) throw new Error("missing frame " + f);
      execFileSync("ffmpeg", ["-y", "-v", "error", "-framerate", String(composition.fps), "-i", path.join(tmp, "f%06d.png"), "-vf", "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv", "-c:v", "libx264", "-preset", "veryfast", "-crf", draft ? "14" : "7", name], { stdio: "inherit" }); break;
    } catch (e) { console.log(`block ${b} failed: ${String(e).slice(0, 300)}`); if (tries >= 2) throw e; await browser.close({ silent: true }).catch(() => {}); browser = await openBrowser("chrome", { chromiumOptions, logLevel: "error" }); }
    done += z - a + 1; console.log(`${done}/${want} frames, block ${k + 1}/${mine.length}, ${((Date.now() - t0) / 1000 / done).toFixed(2)}s each`);
  }
  fs.rmSync(tmp, { recursive: true, force: true }); console.log(`RESULT part ${part}: ${want} frames, startup ${((t0 - T0) / 1000).toFixed(1)}s, render ${sec(t0)}s`);
}
process.exit(0);
