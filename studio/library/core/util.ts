// Pure maths used everywhere. No clocks, no Math.random: every value derives from a frame number or a seed.
export type V2 = [number, number];
export type V3 = [number, number, number];
export const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const smooth = (t: number) => { const x = clamp(t); return x * x * x * (x * (6 * x - 15) + 10); };
export const easeOut = (t: number) => 1 - (1 - clamp(t)) ** 3;
export const easeIn = (t: number) => clamp(t) ** 3;
export const easeInOut = (t: number) => { const x = clamp(t); return x * x * (3 - 2 * x); };
/** goes past 1 by about `s` tenths, then settles */
export const backOut = (t: number, s = 1.7) => { const x = clamp(t) - 1; return 1 + (s + 1) * x ** 3 + s * x ** 2; };
/** 0 to 1 with anticipation and a damped overshoot; t in frames, d = frames of the main move */
export const pop = (t: number, d = 5, antic = 3, over = 0.18, settle = 9) => {
  if (t <= 0) return 0;
  if (t < antic) return -0.09 * Math.sin((t / antic) * Math.PI * 0.5);
  const u = t - antic;
  if (u < d) return lerp(-0.09, 1 + over, easeInOut(u / d));
  const v = u - d;
  return 1 + over * Math.exp((-3.2 * v) / settle) * Math.cos((v / settle) * Math.PI * 2);
};
export const rnd = (seed: number, k = 0) => { const x = Math.sin(seed * 127.1 + k * 311.7 + 17.3) * 43758.5453; return x - Math.floor(x); };
/** eased keyframes: [[frame, value], ...] */
export const keys = (f: number, ks: [number, number][], ease: (t: number) => number = smooth) => {
  if (f <= ks[0][0]) return ks[0][1];
  for (let i = 1; i < ks.length; i++) if (f <= ks[i][0]) return lerp(ks[i - 1][1], ks[i][1], ease((f - ks[i - 1][0]) / (ks[i][0] - ks[i - 1][0] || 1)));
  return ks[ks.length - 1][1];
};
export const wob = (f: number, period: number, phase = 0) => Math.sin((f / period + phase) * Math.PI * 2);
/** decaying camera shake, sign flips each frame */
export const shake = (t: number, amp: number, n = 8) => (t < 0 || t >= n ? 0 : amp * (1 - t / n) ** 2 * (Math.floor(t) % 2 ? -1 : 1));
/** eyelid factor 1 = as posed, 0 = shut. Blink every 1.5-4 s, 4 frames long */
export const blink = (f: number, seed: number) => {
  let t = 10 + rnd(seed, 1) * 50;
  for (let i = 0; t < f + 5 && i < 400; i++) { const d = f - t; if (d >= 0 && d < 4) return [0.45, 0, 0, 0.5][Math.floor(d)]; t += 45 + rnd(seed, i + 2) * 75; }
  return 1;
};
export const hex = (c: string): V3 => { const n = parseInt(c.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
export const mixc = (a: string, b: string, t: number) => { const A = hex(a), B = hex(b); return "#" + A.map((v, i) => Math.round(clamp(lerp(v, B[i], t), 0, 255)).toString(16).padStart(2, "0")).join(""); };
export const dark = (c: string, k = 0.2) => mixc(c, "#1c0a5c", k);
export const light = (c: string, k = 0.2) => mixc(c, "#ffffff", k);
