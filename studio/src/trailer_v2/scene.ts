// Trailer v2, lines 8 to 14: homework to flying desk. Every value is a pure function of the frame; timing comes from the recorded voice.
import voice from "./voice.json";
import type { Frame } from "../trailer/View";
import { at, BIG, calm, DESK_UP, H, HAT, hp, HS, kids, mk, near, OH, P, puffs, sip, SIT, stare, X } from "./board";
import { CAST2, juiceBox } from "../../library/cast/cast2";
import { mixFace, mixPose, type Face, type Outfit, type Pose } from "../../library/cast/rig";
import type { ActorSpec, Cam } from "../../library/core/stage";
import { blink, clamp, easeIn, easeInOut, easeOut, keys, lerp, pop, rnd, shake, wob, type V3 } from "../../library/core/util";
const FPS = 30, L = (l: number) => { const q = voice.lines.find((x) => x.l === l)!; return [q.a * FPS, q.b * FPS] as const; };
/** a point inside a line, 0 = first sound, 1 = last */
const part = (l: number, u: number) => lerp(L(l)[0], L(l)[1], u);
export const START = Math.round(L(8)[0]) - 4, STOP = Math.round(L(14)[1]) + 12;
const CUTS = [START, L(9)[0] - 12, L(9)[1] + 11, part(10, 0.3), part(10, 0.6), L(11)[0] - 4, L(12)[0] - 5, L(13)[0] + 1, L(14)[0] - 4, STOP].map(Math.round);
export const SHOTS = CUTS.slice(0, -1).map((a, i) => ({ id: ["8", "9", "10a", "10b", "10c", "11", "12", "13", "14"][i], a: a - START, b: CUTS[i + 1] - START }));
export const T_TOTAL = STOP - START;
/** moments the sound needs, in frames from the start of this scene */
export const CUE = { land: Math.round(L(12)[1]) + 15 - START, shrug: L(9)[0] - START, pop1: CUTS[2] - 9 - START, lift: CUTS[2] + 1 - START, tip: CUTS[3] + 3 - START, sip: CUTS[4] + 8 - START, pop2: Math.round(L(12)[1]) + 7 - START, hang: CUTS[7] - START, breath: Math.round(part(14, 0.12)) - START };
const TH = CAST2.theo, PO = CAST2.porter, TS = 0.47, PS = 0.54, H1 = HS * 1.1, H4 = (HS * 1.8) / 1.4, tp: V3 = [0.25, 0, -0.1];
type PK = [number, Pose, number?, number?]; type FK = [number, Face, number?];
const poses = (t: number, ks: PK[]) => { let p = ks[0][1]; for (let i = 1; i < ks.length; i++) if (t >= ks[i][0]) p = mixPose(p, ks[i][1], pop(t - ks[i][0], ks[i][2] ?? 5, 2, ks[i][3] ?? 0.12, 8)); return p; };
const faces = (t: number, ks: FK[]) => { let f = ks[0][1]; for (let i = 1; i < ks.length; i++) if (t >= ks[i][0]) f = mixFace(f, ks[i][1], easeOut((t - ks[i][0] + 1) / (ks[i][2] ?? 4))); return f; };
/** mouth follows the loudness of the recorded line */
const talk = (g: number, l: number, f: Face, k = 0.6): Face => { const [a, b] = L(l); if (g < a - 1 || g > b + 1) return f; const e = (voice.env as number[])[g] ?? 0; return { ...f, mo: Math.max(f.mo * 0.3, e * k), mw: f.mw * lerp(0.95, 0.8 + 0.25 * Math.abs(Math.sin(g * 1.3)), e) }; };
/** nobody blinks around a big hit */
const lids = (g: number, seed: number) => ([CUE.pop1, CUE.lift, CUE.tip, CUE.pop2].some((h) => g - START > h - 5 && g - START < h + 20) ? 1 : blink(g, seed));
const live = (g: number, seed: number, a: ActorSpec, amp = 1): ActorSpec => ({ ...a, pose: { ...a.pose, breathe: a.pose.breathe + wob(g, 66 + seed * 3, rnd(seed, 1)) * 0.9 * amp, head: a.pose.head + wob(g, 92, rnd(seed, 2)) * 0.014 * amp }, face: a.face.open > 0.3 && a.face.happy < 0.5 ? { ...a.face, open: a.face.open * lids(g, seed) } : a.face, extra: { hairLag: wob(g, 38, rnd(seed, 3)) * 0.22 * amp, ...(a.extra ?? {}) } });
const move = (e: number, a: Cam, b: Cam): Cam => { const m = (x: V3, y: V3): V3 => [lerp(x[0], y[0], e), lerp(x[1], y[1], e), lerp(x[2], y[2], e)]; return { ...b, pos: m(a.pos, b.pos), look: m(a.look, b.look), fov: lerp(a.fov, b.fov, e), roll: lerp(a.roll ?? 0, b.roll ?? 0, e), focus: b.focus ?? a.focus, blur: b.blur ?? a.blur }; };
const jolt = (c: Cam, t: number, amp: number, n = 9): Cam => { const y = shake(t, amp, n), x = shake(t + 1, amp * 0.5, n); return { ...c, pos: [c.pos[0] + x, c.pos[1] + y, c.pos[2]], look: [c.look[0] + x, c.look[1] + y, c.look[2]], roll: (c.roll ?? 0) + shake(t, amp * 0.25, n) }; };
/** growth burst: squash, shoot past the new size, settle */
const grow = (t: number, a: number, b: number) => (t < 0 ? a : t < 3 ? a * lerp(1, 0.94, t / 3) : lerp(a * 0.94, b, pop(t - 1, 4, 2, 0.22, 9)));
const strain = (t: number) => (t < 0 || t > 22 ? 1 : t < 3 ? lerp(1, 0.9, t / 3) : 1 + 0.17 * Math.exp(-(t - 3) / 5) * Math.cos((t - 3) * 0.75));
/** the class: same seats, eyes and heads react one after another from frame `hit` on */
const crowd = (g: number, t: number, hit: number, skip: number[]) => kids((i, x, z) => { const d = hit + i * 1.5, a = calm(i, x), b = stare(i, x), e = pop(t - d, 4, 2, 0.15, 8); return [mixPose(a[0], b[0], e), t >= d + 1 ? b[1] : a[1]]; }, skip).map((k, i) => live(g, 20 + i, k, 0.8));
const hatDy = (s: number, st = 1) => DESK_UP.dy * ((s / BIG) * (0.9 + 1.08 * 0.9 * st + 0.9)) / (1.8 + 1.08 * 0.9);

/** the desk is thrown up by his growing and comes down on his head `LAND` frames after the pop */
const LAND = 8, flung = (k: number, hat: number) => (k < 2 ? 0.56 : k < 5 ? lerp(0.56, HAT_DY + 0.36, easeOut((k - 2) / 3)) : k < LAND ? lerp(HAT_DY + 0.36, hat, easeIn((k - 5) / (LAND - 5))) : hat), HAT_DY = DESK_UP.dy;
/** Theo on the edge of the desk: one hand over the rim, the other on his juice */
const HANG: V3 = [-0.68, 1.45, 0.27], hangPose = (sw: number, kick: number) => P({ yaw: -0.2, lean: 0.05 + sw * 0.07, LL: { to: [-0.35 - kick * 0.2, -0.12 + kick * 0.14], bend: 1, toe: 0.4 }, RL: { to: [0.34 - kick * 0.25, -0.3 - kick * 0.14], bend: -1, toe: 0.4 } }, [-0.72, -2.08, -0.5, "grab", -1.5], [-0.2, -1.0, -1, "hold", 0.02, false, true]);
/** shot 12: he sits there sipping, leans over, his hand finds the desk, the desk leaves */
const taken = (g: number, k: number): ActorSpec => { const J: [number, number, number, "hold", number, boolean, boolean] = [-0.2, -1.0, -1, "hold", 0.02, false, true], seat = P({ yaw: -0.4 }, [-0.3, -0.5, 1, "relax", 0.3], J), reach = P({ yaw: -0.5, lean: -0.3 }, [-1.05, -0.86, -0.4, "grab", -2.9], J), h = hangPose(0, clamp(1 - k / 30) * wob(k, 8)); h.lean += 0.5 * Math.exp(-Math.max(0, k - 5) / 5) * clamp(k - 1);
  const q = easeOut((k + 9) / 8), u = easeOut((k - 2) / 3), p = k < 2 ? mixPose(seat, reach, q) : mixPose(reach, h, u), x0 = lerp(tp[0], -0.34, q), at3: V3 = k < 2 ? [x0, 0, lerp(tp[2], 0.3, q)] : [lerp(x0, HANG[0], u), HANG[1] * u + (k < LAND ? flung(k, HAT_DY) - HAT_DY : 0) * u, HANG[2]]; return live(g, 3, mk("theo", TH, at3, p, X("deadpan", { mw: 0.3, lx: k > -12 ? -0.9 : 0 }), TS, { noBlob: k > 1, extra: { heldR: sip }, order: 1 }), 0.5); };

type Shot = Omit<Frame, "set">;
const S: ((t: number, n: number, g: number) => Shot)[] = [
  // 8. slow push, one eyelid. Only her eyes and one finger move
  (t, n, g) => {
    const cam = move(easeInOut(t / n) * 0.5 + (t / n) * 0.5, { pos: [-1.06, 1.2, 0.72], look: [-0.7, 1.48, 4], fov: 34, roll: 0.03, blur: 5, focus: [-0.9, 1.4, 3] }, { pos: [-0.98, 1.2, 1.42], look: [-0.7, 1.53, 4], fov: 30.5, roll: 0.09 });
    const base: Cam = { pos: [-1.0, 1.2, 1.2], look: [-0.7, 1.5, 4], fov: 33, roll: 0.09 }, word = part(8, 0.56) - START, pR = P({ yaw: -0.25, head: 0.07 }, [-0.12, -0.52, 1, "fist", 0.3], [0.14, -0.5, -1, "fist", 2.9]);
    const p = poses(t, [[0, P({ yaw: -0.05, head: -0.01 }, [-0.12, -0.52, 1, "fist", 0.3], [0.14, -0.5, -1, "fist", 2.9])], [5, P({ yaw: -0.22, head: 0.02 }, [-0.12, -0.52, 1, "fist", 0.3], [0.14, -0.5, -1, "fist", 2.9]), 7, 0.05], [word - 3, pR, 6, 0.08]]);
    const a = X("deadpan", { mc: -0.35, mx: 0, lx: -0.3, ly: 0.3 }), b = X("suspicious", { al: 0.32, ar: 0.12, br: 0.05, mc: -0.55, mo: 0.1, mx: 0, lx: -0.35, ly: 0.35 });
    return { cam, args: { ...near, sunK: 0.9, hemiK: lerp(1, 0.82, t / n) }, actors: [live(g, 1, mk("porter", PO, at(base, 0.52, 0.44, 0.32, PS, PO, pR), p, talk(g, 8, faces(t, [[0, a], [word, b, 7]]), 0.5), PS, { noBlob: true }), 0.5)] };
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
    const hit = 1, k = t - hit, e = pop(k, 4, 2, 0.28, 10), cam = jolt(move(easeOut(k / 14), { pos: [0.36, 0.34, 2.0], look: [-1.25, 0.74, 0], fov: 50, roll: 0.0 }, { pos: [0.26, 0.32, 1.86], look: [-1.2, 0.92, 0], fov: 52, roll: 0.06, blur: 1.2, focus: [-1.5, 0.5, 0.3] }), k - 4, 0.06, 10);
    const p = mixPose(P({ yaw: 0.2, LL: { to: [-0.34, 0], bend: 1 }, RL: { to: [0.34, 0], bend: -1 }, hip: [0, -0.84] }, [-0.5, -0.6, 1, "relax", 2.4, true], [0.5, -0.6, -1, "relax", 0.7]), P({ yaw: 0.2, stretch: 1.05, LL: { to: [-0.3, 0], bend: 1 }, RL: { to: [0.3, 0], bend: -1 } }, [-0.78, -0.5, 1, "open", 2.7, true], [0.84, -0.78, -1, "open", -0.3]), e);
    const fl = clamp(e) * wob(k, 12) * lerp(1, 0.5, clamp(k / 34)); p.L = { ...p.L, to: [p.L.to[0], p.L.to[1] - fl * 0.16] }; p.R = { ...p.R, to: [p.R.to[0], p.R.to[1] + fl * 0.16] }; p.lean += fl * 0.035;
    return { cam, args: { ...near, dy: 0.33 * Math.max(0, e) + 0.018 * wob(k, 15) * clamp(e), drz: -0.16 * e + 0.045 * wob(k, 11) * clamp(e) * lerp(1, 0.45, clamp(k / 30)), dz: 0.1 * e, crx: -0.5 * clamp(e), cz: -0.4 * clamp(e) }, actors: [...crowd(g, t, 2, [0, 3, 5]), live(g, 3, mk("theo", TH, tp, P({ yaw: -0.5, nod: -0.1 }, [-0.3, -0.5, 1, "relax", 0.3], [0.3, -0.72, -1, "hold", 0]), X("deadpan", { lx: -0.9 }), TS, { extra: { heldR: juiceBox } }), 0.5), live(g, 2, mk("hero", H, hp, { ...p, stretch: p.stretch * strain(k) }, OH({ ly: 0.8, lx: 0.5 * wob(k, 22) }), grow(k, H1 * 1.28, H4), { extra: { cuffUp: 0.3 + 0.3 * clamp(e), sleeveUp: 1 } }))], cards: k > 1 && k < 28 ? [{ key: "pf", pos: [-1.35, 0.1 + k * 0.003, 0.62], w: 1.5 + 1.3 * easeOut((k - 1) / 16), h: 0.55, draw: puffs(7, 9, 0.15 * (1 - easeIn((k - 1) / 27))) }] : [] };
  },
  // 10b. the desk tips, pencils fall low
  (t, n, g) => {
    const k = t - 3, e = pop(k, 6, 2, 0.14, 11), fall = clamp((k - 4) / 13), cam = move(easeInOut(t / n), { pos: [-0.72, 1.1, 2.85], look: [-0.75, 1.0, 0], fov: 41 }, { pos: [-0.6, 1.12, 2.7], look: [-0.66, 0.97, 0], fov: 41, blur: 1.5, focus: hp });
    const p = poses(t, [[0, P({ yaw: 0.1 }, [-0.7, -0.5, 1, "open", 2.6, true], [0.7, -0.5, -1, "open", 0.5])], [3, P({ yaw: 0.25, lean: 0.06, head: 0.06 }, [-0.52, -0.9, 1, "grab", 1.9, true], [0.62, -0.86, -1, "open", -0.35]), 5], [13, P({ yaw: 0.3, lean: 0.1, head: 0.1 }, [-0.44, -0.84, 1, "grab", 1.8, true], [0.74, -0.6, -1, "open", 0.5]), 5, 0.16]]);
    const th = poses(t, [[0, P({ yaw: -0.45 }, [-0.3, -0.5, 1], [0.3, -0.56, -1, "hold", 0])], [5, P({ yaw: -0.35, lean: 0.12 }, [-0.35, -0.5, 1], [0.62, -1.02, -1, "hold", -0.1]), 6, 0.1]]);
    return { cam, args: { ...near, dy: 0.42 + 0.012 * wob(t, 17), drz: lerp(-0.07, -0.2, e), dz: 0.1, pens: k > 2 ? 0.25 + 0.75 * fall : 0, px: lerp(0.3, 0.68, fall), py: fall < 1 ? lerp(1.02, 0.28, easeIn(fall) * 0.6 + fall * 0.4) : 0.28, noChair: 1 }, actors: [...crowd(g, t + 20, 0, [0, 3]), live(g, 3, mk("theo", TH, [tp[0] + 0.12, 0, tp[2]], th, X("deadpan", { lx: -0.8, ly: 0.4 }), TS, { extra: { heldR: juiceBox } })), live(g, 2, mk("hero", H, hp, p, OH({ lx: 0.7, ly: 0.7, mo: 0.35 }), H4, { extra: { cuffUp: 0.6, sleeveUp: 1 } }))] };
  },
  // 10c. Theo, calm, takes a sip
  (t, n, g) => {
    const c: Cam = { pos: [0.55, 1.05, 1.6], look: [0.15, 1.0, 0], fov: 32, blur: 4, focus: tp }, end = P({ yaw: -0.05 }, [-0.22, -1.0, 1, "hold", 0.02, false, true], [0.34, -0.45, -1, "relax", 2.9, true]);
    const p = poses(t, [[-1, P({ yaw: -0.2, head: 0.03 }, [-0.3, -0.72, 1, "hold", -0.1, false, true], [0.34, -0.45, -1, "relax", 2.9, true])], [0, end, 6, 0.06], [24, P({ yaw: -0.34, head: 0.05 }, [-0.28, -1.0, 1, "hold", 0.02, false, true], [0.34, -0.45, -1, "relax", 2.9, true]), 6, 0.06], [42, P({ yaw: 0.02, head: -0.03 }, [-0.19, -1.02, 1, "hold", -0.02, false, true], [0.34, -0.45, -1, "relax", 2.9, true]), 6, 0.06]]), suck = t > 9 ? 0.5 + 0.5 * wob(t, 11) : 0;
    return { cam: move(t / n, c, { ...c, pos: [0.47, 1.06, 1.34] }), args: { ...near, dy: 0.42, drz: -0.2, noChair: 1 }, actors: [...crowd(g, t + 20, 0, []), live(g, 3, mk("theo", TH, at(c, 0.5, 0.42, 0.27, TS, TH, end), p, faces(t, [[0, X("deadpan", { mw: 0.3, lx: -0.85 })], [12, X("deadpan", { mw: 0.26 - suck * 0.05, lx: 0.05 }), 5], [22, X("deadpan", { mw: 0.25, lx: -0.95, br: 0.05 }), 4], [41, X("deadpan", { mw: 0.25, lx: 0.1 }), 4]]), TS, { extra: { heldL: sip }, noBlob: true }), 0.5)] };
  },
  // 11. she stays put, only her eyes follow the desk
  (t, n, g) => {
    const cam = move(t / n, { pos: [1.42, 1.0, 1.08], look: [-1.6, 1.2, 0.95], fov: 47 }, { pos: [1.12, 1.07, 0.96], look: [-1.6, 1.26, 0.93], fov: 46, blur: 2, focus: [-1.4, 1.2, 1] }), rise = keys(t, [[0, 0.42], [n * 0.8, 0.56]], easeInOut) + 0.022 * wob(t, 15), h = P({ yaw: -0.85 }, [-0.62, -0.72, 1, "open", -2.3, true, true], [0.2, -0.05, -1]);
    return { cam, args: { ...near, dy: rise, dz: 0.22, drx: -0.05 + 0.01 * wob(t, 19), noChair: 1, sunK: 0.95, hemiK: 0.9 }, actors: [...crowd(g, t + 30, 0, [0]), live(g, 3, mk("theo", TH, [0.16, 0, 0.16], P({ yaw: -0.95, head: 0.03 * wob(t, 26) }, [-0.16, -1.01, 1, "hold", 0.02, false, true], [0.2, -0.45, -1, "relax", 2.9, true]), X("deadpan", { mw: 0.3, lx: t > n * 0.5 ? -0.9 : -0.2 }), TS, { extra: { heldL: sip }, noBlob: true, order: 1 }), 0.5), live(g, 1, mk("porter", PO, [-1.55, 0, 1.75], P({ yaw: 1.05, head: keys(t, [[4, 0], [16, 0.04]]) }, [-0.1, -0.52, 1, "fist", 0.3], [0.16, -0.5, -1, "fist", 2.9]), talk(g, 11, faces(t, [[0, X("deadpan", { mc: -0.3, lx: 0.7, ly: 0.7 })], [6, X("deadpan", { mc: -0.35, lx: 0.7, ly: -0.1, br: 0.05 }), 10]]), 0.5), PS), 0.4), live(g, 2, mk("hero", H, [-1.55, 0, 0.05], h, faces(t, [[0, X("sincere", { lx: -0.6, mc: -0.2 })], [n * 0.45, X("sincere", { lx: 0.5, ly: 0.3, mc: -0.25 }), 4], [n * 0.75, X("sincere", { lx: -0.6, mc: -0.2 }), 4]]), H4, { extra: { cuffUp: 0.6, sleeveUp: 1 } }))] };
  },
  // 12. "What desk?", then the desk is a hat
  (t, n, g) => {
    const hit = CUE.pop2 - SHOTS[6].a, k = t - hit, e = pop(k, 5, 2, 0.1, 9), s = grow(k, H4, BIG), st = strain(k) * (1 - 0.07 * Math.exp(-Math.abs(k - LAND - 1) / 1.6)), on = k >= LAND;
    const cam = jolt(move(easeOut((k - 3.5) / 7), { pos: [-1.3, 1.2, 2.45], look: [-1.52, 1.32, -0.1], fov: 42, roll: 0 }, { pos: [-1.2, 0.95, 2.9], look: [-1.5, 1.72, -0.1], fov: 50, roll: -0.05, blur: 1.5, focus: hp }), k - 5, 0.085, 10);
    const p = poses(t, [[0, P({ yaw: 0.1 }, [-0.55, -1.0, -0.7, "relax", Math.PI - 0.3, true], [0.55, -1.0, 0.7, "relax", 0.3])], [3, P({ yaw: 0.05, head: -0.13, lean: -0.03 }, [-0.6, -1.08, -0.7, "relax", Math.PI - 0.15 + 0.14 * wob(t, 7), true], [0.6, -1.09, 0.7, "relax", 0.1]), 6, 0.1], [hit + 4, P({}, [-0.86, -0.72, 1, "open", 2.8, true], [0.86, -0.72, -1, "open", 0.3]), 4, 0.15], [hit + 12, P({}, [-0.72, -0.5, 1, "open", 2.6, true], [0.72, -0.5, -1, "open", 0.5]), 6]]);
    const smile = X("innocent"), f = talk(g, 12, faces(t, [[0, X("sincere", { mc: 0.1 })], [2, smile, 4], [hit + 3, OH({ open: 1, ly: -0.8 }), 2], [hit + 11, smile, 5]]), 0.7), dy = flung(k, hatDy(s, st));
    return { cam, args: { ...near, dy, dz: lerp(0.22, -0.5, easeOut((k - 2) / 4)), drz: k < 2 ? 0 : k < LAND ? -0.3 * Math.sin((clamp((k - 2) / (LAND - 2))) * Math.PI) : 0.14 * Math.exp(-(k - LAND) / 6) * Math.cos((k - LAND) * 0.8), noThings: 1, noChair: 1 }, actors: [...crowd(g, t, hit + 4, [0, 3]), taken(g, k), live(g, 2, mk("hero", (on ? HAT : H) as Outfit, hp, { ...p, stretch: st }, f, s, { extra: { cuffUp: 0.5, sleeveUp: 1 } }))], cards: k > 3 && k < 24 ? [{ key: "pf2", pos: [-1.5, 0.1, 0.35], w: 1.8 + 1.5 * easeOut((k - 3) / 12), h: 0.65, draw: puffs(8, 4, 0.16 * (1 - easeIn((k - 3) / 21))) }] : [] };
  },
  // 13. Theo hangs from the edge, kicks, then one calm sip
  (t, n, g) => {
    const cam = move(easeInOut(t / n), { pos: [-0.35, 1.12, 3.35], look: [-0.86, 1.78, 0], fov: 49 }, { pos: [-0.38, 1.2, 3.05], look: [-0.88, 1.84, 0], fov: 47, blur: 1.2, focus: [-1, 1, 0.3] }), sw = wob(t, 26) * lerp(1, 0.45, t / n), kick = wob(t, 9) * clamp(1 - t / 24), still = t > 26;
    return { cam, args: { ...near, ...DESK_UP, drz: 0.02 * wob(t, 26, 0.1) }, actors: [...crowd(g, t + 20, 0, [3]), live(g, 2, mk("hero", HAT, hp, P({ yaw: 0.05, head: 0.02 }, [-0.5, 0.02, 0.3, "relax", 1.72], [0.5, 0.02, -0.3, "relax", 1.42, true]), faces(t, [[0, X("innocent", { mo: 0.3 })], [12, X("innocent", { lx: 0.85, ly: -0.3, mo: 0.12 }), 4], [30, X("innocent", { lx: -0.2, ly: 0.3, mo: 0.1, mw: 1.1 }), 4]]), BIG, { extra: { cuffUp: 0.5, sleeveUp: 1 } })), live(g, 3, mk("theo", TH, HANG, hangPose(sw, kick), faces(t, [[0, X("deadpan", { mw: 0.35, lx: 0.1 })], [26, X("deadpan", { mw: 0.24, lx: 0.1, open: 0.3 }), 4]]), TS, { noBlob: true, extra: { heldR: sip, hairLag: still ? 0 : kick * 0.3 }, order: 1 })), live(g, 1, mk("porter", PO, [0.42, 0, 1.75], P({ yaw: -2.5, nod: lerp(0, -0.34, pop(t - 5, 7, 2, 0.06)) }, [-0.42, -0.02, 1], [0.42, -0.02, -1]), X("deadpan"), PS, { order: 2 }), 0.4)] };
  },
  // 14. everything settles. Breath in, shoulders down, eyes open honest
  (t, n, g) => {
    const cam = move(easeInOut(t / n), { pos: [-1.4, 1.9, 2.5], look: [-1.55, 2.02, -0.1], fov: 38.5 }, { pos: [-1.5, 2.02, 1.86], look: [-1.55, 2.12, -0.1], fov: 36, blur: 3.5, focus: hp }), b0 = part(14, 0.12) - START - SHOTS[8].a, b1 = part(14, 0.42) - START - SHOTS[8].a, br = keys(t, [[b0, 0], [b1, 1], [b1 + 7, 1], [b1 + 20, -0.25], [b1 + 34, 0]], easeInOut), open = b1 + 16, rise = 1 + br * 0.034;
    const hands: [Parameters<typeof P>[1], Parameters<typeof P>[2]] = [[-0.5, 0.02 - br * 0.1, 0.5], [0.5, 0.02 - br * 0.1, -0.5]];
    const f = faces(t, [[0, X("sincere", { mc: -0.1, lx: 0.45, ly: 0.1, mw: 0.5 })], [5, X("sincere", { mc: -0.15, lx: 0, ly: 0.5, mw: 0.5 }), 5], [b0 + 2, X("shut", { mc: -0.25, mw: 0.5, al: -0.3, ar: -0.3, bl: 0.05, br: 0.05 }), 6], [open, X("sincere", { ly: 0.1, lx: 0.1, mc: -0.15, al: -0.25, ar: -0.25, mw: 0.5 }), 9]]);
    const a = mk("hero", HAT, hp, P({ breathe: br * 4, head: 0.03 * br, nod: -0.12 * br, stretch: rise }, ...hands), f, BIG, { extra: { cuffUp: 0.5, sleeveUp: 1 } });
    return { cam, args: { ...near, ...DESK_UP, dy: hatDy(BIG, rise), drz: 0.014 * wob(t, 44), sunK: lerp(1, 0.72, easeInOut(t / n)), hemiK: lerp(1, 0.66, easeInOut(t / n)) }, actors: [live(g, 2, a, 0.3)] };
  },
];
export const sceneAt = (f0: number): Frame => { const f = clamp(Math.round(f0), 0, T_TOTAL - 1); let i = 0; while (f >= SHOTS[i].b) i++; return { set: "class2", f, ...S[i](f - SHOTS[i].a, SHOTS[i].b - SHOTS[i].a, f + START) }; };
