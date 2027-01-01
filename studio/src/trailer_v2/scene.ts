// Trailer v2, lines 8 to 14: homework to flying desk. Every value is a pure function of the frame; timing comes from the recorded voice.
import voice from "./voice.json";
import type { Frame } from "../trailer/View";
import { at, BIG, calm, DESK_UP, H, HAT, hp, HS, kids, mk, near as near0, OH, P, puffs, sip, SIT, stare, V2, X } from "./board";
import { CAST2, juiceBox } from "../../library/cast/cast2";
import { drawHand, mixFace, mixPose, type Face, type HandPose, type Outfit, type Pose } from "../../library/cast/rig";
import type { Pen } from "../../library/core/pen";
import type { ActorSpec, Cam, CardSpec } from "../../library/core/stage";
import { blink, clamp, easeIn, easeInOut, easeOut, keys, lerp, pop, rnd, shake, wob, type V3 } from "../../library/core/util";
/** the room sits a little darker than the people in it */
const near = { ...near0, sunK: 0.92, hemiK: 0.84 };
const FPS = 30, L = (l: number) => { const q = voice.lines.find((x) => x.l === l)!; return [q.a * FPS, q.b * FPS] as const; };
/** a point inside a line, 0 = first sound, 1 = last */
const part = (l: number, u: number) => lerp(L(l)[0], L(l)[1], u);
export const START = Math.round(L(8)[0]) - 4, STOP = Math.round(L(14)[1]) + 12;
const CUTS = [START, L(9)[0] - 12, L(9)[1] + 15, part(10, 0.28), part(10, 0.63), L(11)[0] - 4, L(12)[0] - 5, L(13)[0] + 1, L(14)[0] - 4, part(14, 0.47), part(14, 0.72), STOP].map(Math.round);
export const SHOTS = CUTS.slice(0, -1).map((a, i) => ({ id: ["8", "9", "10a", "10b", "10c", "11", "12", "13", "14a", "14b", "14c"][i], a: a - START, b: CUTS[i + 1] - START }));
export const T_TOTAL = STOP - START;
/** frame of shot 13 in which Theo lets go */
const DROP = CUTS[8] - CUTS[7] - 19;
/** moments the sound needs, in frames from the start of this scene */
export const CUE = { land: Math.round(L(12)[1]) + 16 - START, shrug: L(9)[0] - START, pop1: CUTS[2] - 13 - START, lift: CUTS[2] + 1 - START, tip: CUTS[3] + 3 - START, sip: CUTS[4] + 8 - START, pop2: Math.round(L(12)[1]) + 7 - START, hang: CUTS[7] - START, ask: Math.round(part(11, 0.45)) - START, word: Math.round(part(8, 0.56)) - START, drop: CUTS[7] + DROP - START, breath: Math.round(part(14, 0.25)) - START };
const TH = CAST2.theo, PO = CAST2.porter, TS = 0.47, PS = 0.54, H1 = HS * 1.1, H4 = (HS * 1.8) / 1.4, tp: V3 = [0.25, 0, -0.1];
/** shadow of the desk on his hair and forehead */
const SHADE = (p: import("../../library/core/pen").Pen) => { const g = p.g, q = g.createLinearGradient(0, -0.5, 0, -0.2), h = g.createLinearGradient(0, -0.5, 0, -0.33); h.addColorStop(0, "#2a0f78"); h.addColorStop(0.72, "#2a0f78"); h.addColorStop(1, "#2a0f7800"); q.addColorStop(0, "#2a1255b0"); q.addColorStop(0.45, "#2a125555"); q.addColorStop(1, "#2a125500"); g.save(); g.beginPath(); g.arc(0, 0, 0.495, 0, 7); g.clip(); g.fillStyle = h; g.fillRect(-0.36, -0.6, 0.72, 0.3); g.fillStyle = q; g.fillRect(-0.6, -0.6, 1.2, 0.5); g.restore(); };
type PK = [number, Pose, number?, number?]; type FK = [number, Face, number?];
const poses = (t: number, ks: PK[]) => { let p = ks[0][1]; for (let i = 1; i < ks.length; i++) if (t >= ks[i][0]) p = mixPose(p, ks[i][1], pop(t - ks[i][0], ks[i][2] ?? 5, 2, ks[i][3] ?? 0.12, 8)); return p; };
const faces = (t: number, ks: FK[]) => { let f = ks[0][1]; for (let i = 1; i < ks.length; i++) if (t >= ks[i][0]) f = mixFace(f, ks[i][1], easeOut((t - ks[i][0] + 1) / (ks[i][2] ?? 4))); return f; };
/** mouth follows the loudness of the recorded line */
const talk = (g: number, l: number, f: Face, k = 0.6): Face => { const [a, b] = L(l); if (g < a - 1 || g > b + 1) return f; const e = (voice.env as number[])[g] ?? 0; return { ...f, mo: Math.max(f.mo * 0.3, e * k), mw: f.mw * lerp(0.95, 0.8 + 0.25 * Math.abs(Math.sin(g * 1.3)), e) }; };
/** nobody blinks around a big hit */
const lids = (g: number, seed: number) => ([CUE.pop1, CUE.lift, CUE.tip, CUE.pop2].some((h) => g - START > h - 5 && g - START < h + 20) || (seed <= 2 && g >= L(12)[0] - 8 && g < L(14)[0]) ? 1 : blink(g, seed));
const live = (g: number, seed: number, a: ActorSpec, amp = 1): ActorSpec => ({ ...a, pose: { ...a.pose, breathe: a.pose.breathe + wob(g, 66 + seed * 3, rnd(seed, 1)) * 0.9 * amp, head: a.pose.head + wob(g, 92, rnd(seed, 2)) * 0.014 * amp }, face: a.face.open > 0.3 && a.face.happy < 0.5 ? { ...a.face, open: a.face.open * lids(g, seed) } : a.face, extra: { hairLag: wob(g, 38, rnd(seed, 3)) * 0.22 * amp, ...(a.extra ?? {}) } });
const move = (e: number, a: Cam, b: Cam): Cam => { const m = (x: V3, y: V3): V3 => [lerp(x[0], y[0], e), lerp(x[1], y[1], e), lerp(x[2], y[2], e)]; return { ...b, pos: m(a.pos, b.pos), look: m(a.look, b.look), fov: lerp(a.fov, b.fov, e), roll: lerp(a.roll ?? 0, b.roll ?? 0, e), focus: b.focus ?? a.focus, blur: b.blur ?? a.blur }; };
const jolt = (c: Cam, t: number, amp: number, n = 9): Cam => { const y = shake(t, amp, n), x = shake(t + 1, amp * 0.5, n); return { ...c, pos: [c.pos[0] + x, c.pos[1] + y, c.pos[2]], look: [c.look[0] + x, c.look[1] + y, c.look[2]], roll: (c.roll ?? 0) + shake(t, amp * 0.25, n) }; };
/** growth burst: squash, shoot past the new size, settle */
const grow = (t: number, a: number, b: number) => (t < 0 ? a : t < 3 ? a * lerp(1, 0.94, t / 3) : lerp(a * 0.94, b, pop(t - 1, 4, 2, 0.22, 9)));
const strain = (t: number) => (t < 0 || t > 22 ? 1 : t < 3 ? lerp(1, 0.9, t / 3) : 1 + 0.17 * Math.exp(-(t - 3) / 5) * Math.cos((t - 3) * 0.75));
/** the class: same seats, eyes and heads react one after another from frame `hit` on */
const crowd = (g: number, t: number, hit: number, skip: number[]) => kids((i, x, z) => { const d = hit + i * 1.5, a = calm(i, x), b = stare(i, x), e = pop(t - d, 4, 2, 0.15, 8); return [mixPose(a[0], b[0], e), t >= d + 1 ? b[1] : a[1]]; }, skip).map((k, i) => live(g, 20 + i, k, 0.8));
/** desk height when it rests on a head of size s */
const hatDy = (s: number, st = 1) => s * (1.88 + 1.08 * st) - (BIG * 2.96 - DESK_UP.dy);

/** his head drives the desk up (3 frames of contact), it hops, and comes down as a hat `LAND` frames after the pop */
const LAND = 9, flung = (k: number, hat: number) => (k < 3 ? 0.56 : k < 6 ? hat : k < LAND ? hat + 0.24 * Math.sin((Math.PI * (k - 5)) / (LAND - 5)) : hat);
/** right side edge of the hero's desk, top surface, near the front corner */
const rim = (dy: number, dz: number, rz: number, u = 0.59): V3 => [-1.55 + u * Math.cos(rz) - 0.672 * Math.sin(rz), dy + u * Math.sin(rz) + 0.672 * Math.cos(rz), 0.4 + dz + 0.3];
/** where a world point lands on an actor's flat drawing, in hand units */
const onCard = (cam: Cam, a: { pos: V3; s: number }, w: V3): [number, number, number] => { const yaw = Math.atan2(cam.pos[0] - a.pos[0], cam.pos[2] - a.pos[2]), n: V3 = [Math.sin(yaw), 0, Math.cos(yaw)], dot = (p: V3, q: V3) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2], sb = (p: V3, q: V3): V3 => [p[0] - q[0], p[1] - q[1], p[2] - q[2]], d = sb(w, cam.pos), k = dot(sb(a.pos, cam.pos), n) / dot(d, n), h = sb([cam.pos[0] + d[0] * k, cam.pos[1] + d[1] * k, cam.pos[2] + d[2] * k], a.pos); return [dot(h, [Math.cos(yaw), 0, -Math.sin(yaw)]) / a.s, -h[1] / a.s + 0.94, 1 / k]; };
/** Theo's fingers go over that edge and his thumb under it, wherever his body swings */
const gripTo = (cam: Cam, at3: V3, c: V3, rz = 0): [number, number, number, "hang", number] => { const q = onCard(cam, { pos: at3, s: TS }, c); return [q[0] - 0.02, q[1] + (c[1] > 2 ? 0.26 : 0.15), -0.12, "hang", -rz]; };
const long = (p: Pose, len: number): Pose => ({ ...p, L: { ...p.L, len } });
/** juice at the lips, x follows the head */
const sipX = (x: number): [number, number, number, "hold", number, boolean, boolean] => [x, -1.0, -0.3, "hold", 0.02, false, true], SIPR = sipX(-0.2);
/** Theo hanging from the edge: arm stretched, body swinging under the hand, the other hand on his juice */
const hang = (cam: Cam, c: V3, sw: number, kick: number, lag = 0, rz = 0): { at3: V3; p: Pose } => { const at3: V3 = [c[0] + 0.39 + sw * 0.05 + lag * 0.03, c[1] - 1.42, c[2]]; return { at3, p: long(P({ yaw: -0.2, lean: 0.05 + sw * 0.07 - lag * 0.3, LL: { to: [-0.24 - sw * 0.16 - kick * 0.22 + lag * 0.5, -0.05 + kick * 0.14 - Math.abs(lag) * 0.15], bend: 1, toe: 0.4 }, RL: { to: [0.26 - sw * 0.16 - kick * 0.25 + lag * 0.6, -0.16 - kick * 0.14 - Math.abs(lag) * 0.2], bend: -1, toe: 0.4 } }, gripTo(cam, at3, c, rz), sipX(-0.19)), 1.45) }; };
/** her red pen, in hand space */
const redPen = (p: Pen) => { const w = (a: V3, c: string) => p.line([[0.12, a[0]], [0.12, a[1]]], a[2], c); w([0.17, -0.36, 0.085], p.ink); w([0.165, -0.3, 0.045], "#e2392f"); w([-0.3, -0.35, 0.03], "#fff2d6"); p.line([[0.108, 0.12], [0.108, -0.24]], 0.012, "#ff9a86"); };
/** a fist closed around a real desk leg: drawn just in front of it, same place and size in the picture as on the arm */
const fistAt = (cam: Cam, a: ActorSpec, w: V3, near1: number): CardSpec => { const A = a.pose.L, k = a.s! * near1 * 0.98, yaw = Math.atan2(cam.pos[0] - w[0], cam.pos[2] - w[2]); const p0 = [0, 1, 2].map((i) => lerp(w[i], cam.pos[i], 0.02)) as V3, dx = -0.16 * k;
  return { key: "fist", pos: [p0[0] + dx * Math.cos(yaw), p0[1], p0[2] - dx * Math.sin(yaw)], w: 1.3 * k, h: 1.3 * k, tilt: 0, order: 4, draw: (p) => { p.g.scale(k, k); V2(p, () => p.at(0.03, 0, A.ha ?? 0, () => drawHand(p, "grab", false, (r) => { r.line([[0.13, -0.15], [0.13, 0.17]], 0.07, r.ink); r.line([[0.13, -0.15], [0.13, 0.17]], 0.043, "#6d86a8"); }))); } }; };
/** shot 12: he wanders in from his seat, takes hold of the desk, and the desk leaves */
const taken = (cam: Cam, g: number, k: number, c: V3, rz: number): ActorSpec => {
  const seat = P({ yaw: -0.4 }, [-0.3, -0.5, 1, "relax", 0.3], sipX(-0.36)), q = easeInOut((k + 24) / 14), lag = 0.9 * Math.exp(-Math.max(0, k - 3) / 4.5) * Math.cos((k - 3) * 0.33);
  if (k >= 3) { const h = hang(cam, c, 0, clamp(1 - k / 34) * wob(k, 9), lag, rz); return live(g, 3, mk("theo", TH, h.at3, h.p, X("deadpan", { mw: 0.16, mo: 0.1, lx: -0.9, open: k < 10 ? 0.62 : 0.46 }), TS, { noBlob: true, extra: { heldR: sip }, order: 3 }), 0.5); }
  const at3: V3 = [lerp(tp[0], c[0] + 0.4, q), 0.05 * Math.abs(Math.sin(q * Math.PI * 2)) * (1 - q), lerp(tp[2], c[2], q)], reach = long(P({ yaw: -0.5, lean: -0.1 }, gripTo(cam, at3, c, rz), sipX(-0.5)), 1.15);
  return live(g, 3, mk("theo", TH, at3, mixPose(seat, reach, easeOut((k + 15) / 7)), X("deadpan", { mw: 0.16, mo: 0.1, lx: k > -24 ? -0.9 : 0 }), TS, { extra: { heldR: sip }, order: 3 }), 0.5); };

type Shot = Omit<Frame, "set">;
/** the honest close-up, one performance seen by two cameras */
const truth = (t: number, n: number, g: number, close: boolean): Shot => {
    const T = g - START - SHOTS[8].a, N = STOP - CUTS[8];
    const cam = close ? move(easeInOut(t / n), { pos: [-1.3, 2.0, 1.95], look: [-1.52, 2.14, -0.1], fov: 36 }, { pos: [-1.38, 2.06, 1.62], look: [-1.54, 2.16, -0.1], fov: 35, blur: 6, focus: hp }) : move(easeInOut(t / (n * 0.5)), { pos: [-1.4, 1.9, 2.5], look: [-1.55, 2.02, -0.1], fov: 38.5 }, { pos: [-1.5, 2.02, 1.86], look: [-1.55, 2.12, -0.1], fov: 36, blur: 6, focus: hp }), b0 = part(14, 0.25) - START - SHOTS[8].a, b1 = part(14, 0.43) - START - SHOTS[8].a, br = keys(T, [[b0, 0], [b1, 1], [b1 + 7, 1], [b1 + 20, -0.5], [b1 + 40, -0.3]], easeInOut), open = b1 + 16, rise = 1 + br * 0.055;
    const hands: [Parameters<typeof P>[1], Parameters<typeof P>[2]] = [[-0.5, 0.02 - br * 0.16, 0.5], [0.5, 0.02 - br * 0.16, -0.5]];
    const f = faces(T, [[0, X("sincere", { mc: -0.1, lx: 0.3, ly: 0.3, mw: 0.5 })], [5, X("sincere", { mc: -0.15, lx: 0, ly: 0.5, mw: 0.5 }), 5], [part(14, 0.1) - START - SHOTS[8].a, X("shut", { mc: -0.25, mw: 0.5, al: -0.3, ar: -0.3, bl: 0.05, br: 0.05 }), 6], [open, X("sincere", { ly: 0.1, lx: 0.1, mc: -0.15, al: -0.25, ar: -0.25, mw: 0.5 }), 9], [part(14, 0.66) - START - SHOTS[8].a, X("sincere", { ly: 0.95, lx: -0.15, open: 0.72, mc: -0.3, al: -0.34, ar: -0.34, mw: 0.42 }), 6], [part(14, 0.86) - START - SHOTS[8].a, X("sincere", { ly: 0.05, lx: 0.05, bl: 0.06, br: 0.06, mc: -0.12, al: -0.3, ar: -0.3, mw: 0.5 }), 6]]);
    const a = mk("hero", HAT, hp, P({ breathe: br * 9, head: 0.03 * br, nod: -0.12 * br, stretch: rise }, ...hands), f, BIG, { extra: { cuffUp: 0.5, sleeveUp: 1, overHead: SHADE } });
    return { cam, args: { ...near, ...DESK_UP, dy: hatDy(BIG, rise), drz: 0.014 * wob(T, 44), sunK: lerp(0.95, 0.42, easeInOut(T / (N * 0.8))), hemiK: lerp(0.92, 0.42, easeInOut(T / (N * 0.8))) }, actors: [...crowd(g, T + 40, 0, [3]), live(g, 2, a, 0.3)] };
};
const S: ((t: number, n: number, g: number) => Shot)[] = [
  // 8. over his shoulder: her pen taps, stops on "allergic", and points at him. He sinks, his tuft doesn't
  (t, n, g) => {
    const cam = move(easeInOut(t / n) * 0.5 + (t / n) * 0.5, { pos: [-1.06, 1.2, 0.72], look: [-0.7, 1.48, 4], fov: 34, roll: 0.03, blur: 6, focus: [-0.9, 1.4, 2.9] }, { pos: [-0.98, 1.2, 1.3], look: [-0.7, 1.52, 4], fov: 31, roll: 0.08 });
    const base: Cam = { pos: [-1.0, 1.2, 1.2], look: [-0.7, 1.5, 4], fov: 33, roll: 0.09 }, word = part(8, 0.56) - START, tap = t < word - 4 ? 0.2 * Math.max(0, wob(t, 10)) : 0, cr: [number, number, number, HandPose, number] = [-0.12, -0.5, 1, "fist", 0.3];
    const p = poses(t, [[0, P({ yaw: -0.05, head: -0.01 }, cr, [0.66, -0.93, 1, "hold", 0.25 + tap, false])], [5, P({ yaw: -0.22, head: 0.02 }, cr, [0.66, -0.93, 1, "hold", 0.25 + tap, false]), 7, 0.05], [word - 3, P({ yaw: -0.25, head: 0.07, lean: -0.05 }, cr, [0.6, -0.9, 1, "hold", -0.55, false]), 6, 0.1]]);
    const a = X("deadpan", { mc: -0.35, mx: 0, lx: -0.3, ly: 0.3 }), b = X("suspicious", { al: 0.32, ar: 0.12, br: 0.05, mc: -0.55, mo: 0.1, mx: 0, lx: -0.4, ly: 0.45 });
    const press = clamp((t - 10) / 40) * (t < word + 4 ? 1 : 0), back = P({ yaw: Math.PI - 0.35 }), sink = easeInOut((t - 8) / (word - 4)) * 0.1, boing = t > word + 4 ? Math.exp(-(t - word - 4) / 9) * Math.cos((t - word - 4) * 0.9) : 0, hb = at(cam, 0.17, 0.98 + sink, 0.3, H1, H, back);
    return { cam, args: { ...near, sunK: 0.9, hemiK: lerp(1, 0.78, t / n) }, actors: [live(g, 1, mk("porter", PO, at(base, 0.54, 0.42, 0.3, PS, PO, p), p, talk(g, 8, faces(t, [[0, a], [word, b, 7]]), 0.5), PS, { noBlob: true, extra: { heldR: redPen } }), 0.5), mk("hero", H, hb, { ...back, head: 0.02 * wob(t, 50) + 0.012 * press * wob(t, 3.1), stretch: 1 + 0.03 * Math.max(0, boing) }, X("sincere"), H1, { noBlob: true, noShadow: true, order: 2, extra: { hairLag: boing * 1.8 + press * 0.9 * wob(t, 3.1) } })] };
  },
  // 9. pause, blink, tiny shrug, then the pop takes his head out of the picture
  (t, n, g) => {
    const cam0: Cam = { pos: [-1.35, 1.15, 1.6], look: [-1.55, 1.08, 0], fov: 34, blur: 4, focus: hp }, s0 = CUE.shrug - SHOTS[1].a, hit = CUE.pop1 - SHOTS[1].a;
    const down = P({ yaw: 0.18, head: 0.02 }, [-0.34, -0.42, 0.9, "relax", 0.6], [0.34, -0.42, -0.9, "relax", 2.5, true]), up = P({ yaw: 0.18, head: 0.13, lean: -0.03 }, [-0.34, -0.43, 0.9, "relax", 0.6], [0.7, -0.66, -0.9, "open", -0.15]);
    const p = poses(t, [[0, down], [s0 - 3, up, 5, 0.16], [s0 + 15, P({ yaw: 0.18, head: 0.06 }, [-0.34, -0.42, 0.9, "relax", 0.6], [0.62, -0.5, -0.9, "open", 0.15]), 7, 0.05]]), sz = grow(t - hit, H1, H1 * 1.33);
    const f = talk(g, 9, faces(t, [[0, X("sincere", { lx: 0.25, ly: -0.2, mc: -0.3, mw: 0.5 })], [s0 - 4, X("hopeful", { mc: -0.15, mo: 0.2, mw: 0.5, ly: -0.3 })], [hit + 3, OH({ ly: 0.5 }), 2]]), 0.5), foot = at(cam0, 0.48, 0.42, 0.27, H1, H, up);
    return { cam: jolt(cam0, t - hit - 4, 0.035, 6), args: { ...near, dy: 0.05 * clamp((t - hit - 3) / 2) }, actors: [...crowd(g, t, hit + 3, [0, 1, 4]), live(g, 2, mk("hero", H, foot, { ...p, stretch: strain(t - hit) }, f, sz, { extra: { sleeveUp: 1 }, noBlob: true }), 0.7)] };
  },
  // 10a. from the floor: four desk legs leave the ground, he keeps growing past the desk corner
  (t, n, g) => {
    const hit = -2, k = t - hit, e = pop(k, 4, 2, 0.28, 10), cam = jolt(move(easeOut(k / 14), { pos: [0.36, 0.34, 2.0], look: [-1.25, 0.84, 0], fov: 45, roll: 0.0 }, { pos: [0.26, 0.32, 1.86], look: [-1.2, 0.92, 0], fov: 52, roll: 0.06, blur: 1.2, focus: [-1.5, 0.5, 0.3] }), k - 4, 0.06, 10);
    const p = mixPose(P({ yaw: 0.2, LL: { to: [-0.34, 0], bend: 1 }, RL: { to: [0.34, 0], bend: -1 }, hip: [0, -0.84] }, [-0.74, -0.66, 1, "open", 3.3, true], [0.7, -0.66, -1, "open", -0.15]), P({ yaw: 0.2, stretch: 1.05, LL: { to: [-0.3, 0], bend: 1 }, RL: { to: [0.3, 0], bend: -1 } }, [-0.84, -0.98, 1, "open", Math.PI + 0.75, true], [0.84, -0.98, -1, "open", -0.75]), e);
    const fl = clamp(e) * wob(k, 12) * lerp(1, 0.5, clamp(k / 34)); p.L = { ...p.L, to: [p.L.to[0], p.L.to[1] - fl * 0.16] }; p.R = { ...p.R, to: [p.R.to[0], p.R.to[1] + fl * 0.05] }; p.lean += fl * 0.035; const pr = pop(k - 13, 5, 2, 0.15), ty = -0.8 - 0.05 * wob(k, 13); if (k > 13) Object.assign(p, mixPose(p, { ...p, L: P({}, [-0.62, ty, 1, "relax", Math.PI - 0.25, true]).L, R: P({}, undefined, [0.6, ty + 0.05, -1, "relax", 0.3]).R }, pr));
    return { cam, args: { ...near, dy: 0.33 * Math.max(0, e) + 0.018 * wob(k, 15) * clamp(e), drz: -0.16 * e + 0.045 * wob(k, 11) * clamp(e) * lerp(1, 0.45, clamp(k / 30)), dz: 0.1 * e, crx: -0.5 * clamp(e), cz: -0.4 * clamp(e) }, actors: [...crowd(g, t, 2, [0, 3, 5]), live(g, 3, mk("theo", TH, tp, P({ yaw: -0.5, nod: -0.1 }, [-0.3, -0.5, 1, "relax", 0.3], [0.3, -0.72, -1, "hold", 0]), X("deadpan", { lx: -0.9 }), TS, { extra: { heldR: juiceBox } }), 0.5), live(g, 2, mk("hero", H, hp, { ...p, stretch: p.stretch * strain(k + 2) }, OH({ ly: 0.8, lx: 0.5 * wob(k, 22) }), lerp(H1 * 1.33, H4, e), { extra: { cuffUp: 0.3 + 0.3 * clamp(e), sleeveUp: 1 } }))], cards: k > 1 && k < 19 ? [{ key: "pf", pos: [-1.35, 0.1 + k * 0.003, 0.62], w: 1.3 + 2.2 * easeOut((k - 1) / 15), h: 0.4 + 0.4 * easeOut((k - 1) / 15), draw: puffs(7, 9, 0.15 * (1 - (k - 1) / 18)) }] : [] };
  },
  // 10b. the desk tips, pencils fall low
  (t, n, g) => {
    const k = t - 1, e = pop(k, 6, 2, 0.14, 11), cam = move(easeInOut(t / n), { pos: [0.1, 2.4, 2.6], look: [-0.76, 1.0, 0.1], fov: 42, roll: -0.03 }, { pos: [0.02, 2.26, 2.42], look: [-0.72, 1.0, 0.12], fov: 42, roll: -0.05, blur: 1.6, focus: hp });
    const hold: [number, number, number, "open", number, boolean] = [-0.84, -0.82 + 0.05 * wob(t, 16), 1, "open", Math.PI + 0.35, true], p = poses(t, [[0, P({ yaw: 0.15 }, hold, [0.56, -0.9, -1, "relax", 0.2])], [7, P({ yaw: 0.35, lean: 0.07, head: 0.09 }, hold, [0.72, -1.02, -1, "open", -0.5]), 4, 0.12], [14, P({ yaw: 0.35, lean: 0.14, head: 0.15 }, hold, [0.8, -0.7, -1, "grab", 0.5]), 3, 0.2], [21, P({ yaw: 0.35, lean: 0.11, head: 0.13 }, hold, [0.84, -0.5, -1, "open", 0.8]), 4, 0.2], [29, P({ yaw: -0.06, lean: -0.02, head: -0.05 }, hold, [0.56, -0.86, -1, "relax", 0.3]), 5, 0.08]]);
    const th = poses(t, [[0, P({ yaw: -0.45 }, [-0.3, -0.5, 1], [0.34, -0.6, -1, "hold", 0])], [11, P({ yaw: -0.3, lean: 0.05 }, [-0.35, -0.5, 1], [0.66, -1.5, -1, "hold", 0.02, false, true]), 5, 0.16]]);
    const f = faces(t, [[0, OH({ lx: 0.2, ly: 0.7, mo: 0.35 })], [6, OH({ lx: 0.9, ly: 0.7, mo: 0.45 }), 3], [14, OH({ lx: 0.95, ly: 0.9, mo: 0.7, mw: 0.55, al: -0.45, ar: -0.45 }), 3], [29, X("sincere", { lx: -0.15, ly: -0.1, mc: -0.55, mw: 1.05, mo: 0.12, bl: 0.07, br: 0.07 }), 4]]);
    return { cam, args: { ...near, dy: 0.4 + 0.012 * wob(t, 17), drz: lerp(-0.14, -0.22, e), dz: 0.1, roll: t + 3, noChair: 1 }, actors: [...crowd(g, t + 20, 0, [0, 3]), live(g, 3, mk("theo", TH, [tp[0] + 0.12, 0, tp[2]], th, X("deadpan", { lx: t < 9 ? -0.8 : t < 17 ? 0.9 : -0.3, ly: t < 9 ? 0.5 : t < 17 ? 0.2 : 0.5, open: t > 7 && t < 14 ? 0.7 : 0.46 }), TS, { extra: { heldR: juiceBox } })), live(g, 2, mk("hero", H, hp, p, f, H4, { extra: { cuffUp: 0.6, sleeveUp: 1 } }))] };
  },
  // 10c. Theo, calm, takes a sip
  (t, n, g) => {
    const c: Cam = { pos: [0.55, 1.05, 1.6], look: [0.15, 1.0, 0], fov: 32, blur: 4, focus: tp }, end = P({ yaw: -0.05 }, [-0.22, -1.0, 0.3, "hold", 0.02, false, true], [0.42, -0.16, -1, "relax", 1.5, true]);
    const p = poses(t, [[-1, P({ yaw: -0.2, head: 0.03 }, [-0.3, -0.72, 0.5, "hold", -0.1, false, true], [0.42, -0.16, -1, "relax", 1.5, true])], [0, end, 6, 0.06], [24, P({ yaw: -0.34, head: 0.05 }, [-0.28, -1.0, 0.3, "hold", 0.02, false, true], [0.42, -0.16, -1, "relax", 1.5, true]), 6, 0.06], [42, P({ yaw: 0.02, head: -0.03 }, [-0.19, -1.02, 0.3, "hold", -0.02, false, true], [0.42, -0.16, -1, "relax", 1.5, true]), 6, 0.06]]), suck = t > 9 ? 0.5 + 0.5 * wob(t, 11) : 0;
    return { cam: move(t / n, c, { ...c, pos: [0.47, 1.06, 1.34] }), args: { ...near, dy: 0.42, drz: -0.2, noChair: 1 }, actors: [...crowd(g, t + 20, 0, []), live(g, 3, mk("theo", TH, at(c, 0.5, 0.42, 0.27, TS, TH, end), p, faces(t, [[0, X("deadpan", { mw: 0.16, mo: 0.1, lx: -0.85 })], [12, X("deadpan", { mw: 0.17 - suck * 0.04, mo: 0.1, lx: 0.05 }), 5], [22, X("deadpan", { mw: 0.16, mo: 0.1, lx: -0.95, br: 0.05 }), 4], [41, X("deadpan", { mw: 0.16, mo: 0.1, lx: 0.1 }), 4]]), TS, { extra: { heldL: sip }, noBlob: true }), 0.5)], cards: t > 14 && t < 44 ? [{ key: "roll", pos: [-0.16 + (t - 14) * 0.032, 0.692, 0.2], w: 0.24, order: 4, h: 0.12, tilt: 0, roll: -0.12, draw: (p) => { p.g.scale(0.55, 0.55); V2(p, () => { p.line([[-0.15, 0], [0.13, 0]], 0.062, p.ink); p.line([[-0.145, 0], [0.09, 0]], 0.034, "#f0b53c"); p.line([[0.09, 0], [0.125, 0]], 0.024, "#fff2d6"); const q = Math.sin((t - 14) * 1.3) * 0.009; p.line([[-0.14, q], [0.08, q]], 0.009, "#fff0b8"); }); } }] : [] };
  },
  // 11. her pen taps the desk that is rising between them; he presses it down and it comes back up
  (t, n, g) => {
    const press = 0.05 * Math.max(0, wob(t, 17, 0.1)), rise = keys(t, [[0, 0.44], [n * 0.85, 0.6]], easeInOut) - press, ask = part(11, 0.45) - START - SHOTS[5].a, tap = Math.max(0, 1 - Math.abs(t - ask) / 2.5) + Math.max(0, 1 - Math.abs(t - ask - 7) / 2.5);
    const cam = move(t / n, { pos: [1.42, 1.0, 1.08], look: [-1.6, 1.2, 0.95], fov: 47 }, { pos: [1.12, 1.07, 0.96], look: [-1.6, 1.26, 0.93], fov: 46, blur: 2, focus: [-1.4, 1.2, 1] }), top = -((rise + 0.69) / H4 - 0.94) - 0.06;
    const h = P({ yaw: -0.85, lean: -0.1 - press * 1.2, head: -press }, [-0.86, top + 0.01, 1, "relax", Math.PI - 0.1, false, true], [-0.34, top + 0.01, -1, "relax", Math.PI - 0.05, false, true]);
    const pen = easeOut((t - ask + 9) / 7), ph = P({ yaw: 1.05, head: keys(t, [[4, 0], [16, 0.05]]), nod: keys(t, [[ask - 8, 0], [ask, -0.1], [ask + 12, -0.1], [ask + 18, 0]]) }, [-0.1, -0.5, 1, "fist", 0.3], [lerp(0.3, 0.97, pen), lerp(-0.62, top * (H4 / PS) * 0.9 - 0.27 + 0.07 * tap, pen), -1, "hold", lerp(0.2, 1.35 + 0.16 * tap, pen), false]);
    return { cam, args: { ...near, dy: rise, dz: 0.22, drx: -0.05 + 0.01 * wob(t, 19), noChair: 1, sunK: 0.95, hemiK: 0.9 }, actors: [...crowd(g, t + 30, 0, [0, 3]), live(g, 3, mk("theo", TH, [0.16, 0, 0.16], P({ yaw: -0.95, head: 0.03 * wob(t, 26) }, [-0.16, -1.01, 0.3, "hold", 0.02, false, true], [0.2, -0.45, -1, "relax", 2.9, true]), X("deadpan", { mw: 0.16, mo: 0.1, lx: t > n * 0.5 ? -0.9 : -0.2 }), TS, { extra: { heldL: sip }, noBlob: true, order: 1 }), 0.5), live(g, 1, mk("porter", PO, [-1.55, 0, 1.62], ph, talk(g, 11, faces(t, [[0, X("deadpan", { mc: -0.3, lx: 0.5, ly: 0.9 })], [8, X("deadpan", { mc: -0.35, lx: 0.8, ly: -0.5, br: 0.06, open: 0.55 }), 4], [ask - 3, X("deadpan", { mc: -0.35, lx: 0.5, ly: 1, br: 0.05 }), 4], [ask + 14, X("suspicious", { mc: -0.4, lx: 0.8, ly: -0.5, br: 0.09, mx: 0 }), 4]]), 0.5), PS, { extra: { heldR: redPen } }), 0.4), live(g, 2, mk("hero", H, [-1.55, 0, -0.02], h, faces(t, [[0, X("sincere", { lx: -0.6, mc: -0.2 })], [n * 0.3, X("sincere", { lx: -0.3, ly: 1, mc: -0.35 }), 4], [n * 0.55, X("sincere", { lx: 0.5, ly: 0.3, mc: -0.25 }), 4], [n * 0.8, X("sincere", { lx: -0.6, mc: -0.2 }), 4]]), H4, { extra: { cuffUp: 0.6, sleeveUp: 1 } }))] };
  },
  // 12. "What desk?", then the desk is a hat
  (t, n, g) => {
    const hit = CUE.pop2 - SHOTS[6].a, k = t - hit, e = pop(k, 5, 2, 0.1, 9), s = grow(k, H4, BIG), st = strain(k) * (1 - 0.07 * Math.exp(-Math.abs(k - LAND - 1) / 1.6)), on = k >= 3;
    const cam = jolt(move(easeInOut((k - 0.5) / 5), { pos: [-1.12, 1.24, 3.15], look: [-1.4, 1.27, -0.1], fov: 35, roll: 0 }, { pos: [-1.2, 0.95, 2.9], look: [-1.42, 1.84, -0.1], fov: 54, roll: -0.05, blur: 1.5, focus: hp }), k - 5, 0.085, 10);
    const p = poses(t, [[0, P({ yaw: -0.06 }, [-0.55, -0.965, -0.7, "relax", Math.PI - 0.3, true], [0.4, -0.965, 0.3, "relax", 0.3])], [3, P({ yaw: -0.08, head: -0.13, lean: -0.03 }, [-0.6, -1.04, -0.7, "relax", Math.PI - 0.15 + 0.14 * wob(t, 7), true], [0.42, -1.05, 0.3, "relax", 0.1]), 6, 0.1], [hit + 4, P({}, [-0.86, -0.72, 1, "open", 2.8, true], [0.66, -0.3, -1, "open", 0.75]), 4, 0.15], [hit + 12, P({}, [-0.6, -0.2, 1, "open", 2.3, true], [0.56, -0.16, -1, "open", 0.9]), 5]]);
    const lift = k < 0 ? 0.07 * easeInOut((k + 30) / 9) * (1 - 0.75 * easeOut((k + 10) / 5)) : 0; const tw = t > 24 && k < 0 ? 0.1 * Math.abs(wob(t, 6)) : 0, smile = X("innocent", { lx: -0.3, ly: -0.05, mx: tw * 0.5, mw: 1.35 - tw * 2 }), f = talk(g, 12, faces(t, [[0, X("sincere", { mc: 0.1 })], [2, smile, 4], [hit + 3, OH({ open: 1, ly: -0.8 }), 2], [hit + 13, smile, 4]]), 0.7), dy = flung(k, hatDy(s, st)) + lift, dz = lerp(0.22, -0.5, easeOut((k - 1.4) / 3)), drz = k < 3 ? -lift * 0.8 : k < LAND ? -0.2 * Math.sin(((k - 2) / (LAND - 2)) * Math.PI) : 0.08 * Math.exp(-(k - LAND) / 6) * Math.cos((k - LAND) * 0.8);
    return { cam, args: { ...near, dy, dz, drz, noThings: 1, noChair: 1 }, actors: [...crowd(g, t, hit + 4, [0, 3]), taken(cam, g, k, rim(dy, dz, drz), drz), live(g, 2, mk("hero", (on ? HAT : H) as Outfit, hp, { ...p, stretch: st }, f, s, { extra: { cuffUp: 0.5, sleeveUp: 1, overHead: on && (k < 6 || k >= LAND) ? SHADE : undefined } }))], cards: k > 3 && k < 24 ? [{ key: "pf2", pos: [-1.5, 0.1, 0.35], w: 1.8 + 1.5 * easeOut((k - 3) / 12), h: 0.65, draw: puffs(8, 4, 0.16 * (1 - easeIn((k - 3) / 21))) }] : [] };
  },
  // 13. one thing after another: the desk tips, he catches its leg, Theo sips, lets go, lands. Her eyes do the rest
  (t, n, g) => {
    const IN = 15, go = DROP, fall = Math.max(0, t - go - 2), air = 8, y0 = 1.41;
    const cam = jolt(jolt(move(easeInOut(t / n), { pos: [-0.2, 0.92, 3.35], look: [-1.42, 1.64, 0], fov: 51, roll: -0.02 }, { pos: [-0.32, 0.96, 3.2], look: [-1.42, 1.54, 0], fov: 51.5, blur: 1.4, focus: [-1, 1, 0.3] }), t - IN, 0.03, 7), t - go - 10, 0.025, 7);
    const rz = (t < IN ? -0.25 * easeIn((t - 3) / 11) : lerp(-0.25, 0, pop(t - IN, 5, 2, 0.25, 9))) + (t > go ? 0.05 * Math.exp(-(t - go) / 6) * Math.sin((t - go) * 0.7) : 0), sw = t < 34 ? Math.sin(Math.max(0, t - 5) * 0.3) * 1.1 * Math.exp(-Math.max(0, t - 12) / 7) : 0, kick = t > 4 && t < 30 ? wob(t, 7) * 1.3 * clamp(1 - (t - 6) / 23) : 0, c = rim(DESK_UP.dy, DESK_UP.dz, rz), H13 = hang(cam, c, sw, kick, 0, rz);
    const yF = fall <= 0 ? H13.at3[1] : Math.max(0, y0 * (1 - (fall / air) ** 2)), down = fall >= air, sq = down ? 0.32 * Math.exp(-(fall - air) / 3) * Math.cos((fall - air) * 0.7) : 0, floor = P({ yaw: -0.15, stretch: 1 - sq, hip: [0, -0.94 + sq * 0.9] }, [-0.5, -0.1 - sq * 2, 1, "relax", 1.7], sipX(-0.2)), loose = P({ yaw: -0.2, LL: { to: [-0.26, -0.1], bend: 1, toe: 0.3 }, RL: { to: [0.26, -0.14], bend: -1, toe: 0.3 } }, [-0.55, -1.45, 1, "open", -2.0], sipX(-0.2));
    const th = t <= go ? H13.p : down ? mixPose(loose, floor, easeOut((fall - air + 2) / 4)) : mixPose(H13.p, loose, easeOut((t - go) / 3)), sips = t > 30 && t < go;
    const lx = -0.51, ly = 0.24, leg: V3 = [-1.55 + lx * Math.cos(rz) - ly * Math.sin(rz), DESK_UP.dy + lx * Math.sin(rz) + ly * Math.cos(rz), 0.4 + DESK_UP.dz + 0.25], q = onCard(cam, { pos: hp, s: BIG }, leg), held = t >= IN && t < go + 15, side = P({}, [-0.56, -0.16, 1, "open", 2.2, true]), rest = P({}, [-0.5, 0.02, 0.3, "relax", 1.72]);
    const grab = poses(t, [[0, side], [1, rest, 6, 0.05], [IN - 8, P({}, [-0.9, -1.2, 1, "open", -1.9, true]), 5, 0.15], [IN - 2, P({}, [q[0] - 0.16, q[1], 1, "grab", 0.06]), 2, 0], [go + 15, rest, 7, 0.05]]), arms = P({}, undefined, [lerp(0.54, 0.5, clamp(t / 5)), lerp(-0.14, 0.02, clamp(t / 5)), -0.3, t < 3 ? "open" : "relax", lerp(0.95, 1.42, clamp(t / 5)), t >= 3]).R;
    if (held) grab.L = { ...grab.L, to: [q[0] - 0.16, q[1]], ha: 0.06 - rz };
    const heroP = long({ ...grab, yaw: 0.05, head: 0.02 + rz * 0.35, lean: rz * 0.5, R: arms }, t < IN - 8 || t > go + 19 ? 1 : 1.25);
    const hero = live(g, 2, mk("hero", HAT, hp, heroP, faces(t, [[0, X("innocent", { mo: 0.3, lx: 0.4, ly: -0.1 })], [5, OH({ lx: 0.95, ly: -0.4, mo: 0.45 }), 2], [9, OH({ lx: 0.9, ly: -0.3, mo: 0.85, mw: 0.6, open: 1.1, al: -0.5, ar: -0.5 }), 3], [IN + 7, X("innocent", { lx: 0.9, ly: 0.1, mo: 0.1, mw: 1.1 }), 5], [32, X("innocent", { lx: 0.3, ly: 0.35, mo: 0.1, mw: 1.15 }), 4], [go + 4, X("neutral", { lx: 0.8, ly: 0.6, mc: 0, mw: 0.6, open: 0.9 }), 4]]), BIG, { extra: { cuffUp: 0.5, sleeveUp: 1, overHead: SHADE } }), 0);
    const up = pop(t - IN - 8, 6, 2, 0.12), dn = easeInOut((t - go - 3) / 6);
    const po = mixPose(P({ yaw: 0.7 }, [-0.12, -0.5, 1, "fist", 0.3], [0.26, -0.56, -1, "hold", 0.1, false]), P({ yaw: 0.45, lean: -0.1, head: -0.1, nod: -0.36 }, [-0.66, -0.66, 1, "open", 3.0, true], [0.42, -0.4, -1, "hold", 0.75, false]), up * (1 - dn * 0.75));
    return { cam, args: { ...near, ...DESK_UP, drz: rz }, actors: [...crowd(g, t + 20, 0, [1, 3]), hero, live(g, 3, mk("theo", TH, [H13.at3[0], yF, H13.at3[2]], th, faces(t, [[0, X("deadpan", { mw: 0.16, mo: 0.1, lx: -0.6, open: 0.6 })], [7, X("deadpan", { mw: 0.16, mo: 0.1, lx: 0.3, ly: 1, open: 0.8, bl: 0.05, br: 0.05 }), 3], [IN + 9, X("deadpan", { mw: 0.14, mo: 0.1, lx: 0.1, open: sips ? 0.24 : 0.46 }), 4], [go + 1, X("deadpan", { mw: 0.16, mo: 0.1, lx: 0, ly: 0.9, open: 0.85, bl: 0.07, br: 0.07 }), 2], [go + 13, X("deadpan", { mw: 0.16, mo: 0.1, lx: 0.5 }), 4]]), TS, { noBlob: !down, extra: { heldR: sip, hairLag: fall > 0 && !down ? -1 : kick * 0.3 }, order: 3 }), 0), live(g, 1, mk("porter", PO, [-2.3, 0, 0.9], po, faces(t, [[0, X("deadpan", { lx: 0.7, ly: -0.2, mc: -0.25 })], [6, X("deadpan", { lx: 0.6, ly: -1, mc: -0.25, open: 0.6 }), 4], [IN + 8, X("neutral", { lx: 0.5, ly: -1.1, open: 0.85, bl: 0.1, br: 0.08, mc: -0.3, mo: 0.12, mw: 0.5 }), 5], [go + 4, X("deadpan", { lx: 0.95, ly: 0.3, mc: -0.3 }), 5]]), PS, { order: 2, extra: { heldR: redPen } }), 0.4)],
      cards: [...(held ? [fistAt(cam, hero, leg, q[2])] : []), ...(down && fall < air + 14 ? [{ key: "pf3", pos: [H13.at3[0] + 0.05, 0.07, 0.32] as V3, w: 0.9 + 0.7 * easeOut((fall - air) / 9), h: 0.35, draw: puffs(5, 6, 0.13 * (1 - easeIn((fall - air) / 14))) }] : [])] };
  },
  // 14a. everything settles: breath in, shoulders up, breath out
  (t, n, g) => truth(t, STOP - CUTS[8], g, false),
  // 14b. what he sees: Miss Porter waits, the pen goes down, and even Theo stops drinking
  (t, n, g) => {
    const k = easeOut((t - 6) / 9), cam = move(t / n, { pos: [-1.2, 2.3, 0.1], look: [-0.78, 1.12, 2.3], fov: 37, blur: 4, focus: [-0.8, 1.3, 2.3] }, { pos: [-1.15, 2.22, 0.3], look: [-0.78, 1.14, 2.3], fov: 35.5 });
    const po = mixPose(P({ yaw: -0.12, nod: -0.3, head: 0.03 }, [-0.12, -0.5, 1, "fist", 0.3], [0.62, -0.9, 1, "hold", 0.1, false]), P({ yaw: -0.12, nod: -0.34, head: 0.07 }, [-0.12, -0.5, 1, "fist", 0.3], [0.5, -0.3, 1, "hold", 1.35, false]), k);
    const th = mixPose(P({ yaw: -0.25, nod: -0.3 }, [-0.5, -0.08, 1, "relax", 1.7], SIPR), P({ yaw: -0.25, nod: -0.34, head: -0.06 }, [-0.5, -0.08, 1, "relax", 1.7], [0.2, -0.56, -0.5, "hold", 0.1, false, true]), easeInOut((t - 10) / 8));
    return { cam, args: { ...near, noDesk: 1, noThings: 1, noChair: 1, sunK: 0.62, hemiK: 0.62 }, actors: [live(g, 1, mk("porter", PO, [-1.02, 0, 2.35], po, faces(t, [[0, X("deadpan", { lx: -0.15, ly: -0.9, mc: -0.25, open: 0.55 })], [7, X("neutral", { lx: -0.15, ly: -1, mc: -0.1, mw: 0.5, open: 0.8, bl: 0.06, br: 0.08 }), 6]]), PS, { extra: { heldR: redPen } }), 0.5), live(g, 3, mk("theo", TH, [-0.36, 0, 2.3], th, faces(t, [[0, X("deadpan", { mw: 0.16, mo: 0.1, lx: -0.5, ly: -0.8 })], [11, X("neutral", { mw: 0.34, lx: -0.5, ly: -1, mc: -0.1, open: 0.85, bl: 0.06, br: 0.06 }), 4]]), TS, { extra: { heldR: sip } }), 0.5)] };
  },
  // 14c. closer: he looks down, then straight at her, honest
  (t, n, g) => truth(t, n, g, true),
];
export const sceneAt = (f0: number): Frame => { const f = clamp(Math.round(f0), 0, T_TOTAL - 1); let i = 0; while (f >= SHOTS[i].b) i++; return { set: "class2", f, ...S[i](f - SHOTS[i].a, SHOTS[i].b - SHOTS[i].a, f + START) }; };
