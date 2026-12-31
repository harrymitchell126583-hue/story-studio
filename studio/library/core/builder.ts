// Static geometry builder: everything is baked into one mesh per material, so big towns stay cheap to draw.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { V3 } from "./util";
type Opt = { rot?: V3; r?: number; keepUV?: boolean; noShadow?: boolean };
const E = new THREE.Euler(), Q = new THREE.Quaternion(), S1 = new THREE.Vector3(1, 1, 1);
export class Builder {
  private buckets = new Map<string, { m: THREE.Material; g: THREE.BufferGeometry[]; shadow: boolean }>();
  private stack: THREE.Matrix4[] = [new THREE.Matrix4()];
  at(p: V3, ry: number, fn: () => void, s = 1) {
    const m = new THREE.Matrix4().compose(new THREE.Vector3(...p), Q.setFromEuler(E.set(0, ry, 0)).clone(), new THREE.Vector3(s, s, s));
    this.stack.push(this.stack[this.stack.length - 1].clone().multiply(m)); fn(); this.stack.pop();
  }
  geo(m: THREE.Material, g0: THREE.BufferGeometry, p: V3, o: Opt = {}) {
    let g = g0.index ? g0.toNonIndexed() : g0; if (!g.attributes.normal) g.computeVertexNormals();
    for (const k of Object.keys(g.attributes)) if (!["position", "normal", "uv"].includes(k)) g.deleteAttribute(k);
    g.morphAttributes = {}; g.clearGroups();
    const tile = m.userData.tile as number | undefined, P = g.attributes.position, N = g.attributes.normal;
    if (!g.attributes.uv) g.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(P.count * 2), 2));
    if (tile && !o.keepUV) { // box mapping in metres, offset by position so neighbours do not repeat
      const U = g.attributes.uv; for (let i = 0; i < P.count; i += 3) { const ax = Math.abs(N.getX(i) + N.getX(i + 1) + N.getX(i + 2)), ay = Math.abs(N.getY(i) + N.getY(i + 1) + N.getY(i + 2)), az = Math.abs(N.getZ(i) + N.getZ(i + 1) + N.getZ(i + 2));
        for (let j = i; j < i + 3; j++) { const x = P.getX(j) + p[0], y = P.getY(j) + p[1], z = P.getZ(j) + p[2]; if (ay >= ax && ay >= az) U.setXY(j, x / tile, -z / tile); else if (ax > az) U.setXY(j, z / tile, y / tile); else U.setXY(j, x / tile, y / tile); } }
    }
    const L = new THREE.Matrix4().compose(new THREE.Vector3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...(o.rot ?? [0, 0, 0]))), S1);
    g.applyMatrix4(this.stack[this.stack.length - 1].clone().multiply(L));
    const k = m.uuid + (o.noShadow ? "n" : ""); let b = this.buckets.get(k); if (!b) this.buckets.set(k, (b = { m, g: [], shadow: !o.noShadow })); b.g.push(g);
  }
  box(m: THREE.Material, s: V3, p: V3, o: Opt = {}) { const r = o.r ?? Math.min(0.03, Math.min(...s) * 0.25); this.geo(m, r > 0 ? new RoundedBoxGeometry(s[0], s[1], s[2], 2, r) : new THREE.BoxGeometry(...s), p, o); }
  cyl(m: THREE.Material, r0: number, r1: number, h: number, p: V3, o: Opt & { seg?: number } = {}) { this.geo(m, new THREE.CylinderGeometry(r0, r1, h, o.seg ?? 20), p, o); }
  sph(m: THREE.Material, r: number, p: V3, s: V3 = [1, 1, 1], o: Opt & { d?: number } = {}) { const g = new THREE.SphereGeometry(r, o.d ?? 16, Math.round((o.d ?? 16) * 0.7)); g.scale(...s); this.geo(m, g, p, o); }
  tor(m: THREE.Material, R: number, r: number, p: V3, o: Opt & { arc?: number } = {}) { this.geo(m, new THREE.TorusGeometry(R, r, 10, 32, o.arc ?? Math.PI * 2), p, o); }
  plane(m: THREE.Material, w: number, h: number, p: V3, o: Opt = {}) { this.geo(m, new THREE.PlaneGeometry(w, h), p, o); }
  lathe(m: THREE.Material, pts: [number, number][], p: V3, o: Opt = {}) { this.geo(m, new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), 28), p, o); }
  ext(m: THREE.Material, pts: [number, number][], depth: number, p: V3, o: Opt = {}) { const s = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y))); this.geo(m, new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false }), p, o); }
  tube(m: THREE.Material, pts: V3[], r: number, o: Opt = {}) { this.geo(m, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((q) => new THREE.Vector3(...q))), pts.length * 8, r, 8), [0, 0, 0], o); }
  build() { const G = new THREE.Group(); for (const { m, g, shadow } of this.buckets.values()) { const q = mergeGeometries(g)!; const mesh = new THREE.Mesh(q, m); mesh.castShadow = shadow && !(m as THREE.MeshBasicMaterial).isMeshBasicMaterial && !m.transparent; mesh.receiveShadow = true; G.add(mesh); g.forEach((x) => x.dispose()); } this.buckets.clear(); return G; }
}
