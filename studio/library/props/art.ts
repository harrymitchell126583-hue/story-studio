// Flat drawings used as cards: hero props, animals and detailed inserts. Each draws centred on 0,0 in its own units.
import { Pen, INK } from "../core/pen";
import { clamp, dark, light, lerp, type V2 } from "../core/util";
import { drawHand, LAV, LAV2, WHITE } from "../cast/rig";

/** w 1.0, h .8 m-ish units; facing right. up = head raised 0..1, ph = walk phase */
export const drawDog = (p: Pen, ph: number, up: number, wag: number) => {
  const c = "#c98a4b", d = dark(c, 0.2); p.ol = 0.017; p.at(0, 0.3, 0, () => {
    const leg = (x: number, q: number, col: string) => { const s = Math.sin((ph + q) * Math.PI * 2), l = Math.max(0, Math.cos((ph + q) * Math.PI * 2)); p.limb([[x, -0.2], [x + s * 0.05, -0.1 - l * 0.02], [x + s * 0.09, -0.02 - l * 0.04]], 0.075, col); p.ell(x + s * 0.09 + 0.02, -0.018 - l * 0.04, 0.045, 0.028, WHITE); };
    leg(-0.17, 0.5, d); leg(0.15, 0, d); p.line([[-0.24, -0.33], [-0.34, -0.42 + wag * 0.03], [-0.36 + wag * 0.05, -0.53]], 0.066 + 0.017, INK, true); p.line([[-0.24, -0.33], [-0.34, -0.42 + wag * 0.03], [-0.36 + wag * 0.05, -0.53]], 0.066 - 0.017, c, true);
    p.blob([[-0.26, -0.3], [-0.15, -0.38], [0.1, -0.38], [0.24, -0.33], [0.22, -0.17], [0.05, -0.13], [-0.18, -0.14], [-0.27, -0.2]], c); p.blob([[-0.12, -0.385], [0.02, -0.383], [0.03, -0.27], [-0.1, -0.26]], "#fff3dc", 0);
    leg(-0.2, 0, c); leg(0.19, 0.5, c); p.line([[0.17, -0.38], [0.27, -0.28]], 0.045, "#e8262b"); p.ell(0.25, -0.265, 0.028, 0.028, "#ffd23f", 0.011);
    p.at(0.27, -0.45, -up * 0.75, () => { p.ell(0, 0, 0.145, 0.135, c); p.blob([[0.05, -0.02], [0.17, -0.01], [0.2, 0.045], [0.14, 0.09], [0.03, 0.09]], "#fff3dc"); p.ell(0.185, 0.0, 0.032, 0.025, INK, 0); p.line([[0.1, 0.055], [0.14, 0.065], [0.17, 0.045]], 0.013, INK, true); p.ell(0.045, -0.035, 0.022, 0.03, INK, 0); p.ell(0.052, -0.045, 0.008, 0.008, WHITE, 0); p.line([[0.02, -0.095], [0.07, -0.105]], 0.016); p.at(-0.06, -0.08, up * 0.6, () => p.blob([[0, -0.03], [0.045, 0.02], [0.03, 0.15], [-0.04, 0.16], [-0.06, 0.05]], d)); });
  });
};
/** pigeon, about 1 unit wide, facing right; flap in -1..1 while flying */
export const drawBird = (p: Pen, flying: boolean, flap: number, peck: number, c = "#8fa3d6") => {
  p.ol = 0.032; if (!flying) for (const x of [-0.04, 0.08]) p.line([[x, 0.22], [x, 0.4], [x + 0.08, 0.4]], 0.032, "#f0672f");
  p.blob([[-0.45, 0.06], [-0.2, -0.05], [0.1, -0.12], [0.25, 0.02], [0.18, 0.2], [-0.05, 0.27], [-0.25, 0.18]], c);
  p.at(0.2, -0.12, peck * 0.5, () => { p.blob([[-0.12, 0.16], [-0.11, -0.05], [0, -0.19], [0.12, -0.08], [0.1, 0.14]], dark(c, 0.14)); p.poly([[0.11, -0.09], [0.26, -0.03], [0.11, 0.01]], "#ffc42e", 0.022); p.ell(0.035, -0.07, 0.032, 0.036, WHITE, 0.014); p.ell(0.045, -0.068, 0.014, 0.016, INK, 0); });
  if (flying) p.blob([[0.08, 0], [-0.02, -0.3 * flap], [-0.2, -0.5 * flap], [-0.28, -0.24 * flap], [-0.18, 0.06]], light(c, 0.3)); else p.blob([[0.1, 0.02], [-0.12, 0.0], [-0.36, 0.1], [-0.1, 0.17]], light(c, 0.28));
};
export const drawPuff = (p: Pen, k: number, a: number, c = "#f3e2c8") => { p.g.globalAlpha = a; for (let i = 0; i < 6; i++) p.ell(Math.cos(i * 1.05 + k) * 0.22, Math.sin(i * 1.05 + k) * 0.2, 0.21, 0.21, dark(c, 0.1), 0); for (let i = 0; i < 6; i++) p.ell(Math.cos(i * 1.05 + k) * 0.2 - 0.02, Math.sin(i * 1.05 + k) * 0.18 - 0.04, 0.18, 0.18, c, 0); p.ell(0, -0.03, 0.2, 0.2, light(c, 0.35), 0); p.g.globalAlpha = 1; };
export const pizza = (p: Pen) => p.at(0.12, 0.0, -0.35, () => { p.ol = 0.02; p.blob([[-0.12, -0.02], [0.1, -0.2], [0.46, -0.28], [0.36, 0.14], [0.14, 0.12]], "#ffd257"); p.line([[0.45, -0.27], [0.46, -0.05], [0.36, 0.15]], 0.115, INK, true); p.line([[0.45, -0.27], [0.46, -0.05], [0.36, 0.15]], 0.082, "#d08a42", true); p.ell(0.13, -0.05, 0.05, 0.045, "#d8262b", 0.014); p.ell(0.3, -0.13, 0.052, 0.048, "#d8262b", 0.014); p.ell(0.27, 0.05, 0.048, 0.045, "#d8262b", 0.014); p.blob([[-0.02, 0.03], [0.05, 0.05], [0.03, 0.17], [-0.01, 0.13]], "#ffd257", 0.016); });
export const spoon = (p: Pen, noodle?: number) => p.at(0.08, 0, 0, () => { p.ol = 0.018; p.line([[-0.02, 0.18], [0.02, -0.3]], 0.05, INK); p.line([[-0.02, 0.18], [0.02, -0.3]], 0.024, "#dfe3f2"); p.ell(0.028, -0.38, 0.075, 0.1, "#dfe3f2", 0.018, 0.07); p.ell(0.03, -0.39, 0.052, 0.07, "#e9a03c", 0, 0.07); if (noodle !== undefined) { const a = noodle, q: V2[] = [[0.09, -0.4], [0.15, -0.37]]; for (let i = 1; i <= 7; i++) q.push([0.16 + Math.sin(a * (0.4 + i * 0.1)) * i * 0.058 + Math.sin(i * 1.6) * 0.016, -0.37 + i * 0.07]); p.line(q, 0.05, INK, true); p.line(q, 0.028, "#ffe08a", true); } }, 1.45);
export const ball = (r = 0.24) => (p: Pen) => p.at(0.2, -0.02, 0, () => { p.ell(0, 0, r, r, "#f0752f"); p.line([[-r, 0], [0, 0.03], [r, 0]], 0.018, INK, true); p.line([[0, -r], [0.03, 0], [0, r]], 0.018, INK, true); p.line([[-r * 0.72, -r * 0.7], [-r * 0.3, 0], [-r * 0.72, r * 0.7]], 0.018, INK, true); p.line([[r * 0.72, -r * 0.7], [r * 0.36, 0], [r * 0.72, r * 0.7]], 0.018, INK, true); });
export const bowlHeld = (p: Pen) => p.at(0.16, -0.06, -0.0, () => { p.ol = 0.02; p.blob([[-0.27, -0.06], [0.27, -0.06], [0.19, 0.12], [0.08, 0.17], [-0.08, 0.17], [-0.19, 0.12]], "#fffaf0"); p.ell(0, -0.06, 0.27, 0.065, "#fffaf0"); p.ell(0, -0.055, 0.215, 0.044, "#e9a03c", 0.012); p.line([[-0.21, 0.04], [0, 0.075], [0.21, 0.04]], 0.024, "#3f8df0", true); });
export const steam = (p: Pen, f: number) => { for (let i = 0; i < 3; i++) { const q: V2[] = []; for (let k = 0; k <= 8; k++) q.push([(i - 1) * 0.2 + Math.sin(k * 0.9 + f * 0.14 + i * 2) * 0.05, 0.35 - k * 0.085]); p.g.globalAlpha = 0.35; p.line(q, 0.045, WHITE, true); } p.g.globalAlpha = 1; };

/** the family drawing: 1.36 x 1.0 units, with the teacher's thumbs on it */
export const drawFamily = (p: Pen) => {
  const g = p.g; p.ol = 0.012; p.at(0, 0, 0, () => {
    p.poly([[-0.64, -0.46], [0.62, -0.47], [0.645, 0.45], [-0.63, 0.465]], "#fffdf6"); p.poly([[0.5, 0.455], [0.645, 0.45], [0.638, 0.32]], "#e7dfcf", 0.008);
    const cr = (pts: V2[], c: string, w = 0.02) => { g.globalAlpha = 0.95; p.line(pts, w, c, true); g.globalAlpha = 1; };
    for (let i = 0; i < 26; i++) cr([[-0.58 + i * 0.045, 0.4 + (i % 2) * 0.012], [-0.57 + i * 0.045, 0.31 + (i % 3) * 0.016]], "#5cbf5a", 0.017);
    p.ell(-0.5, -0.33, 0.07, 0.07, "#ffc42e", 0); for (let i = 0; i < 9; i++) { const a = i * 0.698; cr([[-0.5 + Math.cos(a) * 0.09, -0.33 + Math.sin(a) * 0.09], [-0.5 + Math.cos(a) * 0.13, -0.33 + Math.sin(a) * 0.13]], "#ffb01e", 0.015); }
    p.text("MY FAMILY", 0.08, -0.37, 0.095, "#e8445a", "'Segoe Print','Comic Sans MS'", "bold");
    const man = (x: number, h: number, c: string, hair: () => void) => { const y = 0.33; cr([[x - 0.035, y - h * 0.32], [x - 0.045, y]], "#3b4a7a", 0.022); cr([[x + 0.035, y - h * 0.32], [x + 0.045, y]], "#3b4a7a", 0.022); p.poly([[x - 0.05, y - h * 0.68], [x + 0.05, y - h * 0.68], [x + 0.075, y - h * 0.28], [x - 0.075, y - h * 0.28]], c, 0); for (let k = 0; k < 4; k++) cr([[x - 0.055, y - h * (0.33 + k * 0.09)], [x + 0.055, y - h * (0.36 + k * 0.09)]], dark(c, 0.16), 0.007); cr([[x - 0.05, y - h * 0.62], [x - 0.13, y - h * 0.45]], c, 0.02); cr([[x + 0.05, y - h * 0.62], [x + 0.13, y - h * 0.45]], c, 0.02); p.at(x, y - h * 0.68 - 0.075, 0, () => { p.ell(0, 0, 0.082, 0.08, WHITE, 0.012); p.ell(-0.03, -0.008, 0.01, 0.013, INK, 0); p.ell(0.03, -0.008, 0.01, 0.013, INK, 0); cr([[-0.03, 0.03], [0, 0.045], [0.03, 0.03]], "#2a0a78", 0.01); hair(); }); };
    man(-0.4, 0.5, "#2fa24c", () => { cr([[-0.05, -0.075], [0.0, -0.1], [0.06, -0.07]], "#6b3f26", 0.022); cr([[-0.04, 0.018], [0, 0.01], [0.04, 0.018]], "#6b3f26", 0.018); });
    man(-0.14, 0.47, "#f2c230", () => { for (let i = 0; i < 8; i++) p.ell(Math.cos(3.3 + i * 0.38) * 0.085, Math.sin(3.3 + i * 0.38) * 0.085, 0.026, 0.026, "#a5402c", 0); });
    man(0.1, 0.3, "#f79a1e", () => { for (const a of [-0.35, 0.05, 0.4]) cr([[a * 0.05, -0.075], [a * 0.16, -0.135]], "#2a0a78", 0.018); });
    man(0.33, 0.42, "#14918f", () => { for (let i = 0; i < 9; i++) p.ell(Math.cos(2.95 + i * 0.42) * 0.09, Math.sin(2.95 + i * 0.42) * 0.09, 0.03, 0.03, "#bdb9d0", 0); p.rr(-0.055, -0.03, 0.045, 0.04, 0.005, null, 0.008); p.rr(0.01, -0.03, 0.045, 0.04, 0.005, null, 0.008); });
    p.at(0.535, 0.23, 0, () => { p.ell(0, 0, 0.085, 0.078, "#bfe6ff", 0.012); p.blob([[-0.045, 0.0], [0, -0.028], [0.03, 0], [0.058, -0.028], [0.055, 0.03], [0.03, 0.008], [0, 0.03]], "#ff7a1e", 0.008); p.ell(-0.022, -0.005, 0.006, 0.006, INK, 0); });
  });
  for (const s of [-1, 1]) p.at(s * 0.66, 0.18, 0, () => { p.ol = 0.015; for (let i = 0; i < 3; i++) p.limb([[s * 0.06, 0.02 + i * 0.075], [s * -0.005, 0.03 + i * 0.075]], 0.066, WHITE); p.limb([[s * 0.06, -0.06], [-s * 0.1, -0.075]], 0.078, WHITE); p.line([[-s * 0.085, -0.1], [-s * 0.125, -0.075], [-s * 0.085, -0.05]], 0.008, LAV2, true); }, 1);
};
/** big open palm on a plum sleeve, entering from the right edge. 2 x 1 units */
export const drawTeacherArm = (p: Pen) => { p.ol = 0.02; p.at(-0.12, 0, Math.PI, () => { p.limb([[-1.5, -0.12], [-0.42, -0.02]], 0.42, "#8d2f77"); p.line([[-1.5, -0.24], [-0.45, -0.14]], 0.05, dark("#8d2f77", 0.2)); p.line([[-0.42, -0.2], [-0.4, 0.17]], 0.15, INK); p.line([[-0.42, -0.2], [-0.4, 0.17]], 0.115, WHITE); p.at(-0.26, -0.01, 0, () => drawHand(p, "open", true), 1.6); }); };

/** insert: trouser hem, sock, high-top and a ruler taped to the desk leg. 1.92 x 1.08 units. k = growth 0..1 (1 cm) */
export const CM = 0.066;
export const drawHem = (p: Pen, k: number, f: number) => {
  const g = p.g, t = 0.0068; p.ol = t; const floor = 0.43;
  // desk leg with ruler
  p.rr(-0.71, -0.62, 0.13, 1.05, 0.03, "#7f8fb8", t); p.rr(-0.685, -0.62, 0.028, 1.04, 0.012, "#b9c4e2", 0); p.rr(-0.73, floor - 0.03, 0.17, 0.045, 0.015, "#4a5a8a", t);
  p.rr(-0.55, -0.6, 0.235, 1.03, 0.012, "#ffd95a", t); p.rr(-0.55, -0.6, 0.04, 1.03, 0.012, "#ffe99a", 0);
  for (let i = 0; i <= 15; i++) { const y = floor - i * CM; p.line([[-0.315, y], [-0.315 - (i % 5 ? 0.065 : 0.095), y]], 0.0075); for (let m = 1; m < 5; m++) p.line([[-0.315, y - (m * CM) / 5], [-0.348, y - (m * CM) / 5]], 0.0035); if (i > 0) p.text(String(i), -0.455, y, 0.052, "#2a0a78", "Arial", "900"); }
  for (const y of [-0.3, 0.28]) { g.globalAlpha = 0.75; p.rr(-0.74, y, 0.24, 0.06, 0.006, "#dff0ff", 0.004); g.globalAlpha = 1; }
  // the leg: sock is always there, the hem uncovers it
  const x0 = -0.16, x1 = 0.31, hem = floor - 6 * CM - k * CM;
  p.poly([[x0 + 0.05, -0.6], [x1 - 0.05, -0.6], [x1 - 0.06, 0.2], [x0 + 0.06, 0.2]], WHITE, t);
  p.poly([[x0 + 0.045, -0.3], [x1 - 0.045, -0.3], [x1 - 0.05, 0.22], [x0 + 0.05, 0.22]], "#fff3df", t); for (let i = 0; i < 26; i++) p.line([[x0 + 0.055 + i * 0.0143, -0.3], [x0 + 0.058 + i * 0.0142, 0.22]], 0.0022, "#dccbb0"); for (const y of [-0.045, 0.02]) p.poly([[x0 + 0.05, y], [x1 - 0.05, y], [x1 - 0.05, y + 0.034], [x0 + 0.05, y + 0.034]], "#f14a23", 0.003);
  // high-top
  p.blob([[x0 - 0.0, 0.1], [0.07, 0.125], [x1 + 0.0, 0.1], [x1 + 0.04, 0.2], [x1 + 0.2, 0.27], [x1 + 0.34, 0.33], [x1 + 0.34, 0.4], [x0 - 0.03, 0.4], [x0 - 0.04, 0.25]], "#e8262b", t);
  p.clip(() => p.spline([[x0 - 0.0, 0.1], [0.07, 0.125], [x1 + 0.0, 0.1], [x1 + 0.04, 0.2], [x1 + 0.2, 0.27], [x1 + 0.34, 0.33], [x1 + 0.34, 0.4], [x0 - 0.03, 0.4], [x0 - 0.04, 0.25]]), () => { p.blob([[x0 - 0.1, 0.1], [x0 + 0.07, 0.12], [x0 + 0.05, 0.4], [x0 - 0.1, 0.42]], "#b8141f", 0); p.ell(x1 + 0.27, 0.4, 0.15, 0.105, "#fffaf2", t); g.globalAlpha = 0.35; p.line([[0.05, 0.16], [0.02, 0.36]], 0.03, "#ff8a80", true); g.globalAlpha = 1; });
  p.rr(x0 - 0.055, 0.375, 0.9, 0.062, 0.02, "#fffaf2", t); p.line([[x0 - 0.04, 0.408], [x1 + 0.35, 0.408]], 0.008, "#e8262b"); p.ell(0.0, 0.25, 0.055, 0.055, "#fffaf2", t); p.at(0, 0.25, 0, () => { p.ol = 0.004; const q: V2[] = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 0.016 : 0.036; q.push([Math.cos(a) * r, Math.sin(a) * r]); } p.poly(q, "#e8262b", 0); p.ol = t; });
  for (let i = 0; i < 4; i++) { p.line([[x1 - 0.12 + i * 0.045, 0.155 + i * 0.037], [x1 + 0.03 + i * 0.05, 0.135 + i * 0.044]], 0.028, INK); p.line([[x1 - 0.12 + i * 0.045, 0.155 + i * 0.037], [x1 + 0.03 + i * 0.05, 0.135 + i * 0.044]], 0.017, "#fffaf2"); } for (let i = 0; i < 26; i++) p.line([[x0 - 0.02 + i * 0.032, 0.37], [x0 - 0.008 + i * 0.032, 0.37]], 0.004, "#ffb3a8");
  // trousers, with fold, stitching and a jump squash
  const sw = Math.sin(f * 0.5) * 0.004; const c = "#4a4763"; const tr: V2[] = [[x0 - 0.02, -0.62], [x1 + 0.02, -0.62], [x1 + 0.03 + sw, hem - 0.08], [x1 + 0.035 + sw, hem], [0.075, hem + 0.013], [x0 - 0.035 + sw, hem], [x0 - 0.03 + sw, hem - 0.08]]; p.poly(tr, c, t * 1.15);
  p.clip(() => p.trace(tr), () => { p.poly([[x0 - 0.1, -0.62], [x0 + 0.09, -0.62], [x0 + 0.06, hem - 0.1], [x0 + 0.1, hem + 0.05], [x0 - 0.1, hem + 0.05]], dark(c, 0.3), 0); p.line([[x1 - 0.07, -0.62], [x1 - 0.06, hem]], 0.03, light(c, 0.14)); for (const [x, y] of [[0.02, -0.38], [0.14, -0.27], [0.0, -0.14]] as V2[]) p.line([[x - 0.06, y], [x, y + 0.025], [x + 0.07, y - 0.01]], 0.0055, dark(c, 0.6), true); });
  p.poly([[x0 - 0.035 + sw, hem - 0.075], [x1 + 0.033 + sw, hem - 0.075], [x1 + 0.036 + sw, hem], [0.075, hem + 0.013], [x0 - 0.036 + sw, hem]], light(c, 0.1), t); for (let i = 0; i < 17; i++) p.line([[x0 - 0.02 + i * 0.031, hem - 0.018], [x0 - 0.004 + i * 0.031, hem - 0.017]], 0.004, "#f7b45a");
  p.g.globalAlpha = 0.9; p.line([[x0 - 0.05, hem + 0.004], [-0.312, hem + 0.004]], 0.007, "#e8262b"); p.poly([[-0.312, hem + 0.004], [-0.275, hem - 0.014], [-0.275, hem + 0.022]], "#e8262b", 0); p.g.globalAlpha = 1;
  if (k > 0.3) for (const s of [-1, 1]) for (let i = 0; i < 2; i++) { const e = clamp(k) * 0.02; p.line([[0.075 + s * (0.29 + e), hem - 0.05 - i * 0.06], [0.075 + s * (0.335 + e), hem - 0.075 - i * 0.075]], 0.009, "#ffb01e"); }
};
/** insert: soup bowl seen from above at an angle; rise 0..1 lifts the fish head, look -1..1 turns its eye. 1.92 x 1.08 */
export const drawSoup = (p: Pen, rise: number, look: number, f: number, blinkK: number) => {
  const g = p.g, t = 0.0068; p.ol = t; const bob = Math.sin(f * 0.22) * 0.006;
  
  p.blob([[-0.72, 0.02], [-0.62, 0.24], [-0.36, 0.42], [0, 0.46], [0.36, 0.42], [0.62, 0.24], [0.72, 0.02]], "#fffaf0", t); p.clip(() => p.spline([[-0.72, 0.02], [-0.62, 0.24], [-0.36, 0.42], [0, 0.46], [0.36, 0.42], [0.62, 0.24], [0.72, 0.02]]), () => { p.blob([[-0.8, 0], [-0.5, 0.1], [-0.35, 0.5], [-0.8, 0.5]], LAV, 0); p.line([[-0.7, 0.17], [-0.35, 0.33], [0, 0.375], [0.35, 0.33], [0.7, 0.17]], 0.03, "#3f8df0", true); });
  p.ell(0, 0, 0.74, 0.29, "#fffaf0", t); p.ell(0, 0.005, 0.7, 0.265, "#e4dcf0", 0.003); const soup = () => { g.beginPath(); g.ellipse(0, 0.03, 0.645, 0.225, 0, 0, 7); }; const gr = g.createRadialGradient(-0.1, -0.02, 0.05, 0, 0.03, 0.62); gr.addColorStop(0, "#f7b84f"); gr.addColorStop(1, "#dc8326"); soup(); p.fs(gr, t);
  p.clip(soup, () => { for (let i = 0; i < 9; i++) p.ell(-0.45 + ((i * 0.37) % 0.95), -0.07 + ((i * 0.13) % 0.24), 0.022 + (i % 3) * 0.01, 0.011 + (i % 3) * 0.004, "#ffd98a", 0.0025, 0, 0, 7, "#c9701c"); for (let i = 0; i < 3; i++) { const x = -0.42 + i * 0.4, y = [0.11, 0.19, 0.12][i], q: V2[] = []; for (let k = 0; k < 9; k++) q.push([x + k * 0.03, y + Math.sin(k * 1.2 + i + f * 0.05) * 0.014]); p.line(q, 0.026, INK, true); p.line(q, 0.015, "#ffe9a0", true); }
    [[-0.44, -0.03], [0.4, 0.03], [0.24, -0.11], [-0.25, 0.17]].forEach(([x, y], i) => { p.ell(x, y + bob, 0.062, 0.031, "#ff7a2e", 0.0045); p.ell(x, y - 0.006 + bob, 0.044, 0.02, "#ffa04e", 0); if (i % 2) p.ell(x + 0.1, y + 0.02, 0.02, 0.012, "#5cbf5a", 0.003); }); });
  // ripples, then the fish head, cut by the waterline
  if (rise > 0.02) for (let i = 0; i < 2; i++) { const r = 0.24 + ((f * 0.008 + i * 0.12) % 0.24); g.globalAlpha = clamp((0.48 - r) * 3) * 0.8; p.ell(0.02, 0.07, r * 1.15, r * 0.36, null, 0.008, 0, 0, 7, "#ffe3a8"); g.globalAlpha = 1; }
  p.clip(() => { g.beginPath(); g.rect(-1, -1, 2, 1.0); g.ellipse(0.02, 0.0, 0.33, 0.115, 0, 0, Math.PI); }, () => p.at(0.02, lerp(0.42, -0.1, rise) + bob, -0.06 + look * 0.05, () => {
    const c = "#6fb3cf"; p.poly([[-0.05, -0.28], [0.06, -0.36], [0.14, -0.33], [0.24, -0.34], [0.27, -0.2]], "#4a90b8", t); const body: V2[] = [[-0.27, 0.0], [-0.22, -0.15], [-0.06, -0.27], [0.12, -0.28], [0.28, -0.16], [0.32, 0.06], [0.3, 0.3], [-0.24, 0.3], [-0.3, 0.12]]; p.blob(body, c, t); p.clip(() => p.spline(body), () => { p.blob([[-0.4, 0.02], [-0.1, 0.06], [0.12, 0.16], [0.2, 0.4], [-0.4, 0.4]], "#d9f0f7", 0); for (let i = 0; i < 8; i++) p.g.beginPath(), p.g.arc(0.15 + (i % 3) * 0.06, -0.17 + Math.floor(i / 3) * 0.085, 0.032, 0.2, 2.6), (p.g.lineWidth = 0.005), (p.g.strokeStyle = "#3f7fa5"), p.g.stroke(); g.globalAlpha = 0.6; p.line([[-0.14, -0.19], [0.0, -0.25], [0.1, -0.255]], 0.02, "#c6e9f5", true); g.globalAlpha = 1; });
    p.line([[0.13, -0.13], [0.19, 0.0], [0.13, 0.13]], 0.009, INK, true); p.line([[-0.27, 0.07], [-0.17, 0.085], [-0.1, 0.06 + rise * 0.02]], 0.016, INK, true); 
    p.ell(-0.02, -0.075, 0.09, 0.09, WHITE, t * 1.2); p.ell(-0.02 + look * 0.035, -0.07, 0.042, 0.046, INK, 0); p.ell(-0.008 + look * 0.035, -0.09, 0.013, 0.013, WHITE, 0); p.clip(() => { g.beginPath(); g.arc(-0.02, -0.075, 0.09, 0, 7); }, () => p.rr(-0.13, -0.2, 0.22, lerp(0.22, 0.095, blinkK), 0, "#5aa0c0", t)); if (blinkK < 0.3) p.line([[-0.1, -0.055], [-0.02, -0.03], [0.06, -0.055]], 0.02, INK, true); p.line([[-0.1, -0.2], [0.05, -0.185]], 0.02); }));
  g.globalAlpha = 0.8; p.line([[-0.6, -0.1], [-0.45, -0.18], [-0.28, -0.225]], 0.014, WHITE, true); g.globalAlpha = 1; void LAV;
};
