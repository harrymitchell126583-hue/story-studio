// Second-generation classroom. Pupils face +z (board at the front), street windows on the left wall (x = -4.4),
// Mom's house across the street, a hero desk that moves, and a roof that can break open above him.
import * as THREE from "three";
import { Builder } from "../core/builder";
import { FloorMirror, paint } from "../core/gloss";
import { M, T, canvasTex, picture } from "../core/tex";
import { mixc, rnd, type V3 } from "../core/util";
import type { SetDef } from "../core/stage";
import { books, chair, clockFace, plant, poster, wall } from "../props/indoor";
import { clouds, lamp, skyDome } from "../props/outdoor";

export const XL = -4.4, XR = 4.6, ZB = -4.0, ZF = 4.4, CE = 3.3;
/** hero's desk, and the desk next to it */
export const HERO: V3 = [-1.55, 0, 0.4], THEO: V3 = [0.25, 0, 0.4];
export const SEATS: V3[] = [[2.05, 0, 0.4], [-3.3, 0, 0.4], [-3.3, 0, -1.5], [-1.55, 0, -1.5], [0.25, 0, -1.5], [2.05, 0, -1.5]];
/** upstairs window, floor level of that room */
export const MOM: V3 = [-13.3, 3.25, 0.4];
const HOLE = 1.25;
/** sunny-side paint for fronts that face away from the sun */
const glow = (m: THREE.Material, k: number) => { const q = (m as THREE.MeshLambertMaterial).clone(); q.userData = { ...m.userData }; q.emissive = new THREE.Color("#ffffff"); q.emissiveMap = q.map; q.emissiveIntensity = k; return q; };

const desk2 = (b: Builder, seed: number, things = true) => {
  const leg = M("#6d86a8", { gloss: 60 }), top = T("wood", "#e6ab62");
  b.box(top, [1.18, 0.055, 0.64], [0, 0.645, 0], { r: 0.02 }); b.box(M("#b5773c"), [1.14, 0.03, 0.6], [0, 0.606, 0], { r: 0.01 }); b.box(M("#59708f", { gloss: 40 }), [1.0, 0.1, 0.5], [0, 0.545, -0.01], { r: 0.015 });
  for (const x of [-0.51, 0.51]) for (const z of [-0.25, 0.25]) { b.cyl(leg, 0.021, 0.018, 0.6, [x, 0.3, z], { seg: 12 }); b.cyl(M("#3c3557"), 0.028, 0.028, 0.03, [x, 0.015, z], { seg: 12 }); }
  for (const x of [-0.51, 0.51]) b.box(leg, [0.025, 0.025, 0.5], [x, 0.16, 0], { r: 0.008 });
  if (!things) return;
  b.box(M(["#c9604c", "#4f8f86", "#d9a441", "#7a6aa0"][seed % 4]), [0.26, 0.022, 0.34], [-0.3, 0.685, 0.03], { rot: [0, 0.1, 0], r: 0.006 }); b.box(M("#fff8ea"), [0.24, 0.012, 0.31], [0.04, 0.68, 0.05], { rot: [0, -0.12, 0], r: 0 });
  b.cyl(paint(["#5aa596", "#c9604c", "#6f86b8"][seed % 3], 0.6), 0.045, 0.04, 0.11, [0.42, 0.728, -0.12], { seg: 16 }); for (let i = 0; i < 3; i++) b.cyl(M(["#f0b53c", "#d9553f", "#4f8f86"][i]), 0.008, 0.008, 0.17, [0.405 + i * 0.016, 0.79, -0.12 + (i % 2) * 0.014], { seg: 6, rot: [0.1 * (i - 1), 0, 0.12 * (i - 1)] });
};
const crown = (b: Builder, x: number, z: number, seed: number, s: number) => {
  const C = ["#6fae58", "#86c266", "#a2d47a", "#c4e898"]; b.cyl(T("bark", "#a8765a"), 0.09 * s, 0.15 * s, 2.3 * s, [x, 1.15 * s, z]);
  for (let i = 0; i < 24; i++) { const u = 1 - (2 * (i + 0.5)) / 24, a = i * 2.39996 + seed, q = Math.sqrt(1 - u * u), r = (0.42 + rnd(seed, i) * 0.22) * s, R = (0.7 + rnd(seed, i + 99) * 0.28) * s, X = Math.cos(a) * q, Z = Math.sin(a) * q, l = u * 0.8 + rnd(seed, i + 200) * 0.3; b.sph(M(C[l > 0.45 ? 2 : l > -0.15 ? 1 : 0]), r, [x + X * R, 2.95 * s + u * R * 1.2, z + Z * R], [1, 1, 1], { d: 18 }); if (l > 0) b.sph(M(C[3], { emissive: 0.1 }), r * 0.2, [x + X * R + r * 0.5, 2.95 * s + u * R * 1.2 + r * 0.78, z + Z * R], [1, 0.7, 1], { d: 10 }); }
};
const tileRoof = (b: Builder, c: string, w: number, l: number, p: V3, tilt: number) => { b.box(T("roof", c), [w, 0.12, l], p, { rot: [0, 0, tilt], r: 0.01 }); };
const fronts: Record<string, THREE.Material> = {};
/** two-storey street house facing +x; the open one has a real room upstairs */
const home = (b: Builder, z: number, c: string, sh: string, open: boolean, seed: number) => {
  const X = -12.2, W = 6.4, H = 6.3, m = (fronts[c] ??= glow(T("plaster", c), 0.26)), fr = M("#fff8ea", { gloss: 40 }), win = (y: number, q: number) => { b.box(fr, [0.1, 1.55, 1.3], [X + 0.03, y, z + q], { r: 0.01 }); b.box(M("#8fb9cc", { gloss: 80 }), [0.08, 1.36, 1.1], [X + 0.06, y, z + q], { r: 0 }); for (const d of [-0.28, 0.28]) b.box(M("#f6ead4"), [0.03, 1.3, 0.3], [X + 0.1, y, z + q + d * 1.35], { r: 0 }); b.box(fr, [0.05, 1.4, 0.06], [X + 0.11, y, z + q], { r: 0 }); shut(y, q); };
  const shut = (y: number, q: number) => { for (const d of [-1, 1]) { b.box(M(sh, { gloss: 30 }), [0.07, 1.55, 0.5], [X + 0.05, y, z + q + d * 0.98], { r: 0.01 }); for (let i = 0; i < 7; i++) b.box(M(mixc(sh, "#ffffff", 0.18)), [0.02, 0.05, 0.38], [X + 0.095, y - 0.6 + i * 0.2, z + q + d * 0.98], { r: 0 }); } };
  if (open) {
    wall(b, "z", X - 0.08, z - W / 2, z + W / 2, H, m, [{ c: z, w: 1.75, y: 4.5, h: 1.75 }]); b.box(m, [0.1, H, W], [X - 5, H / 2, z], { r: 0 }); for (const d of [-1, 1]) b.box(m, [5, H, 0.12], [X - 2.6, H / 2, z + (d * W) / 2], { r: 0 });
    b.box(M("#f4c98e", { emissive: 0.25 }), [0.1, 3, W], [X - 2.7, 4.6, z], { r: 0 }); b.box(T("wood", "#b97b43"), [2.8, 0.1, W], [X - 1.4, 3.2, z], { r: 0 }); b.at([X - 2.62, 4.75, z + 0.75], Math.PI / 2, () => poster(b, "momart", 0.5, 0.6, (g, w, h) => { g.fillStyle = "#fff4dc"; g.fillRect(0, 0, w, h); g.fillStyle = "#e4574c"; g.beginPath(); g.arc(w / 2, h * 0.42, 120, 0, 7); g.fill(); g.fillStyle = "#4f8f86"; g.fillRect(w / 2 - 14, h * 0.6, 28, 180); }));
    for (const d of [-1, 1]) { b.box(fr, [0.14, 1.95, 0.1], [X + 0.02, 4.5, z + d * 0.92], { r: 0.01 }); b.box(fr, [0.14, 0.1, 1.95], [X + 0.02, 4.5 + d * 0.92, z], { r: 0.01 }); b.box(M(sh, { gloss: 30 }), [0.07, 1.85, 0.62], [X + 0.05, 4.5, z + d * 1.33], { r: 0.01 }); for (let i = 0; i < 8; i++) b.box(M(mixc(sh, "#ffffff", 0.18)), [0.02, 0.05, 0.46], [X + 0.095, 3.75 + i * 0.21, z + d * 1.33], { r: 0 }); b.ext(M("#e9785c"), [[0, 0], [0.3, 0], [0.16, -0.8], [0.04, -1.5], [0, -1.6]], 0.03, [X - 0.2, 5.35, z + d * 0.86], { rot: [0, d > 0 ? Math.PI / 2 : -Math.PI / 2, 0] }); }
    b.box(M("#a8623f"), [0.36, 0.24, 1.9], [X + 0.22, 3.47, z]); for (let n = 0; n < 26; n++) b.sph(T("leaf", n % 2 ? "#6fae58" : "#86c266"), 0.1, [X + 0.16 + rnd(n, 1) * 0.16, 3.6 + rnd(n, 2) * 0.09, z - 0.88 + n * 0.07], [1, 0.8, 1], { d: 10 }); for (let n = 0; n < 24; n++) { const fx = X + 0.24 + rnd(n, 3) * 0.14, fy = 3.67 + rnd(n, 4) * 0.13, fz = z - 0.88 + n * 0.077, fc = M(["#e2574c", "#f3a6b4", "#fff0f0", "#f0a53c"][n % 4]); for (let k = 0; k < 5; k++) b.sph(fc, 0.024, [fx, fy + Math.cos(k * 1.257) * 0.027, fz + Math.sin(k * 1.257) * 0.027], [0.6, 1, 1], { d: 8 }); b.sph(M("#f7d560"), 0.015, [fx + 0.014, fy, fz], [1, 1, 1], { d: 8 }); }
    for (const q of [-2.1, 2.1]) win(1.5, q);
  } else { b.box(m, [5, H, W], [X - 2.5, H / 2, z], { r: 0 }); for (const q of [-1.7, 1.7]) { win(4.5, q); win(1.5, q); } }
  b.box(M("#fff4e0"), [0.14, 0.16, W], [X + 0.03, 3.0, z], { r: 0 }); b.box(paint(["#c9604c", "#4f8f86", "#7a5a94"][seed % 3], 0.7), [0.1, 2.0, 0.95], [X + 0.05, 1.05, z], { r: 0.02 }); b.sph(M("#ffd766", { gloss: 80 }), 0.05, [X + 0.13, 1.0, z + 0.34]); b.box(M("#e9d8c2"), [0.8, 0.12, 1.5], [X + 0.4, 0.06, z]);
  const pitch = 0.6; for (const d of [-1, 1]) tileRoof(b, seed % 2 ? "#c8604a" : "#b8543f", 3.5, W + 0.5, [X - 2.55 + d * 1.42, H + 0.92, z], -d * pitch); b.ext(m, [[-2.55, 0], [2.55, 0], [0, 1.72]], W, [X - 2.55, H, z - W / 2]);
  b.box(T("brick", "#b8684e"), [0.6, 1.3, 0.6], [X - 2.2, H + 2.1, z + 1.5]); b.box(M("#8a4a3c"), [0.72, 0.12, 0.72], [X - 2.2, H + 2.78, z + 1.5]);
};

export const makeClass2 = (): SetDef => {
  const b = new Builder(), G = new THREE.Group(), WALL = glow(T("plaster", "#c9dcc6"), 0.1), CREAM = T("plaster", "#f1e4cb"), DADO = M("#8fb1be"), L = ZF - ZB, zc = (ZB + ZF) / 2, W0 = XR - XL, xc = (XL + XR) / 2, rail = T("wood", "#d9995a");
  const tex = canvasTex(2048, 2048, (g, w, h) => { const n = 12, q = w / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.fillStyle = "#b99f86"; g.fillRect(i * q, j * q, q, q); const c = mixc("#f4e6ca", rnd(i * 12 + j, 4) > 0.5 ? "#fff6e2" : "#e9d5b4", rnd(i * 12 + j, 5) * 0.8), k = (i + j) % 6 === 0 ? mixc(c, "#8dbfae", 0.6) : c; g.fillStyle = mixc(k, "#ffffff", 0.4); g.fillRect(i * q + 2, j * q + 2, q - 4, q - 4); g.fillStyle = k; g.fillRect(i * q + 4, j * q + 5, q - 7, q - 8); } }, false);
  const mirror = new FloorMirror(tex, 0.16, 0.55, 0.0055); b.geo(mirror.mat, new THREE.PlaneGeometry(W0, L), [xc, 0, zc], { rot: [-Math.PI / 2, 0, 0] });
  // walls: sage above, dusty blue below, honey rail
  wall(b, "x", ZB, XL, XR, CE, WALL); wall(b, "z", XR, ZB, ZF, CE, WALL); wall(b, "x", ZF, XL, XR, CE, WALL);
  for (const [s, p] of [[[W0, 0.92, 0.05], [xc, 0.46, ZB + 0.1]], [[W0, 0.92, 0.05], [xc, 0.46, ZF - 0.1]], [[0.05, 0.92, L], [XR - 0.1, 0.46, zc]]] as [V3, V3][]) { b.box(DADO, s, p, { r: 0 }); b.box(rail, [s[0] + (s[0] < 1 ? 0.03 : 0), 0.07, s[2] + (s[2] < 1 ? 0.03 : 0)], [p[0], 0.95, p[2]]); b.box(M("#4a3a62", { gloss: 40 }), [s[0] + (s[0] < 1 ? 0.02 : 0), 0.1, s[2] + (s[2] < 1 ? 0.02 : 0)], [p[0], 0.05, p[2]], { r: 0 }); }
  // street windows: low wall, ledge, white posts, glass streaks
  b.box(CREAM, [0.2, 0.85, L], [XL, 0.425, zc], { r: 0 }); b.box(DADO, [0.03, 0.8, L], [XL + 0.11, 0.42, zc], { r: 0 }); b.box(M("#e39a4e", { gloss: 50 }), [0.3, 0.05, L], [XL + 0.06, 0.875, zc], { r: 0.015 }); b.box(M("#fffaf2"), [0.24, 0.42, L], [XL, CE - 0.21, zc], { r: 0 });
  for (let i = 0; i <= 4; i++) { const z = ZB + (i * L) / 4; b.box(M("#fffaf2"), [0.17, CE - 0.85, 0.15], [XL, 0.85 + (CE - 0.85) / 2, z], { r: 0.012 }); if (i < 4) for (const [d, w] of [[0.7, 0.26], [1.12, 0.1]]) b.ext(M("#ffffff", { basic: true, alpha: 0.12 }), [[-(z + d), 0.92], [-(z + d + w), 0.92], [-(z + d + w - 0.6), CE - 0.42], [-(z + d - 0.6), CE - 0.42]], 0.004, [XL, 0, 0], { rot: [0, Math.PI / 2, 0], noShadow: true }); }
  plant(b, XL + 0.12, -2.9, 0.55, 0.9); plant(b, XL + 0.12, 3.0, 0.6, 0.9); books(b, XL + 0.1, 0.9, 1.9, 0.3, 4); b.sph(paint("#d9604c", 0.7), 0.1, [XL + 0.12, 1.0, -1.9]);
  // back wall: shelves, map, drawings, coats
  b.box(T("wood", "#d9a05f"), [3.0, 0.05, 0.36], [-2.5, 1.06, ZB + 0.28]); for (const y of [0.05, 0.54]) b.box(T("wood", "#d9a05f"), [3.0, 0.05, 0.36], [-2.5, y, ZB + 0.28]); for (const x of [-3.98, -2.5, -1.02]) b.box(T("wood", "#c48748"), [0.05, 1.05, 0.36], [x, 0.53, ZB + 0.28]); books(b, -3.9, 0.57, ZB + 0.3, 1.3, 1); books(b, -2.4, 0.57, ZB + 0.3, 1.3, 2); books(b, -3.9, 0.08, ZB + 0.3, 1.3, 3); books(b, -2.4, 0.08, ZB + 0.3, 1.1, 4); plant(b, -1.4, ZB + 0.3, 0.6, 1.09); b.sph(paint("#4f9aa8", 0.9), 0.2, [-3.6, 1.42, ZB + 0.3]); b.cyl(M("#e0a63c"), 0.02, 0.1, 0.16, [-3.6, 1.14, ZB + 0.3]);
  b.at([-2.3, 2.3, ZB + 0.1], 0, () => poster(b, "map2", 1.7, 1.0, (g, w, h) => { g.fillStyle = "#a9d3d8"; g.fillRect(0, 0, w, h); g.fillStyle = "#e6b973"; for (const [x, y, r] of [[120, 90, 50], [150, 190, 38], [265, 90, 40], [270, 180, 48], [370, 90, 70], [430, 220, 34]]) { g.beginPath(); g.ellipse(x, y, r, r * 0.8, x, 0, 7); g.fill(); } g.lineWidth = 16; g.strokeStyle = "#fff6e2"; g.strokeRect(8, 8, w - 16, h - 16); }));
  b.box(T("wood", "#c98f52"), [2.2, 1.2, 0.04], [0.6, 2.2, ZB + 0.11]); for (let i = 0; i < 6; i++) b.at([-0.08 + (i % 3) * 0.68, 2.46 - Math.floor(i / 3) * 0.53, ZB + 0.14], 0, () => poster(b, "kd" + i, 0.54, 0.42, (g, w, h) => { g.fillStyle = "#fffaf0"; g.fillRect(0, 0, w, h); const c = ["#e4574c", "#4f8f86", "#f0b53c", "#7a6aa0", "#6f9f5a", "#e98a4a"][i]; g.fillStyle = g.strokeStyle = c; g.lineWidth = 22; g.lineCap = "round"; if (i % 3 === 0) { g.beginPath(); g.arc(w / 2, h / 2, 95, 0, 7); g.fill(); } else if (i % 3 === 1) { g.fillRect(150, 200, 210, 160); g.beginPath(); g.moveTo(120, 200); g.lineTo(255, 90); g.lineTo(390, 200); g.fill(); } else { g.beginPath(); g.moveTo(80, 300); g.quadraticCurveTo(170, 100, 260, 260); g.quadraticCurveTo(340, 400, 430, 150); g.stroke(); } }));
  b.box(T("wood", "#c48748"), [2.0, 0.13, 0.05], [3.3, 1.75, ZB + 0.12]); ["#c9604c", "#5f86a8", "#dca23e"].forEach((c, i) => { const x = 2.65 + i * 0.64; b.sph(T("fabric", c), 0.22, [x, 1.36, ZB + 0.26], [0.85, 1.6, 0.5]); b.sph(T("fabric", c), 0.13, [x, 1.66, ZB + 0.24], [1, 0.8, 0.6]); }); clockFace(b, 2.05, 2.72, ZB + 0.12, 0.22);
  // right wall
  b.at([XR - 0.09, 2.2, 1.2], -Math.PI / 2, () => poster(b, "pw1", 0.9, 1.15, (g, w, h) => { g.fillStyle = "#3f6f73"; g.fillRect(0, 0, w, h); g.fillStyle = "#f0c65a"; g.beginPath(); g.arc(w / 2, h * 0.38, 130, 0, 7); g.fill(); g.fillStyle = "#f4ead6"; g.fillRect(90, h * 0.72, w - 180, 30); g.fillRect(140, h * 0.8, w - 280, 30); })); b.at([XR - 0.09, 2.2, -0.6], -Math.PI / 2, () => poster(b, "pw2", 0.9, 1.15, (g, w, h) => { g.fillStyle = "#d9775a"; g.fillRect(0, 0, w, h); g.fillStyle = "#fff0d2"; g.beginPath(); g.moveTo(w / 2, 110); g.lineTo(w - 90, h * 0.62); g.lineTo(90, h * 0.62); g.fill(); }));
  b.box(T("wood", "#d9a05f"), [0.36, 0.9, 2.6], [XR - 0.3, 0.45, 0.2]); books(b, XR - 0.45, 0.9, 0.9, 0.3, 7); plant(b, XR - 0.3, -0.7, 0.7, 0.9);
  // front wall: board, door, teacher's desk
  b.box(T("wood", "#b97b43"), [4.3, 1.75, 0.08], [-0.9, 1.95, ZF - 0.12]); b.at([-0.9, 1.95, ZF - 0.17], Math.PI, () => b.box(picture("board2", 1024, 384, (g, w, h) => { g.fillStyle = "#2f6e62"; g.fillRect(0, 0, w, h); for (let i = 0; i < 22; i++) { g.globalAlpha = 0.06; g.fillStyle = "#fff"; g.fillRect(rnd(i, 1) * w, rnd(i, 2) * h, 220, 26); } g.globalAlpha = 1; g.font = "bold 84px 'Segoe Print', 'Comic Sans MS'"; g.fillStyle = "#f6fff4"; g.fillText("Homework", 60, 120); g.fillRect(60, 142, 430, 5); g.font = "bold 58px 'Segoe Print', 'Comic Sans MS'"; g.fillText("page 12", 80, 230); }), [4.1, 1.55, 0.03], [0, 0, 0], { keepUV: true, r: 0 })); b.box(rail, [4.3, 0.06, 0.18], [-0.9, 1.06, ZF - 0.2]);
  b.box(M("#fff6e4"), [1.5, 2.45, 0.1], [3.3, 1.22, ZF - 0.1], { r: 0.01 }); b.box(M("#fbe6b8", { basic: true, emissive: 1.05 }), [1.24, 2.3, 0.04], [3.3, 1.15, ZF - 0.05 - 0.09], { r: 0 }); b.at([2.7, 0, ZF - 0.16], 1.15, () => { b.box(paint("#d9775a", 0.35), [1.18, 2.28, 0.06], [-0.59, 1.15, 0]); b.box(M("#d7ecec", { gloss: 80 }), [0.5, 0.6, 0.075], [-0.59, 1.7, 0]); b.sph(M("#ffd766", { gloss: 80 }), 0.045, [-1.08, 1.08, -0.06]); });
  b.box(T("wood", "#b97b43"), [1.7, 0.72, 0.62], [1.1, 0.36, 3.5]); b.box(T("wood", "#e0a662"), [1.85, 0.06, 0.74], [1.1, 0.75, 3.5]); b.sph(paint("#d9372f", 0.6), 0.055, [1.75, 0.835, 3.6]); books(b, 1.4, 0.78, 3.5, 0.34, 9);
  SEATS.forEach(([x, , z], i) => { b.at([x, 0, z], 0, () => desk2(b, i + 1)); chair(b, x, z - 0.6, 0, "#e3a05a"); }); b.at(THEO, 0, () => desk2(b, 3)); chair(b, THEO[0], THEO[2] - 0.6, 0, "#e3a05a");
  // beams and light strips, clear of the hero
  for (const z of [-2.7, 2.6]) b.box(T("wood", "#e2a466"), [W0, 0.17, 0.18], [xc, CE - 0.085, z], { r: 0.012 }); for (const x of [0.9, 3.1]) for (const z of [-1.3, 1.3]) { b.box(M("#dcc9b0"), [0.26, 0.02, 1.7], [x, CE - 0.012, z], { r: 0, noShadow: true }); b.box(M("#fffaf0", { basic: true, emissive: 1.15 }), [0.17, 0.035, 1.64], [x, CE - 0.025, z], { r: 0, noShadow: true }); }
  // ghosts shape the sunlight into bars and leaves
  const ghost = new THREE.MeshLambertMaterial({ colorWrite: false, depthWrite: false }); b.box(ghost, [0.06, 0.1, L], [XL - 0.4, 1.75, zc], { r: 0 }); for (let i = 0; i < 30; i++) b.sph(ghost, 0.05 + rnd(i, 3) * 0.1, [XL - 0.6, 1.2 + rnd(i, 4) * 1.5, -1.7 + rnd(i, 5) * 1.2 + (i % 2) * 3.4], [1, 0.7, 1.4], { d: 8 });
  G.add(b.build());

  // ceiling and roof in two parts: everything, and the plug that breaks away
  const cp = canvasTex(512, 512, (g, w, h) => { g.fillStyle = "#cdb79f"; g.fillRect(0, 0, w, h); g.fillStyle = "#fff4e2"; g.fillRect(4, 4, w - 8, h - 8); }), cm = new THREE.MeshLambertMaterial({ map: cp, emissive: "#fff1e2", emissiveMap: cp, emissiveIntensity: 0.22, side: THREE.DoubleSide }); cm.userData.keepUV = true;
  const [hx, , hz0] = HERO, hz = hz0 - 0.5, up = new Builder(), plug = new Builder(), n = 0.62;
  const roofY = (x: number) => 4.05 - Math.abs(x - xc) * 0.14, ang = (x: number) => (x < xc ? 1 : -1) * Math.atan(0.14);
  for (let x = XL + n / 2 - 0.3; x < XR + 0.4; x += n) for (let z = ZB + n / 2 - 0.3; z < ZF + 0.4; z += n) { const d = Math.hypot(x - hx, z - hz) + (rnd(Math.round(x * 50), Math.round(z * 50)) - 0.5) * 0.3, t = d < HOLE ? plug : up; t.box(cm, [n, 0.03, n], [x, CE + 0.015, z], { r: 0, keepUV: true }); t.box(T("roof", "#c8604a"), [n + 0.02, 0.1, n + 0.02], [x, roofY(x), z], { rot: [0, 0, ang(x)], r: 0 }); }
  up.box(M("#fff6e4"), [W0 + 0.7, 0.14, 0.16], [xc, 3.5, ZF + 0.42], { r: 0 }); up.box(M("#fff6e4"), [0.16, 0.16, L + 0.8], [XL - 0.36, 3.42, zc], { r: 0 }); up.box(CREAM, [0.14, 0.5, L], [XL, 3.42, zc], { r: 0 });
  const upG = up.build(), plugG = plug.build(); G.add(upG, plugG);
  // broken rim and chunks
  const rim = new Builder(); for (let i = 0; i < 34; i++) { const a = i * 0.37 * 2, r = HOLE + 0.08 + rnd(i, 1) * 0.22, x = hx + Math.cos(a) * r, z = hz + Math.sin(a) * r; rim.box(i % 3 ? T("roof", "#c8604a") : M("#a8683f"), [0.3 + rnd(i, 2) * 0.2, 0.06, 0.2 + rnd(i, 3) * 0.15], [x, roofY(x) + 0.08 + rnd(i, 4) * 0.12, z], { rot: [rnd(i, 5) - 0.5, a, 0.5 * (rnd(i, 6) - 0.2)] }); rim.box(i % 2 ? M("#f3e2c8") : M("#c08a52"), [0.22 + rnd(i, 7) * 0.22, 0.05, 0.09 + rnd(i, 8) * 0.1], [hx + Math.cos(a) * (HOLE + 0.02), CE + 0.02 - rnd(i, 9) * 0.1, hz + Math.sin(a) * (HOLE + 0.02)], { rot: [(rnd(i, 10) - 0.5) * 0.9, -a, 0.3] }); }
  const rimG = rim.build(); G.add(rimG);
  const chunks: THREE.Mesh[] = []; for (let i = 0; i < 40; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.16 + rnd(i, 1) * 0.34, 0.05 + rnd(i, 2) * 0.05, 0.14 + rnd(i, 3) * 0.24), i % 2 ? T("roof", "#c8604a") : i % 4 ? M("#fff0da") : M("#b97b43")); m.castShadow = true; chunks.push(m); G.add(m); }
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.5, CE, 40, 1, true), new THREE.MeshBasicMaterial({ color: "#fff0c0", transparent: true, opacity: 0.16, depthWrite: false, side: THREE.BackSide, blending: THREE.AdditiveBlending })); beam.position.set(hx, CE / 2, hz); G.add(beam);

  // moving furniture
  const D = new Builder(); D.at([0, 0, 0], 0, () => desk2(D, 2, false)); const deskG = D.build(); G.add(deskG);
  const TH = new Builder(); TH.box(M("#c9604c"), [0.26, 0.022, 0.34], [-0.3, 0.685, 0.03], { rot: [0, 0.1, 0], r: 0.006 }); TH.box(M("#fff8ea"), [0.24, 0.012, 0.31], [0.06, 0.68, 0.05], { rot: [0, -0.12, 0], r: 0 }); const thG = TH.build(); G.add(thG);
  const CH = new Builder(); chair(CH, 0, 0, 0, "#e3a05a"); const chG = CH.build(); G.add(chG);
  const pens = Array.from({ length: 5 }, (_, i) => { const g = new THREE.Group(), q = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.24, 8), M(["#f0b53c", "#d9553f", "#4f8f86", "#7a6aa0", "#e98a4a"][i])), t = new THREE.Mesh(new THREE.ConeGeometry(0.013, 0.035, 8), M("#f7dfb4")); t.position.y = 0.137; q.castShadow = true; g.add(q, t); G.add(g); return g; });

  // street
  const o = new Builder(), sl = (m: THREE.Material, x0: number, x1: number, y: number) => o.box(m, [x1 - x0, 0.2, 120], [(x0 + x1) / 2, y - 0.1, 0], { r: 0 });
  sl(T("grass", "#9ccf62"), -5.9, XL - 0.1, 0.04); sl(T("pave", "#f3e2c4"), -7.2, -5.9, 0.0); sl(T("asphalt", "#a39bb2"), -10.2, -7.2, -0.1); sl(T("pave", "#f0dfc2"), -12.2, -10.2, 0.0); sl(T("grass", "#9ccf62"), -60, -12.2, -0.03); o.box(T("grass", "#9ccf62"), [60, 0.2, 120], [30 + XR, -0.12, 0], { r: 0 }); for (let i = 0; i < 16; i++) o.box(M("#fff6e4"), [0.13, 0.01, 1.3], [-8.7, 0.006, -22 + i * 3], { r: 0 });
  const WC = ["#f0ddb8", "#eebb9c", "#dcdcc0", "#e9c9b4", "#cfd8d6"], SC = ["#cf7660", "#6fa89c", "#8496c0", "#a5809c", "#d9a441"]; for (let i = -4; i <= 4; i++) home(o, MOM[2] + i * 7.1, i === 0 ? "#f6dfae" : WC[(i + 5) % 5], i === 0 ? "#4f9c92" : SC[(i + 4) % 5], i === 0, i + 5);
  for (const [z, s] of [[-7, 1.05], [-3.4, 0.85], [4.6, 0.85], [8.4, 1.1], [14, 1], [-13, 1]]) crown(o, -11.1, z, Math.round(z * 3) + 40, s); for (let i = 0; i < 9; i++) crown(o, 11 + rnd(i, 8) * 9, -16 + i * 3.7, i + 70, 1.15 + rnd(i, 9) * 0.4); for (const z of [-9.5, 6.4]) lamp(o, -10.6, z); for (let i = 0; i < 10; i++) if (i !== 4 && i !== 5) o.sph(T("leaf", i % 2 ? "#86b552" : "#98c25f"), 0.4, [-11.8, 0.25, -5.6 + i * 1.3], [0.8, 0.8, 1.1], { d: 14 });
  const og = o.build(); og.traverse((q) => { q.castShadow = false; }); const cl = clouds(16, 5, 46, 300); cl.traverse((q) => { q.castShadow = false; }); G.add(og, skyDome("#8fc6dc", "#b9dfe0", "#ece6cf"), cl);

  const update = (_: number, a: Record<string, number>) => {
    const hole = !!a.hole; plugG.visible = !hole; rimG.visible = hole; beam.visible = hole && !a.noBeam; upG.visible = !a.noCeil;
    deskG.position.set(HERO[0] + (a.dx ?? 0), a.dy ?? 0, HERO[2] + (a.dz ?? 0)); deskG.rotation.set(a.drx ?? 0, a.dry ?? 0, a.drz ?? 0); deskG.visible = !a.noDesk; thG.position.copy(deskG.position); thG.rotation.copy(deskG.rotation); thG.visible = !a.noThings && !a.noDesk;
    chG.visible = !a.noChair; chG.position.set(HERO[0] + (a.cx ?? 0), a.cy ?? 0, HERO[2] - 0.6 + (a.cz ?? 0)); chG.rotation.set(a.crx ?? 0, 0, a.crz ?? 0);
    const k = a.pens ?? 0; pens.forEach((g, i) => { g.visible = k > 0; g.position.set(HERO[0] + (a.dx ?? 0) + (a.px ?? 0.62) + i * 0.1 * k, (a.py ?? 0.7) - i * i * 0.05 * k, HERO[2] + 0.28 - i * 0.05); g.rotation.set(0.3 * i, 0, 1.1 + i * 0.75); });
    const t = a.boom ?? 0; chunks.forEach((m, i) => { m.visible = t > 0; const q = i * 2.39996, sp = 0.6 + rnd(i, 4) * 0.8, r = HOLE * 0.85 + t * sp * 2.6; m.position.set(hx + Math.cos(q) * r, (a.boomY ?? 3.6) + t * (0.6 + rnd(i, 5) * 2.4) - t * t * 1.6, hz + Math.sin(q) * r); m.rotation.set(rnd(i, 6) * 6 * t, q, rnd(i, 7) * 5 * t); });
  };
  return { group: G, mirror, update, light: { sun: [-0.86, 0.5, 0.36], sunCol: "#ffe2a8", sunI: 5.0, sky: "#f5eff5", ground: "#dbcbcc", hemiI: 2.45, tint: [1, 0.98, 0.985], shadowR: 9, center: [-0.5, 1, 0], fog: ["#f3e4d0", 18, 80], ao: 2.5, bloom: 0.7, sat: 0.2 } };
};
