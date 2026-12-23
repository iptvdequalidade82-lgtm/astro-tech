import * as THREE from 'three';
import {HEIGHT, WIDTH} from '../config';
import {seg} from '../lib/tempo';
import {M} from '../tempos';
import {balao, DESTAQUE, limitar, naMoto, viagem} from './coreografia';
import {naRota} from './rota';

/** Um take só. A câmera é descrita em volta do assunto: alvo + azimute + elevação + distância.
 *  1) os canais passam por chaves suaves; 2) o alvo passa de um assunto ao outro; 3) tudo é filtrado no tempo,
 *  o que elimina tranco e dá o leve atraso de operador de verdade. Continua função pura de t. */
type Chave = [t: number, az: number, el: number, dist: number, fov: number, desce: number];
// az 0 = câmera em +Z olhando para -Z; positivo = câmera à direita. `desce` = px que o assunto desce na tela.
const CHAVES: Chave[] = [
  [0.0, -9, 33, 85, 35, 60],
  [1.9, -3, 31, 77, 35, 60],
  [2.62, 36, 18, 14.4, 35, -150],
  [4.2, 30, 15, 13.2, 35, -150],
  [4.85, -40, 26, 19, 40, 80],
  [5.5, -9, 9, 13.5, 35, 110],
  [7.9, 3, 7.5, 12, 35, 110],
  [8.4, 6, 8, 11.7, 35, 110],
  [9.0, 58, 15, 13.5, 42, 90],
  [9.35, 45, 10, 15, 38, 90],
  [9.75, 17, 3, 16.5, 35, 60],
  [10.8, 11, 2.5, 15.5, 35, 60],
  [11.2, -10, 17, 15, 35, 90],
  [11.8, 6, 11, 12.5, 37, 90],
  [12.35, 10, 12, 11.5, 43, 110],
  [13.0, -44, 14, 12, 42, 100],
  [13.6, -44, 13, 13, 37, 100],
  [14.35, -10, 9, 10.6, 35, 110],
  [15.05, -5, 8, 9.8, 35, 110],
  [15.5, -4, 15, 15.5, 35, 100],
  [16.05, -2, 52, 72, 35, 40],
  [17.0, 0, 90, 219.5, 35, 0],
];
/** Interpolação cúbica monótona: passa exata nas chaves e não inventa vaivém entre elas. */
const curva = (ts: number[], vs: number[]) => {
  const n = ts.length, d = vs.slice(1).map((v, i) => (v - vs[i]) / (ts[i + 1] - ts[i]));
  const m = vs.map((_, i) => {
    if (i === 0 || i === n - 1) return 0;
    if (d[i - 1] * d[i] <= 0) return 0;
    const h0 = ts[i] - ts[i - 1], h1 = ts[i + 1] - ts[i], w1 = 2 * h1 + h0, w2 = h1 + 2 * h0;
    return (w1 + w2) / (w1 / d[i - 1] + w2 / d[i]);
  });
  return (t: number) => {
    if (t <= ts[0]) return vs[0];
    if (t >= ts[n - 1]) return vs[n - 1];
    let i = 0; while (t > ts[i + 1]) i++;
    const h = ts[i + 1] - ts[i], x = (t - ts[i]) / h, x2 = x * x, x3 = x2 * x;
    return (2 * x3 - 3 * x2 + 1) * vs[i] + (x3 - 2 * x2 + x) * h * m[i] + (3 * x2 - 2 * x3) * vs[i + 1] + (x3 - x2) * h * m[i + 1];
  };
};
const T = CHAVES.map((c) => c[0]), G = Math.PI / 180;
const cAz = curva(T, CHAVES.map((c) => c[1] * G)), cEl = curva(T, CHAVES.map((c) => c[2] * G)), cDist = curva(T, CHAVES.map((c) => Math.log(c[3])));
const cFov = curva(T, CHAVES.map((c) => c[4])), cDesce = curva(T, CHAVES.map((c) => c[5]));

const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const fixo = (x: number, y: number, z: number) => () => v(x, y, z);
/** Assuntos, na ordem, e o intervalo em que a câmera passa para cada um. */
const ASSUNTOS: {de: number; ate: number; alvo: (t: number) => THREE.Vector3}[] = [
  {de: -2, ate: -1, alvo: fixo(0, 2.6, -0.5)},
  {de: M.mergulhoFarmacia - 0.05, ate: 2.65, alvo: fixo(-21.35, 1.75, -2.3)},
  {de: 4.3, ate: 4.6, alvo: (t) => naRota(0.05 + 0.88 * viagem((t - 4.33) / 1.05, 0.4, 0.45)).pos.setY(1.6)},
  {de: 5.05, ate: 5.55, alvo: fixo(20.75, 2.0, -4.6)},
  {de: 8.5, ate: 8.85, alvo: (t) => balao(limitar(t, 8.6, M.balaoChega)).p},
  {de: 9.3, ate: 9.7, alvo: fixo(-22.0, 5.35, -2.2)},
  {de: 10.05, ate: 10.45, alvo: () => DESTAQUE.clone().add(v(-0.4, 0.75, -1))},
  {de: 10.72, ate: 11.12, alvo: fixo(-20.8, 1.7, -1.2)},
  {de: 11.5, ate: 11.85, alvo: (t) => naMoto(t - 0.018, v(-0.1, 1.35, 0))},
  {de: 13.55, ate: 14.15, alvo: fixo(24.55, 1.6, -1.5)},
  {de: 15.25, ate: 16.8, alvo: fixo(0, 0, 7.21)},
];
const S = (x: number) => {const c = limitar(x); return c * c * c * (c * (6 * c - 15) + 10);};
const alvoCru = (t: number) => {
  const p = ASSUNTOS[0].alvo(t);
  for (let i = 1; i < ASSUNTOS.length; i++) {const a = ASSUNTOS[i]; if (t > a.de) p.lerp(a.alvo(t), S((t - a.de) / (a.ate - a.de)));}
  return p;
};
/** Filtro temporal: 15 amostras em ±0,14 s com peso em sino. */
const AMOSTRAS = Array.from({length: 15}, (_, i) => {const x = (i - 7) / 7.5; return {dt: x * 0.15, w: (1 - x * x) ** 2};});
const SOMA = AMOSTRAS.reduce((s, a) => s + a.w, 0);
const filtrar = (f: (t: number) => number, t: number) => AMOSTRAS.reduce((s, a) => s + a.w * f(t + a.dt), 0) / SOMA;
export const anguloDaCamera = (t: number) => filtrar(cAz, t);

export const estadoCamera = (t: number) => {
  const alvo = v(0, 0, 0);
  AMOSTRAS.forEach((a) => alvo.addScaledVector(alvoCru(t + a.dt), a.w / SOMA));
  const az = filtrar(cAz, t), el = filtrar(cEl, t), dist = Math.exp(filtrar(cDist, t)), fov = filtrar(cFov, t), desce = filtrar(cDesce, t);
  // respiração de mão, some na subida para o topo ficar exato
  const vivo = seg(t, 15.2, 16.6, 1, 0, 'softInOut'), rz = 0.004 * vivo * Math.sin(t * 1.1);
  const pos = v(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)).multiplyScalar(dist).add(alvo);
  return {alvo, pos, az: az + 0.003 * vivo * Math.sin(t * 1.9), el, dist, fov, desce, rz};
};

/** Posiciona a câmera em t. Devolve o ponto observado e o raio (unidades) que a sombra precisa cobrir. */
export const camera = (cam: THREE.PerspectiveCamera, t: number) => {
  const c = estadoCamera(t);
  cam.position.copy(c.pos);
  // giro direto (sem lookAt): não quebra quando a câmera fica a pino
  cam.rotation.set(-c.el, c.az, c.rz, 'YXZ');
  cam.fov = c.fov;
  if (Math.abs(c.desce) > 0.01) cam.setViewOffset(WIDTH, HEIGHT, 0, -c.desce, WIDTH, HEIGHT); else cam.clearViewOffset();
  cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  return {alvo: c.alvo, raioSombra: limitar(c.dist * 0.72, 10, 45)};
};
