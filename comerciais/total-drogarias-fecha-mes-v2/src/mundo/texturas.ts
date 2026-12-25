import * as THREE from 'three';
import {staticFile} from 'remotion';

/** Foto real do produto: largura/altura e altura no mundo (m, escala de brinquedo). */
export const PROD = {
  'huggies': [0.827, 0.92], 'intimus': [0.975, 0.62], 'band-aid-limpo': [0.928, 0.56], 'bepantol': [1.396, 0.46], 'listerine': [0.428, 0.95],
  'nivea-milk': [0.358, 0.92], 'nivea-facial': [1.011, 0.46], 'oleo-johnsons': [0.414, 0.78], 'perfume-azul': [0.744, 0.72], 'protetor-solar': [0.265, 0.86],
  'sabonete-nivea': [0.614, 0.72], 'serum': [0.321, 0.66], 'shampoo-clear': [0.324, 0.94], 'creme-dental-colgate': [0.359, 0.82], 'espuma-barbear': [0.334, 0.82],
} as const;
export type Nome = keyof typeof PROD;
export type Texturas = {prod: Record<Nome, THREE.Texture>; marca: THREE.Texture; capsulas: THREE.Texture; arte: THREE.Texture; loja: THREE.Texture};

const img = async (src: string, w?: number, h?: number) => {
  const i = new Image();
  i.src = staticFile(src);
  await i.decode();
  if (!w) return i;
  const c = document.createElement('canvas'); c.width = w; c.height = h!;
  c.getContext('2d')!.drawImage(i, 0, 0, w, h!);
  return c;
};
const tex = (i: HTMLImageElement | HTMLCanvasElement) => {
  const t = new THREE.Texture(i); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.needsUpdate = true; return t;
};
export const carregar = async (): Promise<Texturas> => {
  const ns = Object.keys(PROD) as Nome[];
  const [ps, marca, capsulas, arte, loja] = await Promise.all([Promise.all(ns.map((n) => img(`prod/${n}.png`))), img('img/wordmark.svg', 2280, 346), img('img/capsulas-4x.png'), img('img/arte-marca.jpg'), img('img/loja.jpg')]);
  return {prod: Object.fromEntries(ns.map((n, i) => [n, tex(ps[i])])) as Record<Nome, THREE.Texture>, marca: tex(marca), capsulas: tex(capsulas), arte: tex(arte), loja: tex(loja)};
};
