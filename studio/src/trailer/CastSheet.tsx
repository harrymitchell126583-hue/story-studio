import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, continueRender, delayRender } from "remotion";
import { Pen } from "../../library/core/pen";
import { CAST, type CastName } from "../../library/cast/cast";
import { drawCharacter, drawHead, FACES, pose, type FaceName } from "../../library/cast/rig";

const NAMED: CastName[] = ["hero", "grandma", "dad", "teacher", "coach"];
const EXTRAS: CastName[] = ["mia", "zoe", "leo", "sam", "ivy", "uncle", "aunt"];
const EXPR: FaceName[] = ["unimpressed", "smug", "shocked", "happy", "worried", "focused", "embarrassed", "angry", "laughing", "closed"];
const VIEWS: [string, number][] = [["front", 0], ["3/4", 0.62], ["side", Math.PI / 2], ["back", Math.PI]];
const W = 3840, ROW = 560, H = 110 + ROW * 6;
export const CAST_SIZE = [W, H] as const;
export const CastSheet: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const h = delayRender("cast"); const c = ref.current!, g = c.getContext("2d")!, p = new Pen(g);
    g.fillStyle = "#dfeaf8"; g.fillRect(0, 0, W, H);
    const txt = (s: string, x: number, y: number, z: number) => p.text(s, x, y, z, "#2a0a78", "Arial", "800", "left");
    txt("CAST", 40, 58, 64);
    const S = 146;
    NAMED.forEach((n, r) => {
      const y0 = 110 + r * ROW; g.fillStyle = r % 2 ? "#d3e2f5" : "#e6eefa"; g.fillRect(0, y0, W, ROW); txt(CAST[n].name, 30, y0 + 40, 40);
      VIEWS.forEach(([, yaw], i) => p.at(230 + i * 350, y0 + ROW - 34, 0, () => {
        const side = Math.abs(Math.sin(yaw)) > 0.45;
        const P = pose(side ? { yaw, LL: { to: [-0.1, 0], bend: -0.3 }, RL: { to: [0.12, 0], bend: -0.3 }, L: { to: [0.08, -0.06], bend: 1, hand: "relax" }, R: { to: [0.2, -0.1], bend: 1, hand: "relax" } } : { yaw });
        p.ell(0, 0, 0.55, 0.06, "rgba(42,10,120,.18)", 0); drawCharacter(p, CAST[n], P, FACES.unimpressed);
      }, S));
      EXPR.forEach((e, i) => { const x = 1650 + (i % 5) * 440, y = y0 + 150 + Math.floor(i / 5) * 268; p.at(x, y, 0, () => drawHead(p, CAST[n], FACES[e], 0.12, 0, {}), 196); txt(e, x + 142, y + 84, 24); });
    });
    const y0 = 110 + 5 * ROW; txt("Extras", 30, y0 + 40, 40);
    EXTRAS.forEach((n, i) => { p.at(280 + i * 530, y0 + ROW - 34, 0, () => { p.ell(0, 0, 0.55, 0.06, "rgba(42,10,120,.18)", 0); drawCharacter(p, CAST[n], pose({ yaw: 0.2 * (i % 2 ? 1 : -1) }), FACES[(["happy", "smug", "worried", "unimpressed", "calm", "focused", "laughing"] as FaceName[])[i]]); }, S); txt(CAST[n].name, 400 + i * 530, y0 + 120, 30); });
    continueRender(h);
  }, []);
  return <AbsoluteFill><canvas ref={ref} width={W} height={H} /></AbsoluteFill>;
};
