// The whole outdoor world: main street with a red cycle track, park, sports hall, school, back rows of houses,
// Grandma's house (GRAN) and the pizzeria (PIZZA).
import * as THREE from "three";
import { Builder } from "../core/builder";
import { M, T, picture } from "../core/tex";
import { rnd, clamp, smooth, type V3 } from "../core/util";
import type { SetDef } from "../core/stage";
import { PAL, bench, bin, bush, car, clouds, hills, house, hydrant, lamp, mailbox, picket, pine, pot, sign, skyDome, tree, window1 } from "../props/outdoor";
export const GRAN: V3 = [0, 0, -44], PIZZA: V3 = [27, 0, -84];
const WALLS = ["#e8d3b5", "#f3e3c6", "#eec39a", "#f0d9d0", "#dfe3d2", "#f2cf8f"], ROOFS = ["#f14a23", "#e2572e", "#d8432a", "#f0672f", "#5f6fa8"], SHUT = ["#1f8a7a", "#2f6fc0", "#b5432e", "#3f8f4a", "#7a4fa8"], DOOR = ["#b5432e", "#2f6fc0", "#1f8a7a", "#e0a02e"];
const slab = (b: Builder, m: THREE.Material, x0: number, x1: number, z0: number, z1: number, y: number) => b.geo(m, new THREE.BoxGeometry(x1 - x0, 0.3, z1 - z0), [(x0 + x1) / 2, y - 0.15, (z0 + z1) / 2]);
export const makeTown = (): SetDef => {
  const b = new Builder(), G = new THREE.Group();
  slab(b, T("grass", PAL.grass), -300, 300, -300, 300, 0);
  const W = M("#fdfbf4");
  // main street
  slab(b, T("pave", PAL.pave), -90, 92, -2.4, 1.0, 0.1); slab(b, T("stone", "#e9e0d2"), -90, 92, 1.0, 1.25, 0.14);
  slab(b, T("track", "#e24a2b"), -90, 92, 1.25, 5.25, 0.06); for (const z of [1.4, 3.25, 5.1]) slab(b, W, -90, 92, z - 0.05, z + 0.05, 0.072);
  slab(b, T("stone", "#e9e0d2"), -90, 92, 5.25, 5.5, 0.12); slab(b, T("asphalt", PAL.road), -90, 92, 5.5, 11.5, 0.05); for (let x = -88; x < 90; x += 3.2) slab(b, W, x, x + 1.7, 8.42, 8.56, 0.064);
  slab(b, T("stone", "#e9e0d2"), -90, 92, 11.5, 11.75, 0.14); slab(b, T("pave", PAL.pave), -90, 92, 11.75, 14, 0.1);
  // chequered crossing over the track, zebra over the road
  for (let i = 0; i < 3; i++) for (let j = 0; j < 9; j++) slab(b, (i + j) % 2 ? W : M("#241c4a"), 6 + i * 0.44, 6.44 + i * 0.44, 1.3 + j * 0.44, 1.74 + j * 0.44, 0.075 + 0.001);
  for (let j = 0; j < 7; j++) slab(b, W, 5.6, 8.2, 5.8 + j * 0.82, 6.24 + j * 0.82, 0.066);
  // north side: houses and gardens
  let k = 0; for (let x = -74; x < 70; x += 11.6, k++) {
    const st = k % 3 === 1; b.at([x, 0, -10.6], 0, () => house(b, { w: 8.4 + (k % 2), h: k % 4 === 2 ? 4.2 : 5.5, wall: WALLS[k % 6], roof: ROOFS[k % 5], shut: SHUT[k % 5], door: DOOR[k % 4], stone: st, seed: k }));
    picket(b, x - 5.4, x - 0.6, -2.75, k % 2 ? "#fffaf0" : "#f7e3b8"); picket(b, x + 1.6, x + 5.4, -2.75, k % 2 ? "#fffaf0" : "#f7e3b8");
    slab(b, T("pave", "#e3d5bd"), x - 0.4, x + 1.4, -7, -2.4, 0.06);
    bush(b, x - 3.6, -5.6, k, 1.1, ["#ff7fb0", "#ffd23f", "#ffffff"][k % 3]); bush(b, x + 3.4, -5.9, k + 9, 1, ["#ff5b6e", "#b48cf2"][k % 2]); tree(b, x + 5.8, -5.2, k + 3, 0.95); pot(b, x - 0.7, -6.4, "#ff5b6e", 1.1); pot(b, x + 1.7, -6.4, "#ffd23f", 1.1);
    for (let i = 0; i < 6; i++) b.sph(M(["#ff7fb0", "#ffd23f", "#ffffff", "#b48cf2"][i % 4]), 0.09, [x - 4.6 + i * 0.7, 0.34 + 0.06 * (i % 2), -3.2], [1, 1, 1], { d: 8 });
  }
  for (let x = -70; x < 80; x += 14) { lamp(b, x + 3, 0.55); }
  mailbox(b, -5.2, 0.35); hydrant(b, 1.6, 0.45); bin(b, 12.2, 0.3); bench(b, 14.5, -1.8); bench(b, -9.5, -1.8); bin(b, -7.6, -1.7, "#2f6fc0");
  car(b, 26, 7, "#3f8df0"); car(b, -16, 10.1, "#ffc42e", Math.PI); car(b, 46, 10.1, "#e8445a", Math.PI); car(b, -34, 7, "#38b59a");
  // south side: park, sports hall
  for (let i = 0; i < 22; i++) { const x = -76 + i * 7.3; if (x > 20 && x < 66) { if (i % 2) tree(b, x, 15.6, i, 0.85); } else { tree(b, x, 17 + (i % 3) * 3.2, i, 1.15); if (i % 2) bush(b, x + 3, 15.4, i, 1.1, "#ffd23f"); } }
  bench(b, 3, 15, Math.PI); bench(b, -22, 15, Math.PI); for (let i = 0; i < 40; i++) { const x = -70 + i * 3.4; if (x < 18) for (const y of [0.45, 0.85]) b.box(W, [3.4, 0.06, 0.06], [x, y, 14.4], { r: 0 }); if (x < 18) b.box(W, [0.09, 0.95, 0.09], [x, 0.48, 14.4]); }
  b.at([42, 0, 24], Math.PI, () => { b.box(T("plaster", "#efdcb4"), [38, 7, 13], [0, 3.5, 0]); b.box(M("#f0672f"), [38.1, 1.1, 13.1], [0, 0.55, 0]); b.box(M("#e9eef8"), [39.4, 0.35, 14.4], [0, 7.3, 0], { rot: [-0.05, 0, 0] }); b.box(M("#c9d3e8"), [39.4, 0.5, 0.2], [0, 7.05, 7.25]); for (let i = 0; i < 9; i++) { b.box(W, [2.7, 1.3, 0.1], [-16 + i * 4, 5, 6.52]); b.box(M(PAL.glass, { gloss: 90 }), [2.45, 1.08, 0.1], [-16 + i * 4, 5, 6.56]); } b.box(M("#2563c4"), [4.4, 3.2, 0.2], [9, 1.6, 6.56]); b.box(W, [0.08, 3.1, 0.05], [9, 1.6, 6.7]); b.box(sign("gym", "SPORTS HALL", "#2563c4", "#ffffff"), [6.4, 1.5, 0.12], [-4, 2.7, 6.62], { keepUV: true, r: 0 }); });
  // school closes the east end
  b.at([104, 0, 2], -Math.PI / 2, () => { b.box(T("plaster", "#f4e6cd"), [46, 10, 10], [0, 5, 0]); for (let f = 0; f < 3; f++) for (let i = 0; i < 14; i++) { if (Math.abs(-20.8 + i * 3.2) < 4) continue; b.box(W, [2.3, 1.9, 0.1], [-20.8 + i * 3.2, 2 + f * 3, 5.02], { r: 0 }); b.box(M(PAL.glass, { gloss: 90 }), [2, 1.6, 0.1], [-20.8 + i * 3.2, 2 + f * 3, 5.06], { r: 0 }); } b.box(M("#2563c4"), [8, 12, 1.4], [0, 6, 5]); b.box(sign("school", "SCHOOL", "#2563c4", "#ffffff"), [7, 1.75, 0.1], [0, 9.6, 5.76], { keepUV: true, r: 0 }); b.box(M("#bfe2ff", { gloss: 80 }), [5, 3.6, 0.2], [0, 1.8, 5.75]); b.box(T("roof", "#f14a23"), [47, 0.5, 11.4], [0, 10.2, 0]); });
  // back rows
  for (let r = 0; r < 6; r++) { const z = -44 - r * 20; slab(b, T("asphalt", PAL.road), -130, 130, z + 7.2, z + 12, 0.05); slab(b, T("pave", PAL.pave), -130, 130, z + 5.6, z + 7.2, 0.09); slab(b, W, -130, 130, z + 9.5, z + 9.66, 0.062);
    for (let i = -9; i <= 9; i++) { const x = i * 13.5 + (r % 2) * 6.75, s = r * 31 + i + 40; if (Math.abs(x - PIZZA[0]) < 9 && r === 2) continue; if (r === 0 && i === 0) continue; const near = r < 2 && Math.abs(i) < 3; b.at([x, 0, z], 0, () => house(b, { w: 7.8 + rnd(s, 1) * 2, h: 4.2 + rnd(s, 2) * 1.6, wall: WALLS[s % 6], roof: ROOFS[(s * 3) % 5], shut: SHUT[s % 5], door: DOOR[s % 4], lod: !near, seed: s })); if (rnd(s, 5) > 0.25) tree(b, x + 6.7, z + 2 - rnd(s, 6) * 5, s, 0.9 + rnd(s, 7) * 0.4); if (rnd(s, 8) > 0.5) pine(b, x - 6.2, z - 5, 1.1); if (rnd(s, 9) > 0.55) bush(b, x + 4, z + 4.9, s, 1); if (rnd(s, 10) > 0.8) car(b, x, z + 8.4, ["#3f8df0", "#ffc42e", "#e8445a", "#38b59a"][s % 4]); } }
  for (let r = 0; r < 3; r++) for (let i = -8; i <= 8; i++) { const s = r * 17 + i + 400; b.at([i * 15, 0, 48 + r * 22], Math.PI, () => house(b, { wall: WALLS[s % 6], roof: ROOFS[s % 5], shut: SHUT[s % 5], lod: true, seed: s, h: 4.4 + rnd(s, 1) })); if (i % 2) tree(b, i * 15 + 7, 48 + r * 22, s, 1.2); }
  // church, for the skyline
  b.at([-38, 0, -96], 0.1, () => { b.box(T("stone", "#ead7b4"), [6, 15, 6], [0, 7.5, 0]); b.cyl(T("roof", "#5f6fa8"), 0.05, 4.7, 9, [0, 19.4, 0], { seg: 4, rot: [0, Math.PI / 4, 0] }); b.cyl(W, 1.3, 1.3, 0.15, [0, 11.5, 3.05], { rot: [Math.PI / 2, 0, 0] }); b.box(M("#241c4a"), [0.12, 1, 0.05], [0, 11.9, 3.16]); b.box(M("#241c4a"), [0.7, 0.12, 0.05], [0.3, 11.5, 3.16]); b.box(T("stone", "#ead7b4"), [8, 8, 15], [0, 4, -9]); });
  hills(b, 0, -30, 5);
  // pizzeria: sign board under the gable, awning, tables
  b.at(PIZZA, 0, () => {
    house(b, { w: 10, d: 7.5, h: 6.6, wall: "#f6e2bd", roof: "#e8432b", shut: "#2f9e4e", door: "#2f9e4e", hole: true, seed: 2 });
    for (let i = 0; i < 12; i++) b.box(M(i % 2 ? "#ffffff" : "#e5322d"), [0.85, 0.08, 1.7], [-4.7 + i * 0.85, 3.25, 4.5], { rot: [0.42, 0, 0], r: 0.02 });
    for (const x of [-3, 3.4]) { b.cyl(M("#fff6e4"), 0.7, 0.7, 0.08, [x, 0.95, 6]); b.cyl(M("#8a5b3b"), 0.07, 0.07, 0.9, [x, 0.5, 6]); b.cyl(M("#e5322d"), 0.05, 1.4, 0.5, [x, 2.7, 6]); b.cyl(M("#ffffff"), 0.04, 0.04, 1.8, [x, 1.8, 6]); }
  });
  const g0 = b.build(); G.add(g0, skyDome());
  // the sign hangs in front of the pizzeria roof edge, so it is its own object
  const ps = new Builder(); ps.at([PIZZA[0], 7.45, PIZZA[2] + 4.5], 0, () => { ps.box(M("#ffffff"), [8.7, 2.3, 0.2], [0, 0, 0], { r: 0.1 }); ps.box(picture("pizzeria", 2048, 512, (g, w, h) => { g.fillStyle = "#d8262b"; g.fillRect(0, 0, w, h); g.fillStyle = "#2f9e4e"; g.fillRect(0, 0, w, 44); g.fillRect(0, h - 44, w, 44); g.fillStyle = "#fff"; g.fillRect(0, 44, w, 14); g.fillRect(0, h - 58, w, 14); g.font = "900 270px 'Arial Black', Arial"; g.textAlign = "center"; g.textBaseline = "middle"; g.lineWidth = 26; g.strokeStyle = "#7a0f18"; g.lineJoin = "round"; g.strokeText("PIZZERIA", w / 2 + 60, h / 2 + 12, 1500); g.fillStyle = "#ffe9a8"; g.fillText("PIZZERIA", w / 2 + 60, h / 2 + 12, 1500); g.save(); g.translate(165, 262); g.rotate(-0.25); g.beginPath(); g.moveTo(0, 140); g.lineTo(-105, -90); g.quadraticCurveTo(0, -140, 105, -90); g.closePath(); g.fillStyle = "#ffd257"; g.fill(); g.lineWidth = 34; g.strokeStyle = "#c9803a"; g.beginPath(); g.moveTo(-105, -90); g.quadraticCurveTo(0, -140, 105, -90); g.stroke(); g.fillStyle = "#d8262b"; for (const [x, y] of [[-35, -45], [38, -40], [2, 35]]) { g.beginPath(); g.arc(x, y, 24, 0, 7); g.fill(); } g.restore(); }), [8.4, 2.0, 0.24], [0, 0, 0.02], { keepUV: true, r: 0 }); }); const psg = ps.build(); G.add(psg);
  // Grandma's house in two states: whole roof, and with the hole
  const mk = (hole: boolean) => { const q = new Builder(); q.at(GRAN, 0, () => { house(q, { w: 10, d: 8, h: 5.6, wall: "#ead2ae", stone: true, roof: "#f14a23", shut: "#14918f", door: "#8d2f77", hole, seed: 4 }); }); const g = q.build(); G.add(g); return g; };
  const mt = new THREE.Matrix4(); const whole = mk(false), broken = mk(true);
  const gd = new Builder(); gd.at(GRAN, 0, () => { picket(gd, -7, -1, 6.4); picket(gd, 1.4, 7, 6.4); bush(gd, -3.6, 5.2, 3, 1.1, "#ff7fb0"); bush(gd, 3.8, 5.2, 8, 1.1, "#ffd23f"); tree(gd, 8.2, 2.2, 5, 1.2); tree(gd, -8.6, 1, 9, 1.25); pot(gd, -1.6, 4.9, "#ff5b6e", 1.2); pot(gd, 2, 4.9, "#ffffff", 1.2); mailbox(gd, 2.6, 7); lamp(gd, -7.6, 7.4); }); G.add(gd.build());
  // roof debris: a ring of loose tiles round each neck, plus tiles and planks thrown out by the crash
  const ring = new Builder(); for (const [c, h, w] of [[GRAN, 7.65, 2.5], [PIZZA, 8.45, 2.6]] as [V3, number, number][]) for (const back of [1, -1]) for (let i = 0; i < 13; i++) { const a = -0.25 + (i / 12) * (Math.PI + 0.5), x = Math.cos(a) * w, dz = Math.sin(a) * 1.25; ring.box(i % 4 === 3 ? T("wood", "#a8683a") : T("roof", "#e2572e"), i % 4 === 3 ? [0.22, 1.1, 0.12] : [0.62, 0.5, 0.12], [c[0] + x, h - dz * 0.8 + rnd(i, 4) * 0.25, c[2] + back * (1.75 + dz)], { rot: [(rnd(i, 1) - 0.3) * 1.3 * back, rnd(i, 2) * 2, (rnd(i, 3) - 0.5) * 1.8] }); } const rg = ring.build(); G.add(rg);
  const N = 90, deb = new THREE.InstancedMesh(new THREE.BoxGeometry(0.6, 0.12, 0.5), new THREE.MeshLambertMaterial({ color: "#ffffff" }), N); deb.castShadow = true; deb.frustumCulled = false; for (let i = 0; i < N; i++) deb.setColorAt(i, new THREE.Color(i % 5 === 4 ? "#a8683a" : ["#e2572e", "#f14a23", "#c9421f"][i % 3])); G.add(deb);
  const debris = (i: number, fr: number, m: THREE.Matrix4) => { // ballistic arcs that end where they land
    const a0 = rnd(i, 11) * 2 - 1, a = (i % 2 ? 0 : Math.PI) + a0 * 1.12, sp = 2.5 + rnd(i, 12) * 6.5, vy = 8 + rnd(i, 13) * 10, y0 = 8, floorY = 0.12, tl = (vy + Math.sqrt(vy * vy + 2 * 17 * (y0 - floorY))) / 17, s = Math.min(fr / 21, tl), sc = i % 5 === 4 ? 1.7 : 0.7 + rnd(i, 14) * 0.6;
    m.compose(new THREE.Vector3(GRAN[0] + Math.cos(a) * (1.2 + sp * s), y0 + vy * s - 8.5 * s * s, GRAN[2] + 2.2 + Math.abs(Math.sin(a)) * sp * s * 1.15), new THREE.Quaternion().setFromEuler(new THREE.Euler(s * (4 + rnd(i, 15) * 7), a, s * (3 + rnd(i, 16) * 6))), new THREE.Vector3(sc, 1, i % 5 === 4 ? 0.4 : 1)); };
  // life: clouds, pigeons and drifting leaves
  const cl = clouds(15, 7, 62, 330); G.add(cl);
  const birds: THREE.Group[] = []; const bg = new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(0.5, 0.12), new THREE.Vector2(0.9, 0), new THREE.Vector2(0.45, -0.06)]); const wing = new THREE.ShapeGeometry(bg), bm = new THREE.MeshBasicMaterial({ color: "#ffffff", side: THREE.DoubleSide, fog: false });
  for (let i = 0; i < 9; i++) { const q = new THREE.Group(); for (const s of [-1, 1]) { const w = new THREE.Mesh(wing, bm); w.scale.x = s; q.add(w); } birds.push(q); G.add(q); }
  const leaf = new THREE.InstancedMesh(new THREE.ShapeGeometry(new THREE.Shape([[0, -0.07], [0.028, -0.02], [0.03, 0.02], [0, 0.08], [-0.03, 0.02], [-0.028, -0.02]].map(([x, y]) => new THREE.Vector2(x, y)))), new THREE.MeshLambertMaterial({ color: "#8fd152", side: THREE.DoubleSide }), 60); leaf.frustumCulled = false; G.add(leaf); const eu = new THREE.Euler();
  return { group: G, light: { sun: [-0.62, 0.95, 0.72], sunCol: "#fff0d2", sunI: 2.45, sky: "#dcebff", ground: "#c9c39a", hemiI: 1.42, tint: [1, 1, 1], shadowR: 16, fog: ["#cfe6fb", 90, 480], ao: 2.4, bloom: 0.35 },
    update: (f, a) => {
      whole.visible = !a.hole; broken.visible = !!a.hole; psg.visible = !a.noSign; rg.visible = !!a.hole; deb.visible = a.crash !== undefined; if (deb.visible) { for (let i = 0; i < N; i++) { debris(i, a.crash, mt); deb.setMatrixAt(i, mt); } deb.instanceMatrix.needsUpdate = true; } cl.rotation.y = f * 0.00016;
      birds.forEach((q, i) => { const t = f * 0.012 + i * 0.7, R = 22 + i * 3; q.position.set((a.bx ?? 20) + Math.cos(t * 0.5 + i) * R, (a.by ?? 17) + i * 0.9 + Math.sin(t) * 1.2, (a.bz ?? -30) + Math.sin(t * 0.5 + i) * R * 0.5); q.rotation.y = -t * 0.5 - i; q.children.forEach((w) => (w.rotation.x = Math.sin(f * 0.55 + i) * 0.7)); });
      for (let i = 0; i < 60; i++) { const t = f / 30, x = (a.lx ?? 0) - 12 + ((rnd(i, 1) * 24 + t * (0.6 + rnd(i, 2) * 0.8)) % 24), y = 4.5 * (1 - ((rnd(i, 3) + t * 0.07 * (1 + rnd(i, 4))) % 1)); mt.makeRotationFromEuler(eu.set(t * 2 + i, i, t * 1.4 + i)); const px = x + Math.sin(t * 2 + i) * 0.2, pz = (a.lz ?? 0) - 8 + rnd(i, 5) * 14; mt.setPosition(px, Math.hypot(px - a.camx, y - a.camy, pz - a.camz) < 3.2 ? -5 : y + 0.12, pz); leaf.setMatrixAt(i, mt); } leaf.instanceMatrix.needsUpdate = true;
    } };
};
void clamp; void smooth; void window1;
