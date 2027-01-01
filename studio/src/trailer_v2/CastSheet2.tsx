import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, continueRender, delayRender } from "remotion";
import { Pen } from "../../library/core/pen";
import { CAST2, juiceBox, type Cast2Name } from "../../library/cast/cast2";
import { drawCharacter, drawHead, FACES2, pose, type Extra, type Pose } from "../../library/cast/rig";

const W = 3840, ROW = 640, H = ROW * 4;
export const CAST2_SIZE = [W, H] as const;
type F2 = keyof typeof FACES2;
const ACT: Record<Cast2Name, [Partial<Pose>, F2, Extra?][]> = {
  hero: [
    [{ yaw: 0.45, L: { to: [-0.5, -0.1], bend: 1, hand: "relax" }, R: { to: [0.82, -0.72], bend: -0.5, hand: "point", ha: -0.35 } }, "lying"],
    [{ yaw: -0.3, head: 0.1, L: { to: [-0.8, -0.42], bend: 0.7, hand: "open", ha: -2.7, flip: true }, R: { to: [0.8, -0.42], bend: -0.7, hand: "open", ha: -0.45 } }, "hopeful", { sleeveUp: 1, cuffUp: 0.35 }],
    [{ yaw: 0.62, L: { to: [-0.35, -0.02], bend: 1, hand: "relax" }, R: { to: [0.45, -0.06], bend: -1, hand: "relax" } }, "sincere"],
    [{ yaw: Math.PI }, "neutral"]],
  theo: [
    [{ yaw: 0.5, lean: 0.16, R: { to: [0.52, -0.3], bend: -0.8, hand: "hold", ha: -0.1 } }, "suspicious", { heldR: juiceBox }],
    [{ yaw: -0.15, L: { to: [-0.8, -1.05], bend: -0.8, hand: "open", ha: -2.0, flip: true }, R: { to: [0.62, -0.42], bend: -0.8, hand: "hold", ha: 0 } }, "gasp", { heldR: juiceBox }],
    [{ yaw: 0.62, R: { to: [0.45, -0.1], bend: -1, hand: "relax" } }, "deadpan"], [{ yaw: Math.PI }, "neutral"]],
  porter: [
    [{ yaw: -0.4, L: { to: [-0.75, -0.6], bend: 1, hand: "open", ha: Math.PI }, R: { to: [0.42, -0.02], bend: -1.0, hand: "fist", ha: 2.6 } }, "suspicious"],
    [{ yaw: 0.2, L: { to: [-0.12, -0.55], bend: 1, hand: "relax", ha: -0.2 }, R: { to: [0.16, -0.48], bend: -1, hand: "relax", ha: 3.3 } }, "warm"],
    [{ yaw: 0.62, R: { to: [0.45, -0.1], bend: -1, hand: "relax" } }, "deadpan"], [{ yaw: Math.PI }, "neutral"]],
  mom: [
    [{ yaw: 0.25, head: -0.08, R: { to: [0.86, -1.12], bend: 0.8, hand: "open", ha: -1.2 }, L: { to: [-0.42, 0], bend: 1, hand: "fist", ha: 0.4 } }, "innocent"],
    [{ yaw: -0.5, L: { to: [-0.72, -0.72], bend: 1, hand: "open", ha: Math.PI }, R: { to: [0.45, -0.05], bend: -1, hand: "relax" } }, "warm"],
    [{ yaw: 0.62, R: { to: [0.45, -0.1], bend: -1, hand: "relax" } }, "neutral"], [{ yaw: Math.PI }, "neutral"]],
};
export const CastSheet2: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const h = delayRender("cast2"), g = ref.current!.getContext("2d")!, p = new Pen(g);
    (Object.keys(CAST2) as Cast2Name[]).forEach((n, r) => {
      const y0 = r * ROW; g.fillStyle = r % 2 ? "#c9d6c6" : "#d9e0d2"; g.fillRect(0, y0, W, ROW); p.text(CAST2[n].name, 14, y0 + 40, 44, "#2a0a78", "sans-serif", "800", "left");
      ACT[n].forEach(([P, e, x], i) => p.at(270 + i * 370, y0 + ROW - 36, 0, () => { p.ell(0, 0, 0.55, 0.06, "rgba(42,10,120,.18)", 0); drawCharacter(p, CAST2[n], pose(P), FACES2[e], x); }, 170));
      (Object.keys(FACES2) as F2[]).forEach((e, i) => { const X = 1810 + (i % 6) * 345, Y = y0 + 170 + Math.floor(i / 6) * 305; p.at(X, Y, 0, () => drawHead(p, CAST2[n], FACES2[e], 0.15, 0, {}), 205); p.text(e, X, Y + 128, 26, "#2a0a78", "sans-serif", "700"); });
    });
    continueRender(h);
  }, []);
  return <AbsoluteFill><canvas ref={ref} width={W} height={H} /></AbsoluteFill>;
};
