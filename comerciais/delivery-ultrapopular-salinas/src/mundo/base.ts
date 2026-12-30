import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
export const COR = {red: '#D3101A', redDeep: '#8C0A10', yellow: '#FFB800', white: '#FFFFFF', green: '#1FA855', tinta: '#1B1416'};
const cache = new Map<string, THREE.MeshStandardMaterial>();
export const mat = (cor: string, rug = 0.4, metal = 0) => {
  const k = `${cor}|${rug}|${metal}`;
  if (!cache.has(k)) cache.set(k, new THREE.MeshStandardMaterial({color: cor, roughness: rug, metalness: metal}));
  return cache.get(k)!;
};
export const cromo = () => mat('#DDE1E6', 0.16, 1);
export const latao = () => mat('#E9B84A', 0.24, 1);
export const malha = (g: THREE.BufferGeometry, m: THREE.Material | THREE.Material[], x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); return o; };
export const caixa = (w: number, h: number, d: number, r: number, m: THREE.Material, x = 0, y = 0, z = 0) => malha(new RoundedBoxGeometry(w, h, d, 4, r), m, x, y, z);
export const sombra = <O extends THREE.Object3D>(o: O) => { o.traverse((m) => { if ((m as THREE.Mesh).isMesh && !m.userData.semSombra) { m.castShadow = true; m.receiveShadow = true; } }); return o; };
export const grupo = (...f: THREE.Object3D[]) => { const g = new THREE.Group(); f.forEach((o) => g.add(o)); return g; };
export const ale = (i: number, k = 0) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
export const retangulo = (w: number, h: number, r: number) => {
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0, false);
  s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2, false);
  s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false);
  // Pontos repetidos entre reta e arco estragam o chanfro.
  const p = s.getPoints(12).filter((q, i, l) => i === 0 || q.distanceTo(l[i - 1]) > 1e-4); if (p[0].distanceTo(p[p.length - 1]) < 1e-4) p.pop();
  return new THREE.Shape(p);
};
/** Plano com cantos redondos e UV de 0 a 1. */
export const face = (w: number, h: number, r: number, m: THREE.Material) => {
  const g = new THREE.ShapeGeometry(retangulo(w, h, r), 10), p = g.attributes.position, u = g.attributes.uv;
  for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5);
  return new THREE.Mesh(g, m);
};
export const placa = (w: number, h: number, r: number, d: number, m: THREE.Material, b = 0.06) => {
  const g = new THREE.ExtrudeGeometry(retangulo(w - 2 * b, h - 2 * b, Math.max(0.01, r - b)), {depth: d - 2 * b, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 4, curveSegments: 12});
  g.translate(0, 0, -(d - 2 * b) / 2); return new THREE.Mesh(g, m);
};
export const tela = (w: number, h: number, pinta: (c: CanvasRenderingContext2D) => void) => {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; pinta(cv.getContext('2d')!);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
};
export const foto = (tex: THREE.Texture, alt: number) => {
  const im = tex.image as HTMLImageElement, w = (alt * im.width) / im.height;
  const g = new THREE.PlaneGeometry(w, alt); g.translate(0, alt / 2, 0);
  const o = new THREE.Mesh(g, new THREE.MeshBasicMaterial({map: tex, alphaTest: 0.4, alphaToCoverage: true, side: THREE.DoubleSide, toneMapped: false}));
  o.customDepthMaterial = new THREE.MeshDepthMaterial({depthPacking: THREE.RGBADepthPacking, map: tex, alphaTest: 0.4});
  return o;
};
