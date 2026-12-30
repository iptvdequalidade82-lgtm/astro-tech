import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {mergeGeometries, mergeVertices} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {matVertice} from './materiais';

/** Ruído fixo por índice (0..1): mesmo número sempre, em qualquer worker do render. */
export const acaso = (i: number, k = 0) => {
  const s = Math.sin(i * 127.1 + k * 311.7 + 17.3) * 43758.5453;
  return s - Math.floor(s);
};

// ---------- primitivas com canto arredondado, em cache ----------
const cache = new Map<string, THREE.BufferGeometry>();
const prim = (chave: string, fazer: () => THREE.BufferGeometry) => {
  let g = cache.get(chave);
  if (!g) {
    g = fazer();
    for (const a of Object.keys(g.attributes)) if (a !== 'position' && a !== 'normal') g.deleteAttribute(a);
    g.clearGroups();
    g = mergeVertices(g, 1e-4);
    cache.set(chave, g);
  }
  return g;
};

type Giro = {rx?: number; ry?: number; rz?: number};
type Opc = Giro & {r?: number; s?: number; esc?: [number, number, number]};

/** Junta dezenas de peças coloridas numa geometria só (cor por vértice): um prédio inteiro = 1 draw call. */
export class Massa {
  private partes: THREE.BufferGeometry[] = [];
  private pilha: THREE.Matrix4[] = [new THREE.Matrix4()];

  por(geo: THREE.BufferGeometry, cor: string, x: number, y: number, z: number, o: Opc = {}) {
    const g = geo.clone();
    const e = o.esc ?? [1, 1, 1];
    const m = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(o.rx ?? 0, o.ry ?? 0, o.rz ?? 0)), new THREE.Vector3(...e));
    g.applyMatrix4(m.premultiply(this.pilha[this.pilha.length - 1]));
    const n = g.attributes.position.count, c = new THREE.Color(cor), a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b;}
    g.setAttribute('color', new THREE.BufferAttribute(a, 3));
    this.partes.push(g);
    return this;
  }
  /** Tudo que for posto dentro de `fn` fica no sistema de coordenadas (x,y,z,giro). */
  em(x: number, y: number, z: number, ry: number, fn: () => void, escala = 1) {
    const m = new THREE.Matrix4().makeRotationY(ry).setPosition(x, y, z).scale(new THREE.Vector3(escala, escala, escala));
    this.pilha.push(this.pilha[this.pilha.length - 1].clone().multiply(m));
    fn();
    this.pilha.pop();
    return this;
  }
  /** Caixa de canto redondo; (x,y,z) = centro da BASE. */
  caixa(w: number, h: number, d: number, cor: string, x: number, y: number, z: number, o: Opc = {}) {
    const r = Math.min(o.r ?? 0.12, w / 2.02, h / 2.02, d / 2.02), s = o.s ?? (Math.min(w, h, d) < 0.3 ? 1 : 2);
    const g = prim(`b${w.toFixed(3)},${h.toFixed(3)},${d.toFixed(3)},${r.toFixed(3)},${s}`, () => new RoundedBoxGeometry(w, h, d, s, r));
    return this.por(g, cor, x, y + h / 2, z, o);
  }
  /** Cilindro com aresta arredondada, base em y. */
  cil(r0: number, r1: number, h: number, cor: string, x: number, y: number, z: number, o: Opc & {lados?: number} = {}) {
    const b = Math.min(o.r ?? 0.06, h / 2.1, Math.max(0.001, Math.min(r0, r1)) * 0.95), L = o.lados ?? 18;
    const g = prim(`c${r0},${r1},${h},${b},${L}`, () => {
      const p: THREE.Vector2[] = [new THREE.Vector2(0.0001, 0)];
      for (let i = 0; i <= 3; i++) {const a = (i / 3) * Math.PI / 2; p.push(new THREE.Vector2(r0 - b + Math.sin(a) * b, b - Math.cos(a) * b));}
      for (let i = 0; i <= 3; i++) {const a = (i / 3) * Math.PI / 2; p.push(new THREE.Vector2(r1 - b + Math.cos(a) * b, h - b + Math.sin(a) * b));}
      p.push(new THREE.Vector2(0.0001, h));
      return new THREE.LatheGeometry(p, L);
    });
    return this.por(g, cor, x, y, z, o);
  }
  bola(r: number, cor: string, x: number, y: number, z: number, o: Opc & {det?: number} = {}) {
    const d = o.det ?? 12;
    return this.por(prim(`e${r},${d}`, () => new THREE.SphereGeometry(r, d + 4, d)), cor, x, y, z, o);
  }
  toro(r: number, tubo: number, cor: string, x: number, y: number, z: number, o: Opc & {arco?: number; voltas?: number} = {}) {
    return this.por(prim(`t${r},${tubo},${o.arco},${o.voltas}`, () => new THREE.TorusGeometry(r, tubo, 8, o.voltas ?? 28, o.arco ?? Math.PI * 2)), cor, x, y, z, o);
  }
  /** Pirâmide de base quadrada, facetada; base em y. */
  piramide(l: number, h: number, cor: string, x: number, y: number, z: number, o: Opc = {}) {
    return this.por(prim(`y${l},${h}`, () => {const g = new THREE.ConeGeometry(l * Math.SQRT1_2, h, 4, 1).toNonIndexed(); g.computeVertexNormals(); g.rotateY(Math.PI / 4); g.translate(0, h / 2, 0); return g;}), cor, x, y, z, o);
  }
  /** Contorno 2D (x,y) com espessura em Z centrada, chanfrado. */
  placa(chave: string, forma: () => THREE.Shape, esp: number, cor: string, x: number, y: number, z: number, o: Opc = {}) {
    const b = o.r ?? 0.08;
    const g = prim(`p${chave},${esp},${b}`, () => {
      const e = new THREE.ExtrudeGeometry(forma(), {depth: esp - 2 * b, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelOffset: -b, bevelSegments: 2, curveSegments: 10});
      e.translate(0, 0, -(esp - 2 * b) / 2);
      return e;
    });
    return this.por(g, cor, x, y, z, o);
  }
  /** `pe`: escurecimento leve junto do chão (contato), até essa altura. */
  geo(pe = 0.9) {
    const g = mergeGeometries(this.partes)!;
    const p = g.attributes.position, c = g.attributes.color;
    if (pe > 0) for (let i = 0; i < p.count; i++) {
      const k = 0.8 + 0.2 * Math.min(1, Math.max(0, p.getY(i)) / pe);
      c.setXYZ(i, c.getX(i) * k, c.getY(i) * k, c.getZ(i) * (0.5 * k + 0.5));
    }
    g.computeBoundingSphere();
    this.partes = [];
    return g;
  }
  malha(brilho = 0.2, pe = 0.9) {
    const m = new THREE.Mesh(this.geo(pe), matVertice(brilho));
    m.castShadow = m.receiveShadow = true;
    return m;
  }
}

/** Contornos usados em placa(). */
export const retangulo = (w: number, h: number, r: number) => () => {
  const s = new THREE.Shape(), a = w / 2, b = h / 2;
  s.moveTo(-a + r, -b); s.lineTo(a - r, -b); s.quadraticCurveTo(a, -b, a, -b + r); s.lineTo(a, b - r); s.quadraticCurveTo(a, b, a - r, b);
  s.lineTo(-a + r, b); s.quadraticCurveTo(-a, b, -a, b - r); s.lineTo(-a, -b + r); s.quadraticCurveTo(-a, -b, -a + r, -b);
  return s;
};
export const triangulo = (w: number, h: number) => () => {
  const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, h); s.closePath(); return s;
};
export const cruz = (l: number, e: number) => () => {
  const s = new THREE.Shape(), a = l / 2, b = e / 2;
  s.moveTo(-b, -a); s.lineTo(b, -a); s.lineTo(b, -b); s.lineTo(a, -b); s.lineTo(a, b); s.lineTo(b, b); s.lineTo(b, a); s.lineTo(-b, a); s.lineTo(-b, b); s.lineTo(-a, b); s.lineTo(-a, -b); s.lineTo(-b, -b); s.closePath();
  return s;
};

