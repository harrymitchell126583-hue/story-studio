// Renderer, post chain and billboard actors. Everything is posed from scratch for each frame: no state survives.
import * as THREE from "three";
import { BlendFunction, BloomEffect, EffectComposer, EffectPass, HueSaturationEffect, BrightnessContrastEffect, RenderPass } from "postprocessing";
import { N8AOPostPass } from "n8ao";
import { LensBlur } from "./lensblur";
import type { FloorMirror } from "./gloss";
import { Pen } from "./pen";
import { drawCharacter, type Extra, type Face, type Outfit, type Pose } from "../cast/rig";
import type { V3 } from "./util";

export type Cam = { pos: V3; look: V3; fov: number; roll?: number; focus?: V3; blur?: number };
export type ActorSpec = { key: string; outfit: Outfit; pose: Pose; face: Face; extra?: Extra; pos: V3; /** metres per head width */ s?: number; tilt?: number; noShadow?: boolean; noBlob?: boolean; blobY?: number; order?: number; mirror?: boolean; roll?: number };
/** any flat drawing in the world: hands, paper, insert art. Size in metres, drawn in a w x h unit space centred on 0,0 */
export type CardSpec = { key: string; pos: V3; w: number; h: number; draw: (p: Pen) => void; shadow?: boolean; tilt?: number; /** lies on the ground, x to the right, drawing-down toward +z */ flat?: boolean; order?: number; roll?: number; px?: number; lit?: boolean };
export type Light = { sun: V3; sunCol: string; sunI: number; sky: string; ground: string; hemiI: number; tint: V3; shadowR: number; center?: V3; fog?: [string, number, number]; bg?: string; ao?: number; bloom?: number; /** colour strength, opt-in; 0.05 when left out */ sat?: number };
export interface SetDef { group: THREE.Object3D; light: Light; /** polished floor, opt-in */ mirror?: FloorMirror; update?: (f: number, a: Record<string, number>) => void }

const AW = 3.4, AH = 4.5, GROUND = 0.35; // actor canvas in head units
class Card {
  canvas = document.createElement("canvas"); tex!: THREE.CanvasTexture; mesh: THREE.Mesh; caster: THREE.Mesh; mat: THREE.MeshBasicMaterial; cmat: THREE.MeshBasicMaterial; w = 0; h = 0; pen!: Pen; used = false;
  constructor(scene: THREE.Scene) {
    this.mat = new THREE.MeshBasicMaterial({ transparent: true, alphaTest: 0.02, fog: false, side: THREE.DoubleSide, toneMapped: false });
    // the canvas is premultiplied in sRGB: get the true colour back here, three multiplies by alpha at the end
    this.mat.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace("#include <map_fragment>", `#include <map_fragment>
      { float A = max(diffuseColor.a, 0.004); vec3 q = clamp(sRGBTransferOETF(vec4(diffuseColor.rgb, 1.0)).rgb / A, 0.0, 1.0); diffuseColor.rgb = sRGBTransferEOTF(vec4(q, 1.0)).rgb; }`); };
    this.cmat = new THREE.MeshBasicMaterial({ alphaTest: 0.5, colorWrite: false, depthWrite: false, side: THREE.DoubleSide }); this.cmat.shadowSide = THREE.DoubleSide;
    const g = new THREE.PlaneGeometry(1, 1); this.mesh = new THREE.Mesh(g, this.mat); this.caster = new THREE.Mesh(g, this.cmat); this.caster.castShadow = true; this.mesh.frustumCulled = this.caster.frustumCulled = false; scene.add(this.mesh, this.caster);
  }
  size(w: number, h: number) { w = Math.round(w); h = Math.round(h); if (w === this.w && h === this.h) return; this.w = w; this.h = h; this.canvas = document.createElement("canvas"); this.canvas.width = w; this.canvas.height = h; this.tex?.dispose(); this.tex = new THREE.CanvasTexture(this.canvas); this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.anisotropy = 8; this.tex.generateMipmaps = true; this.tex.minFilter = THREE.LinearMipmapLinearFilter; this.tex.premultiplyAlpha = true; this.mat.map = this.cmat.map = this.tex; this.mat.needsUpdate = this.cmat.needsUpdate = true; this.mat.premultipliedAlpha = true; this.mat.blending = THREE.CustomBlending; this.mat.blendSrc = THREE.OneFactor; this.mat.blendDst = THREE.OneMinusSrcAlphaFactor; this.pen = new Pen(this.canvas.getContext("2d", { willReadFrequently: true })!); }
}
const blobTex = () => { const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d")!, q = g.createRadialGradient(64, 64, 4, 64, 64, 62); q.addColorStop(0, "rgba(30,14,80,.62)"); q.addColorStop(0.45, "rgba(30,14,80,.36)"); q.addColorStop(1, "rgba(30,14,80,0)"); g.fillStyle = q; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); };

export class Engine {
  scene = new THREE.Scene(); cam = new THREE.PerspectiveCamera(40, 16 / 9, 0.1, 900); sun = new THREE.DirectionalLight(); hemi = new THREE.HemisphereLight();
  composer: EffectComposer; ao: any; lens = new LensBlur({ maxCoC: 26, nearScale: 1.1 }); bloom: BloomEffect; hue = new HueSaturationEffect({ saturation: 0.05 }); cards = new Map<string, Card>(); blobs: THREE.Mesh[] = []; blobMat: THREE.MeshBasicMaterial; sets = new Map<string, SetDef>(); H: number;
  constructor(public gl: THREE.WebGLRenderer, w: number, h: number, public makers: Record<string, () => SetDef>) {
    this.H = h; gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFShadowMap; gl.toneMapping = THREE.NoToneMapping; gl.setPixelRatio(1); gl.setOpaqueSort((a: any, b: any) => a.groupOrder - b.groupOrder || a.renderOrder - b.renderOrder || a.id - b.id); // creation order inside a set, never load order
     gl.setSize(w, h, false);
    this.sun.castShadow = true; this.sun.shadow.mapSize.set(4096, 4096); this.sun.shadow.radius = 3.2; this.sun.shadow.bias = -0.0004; this.sun.shadow.normalBias = 0.03; this.scene.add(this.sun, this.sun.target, this.hemi);
    this.blobMat = new THREE.MeshBasicMaterial({ map: blobTex(), transparent: true, depthWrite: false, fog: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
    this.composer = new EffectComposer(gl, { frameBufferType: THREE.HalfFloatType, multisampling: 4 }); this.composer.setSize(w, h, false);
    this.composer.addPass(new RenderPass(this.scene, this.cam));
    this.ao = new N8AOPostPass(this.scene, this.cam, w, h); Object.assign(this.ao.configuration, { aoRadius: 0.55, distanceFalloff: 0.6, intensity: 2.2, color: new THREE.Color("#2b1a55"), gammaCorrection: false, accumulate: false, transparencyAware: false, aoSamples: 24, denoiseSamples: 8, denoiseRadius: 10 }); this.ao.autoDetectTransparency = false; this.composer.addPass(this.ao);
    this.composer.addPass(new EffectPass(this.cam, this.lens.pre)); this.composer.addPass(new EffectPass(this.cam, this.lens.main));
    this.bloom = new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.5, luminanceThreshold: 1.02, luminanceSmoothing: 0.25, mipmapBlur: true, levels: 6, radius: 0.65 });
    this.composer.addPass(new EffectPass(this.cam, this.bloom, this.hue, new BrightnessContrastEffect({ contrast: 0.04, brightness: 0 })));
  }
  private card(k: string) { let c = this.cards.get(k); if (!c) this.cards.set(k, (c = new Card(this.scene))); c.used = true; return c; }
  private face(o: THREE.Object3D, pos: THREE.Vector3, tilt: number, roll: number) { const d = this.cam.position.clone().sub(pos), a = Math.atan2(d.x, d.z), e = Math.atan2(d.y, Math.hypot(d.x, d.z)); o.rotation.set(-e * tilt, a, roll, "YXZ"); return a; }
  frame(set: string, f: number, cam: Cam, actors: ActorSpec[], cards: CardSpec[] = [], args: Record<string, number> = {}, blurAdd = 0) {
    for (const [k, s] of this.sets) s.group.visible = k === set;
    let S = this.sets.get(set); if (!S) { S = this.makers[set](); this.sets.set(set, S); this.scene.add(S.group); } S.update?.(f, { ...args, camx: cam.pos[0], camy: cam.pos[1], camz: cam.pos[2] });
    const L = S.light, c = this.cam;
    c.position.set(...cam.pos); c.fov = cam.fov; c.up.set(0, 1, 0); c.lookAt(...cam.look); if (cam.roll) c.rotateZ(cam.roll); c.updateProjectionMatrix(); c.updateMatrixWorld();
    const ctr = L.center ?? [cam.look[0], 0, cam.look[2]];
    const R = args.shadowR ?? L.shadowR, cc = args.scx !== undefined ? [args.scx, args.scy ?? 0, args.scz] : ctr;
    this.sun.color.set(L.sunCol); this.sun.intensity = L.sunI * (args.sunK ?? 1); const dir = new THREE.Vector3(args.sunX ?? L.sun[0], args.sunY ?? L.sun[1], args.sunZ ?? L.sun[2]).normalize(); this.sun.target.position.set(cc[0], cc[1], cc[2]); this.sun.position.copy(this.sun.target.position).addScaledVector(dir, R * 2.2); const sc = this.sun.shadow.camera; sc.left = sc.bottom = -R; sc.right = sc.top = R; sc.near = 0.1; sc.far = R * 5; sc.updateProjectionMatrix();
    this.hemi.color.set(L.sky); this.hemi.groundColor.set(L.ground); this.hemi.intensity = L.hemiI * (args.hemiK ?? 1);
    this.scene.fog = L.fog ? new THREE.Fog(L.fog[0], L.fog[1], L.fog[2]) : null; this.scene.background = L.bg ? new THREE.Color(L.bg) : null;
    this.cards.forEach((q) => (q.used = false)); let nb = 0;
    const pxPerM = (p: THREE.Vector3) => this.H / (2 * Math.tan((c.fov * Math.PI) / 360) * Math.max(0.2, p.distanceTo(c.position)));
    for (const a of actors) {
      const s = a.s ?? 0.5, foot = new THREE.Vector3(...a.pos), mid = foot.clone().setY(foot.y + 1.9 * s);
      const want = Math.min(860, Math.max(40, pxPerM(mid) * s * 1.25)), S0 = 2 ** (Math.ceil(Math.log2(want) * 3) / 3); // texture px per head, in steps
      const q = this.card(`${a.key}@${Math.round(S0 * 100)}`); // a card never changes size, so a frame cannot depend on earlier frames
      q.size(AW * S0, AH * S0); const g = q.pen.g; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, q.w, q.h); g.setTransform(S0 * (a.mirror ? -1 : 1), 0, 0, S0, (AW / 2) * S0, (AH - GROUND) * S0); g.lineJoin = "round";
      q.pen.ol = 0.026; drawCharacter(q.pen, a.outfit, a.pose, a.face, a.extra, 1); q.tex.dispose(); q.tex.needsUpdate = true;
      const place = (m: THREE.Object3D) => { m.scale.set(AW * s, AH * s, 1); m.updateMatrix(); const up = new THREE.Vector3(0, (AH / 2 - GROUND) * s, 0).applyEuler(m.rotation); m.position.copy(foot).add(up); };
      const yaw = this.face(q.mesh, foot, a.tilt ?? 0, a.roll ?? 0); place(q.mesh); q.mesh.visible = true; q.mesh.renderOrder = a.order ?? 0; q.mat.color.setRGB(...L.tint);
      const sa = Math.atan2(dir.x, dir.z); let da = sa - yaw; da = Math.atan2(Math.sin(da), Math.cos(da)); if (Math.abs(da) > Math.PI / 2) da -= Math.sign(da) * Math.PI;
      q.caster.visible = !a.noShadow; q.caster.rotation.set(0, yaw + da * 0.6, 0); place(q.caster);
      if (!a.noBlob) { let b = this.blobs[nb]; if (!b) { b = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), this.blobMat); b.renderOrder = -5; this.blobs.push(b); this.scene.add(b); } nb++; b.visible = true; b.rotation.set(-Math.PI / 2, 0, 0); const hx = (a.pose.LL.to[0] + a.pose.RL.to[0]) / 2 * s * (a.mirror ? -1 : 1); b.position.set(foot.x + Math.cos(yaw) * hx, (a.blobY ?? foot.y) + 0.006 * Math.max(1, s), foot.z - Math.sin(yaw) * hx); b.scale.set(1.15 * s, 0.7 * s, 1); }
    }
    for (let i = nb; i < this.blobs.length; i++) this.blobs[i].visible = false;
    for (const a of cards) {
      const p = new THREE.Vector3(...a.pos), pw = a.px ?? Math.min(3000, Math.max(64, pxPerM(p) * a.w * 1.2)), S0 = 2 ** (Math.ceil(Math.log2(pw) * 3) / 3) / a.w;
      const q = this.card(`${a.key}@${Math.round(S0 * 100)}`);
      q.size(a.w * S0, a.h * S0); const g = q.pen.g; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, q.w, q.h); g.setTransform(S0, 0, 0, S0, q.w / 2, q.h / 2); g.lineJoin = "round"; q.pen.ol = 0.026; a.draw(q.pen); q.tex.dispose(); q.tex.needsUpdate = true;
      this.face(q.mesh, p, a.tilt ?? 1, a.roll ?? 0); if (a.flat) q.mesh.rotation.set(-Math.PI / 2, 0, a.roll ?? 0, "YXZ"); q.mesh.position.copy(p); q.mesh.scale.set(a.w, a.h, 1); q.mesh.visible = true; q.mesh.renderOrder = a.order ?? 0; q.mat.color.setRGB(...L.tint); q.caster.visible = !!a.shadow; q.caster.rotation.copy(q.mesh.rotation); q.caster.position.copy(p); q.caster.scale.copy(q.mesh.scale);
    }
    this.cards.forEach((q) => { if (!q.used) q.mesh.visible = q.caster.visible = false; });
    const fd = c.getWorldDirection(new THREE.Vector3()), fp = new THREE.Vector3(...(cam.focus ?? cam.look)); this.lens.focus = Math.max(0.2, fp.sub(c.position).dot(fd)); this.lens.cInf = (cam.blur ?? 0) + blurAdd;
    this.bloom.intensity = L.bloom ?? 0.45; this.hue.saturation = L.sat ?? 0.05; this.ao.configuration.intensity = L.ao ?? 2.2; this.ao.configuration.aoRadius = args.aoR ?? 0.55;
    c.near = args.near ?? 0.1; c.updateProjectionMatrix();
    S.mirror?.render(this.gl, this.scene, c, [this.blobMat]);
    this.composer.render(0);
  }
}
