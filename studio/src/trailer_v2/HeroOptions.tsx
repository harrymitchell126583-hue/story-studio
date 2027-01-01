import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, continueRender, delayRender } from "remotion";
import { Pen } from "../../library/core/pen";
import { HEROES } from "../../library/cast/cast2";
import { drawCharacter, drawHead, FACES2, pose, type Extra, type Pose } from "../../library/cast/rig";
const off = (g: CanvasRenderingContext2D, x: number, y: number, k: number, f: (p: Pen) => void) => { const c = document.createElement("canvas"); c.width = 600; c.height = 720; const q = c.getContext("2d")!; const p = new Pen(q); p.at(300, 684, 0, () => f(p), k); g.drawImage(c, x - 300, y - 684); };
const W = 2760, ROW = 720; export const HERO_SIZE = [W, ROW * 3] as const;
const ACT: [Partial<Pose>, keyof typeof FACES2, Extra?][] = [
  [{ yaw: 0.12, L: { to: [-0.48, -0.03], bend: 1, hand: "relax" }, R: { to: [0.48, -0.03], bend: -1, hand: "relax" } }, "neutral"],
  [{ yaw: 0.5, L: { to: [-0.5, -0.1], bend: 1, hand: "relax" }, R: { to: [0.82, -0.72], bend: 0.6, hand: "point", ha: -0.35 } }, "lying"],
  [{ yaw: -0.25, head: 0.06, L: { to: [-0.82, -0.36], bend: -0.75, hand: "open", ha: 2.85, flip: true }, R: { to: [0.82, -0.36], bend: 0.75, hand: "open", ha: 0.2 } }, "gasp", { sleeveUp: 1, cuffUp: 0.4 }],
  [{ yaw: Math.PI, L: { to: [-0.48, -0.03], bend: 1, hand: "relax" }, R: { to: [0.48, -0.03], bend: -1, hand: "relax" } }, "neutral"]];
export const HeroOptions: React.FC = () => { const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => { const h = delayRender("heroes"), g = ref.current!.getContext("2d")!, p = new Pen(g);
    (["A", "B", "C"] as const).forEach((n, r) => { const y0 = r * ROW; g.fillStyle = r % 2 ? "#c9d6c6" : "#d9e0d2"; g.fillRect(0, y0, W, ROW);
      ACT.forEach(([P, e, x], i) => p.at(230 + i * 505, y0 + ROW - 36, 0, () => { p.ell(0, 0, 0.55, 0.06, "rgba(42,10,120,.18)", 0); }, 215));
      ACT.forEach(([P, e, x], i) => off(g, 230 + i * 505, y0 + ROW - 36, 215, (q) => drawCharacter(q, HEROES[n], pose(P), e === "gasp" ? { ...FACES2.gasp, mc: -0.6 } : e === "neutral" ? { ...FACES2.neutral, mc: -0.15 } : FACES2[e], x)));
      p.at(2480, y0 + 400, 0, () => drawHead(p, HEROES[n], FACES2.sincere, 0.15, 0, {}), 440); });
    continueRender(h); }, []);
  return <AbsoluteFill><canvas ref={ref} width={W} height={ROW * 3} /></AbsoluteFill>; };
