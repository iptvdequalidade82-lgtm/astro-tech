import * as THREE from 'three';
import {COR} from '../config';

export const TINTA = {...COR, creme: '#FFF3DC', azulClaro: '#8FA9DC', grama: '#86B552', folha: '#5E9E45', madeira: '#B9794A', laranja: '#F28C3C', rosa: '#F49AA0', cinza: '#D5D8DE', pele: '#F6C39E',
  parede: '#FBF1DF', lima: '#B8CF55', coral: '#E8644A', vidro: '#A9CDE8', sol: '#FFD43A', terra: '#7A5236', noite: '#222A46', asfalto: '#5B5E6B', sofa: '#F7CB1F'};

/* ---------- texturas feitas em canvas, sempre iguais ---------- */
const sorteio = (s: number) => () => {s = (s * 16807) % 2147483647; return s / 2147483647;};
const tela = (n: number, f: (x: CanvasRenderingContext2D, r: () => number) => void, rx = 1, ry = 1, cor = true) => {
  const c = document.createElement('canvas'); c.width = c.height = n; f(c.getContext('2d')!, sorteio(n + 7));
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8; if (cor) t.colorSpace = THREE.SRGBColorSpace;
  return t;
};
const pontos = (base: string, cores: string[], qtd: number, r0: number, r1: number) => (x: CanvasRenderingContext2D, r: () => number) => {
  x.fillStyle = base; x.fillRect(0, 0, 512, 512);
  for (let i = 0; i < qtd; i++) {x.globalAlpha = 0.12 + 0.35 * r(); x.fillStyle = cores[(r() * cores.length) | 0]; x.beginPath(); x.arc(r() * 512, r() * 512, r0 + r() * (r1 - r0), 0, 7); x.fill();}
};
/** Trama de tecido grosso, usada como relevo. */
export const trama = () => tela(256, (x) => {
  x.fillStyle = '#888'; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 16; i++) for (let j = 0; j < 16; j++) {
    const v = (i + j) % 2, g = v ? x.createLinearGradient(i * 16, 0, i * 16 + 16, 0) : x.createLinearGradient(0, j * 16, 0, j * 16 + 16);
    g.addColorStop(0, '#444'); g.addColorStop(0.5, v ? '#eee' : '#bbb'); g.addColorStop(1, '#444'); x.fillStyle = g; x.fillRect(i * 16, j * 16, 16, 16);
  }
}, 9, 9, false);
export const texAsfalto = () => tela(512, pontos('#666976', ['#50525e', '#7d808c', '#8c8f9a', '#474955'], 9000, 0.6, 2.2), 2, 40);
export const texGrama = () => tela(512, pontos('#84B04F', ['#6E9C40', '#99C261', '#A9CC6C', '#5F8E38'], 5000, 2, 9), 60, 60);
export const texTabua = () => tela(512, (x, r) => {
  for (let i = 0; i < 8; i++) {
    x.fillStyle = ['#C48A58', '#B97F4E', '#CC9563', '#BF8553'][i % 4]; x.fillRect(0, i * 64, 512, 64); x.fillStyle = 'rgba(70,35,15,.55)'; x.fillRect(0, i * 64, 512, 3); x.fillRect((i * 197) % 512, i * 64, 3, 64);
    for (let k = 0; k < 14; k++) {x.fillStyle = `rgba(90,50,20,${0.05 + 0.12 * r()})`; x.fillRect(r() * 512, i * 64 + 4 + r() * 58, 80 + r() * 200, 1.5);}
  }
}, 1.6, 1.6);

/* ---------- materiais ---------- */
const cache = new Map<string, THREE.MeshStandardMaterial>();
export const mat = (cor: string, rugosidade = 0.55) => {
  const k = cor + rugosidade; if (!cache.has(k)) cache.set(k, new THREE.MeshStandardMaterial({color: cor, roughness: rugosidade})); return cache.get(k)!;
};
let tramaUnica: THREE.Texture | null = null;
/** Tecido: trama em relevo e aquele brilho aveludado de lado. */
export const tecido = (cor: string, relevo = 0.7) => new THREE.MeshPhysicalMaterial({color: cor, roughness: 0.92, bumpMap: tramaUnica ??= trama(), bumpScale: relevo, sheen: 0.7, sheenRoughness: 0.5, sheenColor: new THREE.Color(cor).lerp(new THREE.Color('#fff'), 0.45)});
const vert = new Map<number, THREE.MeshStandardMaterial>();
export const matVertice = (brilho = 0) => {
  if (!vert.has(brilho)) vert.set(brilho, new THREE.MeshStandardMaterial({vertexColors: true, roughness: 0.68}));
  return vert.get(brilho)!;
};
/** Textura de imagem já carregada (ver carregar em mundo.ts). */
export const adesivo = (img: HTMLImageElement, luz = 0) => {
  const t = new THREE.Texture(img); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.needsUpdate = true;
  return new THREE.MeshStandardMaterial({map: t, transparent: true, roughness: 0.5, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: luz});
};
export const sombra = <T extends THREE.Object3D>(o: T, recebe = true) => {
  o.traverse((m) => {if ((m as THREE.Mesh).isMesh) {m.castShadow = true; m.receiveShadow = recebe;}}); return o;
};
