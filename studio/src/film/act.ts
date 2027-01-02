// The acting layer: characters snap into a new pose on the strong words, hold it, and react to each other.
// It only works on a character whose own shot is not already moving it. Pure function of the frame number.
import { mixPose, type Arm, type Face, type HandPose, type Pose } from "../../library/cast/rig";
import type { ActorSpec, Cam } from "../../library/core/stage";
import { backOut, clamp, lerp, rnd, wob } from "../../library/core/util";
import voice from "./voice.json";

const env = voice.env as number[], lines = voice.lines as { l: number; a: number; b: number }[];
/** frames where a strong word lands */
const BEATS: number[] = (() => {
  const sm = env.map((_, i) => { let n = 0; for (let j = -3; j <= 3; j++) n += env[i + j] ?? 0; return n / 7; }), out: number[] = [];
  for (const q of lines) {
    const a = Math.round(q.a * 30), b = Math.round(q.b * 30); out.push(a + 2); let last = a + 2;
    for (let i = a + 20; i < b - 8; i++) if (i - last >= 24 && sm[i] > 0.3 && sm[i] >= sm[i - 1] && sm[i] > sm[i + 1]) { out.push(i - 3); last = i - 3; }
  }
  return out.sort((x, y) => x - y);
})();

const arm = (x: number, y: number, bend: number, hand: HandPose = "relax", ha?: number, flip?: boolean): Arm => ({ to: [x, y], bend, hand, ha, flip });
type G = { L?: Arm; R?: Arm; yaw?: number; lean?: number; head?: number; nod?: number; hx?: number; hy?: number; brow?: number };
const openL = (y: number) => arm(-0.68, y, 1, "open", -2.5, true), openR = (y: number) => arm(0.68, y, -1, "open", -0.6), hipL = arm(-0.5, -0.2, 1, "fist"), hipR = arm(0.5, -0.2, -1, "fist");
const TALK: G[] = [
  { R: openR(-0.62), lean: 0.05, head: 0.06, hx: 0.04, brow: 0.05 }, { L: openL(-0.6), lean: -0.05, head: -0.07, hx: -0.04 }, { L: openL(-0.5), R: openR(-0.5), nod: -0.12, hy: 0.03, brow: 0.07 },
  { L: hipL, R: arm(0.62, -0.95, -0.6, "point", -1.2), head: 0.05, lean: 0.03, brow: 0.05 }, { L: hipL, R: hipR, head: -0.08, lean: -0.04, hx: 0.03 }, { lean: 0.08, nod: 0.14, hx: 0.05, hy: 0.05 },
];
const CALMG: G[] = [{ lean: 0.03, head: 0.07, hx: 0.05 }, { R: openR(-0.5), head: -0.06, hx: -0.03, brow: 0.05 }, { L: hipL, head: 0.06, lean: -0.03, hx: 0.04 }, { L: hipL, R: hipR, nod: -0.08 }, { head: -0.09, lean: -0.04, hx: -0.05, hy: 0.03 }, { L: openL(-0.48), R: openR(-0.48), head: 0.05, nod: -0.06, brow: 0.06 }];
const STERN: G[] = [{ lean: 0.05, nod: 0.1, hx: 0.03 }, { L: hipL, R: hipR, head: -0.05 }, { head: 0.07, hx: -0.03 }, { L: arm(-0.45, -0.1, 0.9, "fist"), R: arm(0.45, -0.1, -0.9, "fist"), lean: -0.03, nod: -0.06 }];
const LISTEN: G[] = [{ head: 0.06, nod: 0.06, hx: 0.03 }, { head: -0.07, lean: -0.04, hx: -0.04 }, { nod: 0.16, hy: 0.03 }, { lean: 0.04, head: 0.03, hx: 0.05, brow: 0.05 }];

const size = (p: Pose, q: Pose) => Math.max(...[p.hip, p.L.to, p.R.to, p.LL.to, p.RL.to].map((v, i) => { const w = [q.hip, q.L.to, q.R.to, q.LL.to, q.RL.to][i]; return Math.hypot(v[0] - w[0], v[1] - w[1]); }), Math.abs(p.yaw - q.yaw), Math.abs(p.lean - q.lean));
/** 1 = its shot leaves this character still, 0 = the shot is moving it */
const quiet = (a: ActorSpec, near: (d: number) => ActorSpec[]) => {
  let n = 0; for (const c of [-4, -2, 0, 2, 4]) { const p = near(c - 4).find((q) => q.key === a.key), q = near(c + 4).find((x) => x.key === a.key); if (!p || !q) continue; n += 1 - clamp((size(p.pose, q.pose) + Math.hypot(p.pos[0] - q.pos[0], p.pos[1] - q.pos[1]) + Math.abs((p.roll ?? 0) - (q.roll ?? 0))) * 9); } return n / 5;
};
const freeArm = (q: Arm, held: unknown) => !held && q.hand === "relax" && !q.len && !q.front && q.to[1] > -0.2;
const put = (P: Pose, g: G, k: number, fL: boolean, fR: boolean, seated: boolean): Pose => {
  const hx = seated ? 0 : (g.hx ?? 0) * k, hy = seated ? 0 : (g.hy ?? 0) * k, pin = (q: Arm): Arm => ({ ...q, to: [q.to[0] - hx, q.to[1] - hy] });
  const L = fL ? (k > 0.5 && g.L ? g.L : P.L) : pin(P.L), R = fR ? (k > 0.5 && g.R ? g.R : P.R) : pin(P.R);
  return { ...P, L, R, hip: [P.hip[0] + hx, P.hip[1] + hy], lean: P.lean + (g.lean ?? 0) * k, head: P.head + (g.head ?? 0) * k, nod: P.nod + (g.nod ?? 0) * k };
};

export const act = (actors: ActorSpec[], f: number, a0: number, b0: number, shot: number, speaking: string[] | undefined, narrated: boolean, near: (d: number) => ActorSpec[]): ActorSpec[] => {
  const speaker = actors.find((a) => speaking?.includes(a.key));
  return actors.map((a, j) => {
    if (a.face.open < 0.1 && !a.face.happy) return a; // asleep
    const w = quiet(a, near); if (w < 0.02) return a;
    const touching = a.noBlob || actors.some((q) => q !== a && q.noBlob && Math.hypot(q.pos[0] - a.pos[0], q.pos[1] - a.pos[1]) < 0.9), seated = a.pose.hip[1] > -0.84;
    const stern = a.key === "birdie" || a.key === "bpj", talk = a === speaker, crowd = actors.length > 6, sd = shot * 7 + j * 13 + a.key.length;
    const set = stern ? STERN : talk ? TALK : speaker || crowd ? LISTEN : narrated && (a.key[0] === "h") ? CALMG : LISTEN, late = talk || narrated ? Math.floor(rnd(sd, 5) * (crowd ? 9 : 3)) : 5;
    const B = [a0 + 3, ...BEATS.filter((q) => q > a0 + 16 && q < b0 - 12)].filter((_, i) => talk || i === 0 || !crowd || i % 2 === j % 2).map((q) => q + late);
    let i = -1; while (i + 1 < B.length && B[i + 1] <= f) i++;
    const pick = (n: number): G => (n < 0 ? {} : set[(Math.floor(rnd(sd, 1) * set.length) + n * (set.length > 4 ? 5 : 3)) % set.length]);
    const k = touching ? 0.5 : 1, fL = !touching && freeArm(a.pose.L, a.extra?.heldL), fR = !touching && freeArm(a.pose.R, a.extra?.heldR), body = (g: G): Pose => put(a.pose, touching ? { head: g.head, nod: g.nod } : g, touching ? k : 1, fL, fR, seated);
    const t = i < 0 ? 99 : f - B[i], n = talk ? 8 : 9, next = i + 1 < B.length ? B[i + 1] - f : 99, u = backOut(clamp((t + 1) / n), talk ? 1.5 : 1.2);
    let p = t + 1 >= n ? body(pick(i)) : mixPose(body(pick(i - 1)), body(pick(i)), u);
    if (!touching && !seated) { // crouch a little before the move, stretch through it, settle
      const up = t < 14 ? Math.sin((t / 5) * Math.PI) * Math.exp(-t / 4.5) : 0, pre = next <= 3 ? (4 - next) / 3 : 0, q = (talk ? 1 : 0.6) * (0.045 * up - 0.03 * pre);
      p = { ...p, stretch: p.stretch * (1 + q), hip: [p.hip[0], p.hip[1] + 0.03 * pre * (talk ? 1 : 0.6)] };
    }
    p = { ...p, lean: p.lean + 0.008 * wob(f, 64, rnd(sd, 2)) };
    const g = pick(i), face: Face = { ...a.face }; const s0 = clamp(t / 3);
    if (!stern) { face.bl += (g.brow ?? 0) * s0 * w; face.br += (g.brow ?? 0) * s0 * w; }
    if (Math.abs(a.face.lx) < 0.15) { if (speaker && !talk) face.lx += Math.sign(speaker.pos[0] - a.pos[0]) * 0.55 * w; else if (i > 0 && t < 22 && i % 2) face.lx += (rnd(sd, i) > 0.5 ? 0.5 : -0.5) * clamp(t / 2) * clamp((22 - t) / 2) * w; }
    return { ...a, pose: w > 0.99 ? p : mixPose(a.pose, p, w), face, extra: { ...a.extra, hairLag: (a.extra?.hairLag ?? 0) + (t < 20 ? 0.5 * Math.sin(t * 0.7) * Math.exp(-t / 6) * (g.head ? Math.sign(g.head) : 1) * w : 0) } };
  });
};

/** shots where a glide would start behind something */
const LOCK = new Set([32, 52, 80, 204, 217, 275, 279]);
/** A glide on shots whose camera stands still. It starts wide or to one side and arrives at the designed framing, so nothing is ever cropped. */
export const glide = (c: Cam, t: number, d: number, shot: number, near: (d: number) => Cam): Cam => {
  const q = near(-4), r = near(4), dist = Math.hypot(...[0, 1, 2].map((i) => c.pos[i] - c.look[i])) || 1, mv = [0, 1, 2].reduce((n, i) => n + Math.abs(q.pos[i] - r.pos[i]) + Math.abs(q.look[i] - r.look[i]), 0) / dist;
  const w = 1 - clamp(mv * 25); if (w <= 0 || LOCK.has(shot) || dist > 11) return c;
  const u = clamp(t / Math.max(1, d)), v = 1 - u * (1.35 - 0.35 * u), kind = shot % 4, dir = shot % 8 < 4 ? 1 : -1; // fast at first, still gliding at the cut
  const back = (kind === 0 ? 0.15 : kind === 2 ? 0.11 : 0.05) * v * w, yaw = (kind === 1 ? 0.15 : kind === 3 ? 0.1 : 0.03) * v * w * dir, up = (kind === 3 ? 0.07 : 0) * v * w * dist;
  const x = c.pos[0] - c.look[0], z = c.pos[2] - c.look[2], k = 1 + back, cs = Math.cos(yaw), sn = Math.sin(yaw);
  return { ...c, pos: [c.look[0] + (x * cs + z * sn) * k, c.look[1] + (c.pos[1] - c.look[1]) * k + up, c.look[2] + (z * cs - x * sn) * k] };
};
