import type { Outfit } from "./rig";
const C = (o: Outfit) => o;
export const CAST = {
  hero: C({ name: "Hero", hair: "cowlick", hairCol: "#2a0a78", top: "hoodie", topCol: "#f79a1e", pants: "#4a4763", shoes: "#e8262b" }),
  grandma: C({ name: "Grandma", hair: "curlybob", hairCol: "#c9c6d8", top: "cardigan", topCol: "#14918f", pants: "#6a5aa8", shoes: "#7a4a2c", glasses: "square", glassCol: "#6d2c1c", pearls: true, wrinkles: true, tall: 0.94 }),
  dad: C({ name: "Dad", hair: "dad", hairCol: "#6b3f26", top: "polo", topCol: "#2fa24c", pants: "#b98a55", shoes: "#5a3b2a", moustache: "#6b3f26", tall: 1.08 }),
  teacher: C({ name: "Teacher", hair: "bun", hairCol: "#241c3a", top: "blazer", topCol: "#8d2f77", pants: "#3b335c", shoes: "#241c3a", lash: true, earring: "#f7c948", tall: 1.24 }),
  coach: C({ name: "Coach", hair: "cap", hairCol: "#54382a", top: "track", topCol: "#8f95a8", accent: "#e5322d", pants: "#7d8398", shoes: "#ffffff", whistle: true, tall: 1.02 }),
  mia: C({ name: "Mia", hair: "pony", hairCol: "#e2682a", top: "tee", topCol: "#33b0a4", accent: "#ffe169", pants: "#4f6fc4", shoes: "#ffd23f", lash: true, bow: "#ffd23f" }),
  zoe: C({ name: "Zoe", hair: "puffs", hairCol: "#3a2438", top: "stripe", topCol: "#ff6f9c", accent: "#fff3e6", pants: "#7b4fc9", shoes: "#ffffff", lash: true }),
  leo: C({ name: "Leo", hair: "bowl", hairCol: "#f2c14b", top: "shirt", topCol: "#4e8fe0", pants: "#5b4a3f", shoes: "#5a3b2a", glasses: "round", glassCol: "#2a0a78" }),
  sam: C({ name: "Sam", hair: "spiky", hairCol: "#2c2350", top: "stripe", topCol: "#6bbf4b", accent: "#f5ffe0", pants: "#33406e", shoes: "#f14a23" }),
  ivy: C({ name: "Ivy", hair: "long", hairCol: "#7a4a32", top: "cardigan", topCol: "#b36ae2", pants: "#4a4763", shoes: "#ffffff", lash: true }),
  uncle: C({ name: "Uncle", hair: "bald", hairCol: "#8a5a3a", top: "vest", topCol: "#a3402f", accent: "#ffe9c2", pants: "#4a4763", shoes: "#5a3b2a", beard: "#8a5a3a", tall: 1.08 }),
  aunt: C({ name: "Mum", hair: "curls", hairCol: "#a5402c", top: "tee", topCol: "#f2c230", accent: "#ff6f61", pants: "#4f6fc4", shoes: "#e8262b", lash: true, earring: "#ff6f61", tall: 1.04 }),
};
export type CastName = keyof typeof CAST;
