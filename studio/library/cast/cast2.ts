// Second-generation cast. The first cast stays unchanged so older videos still render the same.
import { CAST } from "./cast";
import type { Face, Outfit } from "./rig";
import type { Pen } from "../core/pen";
const C = (o: Outfit): Outfit => ({ ...o, v2: true });
export const CAST2 = {
  hero: C({ ...CAST.hero, hair: "tuft", top: "overalls", topCol: "#f3952a", accent: "#fff2d6", pants: "#2f7f86", shoes: "#d9372f" }),
  theo: C({ name: "Theo", hair: "mop", hairCol: "#8a4b2a", top: "polo", topCol: "#7da65f", pants: "#6b6456", shoes: "#c98a3f", tall: 0.9 }),
  porter: C({ ...CAST.teacher, name: "Miss Porter", topCol: "#86507a", accent: "#efb44c" }),
  mom: C({ ...CAST.aunt, name: "Mom", hairCol: "#5b2f45", top: "cardigan", topCol: "#5aa596", pants: "#5d6f96", shoes: "#c9674f", earring: "#f7c948" }),
};
export type Cast2Name = keyof typeof CAST2;
/** Hand space, straw toward -y. */
export const juiceBox = (p: Pen, straw: [number, number][] = [[0.13, -0.2], [0.13, -0.33], [0.2, -0.37]]) => {
  p.line(straw, 0.045); p.line(straw, 0.022, "#fff");
  p.rr(0.0, -0.21, 0.24, 0.4, 0.02, "#e4574c"); p.rr(0.0, -0.21, 0.24, 0.075, 0.02, "#f7efe4", 0.016); p.ell(0.12, 0.03, 0.07, 0.07, "#f7b733", 0.014); p.line([[0.12, -0.04], [0.15, -0.075]], 0.018, "#3e8a4b");
};
/** Expressions snap: brows and eyes lead by one frame, the mouth follows. Keys are [frame, face] in order. */
export const faceAt = (keys: [number, Face][], f: number): Face => {
  let i = 0; while (i + 1 < keys.length && keys[i + 1][0] <= f) i++;
  const [t, b] = keys[i]; if (i === 0 || f - t >= 1) return b;
  const a = keys[i - 1][1]; return { ...b, mc: a.mc, mw: a.mw, mo: a.mo, mx: a.mx, blush: a.blush };
};
/** Classmates in quiet colours, so the leads stand out. */
export const CLASS: Outfit[] = [
  C({ ...CAST.mia, hair: "braids", hairCol: "#a8502c", top: "track", topCol: "#8fa39a", band: "#e9e2cc", pants: "#6f7590", bow: "#48a08c", shoes: "#d8c7a4", build: 0.9 }),
  C({ ...CAST.ivy, topCol: "#a79ab6", pants: "#cdbf9f", hairCol: "#33262f", build: 0.88 }),
  C({ ...CAST.leo, topCol: "#7f93a8", pants: "#7b6b58", build: 1.12 }),
  C({ ...CAST.sam, hair: "crop", topCol: "#a08d7c", accent: "#d9ccb4", pants: "#4f5674", shoes: "#8a5a44" }),
  C({ ...CAST.zoe, top: "cardigan", topCol: "#b08a90", accent: "#e6d6c6", pants: "#77708f" }),
  C({ ...CAST.leo, name: "Finn", hair: "swept", hairCol: "#8a4a28", glasses: undefined, top: "hoodie", topCol: "#8d9a78", pants: "#4b4a63" }),
];
/** Three looks for the hero; the head stays the same. */
export const HEROES: Record<"A" | "B" | "C", Outfit> = {
  A: { ...CAST2.hero, top: "argyle", topCol: "#ee8a22", accent: "#fff0cc", pants: "#4a5b86", shoes: "#d9372f" },
  B: { ...CAST2.hero, top: "overalls", topCol: "#f3952a", accent: "#fff2d6", pants: "#2f7f86", shoes: "#d9372f" },
  C: { ...CAST2.hero, top: "vneck", topCol: "#a8324a", accent: "#a9cfe6", band2: "#f6b23c", pants: "#4b4a6b", shoes: "#e98a2b" },
};
