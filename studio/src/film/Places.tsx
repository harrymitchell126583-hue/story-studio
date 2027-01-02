// One still per place, to check the sets.
import React from "react";
import { View, type Frame } from "../trailer/View";
import { gy, STG } from "../../library/film/sets";
const g = (o: Record<string, number[]>, e: Record<string, number> = {}) => { const a: Record<string, number> = { ...e }; for (const k in o) o[k].forEach((v, i) => (a[`@${k}.${i}`] = v)); return a; };
const S: Frame[] = [
  { set: "hill", cam: { pos: [-8, gy(-8) + 2.2, 15], look: [0, gy(0) + 2.2, 0], fov: 42, blur: 1 }, actors: [], args: g({ piano: [0, gy(0) + 2.2, -1, 0.2, 0.4, 0.1], pot: [2.6, gy(2.6), -2.6], truck: [-6, gy(-6), 2.5, 0, 0, -0.29], meter: [5, gy(5), -1.8] }) },
  { set: "hill", cam: { pos: [-58, 19.5, 6], look: [0, -3, 1], fov: 46, blur: 0 }, actors: [], args: { fest: 1, shadowR: 40 } },
  { set: "hill", cam: { pos: [-36, STG[1] + 1.6, 15], look: [-36, STG[1] + 1.9, 0], fov: 46, blur: 0 }, actors: [], args: g({ pumpkin: [-37.5, STG[1] + 1.5, 2.4], sheet: [-34, STG[1] + 4, 2.2] }, { fest: 1 }) },
  { set: "hill", cam: { pos: [44, -9, 14], look: [58, -14.6, 1], fov: 46, blur: 0 }, actors: [], args: g({ wagon: [55, -14.9, 2], balloons: [55.5, -14.5, 2, 0, 0, 0], pumpkin: [47, gy(47), 2.4] }, { mark: 1 }) },
  { set: "hospital", cam: { pos: [1.2, 1.6, 5.6], look: [1.2, 1.35, -1], fov: 46, blur: 0 }, actors: [], args: g({ crib: [2.6, 0, -1.4] }) },
  { set: "kitchen", cam: { pos: [0.4, 1.6, 5.2], look: [0.1, 1.2, -1], fov: 46, blur: 0 }, actors: [], args: g({ toaster: [1.2, 0.74, 0.3], cereal: [0.1, 0.74, 0.4], plates: [0.7, 0.74, 0.4], turkey: [-2.1, 1.35, -2.1] }, { freezer: 1.7 }) },
  { set: "stairs", cam: { pos: [1.6, 2.2, 7], look: [1.8, 1.7, 0], fov: 46, blur: 0 }, actors: [], args: {} },
  { set: "stairs", cam: { pos: [12, 9, 11], look: [17, 9.8, 0], fov: 46, blur: 0 }, actors: [], args: g({ plane: [20, 12, -6] }, { tall: 1, sky: 1 }) },
  { set: "grocery", cam: { pos: [0, 1.6, 6], look: [0, 1.25, -1], fov: 46, blur: 0 }, actors: [], args: {} },
  { set: "museum", cam: { pos: [0, 2.2, 9.5], look: [0, 2.6, -1], fov: 50, blur: 0 }, actors: [], args: g({ whale: [0, 2.2, -0.2] }) },
  { set: "bedroom", cam: { pos: [0.2, 1.6, 4.6], look: [0, 1.15, -1], fov: 46, blur: 0 }, actors: [], args: { marks: 1, bedz: 1.2, bedx: -0.9, bedt: 0.12 } },
  { set: "yard", cam: { pos: [0, 1.8, 8], look: [0, 1.3, -2], fov: 46, blur: 0 }, actors: [], args: g({ dodge: [0, 1.2, 1] }) },
  { set: "hall", cam: { pos: [0.3, 1.7, 5.2], look: [0.2, 1.35, -1], fov: 46, blur: 0 }, actors: [], args: {} },
  { set: "camp", cam: { pos: [0, 1.7, 7], look: [0, 1.4, -2], fov: 46, blur: 0 }, actors: [], args: g({ canoe: [-1, 1.6, 1, 0, 0, 0.3], tent: [1.6, 0, 1.2], barrow: [3.5, 0, 1.5] }) },
  { set: "fgym", cam: { pos: [0, 1.7, 7], look: [0, 2, -2], fov: 46, blur: 0 }, actors: [], args: g({ score: [-2.8, 3.2, -2, 0, 0, 0.2], bball: [0, 1, 1] }) },
];
export const PLACES = S.length;
export const Places: React.FC = () => <View at={(f) => S[f]} />;
