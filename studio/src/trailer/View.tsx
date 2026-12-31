// One ThreeCanvas, one Engine. The frame number is the only input.
import React, { useMemo, useRef } from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useFrame, useThree } from "@react-three/fiber";
import type * as THREE from "three";
import { Engine, type ActorSpec, type Cam, type CardSpec } from "../../library/core/stage";
import { MAKERS } from "../../library/sets";
export type Frame = { set: string; cam: Cam; actors: ActorSpec[]; cards?: CardSpec[]; args?: Record<string, number>; blurAdd?: number; f?: number };
const Inner: React.FC<{ at: (f: number) => Frame; frame: number }> = ({ at, frame }) => {
  const gl = useThree((s) => s.gl) as THREE.WebGLRenderer, { width, height } = useVideoConfig();
  const eng = useMemo(() => new Engine(gl, width, height, MAKERS), [gl, width, height]);
  const ref = useRef(frame); ref.current = frame;
  useFrame(() => { const q = at(ref.current); eng.frame(q.set, q.f ?? ref.current, q.cam, q.actors, q.cards, q.args, q.blurAdd); }, 1);
  return null;
};
export const View: React.FC<{ at: (f: number) => Frame }> = ({ at }) => { const f = useCurrentFrame(), { width, height } = useVideoConfig(); return <AbsoluteFill><ThreeCanvas width={width} height={height} dpr={1} gl={{ antialias: false, stencil: false, powerPreference: "high-performance", preserveDrawingBuffer: true }}><Inner at={at} frame={f} /></ThreeCanvas></AbsoluteFill>; };
