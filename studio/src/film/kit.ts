// Shot kit: cast, poses, motion and props. Every value is a pure function of the frame.
import voice from "./voice.json";
import type { Frame } from "../trailer/View";
import { CAST } from "../../library/cast/cast";
import { CAST2, CLASS, faceAt, juiceBox } from "../../library/cast/cast2";
import { FACES2, mixPose, pose, type Arm, type Extra, type Face, type HandPose, type Outfit, type Pose } from "../../library/cast/rig";
import type { ActorSpec, Cam, CardSpec } from "../../library/core/stage";
import type { Pen } from "../../library/core/pen";
import { gy } from "../../library/film/sets";
import { act, glide } from "./act";
import { backOut, blink, clamp, easeIn, easeInOut, easeOut, keys, lerp, rnd, shake, wob, type V2, type V3 } from "../../library/core/util";
export { backOut, clamp, easeIn, easeInOut, easeOut, keys, lerp, rnd, shake, wob, faceAt, juiceBox, CLASS, gy };
export type { Cam, CardSpec, Face, Pose, Pen, V2, V3, ActorSpec };
const v = (o: Outfit): Outfit => ({ ...o, v2: true });
export const CASTF: Record<string, Outfit> = {
  hero: CAST2.hero, hjs: { ...CAST2.hero, name: "HeroPj", top: "tee", topCol: "#7fb0d8", accent: "#fff2d6", pants: "#5f86b5", shoes: "#fcf5fb" }, mom: CAST2.mom, hsafe: { ...CAST2.hero, name: "HeroSafe", top: "vest", topCol: "#ff7a10", accent: "#f2545b" }, hrun: { ...CAST2.hero, name: "HeroRun", shoes: "#2f9e6e" },
  birdie: v({ name: "Birdie", hair: "braids", hairCol: "#7a3a26", top: "tee", topCol: "#ffc42e", accent: "#ff7a10", pants: "#7b4fc9", shoes: "#2fae9e", lash: true, bow: "#ff7a10", tall: 0.72 }),
  bpj: v({ name: "BirdiePj", hair: "braids", hairCol: "#7a3a26", top: "stripe", topCol: "#ffc42e", accent: "#fff6ea", pants: "#ffc42e", shoes: "#2fae9e", lash: true, bow: "#ff7a10", tall: 0.72 }),
  wendell: v({ name: "Wendell", hair: "bowl", hairCol: "#e8b64a", top: "vneck", topCol: "#4b7a4f", accent: "#f3e6c8", band2: "#c9573f", pants: "#6b6456", shoes: "#5a3b2a", glasses: "round", glassCol: "#2a0a78", build: 0.86 }),
  gus: v({ name: "Gus", hair: "bald", hairCol: "#7a4a32", top: "vest", topCol: "#3f6f9a", accent: "#f3e6c8", pants: "#4a4763", shoes: "#5a3b2a", beard: "#7a4a32", tall: 1.18, build: 1.4 }),
  plum: v({ ...CAST.grandma, name: "Mayor Plum", hairCol: "#ddd6ea", top: "blazer", topCol: "#c2397a", accent: "#ffd23f", pants: "#7a2f5a", shoes: "#7a2f5a", glasses: undefined, pearls: true, lash: true, earring: "#ffd23f", tall: 1.0 }),
  coach: v({ ...CAST.coach }), nurse: v({ ...CAST.ivy, name: "Nurse", hair: "bun", hairCol: "#3b2a3a", top: "shirt", topCol: "#8fd0c9", accent: "#fff", pants: "#8fd0c9", shoes: "#ffffff", tall: 1.05 }),
  reporter: v({ ...CAST.ivy, name: "Reporter", hair: "pony", hairCol: "#c9823a", top: "blazer", topCol: "#2f6fc0", accent: "#fff", pants: "#2b3a66", shoes: "#2b2646", tall: 1.06, lash: true }),
  camera: v({ ...CAST.uncle, name: "Cameraman", hair: "cap", hairCol: "#3b2a3a", top: "tee", topCol: "#5f6f6a", pants: "#4a4763", tall: 1.08 }), lady: v({ ...CAST.grandma, name: "Lady", hairCol: "#a5592c", topCol: "#8a6fb0", glasses: undefined, pearls: false, wrinkles: false, tall: 1 }), son: v({ ...CAST.sam, name: "Son", topCol: "#5f9fc0", tall: 0.8 }),
};
const SC: Record<string, number> = { hero: 0.49, hjs: 0.49, hsafe: 0.49, hrun: 0.49, birdie: 0.37, bpj: 0.37, mom: 0.54, wendell: 0.47, gus: 0.58, plum: 0.53, coach: 0.55, nurse: 0.52, reporter: 0.52, camera: 0.54, lady: 0.52, son: 0.38 };
type A3 = [number, number, number?, HandPose?, number?, boolean?, boolean?];
const arm = (q: A3, d: number): Arm => ({ to: [q[0], q[1]], bend: q[2] ?? d, hand: q[3] ?? "relax", ha: q[4], flip: q[5], front: q[6] });
export const P = (o: Partial<Pose> = {}, L: A3 = [-0.47, 0.03, 0.35], R: A3 = [0.47, 0.03, -0.35]) => pose({ ...o, L: arm(L, 0.8), R: arm(R, -0.8) });
export const X = (n: keyof typeof FACES2, o: Partial<Face> = {}): Face => ({ ...FACES2[n], ...o });
export const OH = (o: Partial<Face> = {}): Face => ({ ...FACES2.gasp, mo: 0.5, mw: 0.4, mc: -1, al: -0.3, ar: -0.3, ...o });
export const CALM = X("neutral"), SERIOUS = X("deadpan", { open: 0.72, mc: -0.08, mw: 0.5 }), ZZ = X("shut", { mo: 0.16, mw: 0.34, mc: 0.1, al: 0, ar: 0 }), SAD = X("sincere", { mc: -0.5 }), SOFT = X("warm", { blush: 0.3, mc: 0.7, mw: 0.8 });
export const PO = {
  stand: (y = 0) => P({ yaw: y }), point: (y = 0.35, up = -0.86) => P({ yaw: y, lean: 0.03 }, [-0.42, -0.1], [0.8, up, -0.3, "point", -0.08]), pointL: (y = -0.35, up = -0.86) => P({ yaw: y, lean: -0.03 }, [-0.8, up, 0.3, "point", 3.22, true], [0.42, -0.1]),
  arms: (y = 0) => P({ yaw: y, hip: [0, -0.86], LL: { to: [-0.26, 0], bend: 1 }, RL: { to: [0.26, 0], bend: -1 } }, [-0.5, -0.6, 1, "open", 0.3], [0.5, -0.6, -1, "open", Math.PI - 0.3, true]), bend: (y = 0) => P({ yaw: y, lean: 0.3, nod: 0.45, hip: [-0.06, -0.8], LL: { to: [-0.2, 0], bend: 1 }, RL: { to: [0.24, 0], bend: -1 } }, [-0.1, 0.25], [0.42, 0.25]),
  hips: (y = 0) => P({ yaw: y }, [-0.5, -0.2, 1, "fist"], [0.5, -0.2, -1, "fist"]), shrug: (y = 0) => P({ yaw: y, head: 0.08 }, [-0.68, -0.55, 1, "open", -2.5, true], [0.68, -0.55, -1, "open", -0.6]), hold: (y = 0) => P({ yaw: y }, [-0.14, -0.48, 1, "hold"], [0.24, -0.5, -1, "hold"]), sit: (y = 0) => P({ yaw: y }, [-0.3, -0.5, 1, "relax", 0.3], [0.3, -0.5, -1, "relax", Math.PI - 0.3, true]), write: (y = 0) => P({ yaw: y, nod: 0.25 }, [-0.24, -0.46, 1, "hold"], [0.16, -0.58, -1, "grab"]), cheer: (y = 0) => P({ yaw: y, stretch: 1.05 }, [-0.62, -1.5, -0.4, "open", -1.9, true], [0.62, -1.5, 0.4, "open", -1.2]),
};
export const run = (t: number, yaw = 0.95, sp = 11, lean = 0.2): Pose => { const a = (t / sp) * Math.PI * 2, s = Math.sin(a), c = Math.cos(a), d = yaw < 0 ? -1 : 1; return P({ yaw, lean: lean * d, hip: [0, -0.92 - Math.abs(c) * 0.08], LL: { to: [d * 0.5 * s, -0.24 * Math.max(0, c)], bend: -d, toe: 0 }, RL: { to: [-d * 0.5 * s, -0.24 * Math.max(0, -c)], bend: -d, toe: 0 } }, [-d * 0.5 * s - d * 0.05, -0.4, d, "fist"], [d * 0.5 * s + d * 0.05, -0.4, d, "fist"]); };
export const walk = (t: number, yaw = 0.8, sp = 26): Pose => { const p = run(t, yaw, sp, 0.03), s = Math.sin((t / sp) * Math.PI * 2), d = yaw < 0 ? -1 : 1; return { ...p, LL: { ...p.LL, to: [p.LL.to[0] * 0.56, p.LL.to[1] * 0.4] }, RL: { ...p.RL, to: [p.RL.to[0] * 0.56, p.RL.to[1] * 0.4] }, L: arm([-d * 0.25 * s - 0.1, -0.08], 1), R: arm([d * 0.25 * s + 0.1, -0.08], -1) }; };
/** pose keys: moves take `n` frames, arrive a little late and settle */
export const tw = (t: number, K: [number, Pose][], n = 7): Pose => { let i = 0; while (i + 1 < K.length && t >= K[i + 1][0]) i++; if (i === 0) return K[0][1]; const u = (t - K[i][0]) / n; return u >= 1.6 ? K[i][1] : mixPose(K[i - 1][1], K[i][1], backOut(Math.min(1, u), 1.1)); };
export type ActO = Partial<Omit<ActorSpec, "key">> & { as?: string; x?: Extra };
export const A = (key: string, pos: V3, p: Pose, face: Face, o: ActO = {}): ActorSpec => { const { as, x, ...q } = o; return { key, outfit: CASTF[as ?? key], pos, pose: p, face, s: SC[as ?? key] ?? 0.46, extra: x, ...q }; };
/** lying asleep: feet at pos, head toward side d */
export const lie = (key: string, pos: V3, d: 1 | -1 = 1, o: ActO = {}) => A(key, [pos[0], pos[1] + 0.11, pos[2]], P({ yaw: d * -0.25, head: -0.1 * d }, [-0.3, -0.1], [0.3, -0.1]), ZZ, { roll: (-d * Math.PI) / 2, noBlob: true, ...o });
/** carried asleep on the back of a walking or standing hero */
export const piggy = (key: string, hero: V3, sc: number, yaw: number, face: Face = ZZ, o: ActO & { out?: number } = {}) => { const d = yaw < 0 ? 1 : -1, { out = 0, ...q } = o, up = face.open > 0.2; return A(key, [hero[0] + d * (0.25 + out) * sc * 2, hero[1] + sc * (1.2 + out * 0.5), hero[2] - 0.05], P({ yaw: up ? yaw * 0.6 : yaw, head: -d * (up ? 0.06 : 0.3), lean: -d * 0.12, LL: { to: [-0.3, -0.5], bend: 1 }, RL: { to: [0.3, -0.5], bend: -1 } }, [-d * 0.3, -0.62, d], [-d * 0.52, -0.6, d]), face, { noBlob: true, order: -1, ...q }); };
/** held asleep in both arms, in front */
export const cradle = (key: string, hero: V3, sc: number, face: Face = ZZ, o: ActO = {}) => A(key, [hero[0] - 0.62 * sc * 2, hero[1] + sc * 1.42, hero[2] + 0.06], P({ yaw: 0.35, head: -0.15, hip: [0, -0.9], LL: { to: [-0.1, -0.1], bend: 1 }, RL: { to: [0.28, -0.08], bend: 1 } }, [-0.2, -0.3], [0.3, -0.3]), face, { roll: -Math.PI / 2 + 0.16, noBlob: true, order: 2, ...o });
export const CARRY = (y = 0) => P({ yaw: y, lean: -0.05 }, [-0.52, -0.42, 1, "open", 0.2], [0.52, -0.42, -1, "open", Math.PI - 0.2, true]);
// ---------- camera ----------
export const cam = (look: V3, dist: number, yaw = 0, up = 0.2, fov = 36, o: Partial<Cam> = {}): Cam => ({ pos: [look[0] + Math.sin(yaw) * dist, look[1] + up, look[2] + Math.cos(yaw) * dist], look, fov, blur: 2.2, ...o });
// ---------- cards ----------
export const INK = "#220763";
export const zzz = (pos: V3, t: number, k = 1): CardSpec => ({ key: "zz", pos: [pos[0], pos[1] + 0.3 * k, pos[2]], w: 0.9 * k, h: 0.9 * k, order: 6, draw: (p) => { p.g.scale(k, k); for (let i = 0; i < 3; i++) { const u = ((t / 54 + i / 3) % 1 + 1) % 1; p.g.globalAlpha = Math.sin(u * Math.PI); p.at(0.06 + Math.sin(u * 5) * 0.03 - 0.16 + u * 0.42, 0.32 - u * 0.66, 0.1, () => { const s = 0.05 + u * 0.06; p.line([[-s, -s], [s, -s], [-s, s], [s, s]], 0.05, INK); p.line([[-s, -s], [s, -s], [-s, s], [s, s]], 0.022, "#fff"); }); } p.g.globalAlpha = 1; } });
/** ink strokes that jump out where something stops */
export const snap = (pos: V3, t: number, r = 0.9, key = "snap"): CardSpec[] => t < 0 || t > 11 ? [] : [{ key, pos, w: r * 2.6, h: r * 2.6, order: 7, draw: (p) => { const u = easeOut(t / 7), a = t > 6 ? 1 - (t - 6) / 6 : 1; p.g.globalAlpha = a; for (let i = 0; i < 14; i++) { const q = (i / 14) * Math.PI * 2 + 0.2, a0 = r * (0.78 + 0.3 * u), a1 = r * (0.95 + 0.32 * u + (i % 2) * 0.08); p.line([[Math.cos(q) * a0, Math.sin(q) * a0 * 0.7], [Math.cos(q) * a1, Math.sin(q) * a1 * 0.7]], 0.05, INK); p.line([[Math.cos(q) * a0, Math.sin(q) * a0 * 0.7], [Math.cos(q) * a1, Math.sin(q) * a1 * 0.7]], 0.026, "#fff6c9"); } p.g.globalAlpha = 1; } }];
export const dust = (pos: V3, t: number, r = 1, key = "dust", c = "#f6e4cc"): CardSpec[] => t < 0 || t > 26 ? [] : [{ key, pos: [pos[0], pos[1] + 0.3 * r, pos[2]], w: r * 4.4, h: r * 1.7, order: 5, px: 700, draw: (p) => { const u = easeOut(t / 20), g = p.g; for (let i = 0; i < 18; i++) { const s = i % 2 ? 1 : -1, x = s * r * (0.3 + u * (0.7 + rnd(i, 2) * 0.8)), y = r * (0.55 - u * 0.35 * rnd(i, 3)), q = r * (0.16 + 0.34 * u * (0.6 + rnd(i, 4) * 0.6)), al = Math.round(190 * (1 - u * 0.96)).toString(16).padStart(2, "0"), cg = g.createRadialGradient(x, y, 0, x, y, q); cg.addColorStop(0, c + al); cg.addColorStop(0.6, c + Math.round(parseInt(al, 16) * 0.55).toString(16).padStart(2, "0")); cg.addColorStop(1, c + "00"); g.fillStyle = cg; g.fillRect(x - q, y - q, 2 * q, 2 * q); } } }];
// ---------- hand props (hand space, +x = fingers) ----------
export const clip = (p: Pen) => p.at(0.16, 0.02, 0.1, () => { p.rr(-0.24, -0.32, 0.48, 0.62, 0.03, "#b9713c"); p.rr(-0.2, -0.25, 0.4, 0.5, 0.01, "#fffdf4", 0.012); p.rr(-0.09, -0.35, 0.18, 0.08, 0.02, "#cfd6e6", 0.014); for (let i = 0; i < 6; i++) p.line([[-0.15, -0.17 + i * 0.07], [0.1 + (i % 3) * 0.03, -0.17 + i * 0.07]], 0.014, "#8a86a8"); });
export const pencil = (p: Pen) => p.at(0.05, 0, -0.6, () => { p.line([[-0.1, 0], [0.16, 0]], 0.06); p.line([[-0.1, 0], [0.13, 0]], 0.034, "#ffc42e"); }), crayon = (p: Pen) => p.at(0.05, 0, -0.6, () => { p.line([[-0.12, 0], [0.16, 0]], 0.09); p.line([[-0.12, 0], [0.13, 0]], 0.06, "#ff7a10"); });
export const pop1 = (p: Pen) => p.at(0.06, 0, 0, () => { p.line([[0, 0.1], [0, -0.1]], 0.05); p.line([[0, 0.1], [0, -0.1]], 0.026, "#f0d9a8"); p.rr(-0.1, -0.42, 0.2, 0.34, 0.09, "#ff5f7a"); p.line([[-0.03, -0.35], [-0.03, -0.16]], 0.02, "#ffd0d8"); });
export const pad = (p: Pen) => p.at(0.14, 0, 0.12, () => { p.rr(-0.17, -0.22, 0.34, 0.44, 0.02, "#ffe169"); p.rr(-0.17, -0.22, 0.34, 0.07, 0.02, "#e5322d", 0.014); for (let i = 0; i < 4; i++) p.line([[-0.12, -0.08 + i * 0.075], [0.1, -0.08 + i * 0.075]], 0.014, "#8a7a3a"); });
export const ropeHalf = (p: Pen) => p.at(0.06, 0, 0, () => { const q: V2[] = [[0, -0.1], [0.02, 0.15], [-0.05, 0.4], [0.03, 0.62]]; p.line(q, 0.09, INK, true); p.line(q, 0.055, "#d9b36a", true); for (let i = -2; i < 3; i++) p.line([[0.03, 0.62], [0.03 + i * 0.05, 0.76]], 0.02, "#d9b36a"); });
export const scissors = (open = 0.3) => (p: Pen) => p.at(0.1, 0, -0.25, () => { for (const s of [-1, 1]) p.at(0.12, 0, s * open, () => { p.ell(-0.26, s * 0.1, 0.13, 0.1, null, 0.085); p.ell(-0.26, s * 0.1, 0.13, 0.1, null, 0.045, 0, 0, 7, "#e5322d"); p.poly([[-0.14, s * 0.05], [0.72, 0], [-0.1, -s * 0.05]], "#dfe3f2"); }); p.ell(0.12, 0, 0.03, 0.03, "#ffc42e", 0.014); });
export const mic = (p: Pen) => p.at(0.05, 0, 0.1, () => { p.line([[0, 0.16], [0, -0.14]], 0.1); p.line([[0, 0.16], [0, -0.14]], 0.06, "#3b3468"); p.ell(0, -0.23, 0.1, 0.11, "#8f95a8"); }), paper = (p: Pen) => p.at(0.16, 0, 0.05, () => { p.rr(-0.2, -0.28, 0.4, 0.54, 0.01, "#fffdf4"); for (let i = 0; i < 6; i++) p.line([[-0.14, -0.2 + i * 0.07], [0.13, -0.2 + i * 0.07]], 0.014, "#8a86a8"); });
export const bowlP = (p: Pen) => p.at(0.14, -0.05, 0, () => { p.blob([[-0.27, -0.06], [0.27, -0.06], [0.14, 0.15], [-0.14, 0.15]], "#3f8df0"); p.ell(0, -0.06, 0.27, 0.06, "#fff6df"); }), pieP = (p: Pen) => p.at(0.18, -0.06, 0, () => { p.blob([[-0.3, 0], [0.3, 0], [0.2, 0.11], [-0.2, 0.11]], "#cfd6e6"); p.ell(0, -0.02, 0.28, 0.1, "#e0a055"); p.ell(0, -0.1, 0.09, 0.06, "#fffaf0"); });
export const mitt = (p: Pen) => p.at(0.1, 0, 0, () => { p.blob([[-0.2, -0.13], [0.1, -0.16], [0.28, -0.04], [0.26, 0.1], [0.06, 0.16], [-0.2, 0.13]], "#e5322d"); p.blob([[0.0, -0.13], [0.08, -0.26], [0.17, -0.2], [0.14, -0.08]], "#e5322d"); p.line([[-0.17, -0.12], [-0.17, 0.12]], 0.05, "#fffaf0"); });
/** helmets and hats sit in head space: the head is a circle of radius .5 around 0,0 */
export const helmet = (c = "#3f8df0", dents = 0, y = 0) => (p: Pen) => p.at(0, y - 0.06, 0, () => { p.g.beginPath(); p.g.ellipse(0, -0.12, 0.56, 0.5, 0, Math.PI, 0); p.g.closePath(); p.fs(c); p.line([[-0.58, -0.12], [0.58, -0.12]], 0.085); p.line([[-0.58, -0.12], [0.58, -0.12]], 0.045, "#fff6ea"); for (let i = -1; i < 2; i++) p.line([[i * 0.2, -0.56 + Math.abs(i) * 0.05], [i * 0.25, -0.26]], 0.06, INK); for (let i = 0; i < dents; i++) { const x = -0.42 + (i % 6) * 0.17, yy = -0.2 - ((i * 7) % 5) * 0.07; p.line([[x - 0.04, yy - 0.03], [x, yy + 0.03], [x + 0.04, yy - 0.02]], 0.018, INK); } });
export const two = (a: (p: Pen) => void, b: (p: Pen) => void) => (p: Pen) => { a(p); b(p); };
// ---------- timing ----------
type Ln = { l: number; a: number; b: number }; const LN = new Map((voice.lines as Ln[]).map((q) => [q.l, q])), WHO = voice.who as Record<string, string>;
export const Lf = (l: number): [number, number] => { const q = LN.get(l)!; return [q.a * 30, q.b * 30]; };
export type Ctx = { /** frames since the shot began */ t: number; d: number; f: number; /** shot time of a point in a line, 0 = first sound */ at: (u: number, l?: number) => number };
export type Out = { cam: Cam; a?: ActorSpec[]; p?: Record<string, number[]>; c?: CardSpec[]; g?: Record<string, number>; blurAdd?: number };
export type Shot = { l: number; u: number; set: string; fn: (c: Ctx) => Out; lead?: number };
export const sh = (l: number, u: number, set: string, fn: (c: Ctx) => Out, lead = 3): Shot => ({ l, u, set, fn, lead });
const KEY: Record<string, string[]> = { HERO: ["hero", "hjs"], BIRDIE: ["birdie", "bpj"], MOM: ["mom"], WENDELL: ["wendell"], GUS: ["gus"], "MAYOR PLUM": ["plum"], COACH: ["coach"], REPORTER: ["reporter"], NURSE: ["nurse"] };
export const TOTAL_F = Math.round(voice.total * 30);
export const plan = (S: Shot[]) => { const s = S.map((q) => { const [a, b] = Lf(q.l); return { ...q, a: Math.max(0, Math.round(lerp(a, b, q.u) - (q.lead ?? 3))) }; }).sort((m, n) => m.a - n.a); s[0].a = 0; return s.map((q, i) => ({ ...q, b: i + 1 < s.length ? s[i + 1].a : TOTAL_F })); };
export const makeAt = (S: Shot[]) => { const Q = plan(S), env = voice.env as number[], lines = voice.lines as Ln[]; return (f: number): Frame => {
  let i = 0; while (i + 1 < Q.length && Q[i + 1].a <= f) i++; const s = Q[i], c: Ctx = { t: f - s.a, d: s.b - s.a, f, at: (u, l = s.l) => { const [a, b] = Lf(l); return lerp(a, b, u) - s.a; } }, o = s.fn(c);
  const L = lines.find((q) => f >= q.a * 30 - 1 && f <= q.b * 30 + 1), who = L ? KEY[WHO[L.l]] : undefined, e = env[f] ?? 0, g: Record<string, number> = { ...(o.g ?? {}) };
  for (const k in o.p ?? {}) o.p![k].forEach((n, j) => (g[`@${k}.${j}`] = n));
  const near = (d: number) => s.fn({ ...c, t: clamp(c.t + d, 0, c.d - 1) }).a ?? [], acted = act(o.a ?? [], f, s.a, s.b, i, who, !who, near);
  const actors = acted.map((a, j) => { const sd = j + a.key.length * 3, asleep = a.face.open < 0.1, talk = !!who?.includes(a.key) && !asleep, m = talk ? clamp(e * 1.1) : 0, fc: Face = { ...a.face, open: asleep || a.face.happy ? a.face.open : a.face.open * blink(f, sd) }; if (talk) { fc.mo = Math.max(fc.mo * 0.4, m * 0.72); fc.mw = Math.max(0.5, fc.mw * (0.86 + 0.14 * m)); } return { ...a, face: fc, pose: { ...a.pose, breathe: a.pose.breathe + 0.5 + (asleep ? 1.6 : 0.5) * wob(f, asleep ? 84 : 72, rnd(sd)), head: a.pose.head + (talk ? 0.035 * wob(f, 19) * m : 0.008 * wob(f, 110, rnd(sd, 2))), nod: a.pose.nod - m * 0.05 } }; });
  return { set: s.set, cam: glide(o.cam, c.t, c.d, i, (d) => s.fn({ ...c, t: clamp(c.t + d, 0, c.d - 1) }).cam), actors, cards: o.c, args: g, blurAdd: o.blurAdd }; }; };
// ---------- movement of falling things ----------
/** height: waits at y0, falls from t0, stops dead at y1, hangs until t1, then drops to y2 */
export const drop = (t: number, t0: number, y0: number, y1: number, t1: number, y2: number, n = 9, n2 = 8) => (t < t0 ? y0 : t < t0 + n ? lerp(y0, y1, easeIn((t - t0) / n)) : t < t1 ? y1 + shake(t - t0 - n, 0.03, 7) + 0.004 * Math.sin(t * 1.7) : t < t1 + n2 ? lerp(y1, y2, ((t - t1) / n2) ** 2) : y2);
export const H = (x: number, z: number): V3 => [x, gy(x) + (z < -1.5 || z > 5.5 ? 0.1 : 0), z];
export const crowd = (n: number, pos: (i: number) => V3, p: (i: number) => Pose, face: (i: number) => Face, x?: (i: number) => Extra, key = "cr") => Array.from({ length: n }, (_, i): ActorSpec => { const o = CLASS[i % 6], big = i % 3 === 1; return { key: key + i, outfit: { ...o, hair: (["braids", "short", "crop", "pony", "curls", "mop", "bun", "quiff"] as const)[i % 8], tall: big ? 1.1 : o.tall }, pos: pos(i), pose: p(i), face: face(i), s: big ? 0.52 : 0.45 + (i % 4) * 0.015, extra: x?.(i) }; });
/** festival shirt: your own face with the eyes shut */
export const SHIRT = (o: Outfit): Outfit => ({ ...o, top: "tee", topCol: "#ffffff", accent: "#ffc42e", print: CASTF.hero });
