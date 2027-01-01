// Canvas2D pen in head units (1 = head width). Adapted from the cartoon-3d-short pen: constant-width indigo outline.
import type { V2 } from "./util";
export const INK = "#2a0a78";
export const OL = 0.026;
export class Pen {
  ol = OL; ink = INK; /** second-generation painting: shaded skin, cloth and hair */ v2 = false;
  constructor(public g: CanvasRenderingContext2D) { g.lineJoin = "round"; g.lineCap = "round"; }
  at(x: number, y: number, rot: number, fn: () => void, sx = 1, sy = sx) { const g = this.g; g.save(); g.translate(x, y); if (rot) g.rotate(rot); if (sx !== 1 || sy !== 1) g.scale(sx, sy); fn(); g.restore(); }
  trace(p: V2[], close = true) { const g = this.g; g.beginPath(); p.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); if (close) g.closePath(); }
  /** smooth closed or open curve through the points (Catmull-Rom) */
  spline(p: V2[], close = true) {
    const g = this.g, n = p.length, P = (i: number) => (close ? p[(i + n) % n] : p[Math.max(0, Math.min(n - 1, i))]);
    g.beginPath(); g.moveTo(p[0][0], p[0][1]);
    for (let i = 0; i < (close ? n : n - 1); i++) { const a = P(i - 1), b = P(i), c = P(i + 1), d = P(i + 2); g.bezierCurveTo(b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6, c[0], c[1]); }
    if (close) g.closePath();
  }
  fs(fill: string | CanvasGradient | null, w = this.ol, col = this.ink) { const g = this.g; if (fill) { g.fillStyle = fill; g.fill(); } if (w) { g.lineWidth = w; g.strokeStyle = col; g.stroke(); } }
  poly(p: V2[], fill: string | CanvasGradient | null, w?: number, col?: string) { this.trace(p); this.fs(fill, w, col); }
  blob(p: V2[], fill: string | CanvasGradient | null, w?: number, col?: string) { this.spline(p); this.fs(fill, w, col); }
  ell(x: number, y: number, rx: number, ry: number, fill: string | CanvasGradient | null, w?: number, rot = 0, a0 = 0, a1 = Math.PI * 2, col?: string) { const g = this.g; g.beginPath(); g.ellipse(x, y, Math.max(rx, 1e-4), Math.max(ry, 1e-4), rot, a0, a1); this.fs(fill, w, col); }
  rr(x: number, y: number, w: number, h: number, r: number, fill: string | CanvasGradient | null, lw?: number, col?: string) { const g = this.g; g.beginPath(); g.roundRect(x, y, w, h, r); this.fs(fill, lw, col); }
  line(p: V2[], w: number, col = this.ink, curve = false) { const g = this.g; if (curve) this.spline(p, false); else this.trace(p, false); g.lineWidth = w; g.strokeStyle = col; g.lineCap = "round"; g.stroke(); }
  clip(path: () => void, fn: () => void) { const g = this.g; g.save(); path(); g.clip(); fn(); g.restore(); }
  /** outlined capsule chain: ink underneath, colour on top, so the joints merge */
  limb(p: V2[], w: number, fill: string) { this.line(p, w + this.ol, this.ink); this.line(p, w - this.ol, fill); }
  text(s: string, x: number, y: number, size: number, fill: string, font = "Arial", weight = "900", align: CanvasTextAlign = "center", rot = 0) {
    const g = this.g; g.save(); g.translate(x, y); g.rotate(rot); g.scale(size / 100, size / 100); g.font = `${weight} 100px ${font}`; g.textAlign = align; g.textBaseline = "middle"; g.fillStyle = fill; g.fillText(s, 0, 0); g.restore();
  }
}
