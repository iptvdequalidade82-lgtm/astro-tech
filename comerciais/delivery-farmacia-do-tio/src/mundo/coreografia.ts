import * as THREE from 'three';
import {mistura, seg} from '../lib/tempo';
import {M} from '../tempos';
import {A, U_CHEGADA, U_SAIDA} from './ancoras';
import {BOCA, naRota} from './rota';
import {V} from './pecas-objetos';

/** Quem está onde em cada t. Câmera, motinha, objetos e personagem leem daqui, então nunca discordam. */
export const limitar = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
/** Vai de 0 a 1 entre a e b. */
export const fase = (t: number, a: number, b: number) => limitar((t - a) / (b - a));

/** Deslocamento de quem acelera e freia de verdade: velocidade sobe em S durante `s`, mantém, desce em S durante `d`. 0→1. */
export const viagem = (p: number, s: number, d: number) => {
  const c = limitar(p), I = (x: number) => x * x * x - (x * x * x * x) / 2;
  const total = 1 - s / 2 - d / 2;
  const sobe = c < s ? s * I(c / s) : s / 2 + Math.min(c, 1 - d) - s;
  const desce = c > 1 - d ? d * (0.5 - I((1 - c) / d)) : 0;
  return (sobe + desce) / total;
};
/** Batida: amassa e volta uma vez, morrendo. Vale 0 antes e muito depois. */
export const batida = (t: number, em: number, forca: number, dur = 0.34) => {
  const p = (t - em) / dur;
  return p <= 0 || p >= 1 ? 0 : forca * Math.sin(p * Math.PI * 2) * (1 - p) * (1 - p) * 1.55;
};
/** Arco balístico: y sai de a, passa por `topo` e chega em b. k = 0..1 no tempo. */
export const arco = (a: THREE.Vector3, b: THREE.Vector3, topo: number, k: number) => {
  const h0 = Math.max(0.01, topo - a.y), h1 = Math.max(0.01, topo - b.y);
  const r0 = Math.sqrt(h0), r1 = Math.sqrt(h1), kt = r0 / (r0 + r1);
  const q = (k - kt) * (r0 + r1);
  return V(mistura(a.x, b.x, k), topo - q * q, mistura(a.z, b.z, k));
};

/* ---------------- instantes que o som também usa ---------------- */
export const I = {
  produtoEntra: [2.62, 2.93, 3.24, 3.55, 3.86, 4.17],
  voo: 0.6,
  balaoNasce: 8.42,
  balaoMergulha: 10.92, balaoNaSacola: 11.1,
  sacolaPula: 11.18, sacolaNoBau: 11.56, tampaFecha: 11.74,
  tampaAbre: 13.42, sacolaVoa: 13.62, sacolaNoChao: 14.32, sacolaSobe: 14.5,
  pulo1: 14.95, cai1: 15.33, pulo2: 15.42, cai2: 15.72,
  some: 15.95, sumiu: 16.55,
};
/** Escala de quem brota do chão com a cidade e some antes da revelação. */
export const presenca = (t: number, nasce: number, sai = I.some) => seg(t, nasce, nasce + 0.5, 0, 1, 'popOver') * seg(t, sai, sai + 0.42, 1, 0, 'accelExit');

/* ---------------- motinha ---------------- */
export const COMPRIMENTO = BOCA.getLength();
const DUR = M.chegada - M.partida, SOBE = 0.3, DESCE = 0.36;
export const uMoto = (t: number) => mistura(U_SAIDA, U_CHEGADA, viagem((t - M.partida) / DUR, SOBE, DESCE));
export const distMoto = (t: number) => (uMoto(t) - U_SAIDA) * COMPRIMENTO;
export const velMoto = (t: number) => (distMoto(t + 0.01) - distMoto(t - 0.01)) / 0.02;
const acelMoto = (t: number) => (velMoto(t + 0.012) - velMoto(t - 0.012)) / 0.024;
export const EIXO = 0.84, RODA = 0.37;
/** Posição, curva, empinada e mergulho num só quadro de referência. Local: +X frente, y=0 no chão. */
export const matrizMoto = (t: number) => {
  const {pos, angulo} = naRota(uMoto(t));
  const v = velMoto(t), a = acelMoto(t);
  const giro = (naRota(uMoto(t) + 0.012).angulo - naRota(uMoto(t) - 0.012).angulo) / (0.024 * COMPRIMENTO);
  const inclina = -limitar(giro * v * 0.115, -0.34, 0.34); // deita para dentro da curva
  // antecipa agachando, arranca empinando; freia levantando a traseira e assenta
  const arfada = limitar(a * 0.0021, -0.17, 0.2) - 0.05 * seg(t, M.partida - 0.3, M.partida - 0.05, 0, 1, 'softInOut') * seg(t, M.partida, M.partida + 0.15, 1, 0) + batida(t, M.chegada - 0.02, 0.05, 0.5);
  const pulinho = 0.035 * Math.abs(Math.sin(distMoto(t) * 0.9)) * limitar(v / 25);
  const m = new THREE.Matrix4().makeTranslation(pos.x, pulinho, pos.z)
    .multiply(new THREE.Matrix4().makeRotationY(angulo))
    .multiply(new THREE.Matrix4().makeRotationX(inclina));
  const px = arfada > 0 ? -EIXO : EIXO; // gira em torno da roda que fica no chão
  m.multiply(new THREE.Matrix4().makeTranslation(px, 0, 0)).multiply(new THREE.Matrix4().makeRotationZ(arfada)).multiply(new THREE.Matrix4().makeTranslation(-px, 0, 0));
  const e = presenca(t, 0.55);
  return m.scale(V(e, e, e));
};
export const naMoto = (t: number, p: THREE.Vector3) => p.clone().applyMatrix4(matrizMoto(t));
/** Baú: centro do fundo interno e medida externa. */
export const BAU = {x: -1.12, y: 1.02, z: 0, w: 1.12, h: 1.06, d: 1.16};

/* ---------------- personagem na porta ---------------- */
export const TROCA_DE_LUGAR = 11.4; // a câmera está na farmácia: sai do sofá, aparece atrás da porta
export const pesNaPorta = (t: number) => {
  const k = seg(t, M.portaAbre + 0.11, M.entrega, 0, 1, 'softInOut');
  const z = mistura(-5.15, -1.55, k), x = mistura(24.5, 24.95, k);
  const chao = z < -2.35 ? A.sala.piso : mistura(0, A.sala.piso, limitar((-1.9 - z) / 0.45));
  const passo = 0.16 * Math.abs(Math.sin(k * Math.PI * 2));
  const pulo = (a: number, b: number, h: number) => {const p = fase(t, a, b); return 4 * h * p * (1 - p);};
  return V(x, chao + passo + pulo(I.pulo1, I.cai1, 0.45) + pulo(I.pulo2, I.cai2, 0.26), z);
};
/** Amassa/estica do corpo na porta: antecipação antes de cada pulo e batida ao cair. */
export const elasticoPorta = (t: number) =>
  1 - 0.13 * seg(t, I.pulo1 - 0.13, I.pulo1 - 0.02, 0, 1, 'softInOut') * seg(t, I.pulo1 - 0.02, I.pulo1 + 0.06, 1, 0)
  + 0.07 * Math.sin(fase(t, I.pulo1, I.cai1) * Math.PI) - batida(t, I.cai1, 0.1, 0.3) + 0.04 * Math.sin(fase(t, I.pulo2, I.cai2) * Math.PI) - batida(t, I.cai2, 0.08);
export const ESC_SACOLA = {calcada: 1, bau: 0.5, porta: 0.64};
export const sacolaNasMaos = (t: number) => pesNaPorta(t).add(V(0, 0.2 * elasticoPorta(t), 0.86));

/* ---------------- sacola ---------------- */
/** Um passo à frente da âncora: os produtos caem de cima sem furar o toldo. */
const NA_CALCADA = V(A.sacola.x + 0.1, 0.05, A.sacola.z + 0.95);
const noBau = (t: number) => naMoto(t, V(BAU.x, BAU.y + 0.08, 0));
export const sacola = (t: number) => {
  const yFrente = 0.55, e = presenca(t, 0.6);
  let p = NA_CALCADA.clone(), esc = ESC_SACOLA.calcada, giro = yFrente, tomba = 0, y = 1, sumir = e;
  I.produtoEntra.forEach((ti) => {y -= batida(t, ti, 0.1);});
  tomba += I.produtoEntra.reduce((s, ti, i) => s + batida(t, ti, i % 2 ? 0.05 : -0.05, 0.4), 0);
  y -= batida(t, I.balaoNaSacola, 0.13, 0.2);
  if (t >= I.sacolaPula - 0.1) y -= 0.2 * seg(t, I.sacolaPula - 0.1, I.sacolaPula - 0.02, 0, 1, 'softInOut') * seg(t, I.sacolaPula - 0.02, I.sacolaPula + 0.06, 1, 0);
  const angMoto = naRota(uMoto(t)).angulo;
  if (t >= I.sacolaPula && t < I.sacolaNoBau) {
    const k = fase(t, I.sacolaPula, I.sacolaNoBau);
    p = arco(NA_CALCADA, noBau(I.sacolaNoBau), 2.95, k);
    esc = mistura(1, ESC_SACOLA.bau, seg(k, 0.25, 0.95, 0, 1, 'softInOut'));
    giro = mistura(yFrente, angMoto + Math.PI * 2, seg(k, 0, 1, 0, 1, 'softInOut'));
    y += 0.12 * Math.sin(k * Math.PI);
  } else if (t >= I.sacolaNoBau && t < I.sacolaVoa) {
    p = noBau(t); esc = ESC_SACOLA.bau; giro = angMoto; y = 0.95 - batida(t, I.sacolaNoBau, 0.12);
  } else if (t >= I.sacolaVoa && t < M.campainha) {
    // a freada catapulta a sacola: ela mesma bate na campainha
    const k = fase(t, I.sacolaVoa, M.campainha);
    p = arco(noBau(I.sacolaVoa), NA_CAMPAINHA, 2.6, k);
    esc = mistura(ESC_SACOLA.bau, ESC_SACOLA.porta, seg(k, 0, 0.7, 0, 1, 'softInOut'));
    giro = mistura(angMoto, Math.PI * 2, seg(k, 0, 1, 0, 1, 'softInOut')); y = 1 + 0.12 * Math.sin(k * Math.PI);
    tomba = 0.25 * Math.sin(k * Math.PI);
  } else if (t >= M.campainha) {
    esc = ESC_SACOLA.porta; giro = 0; y = 1;
    if (t < I.sacolaNoChao) {
      const k = fase(t, M.campainha, I.sacolaNoChao);
      p = arco(NA_CAMPAINHA, NO_CAPACHO, 1.62, k); tomba = -0.22 * Math.sin(k * Math.PI);
    } else if (t < I.sacolaSobe) {
      p = NO_CAPACHO.clone();
      y = 1 - batida(t, I.sacolaNoChao, 0.15, 0.24) - 0.16 * seg(t, I.sacolaSobe - 0.09, I.sacolaSobe - 0.01, 0, 1, 'softInOut');
    } else if (t < M.entrega) {
      const k = fase(t, I.sacolaSobe, M.entrega);
      p = arco(NO_CAPACHO, sacolaNasMaos(M.entrega), 1.55, k); y = 1 + 0.1 * Math.sin(k * Math.PI);
    } else {p = sacolaNasMaos(t); y = 1 - batida(t, M.entrega, 0.12); sumir = presenca(t, 0.6);}
  }
  const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, giro, tomba, 'YXZ'));
  const s = esc * sumir, xz = s / Math.sqrt(y);
  return {p, q, escala: V(xz, s * y, xz), matriz: new THREE.Matrix4().compose(p, q, V(xz, s * y, xz))};
};
export const NA_CAMPAINHA = V(A.campainha.x + 0.02, 1.25, -1.96);
const NO_CAPACHO = V(24.95, 0.02, -0.45);

/* ---------------- balão do WhatsApp ---------------- */
/** Mão com o celular, no fim do gesto (mundo). personagem.ts mira aqui; o balão nasce daqui. */
export const CELULAR = V(A.sofa.x + 0.34, 2.52, A.sofa.z + 0.78);
const r = (u: number, y: number, z = 0) => {const {pos} = naRota(u); return V(pos.x, y, pos.z + z);};
const LETREIRO = A.farmaciaLetreiro;
const BATE = V(LETREIRO.x + 1.35, LETREIRO.y - 1.25, LETREIRO.z + 0.7);
const VOO = new THREE.CatmullRomCurve3([CELULAR.clone().add(V(0.1, 0.75, 0.9)), V(20.4, 3.3, -0.6), r(0.86, 3.0), r(0.68, 2.7), r(0.5, 2.7), r(0.32, 2.9), r(0.16, 3.6), BATE], false, 'centripetal');
VOO.arcLengthDivisions = 400;
export const DESTAQUE = V(-20.6, 3.3, 1.4);
export const balao = (t: number) => {
  let p: THREE.Vector3, esc = 1.0, amassa = 1, roll = 0;
  const voa = M.balaoSai + 0.06;
  if (t < voa) {
    const k = seg(t, I.balaoNasce, voa - 0.02, 0, 1, 'popOver');
    p = CELULAR.clone().lerp(VOO.getPoint(0), k); esc = 0.9 * Math.max(0.0001, k);
    amassa = 1 - 0.14 * seg(t, voa - 0.1, voa, 0, 1, 'softInOut');
  } else if (t < M.balaoChega) {
    const k = viagem(fase(t, voa, M.balaoChega), 0.42, 0.16);
    p = VOO.getPointAt(limitar(k)); esc = mistura(0.9, 1.05, k);
    amassa = 0.86 + 0.14 * seg(t, voa, voa + 0.12); roll = 0.16 * Math.sin((t - voa) * 9) * (1 - k);
  } else if (t < I.balaoMergulha) {
    const k = seg(t, M.balaoChega, M.balaoChega + 0.42, 0, 1, 'glide');
    p = BATE.clone().lerp(DESTAQUE.clone().add(V(0, -0.5, -1.0)), k); p.y += 0.7 * Math.sin(k * Math.PI);
    const w = seg(t, M.whats - 0.02, M.whats + 0.36, 0, 1, 'popOver');
    p.lerp(DESTAQUE, w); esc = mistura(1.05, 1.18, w);
    esc *= 1 - 0.1 * seg(t, M.whats - 0.14, M.whats - 0.02, 0, 1, 'softInOut') * (1 - limitar(w));
    amassa = 1 - batida(t, M.balaoChega, 0.26, 0.36);
    p.y += 0.07 * Math.sin((t - M.balaoChega) * 5.2); roll = 0.05 * Math.sin((t - M.balaoChega) * 4.1) + batida(t, M.whats + 0.1, 0.12, 0.5);
    p.y += 0.25 * seg(t, I.balaoMergulha - 0.12, I.balaoMergulha, 0, 1, 'softInOut'); // toma impulso para cima antes de mergulhar
  } else {
    const k = fase(t, I.balaoMergulha, I.balaoNaSacola);
    const de = DESTAQUE.clone().add(V(0, 0.25, 0));
    p = arco(de, NA_CALCADA.clone().add(V(0, 0.75, 0)), de.y + 0.25, k); esc = 1.18 * mistura(1, 0.22, seg(k, 0.1, 1, 0, 1, 'softInOut')); if (k >= 1) esc = 0;
  }
  return {p, esc, amassa, roll};
};
export const voaBalao = [M.balaoSai + 0.06, M.balaoChega] as const;
