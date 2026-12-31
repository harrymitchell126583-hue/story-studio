// The whole cast is one rig drawn on a canvas in head units: origin on the ground between the feet, y down (up is negative).
// The head is a sphere seen from any yaw, so front, 3/4, side and back views come from one set of drawings.
import { Pen, INK, OL } from "../core/pen";
import { clamp, lerp, dark, light, mixc, type V2 } from "../core/util";

export const WHITE = "#ffffff", LAV = "#e9e4f8", LAV2 = "#cfc6ee";
const R = 0.5;

// ---------- face ----------
export type Face = {
  open: number;      // lid opening: 0 shut, .5 default half-closed, 1 wide
  lx: number; ly: number; // look, -1..1
  bl: number; br: number; // brow height (up +), left and right on screen
  al: number; ar: number; // brow angle, + = inner end down (angry), - = worried
  arch: number;      // brow curve
  mc: number;        // mouth curve, + smile
  mw: number;        // mouth width factor
  mo: number;        // mouth opening 0..1
  mx: number;        // mouth side shift
  happy: number;     // 1 = upturned closed-arc eyes
  ring: number;      // 1 = shocked white ring eyes
  blush: number; sweat: number;
};
const base: Face = { open: 0.5, lx: 0, ly: 0, bl: 0, br: 0.02, al: 0, ar: 0, arch: 0.2, mc: 0, mw: 0.8, mo: 0, mx: 0, happy: 0, ring: 0, blush: 0, sweat: 0 };
const F = (o: Partial<Face>): Face => ({ ...base, ...o });
export const FACES = {
  unimpressed: F({}),
  smug: F({ br: 0.075, ar: -0.12, arch: 0.55, mc: 0.75, mx: 0.05, mw: 1, open: 0.45 }),
  shocked: F({ ring: 1, open: 1, bl: 0.12, br: 0.12, arch: 0.8, mo: 0.75, mw: 0.7 }),
  happy: F({ open: 0.85, bl: 0.05, br: 0.05, arch: 0.7, mc: 1, mw: 1.15, blush: 0.6 }),
  worried: F({ open: 0.85, al: -0.42, ar: -0.42, bl: 0.03, br: 0.03, mc: -0.45, mw: 0.9, sweat: 1 }),
  focused: F({ open: 0.36, al: 0.26, ar: 0.26, bl: -0.035, br: -0.035, mc: -0.12, mw: 0.7 }),
  embarrassed: F({ open: 0.55, lx: 0.8, al: -0.3, ar: -0.3, mc: 0.35, mw: 0.9, blush: 1, sweat: 1 }),
  angry: F({ open: 0.55, al: 0.48, ar: 0.48, bl: -0.05, br: -0.05, mc: -0.9, mw: 0.95 }),
  laughing: F({ happy: 1, bl: 0.07, br: 0.07, arch: 0.8, mo: 0.9, mc: 1, mw: 1.5, blush: 0.5 }),
  closed: F({ open: 0, mc: 0.12 }),
  worriedSmile: F({ open: 0.8, al: -0.4, ar: -0.4, bl: 0.02, br: 0.04, mc: 0.8, mw: 1.25, sweat: 1 }),
  calm: F({ open: 0.42, bl: 0, br: 0, arch: 0.4, mc: 0.55, mw: 0.9 }),
  tinySmile: F({ open: 0.9, al: -0.34, ar: -0.34, bl: 0.07, br: 0.07, arch: 0.4, mc: 0.5, mw: 0.62, sweat: 1 }),
};
export type FaceName = keyof typeof FACES;
export const mixFace = (a: Face, b: Face, t: number): Face => { const o = {} as Face; (Object.keys(base) as (keyof Face)[]).forEach((k) => (o[k] = lerp(a[k], b[k], t))); return o; };

// ---------- pose ----------
export type HandPose = "open" | "fist" | "point" | "grab" | "hold" | "relax";
export type Arm = { to: V2; bend: number; hand: HandPose; ha?: number; front?: boolean; flip?: boolean };
export type Leg = { to: V2; bend: number; toe?: number };
export type Pose = {
  hip: V2; lean: number; head: number; nod: number; yaw: number; headYaw: number;
  L: Arm; R: Arm; LL: Leg; RL: Leg; breathe: number; stretch: number;
};
/** L / R are the screen's left and right in the front view. Hand targets are relative to the hip centre. */
export const STAND: Pose = {
  hip: [0, -0.94], lean: 0, head: 0, nod: 0, yaw: 0, headYaw: 0, breathe: 0, stretch: 1,
  L: { to: [-0.56, -0.08], bend: 1, hand: "relax" }, R: { to: [0.56, -0.08], bend: -1, hand: "relax" },
  LL: { to: [-0.19, 0], bend: 1 }, RL: { to: [0.19, 0], bend: -1 },
};
const mixArm = (a: Arm, b: Arm, t: number): Arm => ({ ...(t < 0.5 ? a : b), to: [lerp(a.to[0], b.to[0], t), lerp(a.to[1], b.to[1], t)], bend: lerp(a.bend, b.bend, t), ha: a.ha === undefined && b.ha === undefined ? undefined : lerp(a.ha ?? 0, b.ha ?? 0, t) });
const mixLeg = (a: Leg, b: Leg, t: number): Leg => ({ to: [lerp(a.to[0], b.to[0], t), lerp(a.to[1], b.to[1], t)], bend: lerp(a.bend, b.bend, t), toe: lerp(a.toe ?? 0, b.toe ?? 0, t) });
export const mixPose = (a: Pose, b: Pose, t: number): Pose => ({
  hip: [lerp(a.hip[0], b.hip[0], t), lerp(a.hip[1], b.hip[1], t)], lean: lerp(a.lean, b.lean, t), head: lerp(a.head, b.head, t), nod: lerp(a.nod, b.nod, t),
  yaw: lerp(a.yaw, b.yaw, t), headYaw: lerp(a.headYaw, b.headYaw, t), breathe: lerp(a.breathe, b.breathe, t), stretch: lerp(a.stretch, b.stretch, t),
  L: mixArm(a.L, b.L, t), R: mixArm(a.R, b.R, t), LL: mixLeg(a.LL, b.LL, t), RL: mixLeg(a.RL, b.RL, t),
});
export const pose = (o: Partial<Pose>): Pose => ({ ...STAND, ...o });

// ---------- outfit ----------
export type Hair = "cowlick" | "curlybob" | "dad" | "bun" | "cap" | "pony" | "puffs" | "bowl" | "spiky" | "long" | "bald" | "curls" | "short";
export type Top = "hoodie" | "cardigan" | "polo" | "blazer" | "track" | "tee" | "stripe" | "shirt" | "vest";
export type Outfit = {
  name: string; hair: Hair; hairCol: string; top: Top; topCol: string; accent?: string; pants: string; shoes: string; skirt?: string;
  glasses?: "square" | "round"; glassCol?: string; pearls?: boolean; whistle?: boolean; moustache?: string; beard?: string; earring?: string; lash?: boolean; bow?: string;
  tall?: number; wrinkles?: boolean; bag?: string;
};
export type Extra = {
  /** trouser cuffs: 0 = at the ankle, 1 = at the knee */
  cuffUp?: number;
  heldL?: (p: Pen) => void; heldR?: (p: Pen) => void; // drawn between palm and fingers, hand space (+x = fingers)
  glint?: number;  // 0..1 light sweep over the glasses
  hairLag?: number; // follow-through of cowlick, ponytail, strings
  overHead?: (p: Pen) => void; // drawn in head space, on top
  noLegs?: boolean; clothShift?: number;
};

const ik = (a: V2, b: V2, l1: number, l2: number, bend: number): [V2, V2] => {
  let dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1e-4;
  const max = (l1 + l2) * 0.995;
  if (d > max) { dx *= max / d; dy *= max / d; d = max; }
  const k = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - k * k)) * clamp(bend, -1, 1);
  const ux = dx / d, uy = dy / d;
  return [[a[0] + ux * k - uy * h, a[1] + uy * k + ux * h], [a[0] + dx, a[1] + dy]];
};

// ---------- hand: wrist at 0,0, fingers toward +x ----------
export const drawHand = (p: Pen, kind: HandPose, flip: boolean, held0?: (p: Pen) => void, k = 1) => {
  const held = held0 && ((q: Pen) => { const o = q.ol; held0(q); q.ol = o; });
  p.at(0, 0, 0, () => {
    const finger = (x0: number, y0: number, x1: number, y1: number, w = 0.085) => p.limb([[x0, y0], [x1, y1]], w, WHITE);
    const palm = (w = 0.24, h = 0.25) => { p.rr(-0.05, -h / 2, w, h, 0.095, WHITE); };
    const knuckle = (x: number, y: number) => p.line([[x, y - 0.022], [x + 0.014, y], [x, y + 0.022]], 0.013, INK, true);
    if (kind === "open") {
      held?.(p);
      [[-0.092, -0.17], [-0.034, -0.05], [0.028, 0.05], [0.086, 0.15]].forEach(([y, s], i) => finger(0.12, y, 0.12 + [0.15, 0.19, 0.185, 0.14][i], y + s * 0.42));
      p.limb([[0.02, -0.1], [0.09, -0.21]], 0.085, WHITE);
      palm();
      p.line([[0.05, -0.015], [0.1, 0.035], [0.105, 0.085]], 0.012, INK, true);
    } else if (kind === "point") {
      held?.(p);
      finger(0.08, -0.07, 0.36, -0.075, 0.09); palm(0.22, 0.25);
      [-0.0, 0.065, 0.12].forEach((y) => { finger(0.1, y - 0.01, 0.17, y - 0.01, 0.075); });
      p.limb([[0.03, 0.0], [0.13, -0.035]], 0.075, WHITE); knuckle(0.24, -0.075);
    } else if (kind === "relax") {
      held?.(p);
      [-0.085, -0.028, 0.03, 0.082].forEach((y, i) => finger(0.1, y, 0.1 + [0.12, 0.15, 0.145, 0.11][i], y * 0.8 + 0.015, 0.08));
      palm(0.2, 0.235); p.limb([[0.03, -0.085], [0.14, -0.115]], 0.078, WHITE); knuckle(0.17, -0.02); knuckle(0.17, 0.035);
    } else if (kind === "fist") {
      held?.(p);
      p.rr(-0.06, -0.15, 0.3, 0.3, 0.12, WHITE);
      [-0.105, -0.036, 0.034, 0.104].forEach((y, i) => p.rr([0.105, 0.12, 0.118, 0.1][i], y - 0.041, 0.135, 0.082, 0.04, WHITE));
      p.limb([[0.0, -0.085], [0.085, -0.005], [0.12, 0.035]], 0.085, WHITE);
    } else { // grab / hold: palm behind the object, fingers wrapped in front
      palm(0.24, 0.26);
      held?.(p);
      const n = kind === "grab" ? [-0.095, -0.03, 0.036, 0.1] : [-0.06, 0.005, 0.07];
      n.forEach((y) => { finger(0.2, y, 0.08, y + 0.012, 0.08); });
      p.limb([[0.0, -0.1], [0.12, -0.13]], 0.08, WHITE);
      knuckle(0.17, n[1]); knuckle(0.17, n[2]);
    }
  }, k, flip ? -k : k);
};

// ---------- head sphere helpers ----------
const proj = (lon: number, y: number, yaw: number, r = R): { x: number; z: number; c: number } => {
  const rr = Math.sqrt(Math.max(0, r * r - y * y)), a = lon + yaw;
  return { x: rr * Math.sin(a), z: rr * Math.cos(a), c: Math.cos(a) };
};
/** hair cap: everything above a hairline e(longitude), correct for any yaw */
const cap = (yaw: number, r: number, hl: (lon: number) => number, wave = 0, n = 44): V2[] => {
  const pts: V2[] = [];
  const line: V2[] = [];
  for (let i = 0; i <= n; i++) {
    const s = -1 + (2 * i) / n;
    const lon = Math.asin(clamp(s, -1, 1)) - yaw;
    const w = Math.atan2(Math.sin(lon), Math.cos(lon));
    const y = hl(w) + (wave ? wave * Math.sin(w * 11) : 0);
    line.push([s * Math.sqrt(Math.max(0, r * r - y * y)), Math.max(y, -r)]);
  }
  const a0 = Math.atan2(line[n][1], line[n][0]), a1 = Math.atan2(line[0][1], line[0][0]);
  let span = a1 - a0; while (span > 0) span -= Math.PI * 2; while (span < -Math.PI * 2) span += Math.PI * 2;
  for (let i = 1; i < 40; i++) { const a = a0 + (span * i) / 40; pts.push([r * Math.cos(a), r * Math.sin(a)]); }
  return [...line, ...pts];
};
const strands = (p: Pen, pts: V2[], col: string, yaw: number, n = 7, y1 = 0) => p.clip(() => p.trace(pts), () => {
  for (let i = 0; i < n; i++) { const lon = -1.3 + (2.6 * i) / (n - 1), a = proj(lon, -0.46, yaw, 0.53), b = proj(lon, y1 - 0.12, yaw, 0.54); if (a.c > -0.1) p.line([[a.x * 0.5, -0.5], [a.x, -0.4], [b.x, y1 - 0.1]], 0.012, col, true); }
});
const facey = (hi: number, lo: number, w0 = 0.9, w1 = 1.35) => (lon: number) => { const t = clamp((Math.abs(lon) - w0) / (w1 - w0)); return lerp(hi, lo, t * t * (3 - 2 * t)); };

const hairBack = (p: Pen, o: Outfit, yaw: number, lag: number) => {
  const c = o.hairCol, d = dark(c, 0.3);
  if (o.hair === "long") { p.blob([[-0.56, -0.2], [-0.6, 0.25], [-0.54, 0.72 + lag * 0.05], [-0.2, 0.68], [0.2, 0.68], [0.54, 0.72 - lag * 0.05], [0.6, 0.25], [0.56, -0.2], [0, -0.55]], d); }
  if (o.hair === "curlybob") cloud(p, Array.from({ length: 11 }, (_, i) => { const a = -0.55 + (i / 10) * (Math.PI + 1.1); return [Math.cos(a) * -0.52, -Math.sin(a) * 0.5 + 0.02] as V2; }), 0.16, d);
  if (o.hair === "curls") cloud(p, Array.from({ length: 10 }, (_, i) => { const a = -0.15 + (i / 9) * (Math.PI + 0.3); return [-Math.cos(a) * 0.53, -Math.sin(a) * 0.54] as V2; }), 0.17, d);
  if (o.hair === "bun") { const q = proj(Math.PI, -0.42, yaw, 0.6); if (q.c < 0.2) bun(p, c, q.x * 0.6, -0.6 + lag * 0.02); }
  if (o.hair === "pony") { const q = proj(Math.PI, -0.18, yaw, 0.62); if (q.c < 0.3) pony(p, o, (Math.abs(q.x) < 0.2 ? 0.42 : q.x * 0.9), -0.24, lag); }
  if (o.hair === "puffs") for (const s of [-1, 1]) { const q = proj(s * 1.75, -0.36, yaw, 0.66); if (q.c < 0) puff(p, c, q.x * 1.02, -0.42); }
};
/** many circles with one shared outline */
const cloud = (p: Pen, c: V2[], r: number, col: string, hi?: string) => {
  c.forEach(([x, y]) => p.ell(x, y, r, r, INK, OL)); c.forEach(([x, y]) => p.ell(x, y, r - OL / 2, r - OL / 2, col, 0));
  if (hi) c.forEach(([x, y], i) => { if (i % 2 === 0) p.line([[x - r * 0.45, y + r * 0.1], [x - r * 0.1, y - r * 0.45], [x + r * 0.4, y - r * 0.1], [x + r * 0.05, y + r * 0.25]], 0.014, hi, true); });
};
/** ring of hair round a bald crown: only longitudes past `from` */
const fringe = (p: Pen, yaw: number, col: string, from: number, y0: number, y1: number) => {
  const r = 0.515, runs: V2[][] = []; let cur: V2[] = [];
  for (let i = 0; i <= 80; i++) { const s = -1 + i / 40, l = Math.asin(clamp(s, -1, 1)) - yaw, w = Math.abs(Math.atan2(Math.sin(l), Math.cos(l))); if (w > from) cur.push([s, w]); else if (cur.length) { runs.push(cur); cur = []; } }
  if (cur.length) runs.push(cur);
  for (const q of runs) if (q.length > 1) { const X = (s: number, y: number) => s * Math.sqrt(Math.max(0, r * r - y * y)), top = (w: number) => lerp(y0, -0.5, clamp((w - 1.5) / 0.9)), bot = (w: number) => lerp(y1 - 0.12, y1, clamp((w - from) / 0.3));
    const pts: V2[] = [...q.map(([s, w]) => [X(s, top(w)), top(w)] as V2), ...q.slice().reverse().map(([s, w]) => [X(s, bot(w)), bot(w)] as V2)]; p.poly(pts, col); }
};
const bun = (p: Pen, c: string, x: number, y: number) => { p.ell(x, y, 0.21, 0.19, c); p.line([[x - 0.1, y + 0.02], [x - 0.02, y - 0.09], [x + 0.1, y - 0.02], [x + 0.02, y + 0.07]], 0.014, light(c, 0.28), true); };
const puff = (p: Pen, c: string, x: number, y: number) => { cloud(p, Array.from({ length: 7 }, (_, i) => [x + Math.cos(i * 0.9) * 0.1, y + Math.sin(i * 0.9) * 0.1] as V2), 0.1, c); p.ell(x, y, 0.12, 0.12, c, 0); p.line([[x - 0.06, y], [x, y - 0.06], [x + 0.06, y]], 0.014, light(c, 0.25), true); };
const pony = (p: Pen, o: Outfit, x: number, y: number, lag: number) => { const s = Math.sign(x) || 1; p.blob([[x, y - 0.08], [x + s * 0.24, y + 0.02], [x + s * (0.32 + lag * 0.06), y + 0.34], [x + s * (0.2 + lag * 0.09), y + 0.56], [x + s * 0.12, y + 0.3], [x, y + 0.1]], o.hairCol); p.ell(x + s * 0.03, y, 0.06, 0.085, o.bow ?? "#ff5fa2"); };

const hairFront = (p: Pen, o: Outfit, yaw: number, lag: number) => {
  const c = o.hairCol, hi = light(c, 0.22);
  switch (o.hair) {
    case "cowlick": {
      const q = proj(0.0, -0.47, yaw, 0.5), x = q.x * 0.9;
      // three thick strands: middle tallest, all rooted on the crown
      const S = (dx: number, tipx: number, tipy: number, w: number) => p.blob([[x + dx - w, -0.462], [x + dx - w * 0.55 + tipx * 0.35, -0.6 + tipy * 0.3], [x + dx + tipx + lag * 0.06, -0.62 + tipy], [x + dx + w * 0.7 + tipx * 0.45, -0.58 + tipy * 0.25], [x + dx + w, -0.462]], c);
      S(-0.1, -0.13, 0.02, 0.05); S(0.1, 0.2, 0.0, 0.052); S(0.0, 0.07, -0.13, 0.062);
      p.line([[x - 0.01, -0.52], [x + 0.03, -0.63]], 0.014, "#6b52c8");
      p.g.beginPath(); p.g.ellipse(x, -0.452, 0.17, 0.035, 0, Math.PI, 0); p.fs(c, 0);
      break;
    }
    case "curlybob": {
      const C: V2[] = [];
      for (let i = 0; i < 20; i++) { const lon = -Math.PI + (i / 20) * Math.PI * 2, e = facey(-0.38, 0.16, 0.75, 1.2)(lon), q = proj(lon, e, yaw, 0.55); if (q.c > -0.1) C.push([q.x, e]); }
      for (let i = 0; i < 7; i++) { const a = Math.PI * (1.1 + (i / 6) * 0.8); C.push([Math.cos(a) * 0.47, Math.sin(a) * 0.47]); }
      const h = cap(yaw, 0.52, facey(-0.38, 0.14, 0.75, 1.25)); C.forEach(([x, y]) => p.ell(x, y, 0.125, 0.125, INK, OL)); p.trace(h); p.fs(c, 0); C.forEach(([x, y]) => p.ell(x, y, 0.112, 0.112, c, 0));
      C.forEach(([x, y], i) => { if (i % 2 === 0) p.line([[x - 0.055, y + 0.02], [x - 0.01, y - 0.06], [x + 0.055, y - 0.01], [x + 0.005, y + 0.035]], 0.015, dark(c, 0.32), true); });
      break;
    }
    case "dad": {
      fringe(p, yaw, c, 1.0, -0.26, 0.1);
      const q = proj(-0.55, -0.4, yaw, 0.5).x, e = proj(0.95, -0.3, yaw, 0.52).x;
      for (let i = 0; i < 4; i++) p.line([[q, -0.42 - i * 0.012], [lerp(q, e, 0.5), -0.5 - i * 0.022], [e, -0.3 - i * 0.05]], 0.036, c, true);
      break;
    }
    case "bun": { const h = cap(yaw, 0.525, (l) => (Math.abs(l) < 1.3 ? -0.2 - 0.13 * Math.cos(l * 1.2 - 0.5) : 0.18)); p.trace(h); p.fs(c); strands(p, h, hi, yaw, 6, -0.15); const q = proj(Math.PI, -0.42, yaw, 0.6); if (q.c >= 0.2) bun(p, c, q.x * 0.6, -0.46); break; }
    case "cap": {
      const hair = cap(yaw, 0.51, facey(-0.24, 0.1, 0.95, 1.3)); p.trace(hair); p.fs(c);
      const col = o.accent ?? "#e5322d", h = cap(yaw, 0.545, () => -0.2); p.trace(h); p.fs(col);
      p.clip(() => p.trace(h), () => { p.ell(-0.1, -0.62, 0.5, 0.5, null, 0.02, 0, 0, 7, dark(col, 0.25)); for (const l of [-0.75, 0.75]) { const a = proj(l, -0.3, yaw, 0.55); if (a.c > 0) p.line([[a.x * 0.35, -0.55], [a.x, -0.2]], 0.014, dark(col, 0.3)); } });
      p.ell(0, -0.545, 0.045, 0.026, dark(col, 0.2));
      const b = Math.sin(yaw), cc = Math.cos(yaw);
      if (cc > -0.2) p.blob([[-0.44 * Math.max(cc, 0.3) + b * 0.2, -0.24], [b * 0.55, -0.3], [0.44 * Math.max(cc, 0.3) + b * 0.42, -0.24], [0.36 * Math.max(cc, 0.3) + b * 0.62, -0.165], [b * 0.6, -0.15], [-0.36 * Math.max(cc, 0.3) + b * 0.3, -0.165]], dark(col, 0.16));
      break;
    }
    case "pony": { const h = cap(yaw, 0.53, (l) => (Math.abs(l) < 1.2 ? -0.24 - 0.1 * Math.cos(l * 1.6 + 0.6) : 0.1)); p.trace(h); p.fs(c); strands(p, h, hi, yaw, 7, -0.1); const q = proj(Math.PI, -0.18, yaw, 0.62); if (q.c >= 0.3) pony(p, o, q.x * 0.6 + 0.01, -0.2, lag); break; }
    case "puffs": { const h = cap(yaw, 0.52, facey(-0.3, 0.08, 0.85, 1.3)); p.trace(h); p.fs(c); p.clip(() => p.trace(h), () => { const a = proj(0, -0.4, yaw, 0.52); p.line([[a.x, -0.3], [a.x * 0.6, -0.54]], 0.02, light(c, 0.4)); }); for (const s of [-1, 1]) { const q = proj(s * 1.75, -0.36, yaw, 0.66); if (q.c >= 0) puff(p, c, q.x * 1.02, -0.42); } break; }
    case "bowl": { const h = cap(yaw, 0.545, facey(-0.17, 0.14, 1.0, 1.25)); p.trace(h); p.fs(c); strands(p, h, hi, yaw, 9, 0); break; }
    case "spiky": {
      const e = facey(-0.24, 0.05, 0.9, 1.3), h = cap(yaw, 0.51, e); const sp: V2[] = [];
      for (let i = 0; i <= 14; i++) { const a = Math.PI * (1.15 + (i / 14) * 0.7); const r = i % 2 ? 0.68 : 0.51; sp.push([Math.cos(a + 0.05) * r, Math.sin(a + 0.05) * r]); }
      p.poly(sp, c); p.trace(h); p.fs(c, 0); p.line(h.slice(0, 45), OL);
      p.line([[-0.2, -0.5], [-0.24, -0.38]], 0.014, hi); p.line([[0.1, -0.53], [0.11, -0.4]], 0.014, hi); break;
    }
    case "long": { const h = cap(yaw, 0.545, (l) => (Math.abs(l) < 1.15 ? -0.2 - 0.14 * Math.cos(l * 1.4 - 0.7) : 0.42)); p.trace(h); p.fs(c); strands(p, h, hi, yaw, 7, 0.1); break; }
    case "curls": { const C: V2[] = []; for (let i = 0; i < 9; i++) { const lon = -1.35 + (i / 8) * 2.7, y = -0.33 + 0.09 * Math.abs(lon), q = proj(lon, y, yaw, 0.54); if (q.c > 0) C.push([q.x, y]); } for (let i = 0; i < 6; i++) { const a = Math.PI * (1.15 + i * 0.14); C.push([Math.cos(a) * 0.46, Math.sin(a) * 0.46]); } const h = cap(yaw, 0.52, facey(-0.3, 0.05, 0.85, 1.3)); C.forEach(([x, y]) => p.ell(x, y, 0.115, 0.115, INK, OL)); p.trace(h); p.fs(c, 0); C.forEach(([x, y]) => p.ell(x, y, 0.102, 0.102, c, 0)); C.forEach(([x, y], i) => { if (i % 2) p.line([[x - 0.05, y + 0.02], [x, y - 0.05], [x + 0.05, y]], 0.015, hi, true); }); break; }
    case "short": { const h = cap(yaw, 0.525, (l) => (Math.abs(l) < 1.1 ? -0.3 + 0.05 * Math.sin(l * 3) : 0.02)); p.trace(h); p.fs(c); strands(p, h, hi, yaw, 6, -0.2); break; }
    case "bald": { fringe(p, yaw, c, 1.1, -0.14, 0.16); p.line([[-0.22, -0.36], [-0.12, -0.42]], 0.02, LAV2); break; }
  }
};

/** a true 90 degree turn would hide both eyes on the rim, so profiles stop at about 60 degrees of face turn */
const faceYaw = (y: number) => { const a = Math.atan2(Math.sin(y), Math.cos(y)), h = Math.PI / 2, m = Math.abs(a); return Math.sign(a) * (m <= h ? m * 0.67 : 0.67 * h + ((m - h) / h) * (Math.PI - 0.67 * h)); };
export const drawHead = (p: Pen, o: Outfit, f: Face, yaw0: number, nod: number, x: Extra, lit = 1) => {
  const yaw = faceYaw(yaw0);
  const g = p.g, lag = x.hairLag ?? 0, cy = Math.cos(yaw);
  hairBack(p, o, yaw, lag);
  // skull with a soft lavender edge on the shade side
  const circle = () => { g.beginPath(); g.arc(0, 0, R, 0, Math.PI * 2); };
  circle(); p.fs(LAV, 0);
  p.clip(circle, () => {
    const gr = g.createRadialGradient(lit * 0.1, -0.09, 0.38, lit * 0.1, -0.09, 0.6); gr.addColorStop(0, WHITE); gr.addColorStop(0.42, WHITE); gr.addColorStop(0.62, LAV); gr.addColorStop(1, LAV2);
    circle(); g.fillStyle = gr; g.fill();
  });
  circle(); p.fs(null);
  const eyeY = -0.03 - nod * 0.17, lonE = 0.379; // asin(.185/.5)
  if (cy > -0.35) p.clip(circle, () => {
    const inkW = 0.05;
    for (const s of [-1, 1]) {
      const q = proj(s * lonE, eyeY, yaw); if (q.c < 0.2) continue;
      const w = clamp(q.c * 1.08, 0.3, 1), X = q.x, B = s < 0 ? f.bl : f.br, A = (s < 0 ? f.al : f.ar);
      if (f.blush > 0.02) { g.globalAlpha = 0.5 * f.blush; p.ell(X + s * 0.05, eyeY + 0.15, 0.075 * w, 0.035, "#ff9db8", 0); g.globalAlpha = 1; }
      // eye
      if (f.ring > 0.5) {
        p.ell(X, eyeY, 0.112 * w, 0.125, WHITE, 0.028); p.ell(X + f.lx * 0.05, eyeY + f.ly * 0.05, 0.038 * w, 0.045, INK, 0); p.ell(X + f.lx * 0.05 + 0.014, eyeY + f.ly * 0.05 - 0.016, 0.012, 0.012, WHITE, 0);
      } else if (f.happy > 0.5) {
        p.line([[X - 0.1 * w, eyeY + 0.025], [X, eyeY - 0.055], [X + 0.1 * w, eyeY + 0.025]], inkW, INK, true);
      } else {
        const o1 = clamp(f.open, 0, 1.2), up = Math.max(0, o1 - 0.5) * 0.12 + Math.max(0, -f.ly) * 0.03, lidY = eyeY - up;
        const px = X + f.lx * 0.062 * w, ph = 0.19 * o1 + 0.012, pw = 0.085 * w;
        if (o1 > 0.08) p.clip(() => { g.beginPath(); g.rect(X - 0.17, lidY, 0.34, 0.4); }, () => {
          const cyp = lidY + (o1 <= 0.55 ? 0 : (o1 - 0.55) * 0.13) + f.ly * 0.035;
          p.ell(px, cyp, pw, Math.max(0.02, lidY + ph - cyp + f.ly * 0.02), INK, 0);
          p.ell(px, cyp + ph * 0.62, pw * 0.62, ph * 0.22, "#5a3fb4", 0);
          p.ell(px - 0.026 * w, lidY + 0.045 + (o1 > 0.7 ? 0.012 : 0), 0.019 * w, 0.019, WHITE, 0);
        });
        const droop = o1 < 0.08 ? 0.02 : 0;
        p.line([[X - 0.1 * w, lidY + droop * 0.3], [X, lidY + droop * 1.3 - (o1 > 0.7 ? 0.012 : 0)], [X + 0.1 * w, lidY + droop * 0.3]], inkW, INK, true);
        if (o.lash) p.line([[X + s * 0.1 * w, lidY], [X + s * 0.145 * w, lidY - 0.035]], 0.024);
      }
      // brow
      const by = eyeY - 0.165 - B - Math.max(0, f.open - 0.55) * 0.05, bw = 0.115 * w;
      const inn = A * 0.14, y0 = by + (s < 0 ? -inn : inn) , y1 = by + (s < 0 ? inn : -inn);
      p.line([[X - bw, y0], [X, by - f.arch * 0.05], [X + bw, y1]], 0.05, INK, true);
      if (o.wrinkles) { p.line([[X + s * 0.125 * w, eyeY + 0.075], [X + s * 0.17 * w, eyeY + 0.1]], 0.011, "#a99bd8"); p.line([[X + s * 0.115 * w, eyeY + 0.105], [X + s * 0.15 * w, eyeY + 0.14]], 0.011, "#a99bd8"); }
    }
    // mouth
    const my = 0.21 - nod * 0.15, q = proj(f.mx * 1.6, my, yaw);
    if (q.c > 0.05) {
      const w = 0.1 * f.mw * clamp(q.c * 1.05, 0.35, 1), X = q.x;
      if (o.beard) { const b = cap(yaw, 0.505, () => 0.1).map(([a, y]) => [a, y] as V2); void b; p.clip(circle, () => { p.blob([[X - 0.36, 0.1], [X - 0.2, 0.12], [X, 0.1], [X + 0.2, 0.12], [X + 0.36, 0.1], [X + 0.3, 0.42], [X, 0.6], [X - 0.3, 0.42]], o.beard!); p.ell(X, my + 0.01, 0.13, 0.075, WHITE, 0); }); }
      if (f.mo > 0.06) {
        const h = 0.13 * f.mo, top = my - h * 0.35 - f.mc * 0.012;
        const pts: V2[] = [[X - w, top - f.mc * 0.018], [X, top + f.mc * 0.012], [X + w, top - f.mc * 0.018], [X + w * 0.72, top + h * 0.75], [X, top + h * 1.12], [X - w * 0.72, top + h * 0.75]];
        p.blob(pts, INK, 0.022);
        p.clip(() => p.spline(pts), () => p.ell(X, top + h * 1.1, w * 0.62, h * 0.4, "#f0688a", 0));
      } else p.line([[X - w, my - f.mc * 0.035 + (f.mx ? 0.006 : 0)], [X - w * 0.4, my + f.mc * 0.02], [X + w * 0.4, my + f.mc * 0.02 - f.mx * 0.1], [X + w, my - f.mc * 0.035 - f.mx * 0.45]], 0.036, INK, true);
      if (o.moustache) { const m = o.moustache, y = my - 0.075; for (const s of [-1, 1]) p.blob([[X, y - 0.035], [X + s * 0.1, y - 0.05], [X + s * 0.2, y + 0.015], [X + s * 0.225, y + 0.065], [X + s * 0.1, y + 0.05], [X, y + 0.03]], m, 0.02); p.line([[X - 0.09, y - 0.005], [X - 0.05, y + 0.02]], 0.011, light(m, 0.25)); p.line([[X + 0.09, y - 0.005], [X + 0.05, y + 0.02]], 0.011, light(m, 0.25)); }
    }
  });
  hairFront(p, o, yaw, lag);
  if (o.glasses && cy > -0.2) {
    const col = o.glassCol ?? "#5a3423", W = 0.165, ey = eyeY + 0.01; let prev: number | null = null;
    for (const s of [-1, 1]) {
      const q = proj(s * 0.41, ey, yaw, 0.53); if (q.c < 0.08) continue; const w = W * clamp(q.c * 1.08, 0.25, 1);
      const shape = () => { g.beginPath(); if (o.glasses === "square") g.roundRect(q.x - w, ey - 0.13, w * 2, 0.27, 0.05); else g.ellipse(q.x, ey, w, 0.15, 0, 0, 7); };
      p.clip(shape, () => { g.globalAlpha = 0.16; g.fillStyle = "#bfe6ff"; g.fillRect(q.x - 1, -1, 2, 2); g.globalAlpha = 0.75;
        const gx = q.x + lerp(-0.5, 0.5, x.glint ?? 0.28); g.fillStyle = WHITE; g.beginPath(); g.moveTo(gx - 0.03, ey + 0.2); g.lineTo(gx + 0.1, ey - 0.2); g.lineTo(gx + 0.16, ey - 0.2); g.lineTo(gx + 0.03, ey + 0.2); g.fill(); g.globalAlpha = 1; });
      shape(); p.fs(null, 0.034, col);
      const edge = q.x + s * w, side = proj(s * 1.35, ey, yaw, 0.52); if (side.c > -0.3) p.line([[edge, ey - 0.04], [side.x, ey - 0.03]], 0.026, col);
      if (prev !== null) p.line([[prev, ey - 0.03], [(prev + q.x - w) / 2, ey - 0.055], [q.x - w, ey - 0.03]], 0.03, col, true); prev = q.x + w;
    }
  }
  if (o.earring) for (const s of [-1, 1]) { const q = proj(s * 1.4, 0.16, yaw, 0.55); if (q.c > -0.1) p.ell(q.x, 0.2, 0.035, 0.035, o.earring, 0.018); }
  if (f.sweat > 0.3 && cy > 0.2) { const sx = proj(1.0, -0.2, yaw, 0.47).x; p.blob([[sx, -0.25], [sx + 0.036, -0.17], [sx, -0.135], [sx - 0.036, -0.17]], "#9fdcff", 0.016); }
  x.overHead?.(p);
};

// ---------- body ----------
const TORSO = 1.08, UA = 0.4, FA = 0.38, TH = 0.385, SH = 0.365, LW = 0.26;
export const HEAD_Y = -TORSO - 0.44;

const shoe = (p: Pen, o: Outfit, x: number, y: number, yaw: number, toe: number) => {
  const s = Math.sin(yaw), front = Math.abs(s) < 0.45, c = o.shoes, sole = "#f6f1ff";
  p.at(x, y, toe, () => {
    if (front) {
      const k = s * 0.08;
      p.rr(-0.15 + k, -0.24, 0.3, 0.2, 0.09, c); p.rr(-0.17 + k * 1.5, -0.13, 0.34, 0.125, 0.06, c); p.ell(k * 1.8, -0.07, 0.09, 0.034, sole, 0.016); p.rr(-0.18 + k * 1.5, -0.052, 0.36, 0.05, 0.022, sole);
      for (const yy of [-0.2, -0.165]) p.line([[-0.06 + k, yy], [0.06 + k, yy]], 0.018, sole);
    } else {
      const d = Math.sign(s);
      p.blob([[-0.13 * d, -0.23], [0.09 * d, -0.23], [0.13 * d, -0.15], [0.28 * d, -0.12], [0.32 * d, -0.04], [-0.14 * d, -0.04]], c);
      p.ell(0.245 * d, -0.08, 0.07, 0.042, sole, 0.016); p.rr(Math.min(-0.15 * d, 0.34 * d), -0.055, 0.49, 0.053, 0.024, sole);
      for (const k of [0, 1]) p.line([[(0.07 + k * 0.05) * d, -0.19 + k * 0.035], [(0.13 + k * 0.045) * d, -0.165 + k * 0.03]], 0.018, sole);
    }
  });
};

const leg = (p: Pen, o: Outfit, hip: V2, L: Leg, yaw: number, cuff: number, far: boolean) => {
  const ank: V2 = [L.to[0], L.to[1] - 0.2], [kn, an] = ik(hip, ank, TH, SH, L.bend * (Math.abs(Math.sin(yaw)) > 0.45 ? 1 : 0.55));
  const col = far ? dark(o.pants, 0.16) : o.pants;
  if (o.skirt || cuff > 0.02) {
    p.limb([hip, kn, an], LW * 0.72, far ? LAV : WHITE);
    p.line([[lerp(kn[0], an[0], 0.66), lerp(kn[1], an[1], 0.66)], [an[0], an[1]]], LW * 0.78 + OL, INK); p.line([[lerp(kn[0], an[0], 0.66), lerp(kn[1], an[1], 0.66)], [an[0], an[1]]], LW * 0.78 - OL, "#fff3df");
    const m = 0.72; p.line([[lerp(kn[0], an[0], m) - 0.085, lerp(kn[1], an[1], m)], [lerp(kn[0], an[0], m) + 0.085, lerp(kn[1], an[1], m)]], 0.03, "#f14a23");
  }
  shoe(p, o, an[0], an[1] + 0.2, yaw, L.toe ?? 0);
  if (!o.skirt) {
    const end: V2 = cuff > 0 ? [lerp(an[0], kn[0], cuff), lerp(an[1], kn[1], cuff)] : an;
    p.g.lineCap = "butt";
    const pts: V2[] = cuff >= 0.98 ? [hip, kn] : [hip, kn, end];
    p.limb(pts, LW, col);
    const a = pts[pts.length - 2], dx = end[0] - a[0], dy = end[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
    p.line([[end[0] + nx * 0.115, end[1] + ny * 0.115], [end[0] - nx * 0.115, end[1] - ny * 0.115]], 0.075 + OL, INK); p.line([[end[0] + nx * 0.115, end[1] + ny * 0.115], [end[0] - nx * 0.115, end[1] - ny * 0.115]], 0.075 - OL, light(col, 0.14));
    p.line([[lerp(hip[0], kn[0], 0.3) + 0.07, lerp(hip[1], kn[1], 0.3)], [lerp(hip[0], kn[0], 0.95) + 0.07, lerp(hip[1], kn[1], 0.95)]], 0.016, dark(col, 0.3));
  }
};

const arm = (p: Pen, o: Outfit, sh: V2, A: Arm, hipv: V2, held: ((p: Pen) => void) | undefined, far: boolean) => {
  const tgt: V2 = [hipv[0] + A.to[0], hipv[1] + A.to[1]], [el, wr] = ik(sh, tgt, UA, FA, A.bend);
  const base = o.top === "polo" || o.top === "tee" || o.top === "stripe" || o.top === "vest", col0 = o.top === "vest" ? o.accent! : o.topCol, col = far ? dark(col0, 0.14) : col0, sk = far ? LAV : WHITE;
  const ang = A.ha ?? Math.atan2(wr[1] - el[1], wr[0] - el[0]);
  const hand = () => p.at(wr[0] + Math.cos(ang) * 0.03, wr[1] + Math.sin(ang) * 0.03, ang, () => drawHand(p, A.hand, !!A.flip, held));
  if (base) {
    p.limb([sh, el, wr], LW * 0.78, sk); hand();
    const e2: V2 = [lerp(sh[0], el[0], 0.92), lerp(sh[1], el[1], 0.92)];
    p.limb([sh, e2], LW * 1.04, col); p.ell(e2[0], e2[1], LW * 0.42, LW * 0.42, dark(col, 0.16), 0);
    if (o.top === "polo") p.line([[e2[0] - 0.09, e2[1] + 0.05], [e2[0] + 0.09, e2[1] + 0.05]], 0.022, light(col, 0.5));
  } else {
    hand();
    const e: V2 = [lerp(el[0], wr[0], 0.9), lerp(el[1], wr[1], 0.9)];
    p.limb([sh, el, e], LW, col);
    // sleeve shade, elbow folds, cuff
    const dx = e[0] - el[0], dy = e[1] - el[1], l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l, nx = -uy, ny = ux, sg = ny > 0 ? 1 : -1;
    p.line([[el[0] + nx * sg * 0.07, el[1] + ny * sg * 0.07], [e[0] + nx * sg * 0.07, e[1] + ny * sg * 0.07]], 0.075, dark(col, 0.13));
    p.line([[el[0] - 0.045, el[1] - 0.03], [el[0] + 0.01, el[1] + 0.005], [el[0] + 0.055, el[1] - 0.02]], 0.014, dark(col, 0.45), true);
    const c = o.top === "blazer" || o.top === "shirt" ? WHITE : o.top === "track" ? dark(col, 0.35) : dark(col, 0.1);
    const q: V2[] = [[e[0] + nx * 0.105, e[1] + ny * 0.105], [e[0] - nx * 0.105, e[1] - ny * 0.105]]; p.line(q, 0.1 + OL, INK); p.line(q, 0.1 - OL, c);
    if (o.top === "track") p.line([[sh[0], sh[1]], [el[0], el[1]], [e[0] - ux * 0.05, e[1] - uy * 0.05]], 0.035, "#ffffff");
  }
  return ang;
};

const torso = (p: Pen, o: Outfit, yaw: number, br: number, lag: number) => {
  // local space: hip at 0,0, neck at y = -TORSO
  const g = p.g, c = o.topCol, d = dark(c, 0.17), s = Math.sin(yaw), cy = Math.cos(yaw), w = lerp(0.29, 0.4, Math.abs(cy)) * (1 + br * 0.018), back = cy < -0.15, side = Math.abs(cy) < 0.45;
  const lo = o.top === "blazer" || o.top === "cardigan" ? 0.16 : 0.1, T = -TORSO - br * 0.012;
  const shape: V2[] = [[-w * 0.62, T + 0.02], [-w * 0.98, T + 0.2], [-w * 1.0, -0.5], [-w * 1.05, lo - 0.06], [-w * 0.95, lo], [0, lo + 0.018], [w * 0.95, lo], [w * 1.05, lo - 0.06], [w * 1.0, -0.5], [w * 0.98, T + 0.2], [w * 0.62, T + 0.02], [0, T - 0.02]];
  const at = (lon: number) => ({ x: w * Math.sin(lon + yaw), c: Math.cos(lon + yaw) });
  if (o.top === "hoodie" && !back) p.blob([[-w * 0.98, T + 0.12], [-w * 0.8, T - 0.16], [0, T - 0.24], [w * 0.8, T - 0.16], [w * 0.98, T + 0.12], [0, T + 0.2]], d);
  p.spline(shape); p.fs(c, 0);
  p.clip(() => p.spline(shape), () => {
    // one darker shade shape down the side away from the sun
    p.blob([[-w * 1.2, T], [-w * 0.52, T + 0.25], [-w * 0.66, -0.5], [-w * 0.5, lo + 0.1], [-w * 1.3, lo + 0.1]], d, 0);
    if (o.top === "stripe") for (let i = 0; i < 4; i++) p.line([[-0.6, T + 0.28 + i * 0.24], [0, T + 0.31 + i * 0.24], [0.6, T + 0.28 + i * 0.24]], 0.1, o.accent ?? WHITE, true);
    if (o.top === "tee" && !back && o.accent) { const q = at(0); if (q.c > 0.2) { g.save(); g.translate(q.x, T + 0.52); g.scale(q.c, 1); star(p, 0.16, o.accent); g.restore(); } }
    if (["hoodie", "cardigan", "polo", "track", "stripe", "tee", "vest"].includes(o.top)) { p.line([[-0.6, lo - 0.085], [0, lo - 0.065], [0.6, lo - 0.085]], 0.014, dark(c, 0.5), true); if (o.top === "hoodie" || o.top === "cardigan") for (let i = -7; i <= 7; i++) p.line([[i * 0.055, lo - 0.05], [i * 0.055, lo + 0.01]], 0.01, dark(c, 0.32)); }
    if (!back) {
      const m = at(0);
      if (o.top === "hoodie") { const x = m.x * 0.75, k = Math.max(0.35, cy); p.poly([[x - 0.17 * k, -0.42], [x + 0.17 * k, -0.42], [x + 0.27 * k, -0.24], [x + 0.27 * k, -0.06], [x - 0.27 * k, -0.06], [x - 0.27 * k, -0.24]], mixc(c, d, 0.35), 0.016); p.line([[x - 0.14 * k, -0.395], [x - 0.235 * k, -0.235]], 0.009, light(c, 0.4)); p.line([[x + 0.14 * k, -0.395], [x + 0.235 * k, -0.235]], 0.009, light(c, 0.4)); }
      if (o.top === "cardigan" || o.top === "blazer" || o.top === "vest") {
        const x = m.x * 0.7, k = Math.max(0.3, cy), inner = o.top === "vest" ? o.accent! : o.top === "blazer" ? "#fff6ea" : "#fbe9c8";
        p.poly([[x - 0.23 * k, T - 0.05], [x + 0.23 * k, T - 0.05], [x + 0.02, o.top === "cardigan" ? -0.52 : -0.42], [x - 0.02, o.top === "cardigan" ? -0.52 : -0.42]], inner, 0.02);
        if (o.top === "blazer") { for (const q of [-1, 1]) p.poly([[x + q * 0.23 * k, T - 0.02], [x + q * 0.31 * k, T + 0.27], [x + q * 0.2 * k, T + 0.31], [x + q * 0.235 * k, T + 0.37], [x + q * 0.02, -0.42]], light(c, 0.08), 0.018); }
        p.line([[x, -0.46], [x + 0.01, lo]], 0.018); for (let i = 0; i < 3; i++) p.ell(x + 0.055, -0.38 + i * 0.17, 0.024, 0.024, o.top === "blazer" ? "#f7c948" : "#fff3df", 0.012);
        for (const q of [-1, 1]) { const z = at(q * 0.72); if (z.c > 0.2) { p.rr(z.x - 0.09, -0.23, 0.18, 0.16, 0.03, mixc(c, d, 0.3), 0.014); } }
      }
      if (o.top === "polo") { const x = m.x * 0.7; p.rr(x - 0.045, T, 0.09, 0.32, 0.02, light(c, 0.12), 0.014); for (let i = 0; i < 2; i++) p.ell(x, T + 0.16 + i * 0.1, 0.017, 0.017, WHITE, 0.01); const z = at(0.62); if (z.c > 0.1) p.rr(z.x - 0.07, T + 0.32, 0.14, 0.15, 0.025, mixc(c, d, 0.3), 0.013); }
      if (o.top === "track") { const x = m.x * 0.7; p.line([[x, T], [x, lo]], 0.03, INK); p.line([[x, T], [x, lo]], 0.012, "#f7e9c0"); for (const q of [-1, 1]) { const z = at(q * 0.95); p.line([[z.x, T + 0.1], [z.x, lo - 0.1]], 0.03, WHITE); } }
      if (o.top === "shirt") { const x = m.x * 0.7; p.line([[x, T], [x, lo]], 0.014); for (let i = 0; i < 5; i++) p.ell(x + 0.045, T + 0.2 + i * 0.18, 0.018, 0.018, WHITE, 0.01); }
    } else if (o.top === "track") p.line([[-0.4, T + 0.3], [0.4, T + 0.3]], 0.05, WHITE);
  });
  p.spline(shape); p.fs(null);
  // collars and neck pieces, over the outline
  const m = at(0).x * 0.7;
  if (o.top === "hoodie") {
    if (back) p.blob([[-w * 0.86, T + 0.06], [-w * 0.72, T + 0.36], [0, T + 0.52], [w * 0.72, T + 0.36], [w * 0.86, T + 0.06], [0, T - 0.08]], mixc(c, d, 0.5));
    else {
      p.blob([[-w * 0.82, T + 0.02], [m - 0.2, T + 0.19], [m, T + 0.25], [m + 0.2, T + 0.19], [w * 0.82, T + 0.02], [m + 0.2, T + 0.02], [m, T + 0.08], [m - 0.2, T + 0.02]], mixc(c, d, 0.4));
      for (const q of [-1, 1]) { const x = m + q * 0.12 * Math.max(0.4, cy); p.line([[x, T + 0.2], [x + q * 0.025 + lag * 0.03, T + 0.36], [x + q * 0.01 + lag * 0.07, T + 0.5]], 0.05, INK, true); p.line([[x, T + 0.2], [x + q * 0.025 + lag * 0.03, T + 0.36], [x + q * 0.01 + lag * 0.07, T + 0.5]], 0.028, "#fff1cf", true); p.ell(x + q * 0.01 + lag * 0.07, T + 0.51, 0.024, 0.032, "#fff1cf", 0.014); }
    }
  }
  if ((o.top === "polo" || o.top === "shirt") && !back) for (const q of [-1, 1]) p.poly([[m, T + 0.1], [m + q * 0.24, T - 0.02], [m + q * 0.26, T + 0.13], [m + q * 0.12, T + 0.21]], light(c, 0.16));
  if (o.top === "track" && !back) p.blob([[-w * 0.6, T - 0.04], [m, T + 0.1], [w * 0.6, T - 0.04], [w * 0.55, T + 0.08], [m, T + 0.18], [-w * 0.55, T + 0.08]], dark(c, 0.35));
  if (o.pearls && !back) for (let i = -4; i <= 4; i++) { const q = at(i * 0.2); if (q.c > 0) p.ell(q.x * 0.72, T + 0.17 - Math.abs(i) ** 1.6 * 0.013, 0.036, 0.036, "#fffaf0", 0.014); }
  if (o.whistle && !back) { p.line([[m - 0.17, T + 0.05], [m, T + 0.44]], 0.022, "#ffcf3a"); p.line([[m + 0.17, T + 0.05], [m, T + 0.44]], 0.022, "#ffcf3a"); p.at(m + lag * 0.05, T + 0.48, lag * 0.4, () => { p.ell(0, 0.03, 0.07, 0.065, "#f4f0ff", 0.018); p.rr(0.0, -0.035, 0.14, 0.06, 0.015, "#f4f0ff", 0.018); p.ell(0, 0.03, 0.025, 0.025, INK, 0); }); }
  if (o.bag && !back && !side) for (const q of [-1, 1]) { const z = at(q * 0.72); p.line([[z.x * 0.92, T + 0.1], [z.x, -0.36]], 0.1, INK); p.line([[z.x * 0.92, T + 0.1], [z.x, -0.36]], 0.07, o.bag); }
  if (o.bag && back) { p.rr(-0.3, T + 0.18, 0.6, 0.72, 0.13, o.bag); p.rr(-0.2, T + 0.52, 0.4, 0.3, 0.07, dark(o.bag, 0.15), 0.018); p.line([[-0.24, T + 0.4], [0.24, T + 0.4]], 0.014); }
  if (o.skirt) p.blob([[-w * 0.95, lo - 0.03], [w * 0.95, lo - 0.03], [w * 1.3, lo + 0.36], [0, lo + 0.42], [-w * 1.3, lo + 0.36]], o.skirt);
};
export const star = (p: Pen, r: number, c: string) => { const q: V2[] = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, k = i % 2 ? r * 0.48 : r; q.push([Math.cos(a) * k, Math.sin(a) * k]); } p.poly(q, c, 0.014); };

export type Joints = { head: V2; handL: V2; handR: V2 };
export const drawCharacter = (p: Pen, o: Outfit, P: Pose, f: Face, x: Extra = {}, lit = 1): Joints => {
  const tall = o.tall ?? 1, s = Math.sin(P.yaw), cy = Math.cos(P.yaw), lag = x.hairLag ?? 0;
  const hip: V2 = [P.hip[0], P.hip[1]];
  const legSpread = lerp(0.07, 0.17, Math.abs(cy)), sg = 1;
  const nearIsR = s < 0; // facing screen-left shows the screen-right... near arm is chosen from yaw
  const lh: V2 = [hip[0] - legSpread * sg, hip[1] + 0.02], rh: V2 = [hip[0] + legSpread * sg, hip[1] + 0.02];
  const side = Math.abs(s) > 0.45;
  const cuff = x.cuffUp ?? 0;
  if (!x.noLegs) { if (side && !nearIsR) { leg(p, o, rh, P.RL, P.yaw, cuff, true); leg(p, o, lh, P.LL, P.yaw, cuff, false); } else { leg(p, o, lh, P.LL, P.yaw, cuff, side); leg(p, o, rh, P.RL, P.yaw, cuff, false); } }
  const T = TORSO * tall * P.stretch, cl = Math.cos(P.lean), sl = Math.sin(P.lean);
  const loc = (a: number, b: number): V2 => [hip[0] + a * cl - b * sl, hip[1] + a * sl + b * cl];
  const shw = lerp(0.1, 0.375, Math.abs(cy)) * sg;
  const sL = loc(-shw, -T + 0.2 - P.breathe * 0.012), sR = loc(shw, -T + 0.2 - P.breathe * 0.012);
  const drawArm = (which: "L" | "R", far: boolean) => arm(p, o, which === "L" ? sL : sR, P[which], hip, which === "L" ? x.heldL : x.heldR, far);
  const front = (w: "L" | "R") => P[w].front ?? (side ? (w === "L") === !nearIsR : true);
  if (!front("L")) drawArm("L", side); if (!front("R")) drawArm("R", side);
  p.at(hip[0], hip[1], P.lean, () => torso(p, o, P.yaw, P.breathe, lag), 1, tall * P.stretch);
  const hd = loc(0, -T - 0.44 - P.breathe * 0.01);
  const late = (["L", "R"] as const).filter((w) => front(w) && P[w].to[1] < -T - 0.02); // raised to the face: over the head
  for (const w of ["L", "R"] as const) if (front(w) && !late.includes(w)) drawArm(w, false);
  p.at(hd[0] + Math.sin(P.head) * 0.12, hd[1], P.lean * 0.5 + P.head, () => drawHead(p, o, f, P.yaw + P.headYaw, P.nod, x, lit));
  for (const w of late) drawArm(w, false);
  return { head: hd, handL: [hip[0] + P.L.to[0], hip[1] + P.L.to[1]], handR: [hip[0] + P.R.to[0], hip[1] + P.R.to[1]] };
};
