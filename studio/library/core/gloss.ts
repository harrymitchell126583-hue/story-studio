// Polished surfaces: a floor that mirrors the scene softly, lacquered car paint, and pressed-metal locker doors.
import * as THREE from "three";
import { canvasTex } from "./tex";
import { dark, light, mixc } from "./util";

/** Floor at y = 0. The scene is drawn once more from below the floor, then blurred along the view and added by viewing angle. */
export class FloorMirror {
  mat: THREE.MeshLambertMaterial; private rt = new THREE.WebGLRenderTarget(960, 540, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }); private cam = new THREE.PerspectiveCamera(); private m = new THREE.Matrix4(); private clip = [new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.004)];
  constructor(map: THREE.Texture, near = 0.16, far = 0.62, public blur = 0.011) {
    this.mat = new THREE.MeshLambertMaterial({ map }); this.mat.userData.keepUV = true;
    this.mat.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, { uRf: { value: this.rt.texture }, uRm: { value: this.m }, uK: { value: new THREE.Vector3(near, far, blur) } });
      sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nuniform mat4 uRm; varying vec4 vRf;").replace("#include <project_vertex>", "#include <project_vertex>\nvRf = uRm * modelMatrix * vec4(transformed, 1.0);");
      sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nuniform sampler2D uRf; uniform vec3 uK; varying vec4 vRf;").replace("#include <opaque_fragment>", `
        { float sunny = smoothstep(0.62, 1.05, dot(outgoingLight, vec3(0.3, 0.6, 0.1))); outgoingLight *= mix(vec3(0.93, 0.95, 1.0), vec3(1.12, 1.15, 0.98), sunny);
          vec2 q = vRf.xy / vRf.w; vec3 r = vec3(0.0); float w = 0.0;
          for (int i = -5; i <= 5; i++) { float k = exp(-float(i * i) * 0.09); r += k * min(textureLod(uRf, q + vec2(0.0, float(i) * uK.z), 1.0).rgb, vec3(1.6)); w += k; }
          float fr = mix(uK.x, uK.y, pow(1.0 - abs(dot(normalize(vViewPosition), normalize(vNormal))), 2.0));
          outgoingLight = mix(outgoingLight, r / w, fr); }
        #include <opaque_fragment>`);
    };
  }
  render(gl: THREE.WebGLRenderer, scene: THREE.Scene, c: THREE.PerspectiveCamera, hide: THREE.Material[]) {
    const p = c.position, d = c.getWorldDirection(new THREE.Vector3()), u = new THREE.Vector3(0, 1, 0).applyQuaternion(c.quaternion), v = this.cam;
    v.position.set(p.x, -p.y, p.z); v.up.set(u.x, -u.y, u.z); v.lookAt(p.x + d.x, -p.y - d.y, p.z + d.z); v.projectionMatrix.copy(c.projectionMatrix); v.projectionMatrixInverse.copy(c.projectionMatrixInverse); v.updateMatrixWorld();
    // the mirrored up vector flips the picture; the lookup below uses the same camera, so it lands right
    this.m.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(v.projectionMatrix).multiply(v.matrixWorldInverse);
    const was = hide.map((q) => q.visible), rt = gl.getRenderTarget(), cp = gl.clippingPlanes, ac = gl.autoClear; hide.forEach((q) => (q.visible = false)); this.mat.visible = false;
    gl.clippingPlanes = this.clip; gl.autoClear = true; gl.setRenderTarget(this.rt); gl.clear(); gl.render(scene, v); gl.setRenderTarget(rt); gl.clippingPlanes = cp; gl.autoClear = ac;
    hide.forEach((q, i) => (q.visible = was[i])); this.mat.visible = true;
  }
}

const cache = new Map<string, THREE.Material>();
/** lacquer: sky on top, a crisp horizon, dark flanks */
export const paint = (c: string, k = 1) => { const id = `p${c}${k}`; let m = cache.get(id); if (!m) {
  const map = canvasTex(256, 256, (g, w, h) => { const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, light(c, 0.62 * k)); q.addColorStop(0.24, light(c, 0.38 * k)); q.addColorStop(0.42, light(c, 0.16 * k)); q.addColorStop(0.47, dark(c, 0.1)); q.addColorStop(0.6, c); q.addColorStop(0.8, mixc(c, "#c8a888", 0.14 * k)); q.addColorStop(1, dark(c, 0.3)); g.fillStyle = q; g.fillRect(0, 0, w, h);
    const s = g.createRadialGradient(w * 0.66, h * 0.24, 2, w * 0.66, h * 0.24, 46); s.addColorStop(0, "#ffffffee"); s.addColorStop(0.35, "#ffffff66"); s.addColorStop(1, "#ffffff00"); g.fillStyle = s; g.fillRect(0, 0, w, h); }, false);
  m = new THREE.MeshMatcapMaterial({ matcap: map }); cache.set(id, m); } return m; };

/** one pressed door, 0.57 x 1.5: rounded panel, louvres with lit lips, name card, sheen */
export const lockerDoor = (c: string, v = 0) => { const id = `l${c}${v}`; let m = cache.get(id); if (!m) {
  const map = canvasTex(384, 1024, (g, w, h) => {
    const rr = (x: number, y: number, a: number, b: number, r: number) => { g.beginPath(); g.roundRect(x, y, a, b, r); };
    g.fillStyle = dark(c, 0.32); g.fillRect(0, 0, w, h); rr(5, 4, w - 10, h - 8, 12); g.fillStyle = dark(c, 0.06); g.fill(); g.fillStyle = light(c, 0.28); g.fillRect(8, 10, 5, h - 20);
    // pressed panel
    rr(34, 34, w - 68, h - 68, 34); g.fillStyle = dark(c, 0.3); g.fill(); rr(39, 40, w - 74, h - 76, 32); g.fillStyle = light(c, 0.26); g.fill();
    rr(39, 39, w - 80, h - 80, 31); const q = g.createLinearGradient(0, 0, w * 0.5, h); q.addColorStop(0, light(c, 0.05)); q.addColorStop(0.4, light(c, 0.08)); q.addColorStop(0.75, mixc(c, "#ff9c86", 0.14)); q.addColorStop(1, mixc(c, "#ffa67c", 0.22)); g.fillStyle = q; g.fill();
    g.save(); g.clip(); g.globalAlpha = 0.07; g.fillStyle = "#ffffff"; g.beginPath(); g.moveTo(w * 0.62, 0); g.lineTo(w * 0.86, 0); g.lineTo(w * 0.3, h); g.lineTo(w * 0.06, h); g.fill(); g.globalAlpha = 0.05; g.beginPath(); g.moveTo(w * 0.93, 0); g.lineTo(w, 0); g.lineTo(w * 0.44, h); g.lineTo(w * 0.37, h); g.fill(); g.restore();
    const lou = (y: number, n: number) => { for (let i = 0; i < n; i++) { rr(92, y + i * 27, w - 184, 15, 7); g.fillStyle = dark(c, 0.48); g.fill(); rr(94, y + 14 + i * 27, w - 188, 5, 2); g.fillStyle = light(c, 0.34); g.fill(); } };
    lou(96, 6); lou(h - 236, 5);
    g.save(); g.translate(w / 2, 318); g.rotate((v % 3 - 1) * 0.035); g.fillStyle = dark(c, 0.4); rr(-50, -25, 104, 62, 5); g.fill(); g.fillStyle = "#f7ecd6"; rr(-52, -30, 104, 60, 5); g.fill(); g.fillStyle = "#c9b9a4"; g.fillRect(-34, -8, 52, 5); g.fillRect(-34, 6, 34, 5); g.restore();
    if (v === 2) { g.save(); g.translate(w * 0.55, 640); g.rotate(-0.06); g.fillStyle = dark(c, 0.35); g.fillRect(-54, -74, 120, 160); g.fillStyle = "#f4efe6"; g.fillRect(-60, -80, 120, 160); g.fillStyle = "#b9b0c4"; for (let i = 0; i < 7; i++) g.fillRect(-44, -58 + i * 19, 88 - (i % 3) * 18, 5); g.restore(); }
    // lever and its cast shade
    rr(300, 470, 32, 120, 14); g.fillStyle = dark(c, 0.38); g.fill(); rr(292, 455, 30, 118, 13); g.fillStyle = "#8f8ba0"; g.fill(); rr(294, 457, 21, 112, 10); g.fillStyle = "#d8d6e2"; g.fill(); rr(298, 464, 7, 84, 3); g.fillStyle = "#ffffff"; g.fill();
  }, false); m = new THREE.MeshLambertMaterial({ map }); m.userData.keepUV = true; cache.set(id, m); } return m; };
