// Look test: frame 0 = close-up framed like reference 06, frame 1 = wide framed like reference 07.
import React from "react";
import { View, type Frame } from "./View";
import { CAST, type CastName } from "../../library/cast/cast";
import { FACES, pose, type FaceName, type Pose } from "../../library/cast/rig";
import type { ActorSpec } from "../../library/core/stage";
const fists: Partial<Pose> = { L: { to: [-0.34, -0.3], bend: 1, hand: "fist", ha: 0.5 }, R: { to: [0.34, -0.3], bend: -1, hand: "fist", ha: Math.PI - 0.5, flip: true } };
const cross: Partial<Pose> = { L: { to: [0.1, -0.5], bend: 1, hand: "fist", ha: -0.35 }, R: { to: [-0.08, -0.42], bend: -1, hand: "relax", ha: Math.PI + 0.25, flip: true } };
const guard: Partial<Pose> = { L: { to: [-0.2, -0.52], bend: 1, hand: "fist", ha: -0.9 }, R: { to: [0.34, -0.62], bend: -1, hand: "fist", ha: -2.0, flip: true } };
const at = (f: number): Frame => {
  if (f === 0) return { set: "town", cam: { pos: [8.3, 1.2, 4.2], look: [12.3, 1.12, 4.62], fov: 32, blur: 8, focus: [10.55, 1, 4.3] }, args: { shadowR: 14, scx: 14, scz: 3, sunX: 0.5, sunY: 1, sunZ: 0.55 },
    actors: [{ key: "hero", outfit: CAST.hero, s: 0.5, pos: [10.55, 0.06, 4.42], pose: pose({ ...fists, headYaw: 0.14, head: 0.02 }), face: FACES.smug }] };
  const A = (n: CastName, x: number, z: number, face: FaceName, p: Partial<Pose>, s = 0.5): ActorSpec => ({ key: n, outfit: CAST[n], s, pos: [x, z < 1.25 ? 0.1 : z > 5.4 ? 0.05 : 0.075, z], pose: pose(p), face: FACES[face] });
  return { set: "town", cam: { pos: [2.2, 0.78, 3.25], look: [8, 0.98, 3.25], fov: 44, blur: 0 }, args: { shadowR: 13, scx: 9, scz: 3, sunX: 0.95, sunY: 0.85, sunZ: 0.22 },
    actors: [A("hero", 6.15, 3.95, "focused", { ...cross, headYaw: -0.1 }), A("coach", 6.15, 2.3, "smug", { ...fists, headYaw: 0.15 }), A("zoe", 6.3, 0.75, "unimpressed", { ...guard, headYaw: 0.3 }), A("leo", 8.3, 1.55, "unimpressed", { ...guard }), A("mia", 8.5, 3.05, "happy", { ...guard }), A("sam", 8.4, 4.75, "focused", { ...guard }), A("ivy", 6.35, 5.7, "unimpressed", { ...guard, headYaw: -0.3 }), A("aunt", 9.6, 5.6, "calm", { ...cross }), A("uncle", 9.8, 0.4, "unimpressed", { ...cross }), A("dad", 9.9, 2.25, "calm", { ...cross }), A("teacher", 10.1, 4.1, "unimpressed", { ...cross })] };
};
export const Look: React.FC = () => <View at={at} />;
