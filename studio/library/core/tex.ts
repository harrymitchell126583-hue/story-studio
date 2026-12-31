// Hand-painted tileable textures, drawn once on canvases with seeded marks. `tile` = metres covered by one repeat.
import * as THREE from "three";
import { rnd, mixc, light } from "./util";
type G = CanvasRenderingContext2D;
const shadeC = (c: string, k: number) => mixc(c, "#2a1650", k);
const cache = new Map<string, THREE.Texture>();
export const canvasTex = (w: number, h: number, draw: (g: G, w: number, h: number) => void, repeat = true) => {
  const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d")!, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
};
/** soft blotches that wrap round the tile */
const blotch = (g: G, w: number, h: number, seed: number, n: number, r0: number, r1: number, cols: string[], a: number) => {
  for (let i = 0; i < n; i++) { const x = rnd(seed, i * 5) * w, y = rnd(seed, i * 5 + 1) * h, r = r0 + rnd(seed, i * 5 + 2) * (r1 - r0), c = cols[Math.floor(rnd(seed, i * 5 + 3) * cols.length)];
    for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) { if (x + dx < -r * 1.6 || x + dx > w + r * 1.6 || y + dy < -r || y + dy > h + r) continue; const q = g.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, r); q.addColorStop(0, c); q.addColorStop(1, c + "00"); g.globalAlpha = a; g.fillStyle = q; g.fillRect(x + dx - r, y + dy - r, r * 2, r * 2); } }
  g.globalAlpha = 1;
};
const strokes = (g: G, w: number, h: number, seed: number, n: number, len: number, lw: number, cols: string[], a: number, ang = 0, jit = 0.2) => {
  g.lineCap = "round"; g.globalAlpha = a;
  for (let i = 0; i < n; i++) { const x = rnd(seed, i * 6) * w, y = rnd(seed, i * 6 + 1) * h, l = len * (0.4 + rnd(seed, i * 6 + 2)), t = ang + (rnd(seed, i * 6 + 3) - 0.5) * jit; g.strokeStyle = cols[i % cols.length]; g.lineWidth = lw * (0.5 + rnd(seed, i * 6 + 4));
    for (const dx of [-w, 0, w]) { g.beginPath(); g.moveTo(x + dx, y); g.lineTo(x + dx + Math.cos(t) * l, y + Math.sin(t) * l); g.stroke(); } }
  g.globalAlpha = 1;
};
const rr = (g: G, x: number, y: number, w: number, h: number, r: number) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
export type TexKind = "plaster" | "wood" | "floor" | "stone" | "brick" | "roof" | "grass" | "asphalt" | "track" | "tiles" | "check" | "fabric" | "stripes" | "pave" | "bark" | "leaf" | "gymfloor" | "metal" | "linoleum" | "panel";
const D: Record<TexKind, [number, (g: G, w: number, h: number, c: string, c2: string) => void]> = {
  plaster: [3, (g, w, h, c) => { g.fillStyle = c; g.fillRect(0, 0, w, h); blotch(g, w, h, 3, 40, 60, 200, [light(c, 0.3), shadeC(c, 0.12)], 0.28); strokes(g, w, h, 5, 140, 50, 5, [light(c, 0.35), shadeC(c, 0.14)], 0.13, 0.3, 1); }],
  wood: [1.6, (g, w, h, c) => { const n = 5; for (let i = 0; i < n; i++) { const y = (i * h) / n; g.fillStyle = mixc(c, rnd(i, 4) > 0.5 ? "#ffd9a0" : "#5a2f18", rnd(i, 5) * 0.16); g.fillRect(0, y, w, h / n + 1); } strokes(g, w, h, 8, 150, 150, 3, [shadeC(c, 0.28), light(c, 0.28)], 0.3, 0, 0.05); for (let i = 0; i < n; i++) { const y = (i * h) / n; g.fillStyle = shadeC(c, 0.55); g.fillRect(0, y - 2, w, 4); g.fillStyle = light(c, 0.35); g.fillRect(0, y + 3, w, 3); } }],
  floor: [2.4, (g, w, h, c) => { const n = 6; for (let i = 0; i < n; i++) for (let j = -1; j < 3; j++) { const x = j * w * 0.5 + (i % 2) * w * 0.25, y = (i * h) / n, s = i * 7 + ((j + 2) % 2); g.fillStyle = mixc(c, rnd(s, 2) > 0.5 ? "#ffe0ad" : "#6b3a1c", rnd(s, 3) * 0.2); g.fillRect(x, y, w * 0.5, h / n); } strokes(g, w, h, 9, 160, 110, 2.6, [shadeC(c, 0.24), light(c, 0.24)], 0.26, 0, 0.04); for (let i = 0; i < n; i++) { g.fillStyle = shadeC(c, 0.42); g.fillRect(0, (i * h) / n - 1.5, w, 3); for (let j = -1; j < 3; j++) g.fillRect(j * w * 0.5 + (i % 2) * w * 0.25 - 1.5, (i * h) / n, 3, h / n); } }],
  gymfloor: [4, (g, w, h, c) => { const n = 14; for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) { g.fillStyle = mixc(c, rnd(i * 3 + j, 2) > 0.5 ? "#fff0c8" : "#8a4a1c", rnd(i * 3 + j, 3) * 0.12); g.fillRect((j * w) / 3, (i * h) / n, w / 3 + 1, h / n + 1); } g.globalAlpha = 0.35; g.fillStyle = shadeC(c, 0.35); for (let i = 0; i < n; i++) g.fillRect(0, (i * h) / n - 1, w, 2); g.globalAlpha = 1; }],
  stone: [2.4, (g, w, h, c) => { g.fillStyle = shadeC(c, 0.34); g.fillRect(0, 0, w, h); const n = 6; for (let i = 0; i < n; i++) { let x = -(i % 2) * w * 0.12, k = 0; while (x < w) { const bw = w * (0.18 + rnd(i, k) * 0.14), end = Math.min(w + 1, x + bw); const col = mixc(c, ["#fff3d6", "#a98a63", "#d9c3a0", "#c9a77a"][Math.floor(rnd(i, k + 20) * 4)], 0.1 + rnd(i, k + 40) * 0.28); rr(g, x + 4, (i * h) / n + 4, end - x - 8, h / n - 8, 16); g.fillStyle = col; g.fill(); g.save(); g.clip(); g.fillStyle = light(col, 0.3); g.fillRect(x, (i * h) / n + 4, bw, 7); g.fillStyle = shadeC(col, 0.16); g.fillRect(x, ((i + 1) * h) / n - 16, bw, 14); g.restore(); x += bw; k++; } } blotch(g, w, h, 21, 40, 10, 50, [light(c, 0.3), shadeC(c, 0.2)], 0.2); }],
  brick: [1.8, (g, w, h, c) => { g.fillStyle = mixc(c, "#f3dcc0", 0.6); g.fillRect(0, 0, w, h); const n = 10; for (let i = 0; i < n; i++) for (let j = -1; j < 5; j++) { const x = (j * w) / 4 + (i % 2) * (w / 8), s = i * 11 + ((j + 4) % 4); rr(g, x + 3, (i * h) / n + 3, w / 4 - 6, h / n - 6, 6); g.fillStyle = mixc(c, rnd(s, 1) > 0.5 ? "#ffb08a" : "#5c1c1c", rnd(s, 2) * 0.24); g.fill(); } }],
  roof: [1.6, (g, w, h, c) => { g.fillStyle = shadeC(c, 0.5); g.fillRect(0, 0, w, h); const n = 5, m = 6; for (let i = 0; i < n; i++) for (let j = -1; j <= m; j++) { const x = (j * w) / m + (i % 2) * (w / m / 2), y = (i * h) / n, s = i * 13 + ((j + m) % m); const col = mixc(c, rnd(s, 1) > 0.5 ? "#ffa45e" : "#8c1f1a", rnd(s, 2) * 0.24); const q = g.createLinearGradient(0, y, 0, y + h / n); q.addColorStop(0, shadeC(col, 0.26)); q.addColorStop(0.4, col); q.addColorStop(1, light(col, 0.16)); g.fillStyle = q; g.beginPath(); g.roundRect(x + 2, y - 8, w / m - 4, h / n + 4, [0, 0, w / m / 2.4, w / m / 2.4]); g.fill(); } }],
  grass: [7, (g, w, h, c) => { g.fillStyle = c; g.fillRect(0, 0, w, h); blotch(g, w, h, 31, 60, 60, 190, ["#7cc244", "#3f8f38", "#69b53d"], 0.36); strokes(g, w, h, 33, 900, 15, 3, ["#8fd152", "#3c8a34", "#74bd42"], 0.42, -1.5, 0.9); }],
  asphalt: [5, (g, w, h, c) => { g.fillStyle = c; g.fillRect(0, 0, w, h); blotch(g, w, h, 41, 50, 40, 170, [light(c, 0.18), shadeC(c, 0.2)], 0.26); strokes(g, w, h, 43, 500, 5, 3, [light(c, 0.35), shadeC(c, 0.3)], 0.25, 0, 6); }],
  track: [5, (g, w, h, c) => { g.fillStyle = c; g.fillRect(0, 0, w, h); blotch(g, w, h, 45, 40, 70, 200, [light(c, 0.12), shadeC(c, 0.12)], 0.3); strokes(g, w, h, 47, 700, 4, 2.5, [light(c, 0.25), shadeC(c, 0.22)], 0.22, 0, 6); }],
  tiles: [2, (g, w, h, c, c2) => { const n = 4; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const col = mixc((i + j) % 2 ? c : c2, "#ffffff", rnd(i * 5 + j, 3) * 0.1); g.fillStyle = shadeC(c, 0.32); g.fillRect((j * w) / n, (i * h) / n, w / n, h / n); rr(g, (j * w) / n + 3, (i * h) / n + 3, w / n - 6, h / n - 6, 8); g.fillStyle = col; g.fill(); g.fillStyle = light(col, 0.35); g.fillRect((j * w) / n + 10, (i * h) / n + 6, w / n - 20, 4); } }],
  linoleum: [3.2, (g, w, h, c, c2) => { const n = 4; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.fillStyle = (i + j) % 2 ? c : c2; g.fillRect((j * w) / n, (i * h) / n, w / n + 1, h / n + 1); } blotch(g, w, h, 51, 50, 40, 160, ["#ffffff", shadeC(c, 0.2)], 0.14); g.fillStyle = shadeC(c, 0.25); for (let i = 0; i < n; i++) { g.fillRect((i * w) / n - 1, 0, 2, h); g.fillRect(0, (i * h) / n - 1, w, 2); } }],
  check: [0.8, (g, w, h, c, c2) => { g.fillStyle = c2; g.fillRect(0, 0, w, h); const n = 2; for (let i = 0; i < n; i++) { g.globalAlpha = 0.55; g.fillStyle = c; g.fillRect((i * w) / n, 0, w / n / 2, h); g.fillRect(0, (i * h) / n, w, h / n / 2); } g.globalAlpha = 1; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.fillStyle = c; g.fillRect((i * w) / n, (j * h) / n, w / n / 2, h / n / 2); } strokes(g, w, h, 55, 260, 24, 2, ["#ffffff", shadeC(c, 0.3)], 0.13, 0, 0.1); }],
  fabric: [1, (g, w, h, c) => { g.fillStyle = c; g.fillRect(0, 0, w, h); strokes(g, w, h, 57, 420, 60, 3, [light(c, 0.25), shadeC(c, 0.22)], 0.2, 1.57, 0.06); }],
  stripes: [1.2, (g, w, h, c, c2) => { g.fillStyle = c; g.fillRect(0, 0, w, h); g.fillStyle = c2; for (let i = 0; i < 4; i++) g.fillRect((i * w) / 4, 0, w / 8, h); blotch(g, w, h, 59, 30, 60, 160, ["#ffffff", shadeC(c, 0.15)], 0.16); }],
  pave: [2.4, (g, w, h, c) => { g.fillStyle = shadeC(c, 0.32); g.fillRect(0, 0, w, h); const n = 3; for (let i = 0; i < n; i++) for (let j = -1; j < n; j++) { const s = i * 7 + ((j + n) % n), col = mixc(c, rnd(s, 1) > 0.5 ? "#ffffff" : "#a08a80", rnd(s, 2) * 0.2); rr(g, (j * w) / n + (i % 2) * (w / n / 2) + 4, (i * h) / n + 4, w / n - 8, h / n - 8, 14); g.fillStyle = col; g.fill(); } for (let i = 0; i < n; i += 2) { rr(g, ((n - 1) * w) / n + 4, (i * h) / n + 4, w / n - 8, h / n - 8, 14); g.fill(); } blotch(g, w, h, 61, 60, 20, 90, ["#ffffff", shadeC(c, 0.3)], 0.15); }],
  bark: [1, (g, w, h, c) => { g.fillStyle = c; g.fillRect(0, 0, w, h); strokes(g, w, h, 63, 200, 110, 8, [light(c, 0.2), shadeC(c, 0.3)], 0.4, 1.57, 0.25); }],
  leaf: [1.6, (g, w, h, c) => { g.fillStyle = c; g.fillRect(0, 0, w, h); blotch(g, w, h, 65, 50, 40, 130, [light(c, 0.22), shadeC(c, 0.22)], 0.4); strokes(g, w, h, 67, 260, 16, 8, [light(c, 0.24), shadeC(c, 0.2)], 0.28, 0.8, 1.4); }],
  metal: [1.4, (g, w, h, c) => { g.fillStyle = c; g.fillRect(0, 0, w, h); blotch(g, w, h, 69, 20, 90, 220, [light(c, 0.24), shadeC(c, 0.12)], 0.3); }],
  panel: [1.2, (g, w, h, c) => { g.fillStyle = c; g.fillRect(0, 0, w, h); for (let i = 0; i < 6; i++) { g.fillStyle = shadeC(c, 0.3); g.fillRect((i * w) / 6 - 2, 0, 4, h); g.fillStyle = light(c, 0.3); g.fillRect((i * w) / 6 + 3, 0, 3, h); } }],
};
export const texture = (k: TexKind, c: string, c2 = "#ffffff") => { const id = `${k}${c}${c2}`; let t = cache.get(id); if (!t) { t = canvasTex(1024, 1024, (g, w, h) => D[k][1](g, w, h, c, c2)); cache.set(id, t); } return t; };
const mats = new Map<string, THREE.Material>();
/** textured matte material */
export const T = (k: TexKind, c: string, c2 = "#ffffff") => { const id = `T${k}${c}${c2}`; let m = mats.get(id); if (!m) { m = new THREE.MeshLambertMaterial({ map: texture(k, c, c2) }); m.userData.tile = D[k][0]; mats.set(id, m); } return m; };
/** plain matte colour */
export const M = (c: string, o: { gloss?: number; emissive?: number; alpha?: number; basic?: boolean; double?: boolean } = {}) => { const id = `M${c}${JSON.stringify(o)}`; let m = mats.get(id); if (!m) {
  const side = o.double ? THREE.DoubleSide : THREE.FrontSide;
  if (o.basic) m = new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(o.emissive ?? 1), side });
  else if (o.gloss) m = new THREE.MeshPhongMaterial({ color: c, shininess: o.gloss, specular: new THREE.Color(0x666677), side });
  else m = new THREE.MeshLambertMaterial({ color: c, emissive: o.emissive ? c : "#000000", emissiveIntensity: o.emissive ?? 0, side });
  if (o.alpha) { m.transparent = true; m.opacity = o.alpha; m.depthWrite = false; } mats.set(id, m); } return m; };
/** one picture stretched over a face (signs, posters, drawings) */
export const picture = (id: string, w: number, h: number, draw: (g: G, w: number, h: number) => void, basic = false) => { const k = `P${id}`; let m = mats.get(k); if (!m) { const map = canvasTex(w, h, draw, false); m = basic ? new THREE.MeshBasicMaterial({ map }) : new THREE.MeshLambertMaterial({ map }); m.userData.keepUV = true; mats.set(k, m); } return m; };
