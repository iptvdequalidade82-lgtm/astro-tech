import * as THREE from 'three';
import {seg} from '../lib/tempo';
import {desenharLogo} from '../marca/logo';
import {M} from '../tempos';
import {A} from './ancoras';
import {TINTA} from './materiais';
import {Massa, brota, cruz, recolhe} from './pecas-base';
import {caixaDagua, flores, toldo} from './pecas-casinhas';
import type {Modulo} from './tipos';

const AZ = TINTA.azul, AM = '#FFE60A', BR = '#FAFAF5', CORES = ['#FF7E6B', '#5FA8F0', '#FFD21A', '#7DD3A0', '#FF9FB4', '#FFFFFF', '#2F74C8', '#B79CF0'];

/** Produtos genéricos de brinquedo para vitrine e prateleiras (sem marca, sem remédio). */
const pote = (m: Massa, x: number, y: number, z: number, cor: string, s = 1) => {m.cil(0.2 * s, 0.2 * s, 0.3 * s, cor, x, y, z, {lados: 14, r: 0.04 * s}); m.cil(0.21 * s, 0.2 * s, 0.12 * s, BR, x, y + 0.29 * s, z, {lados: 14, r: 0.03 * s});};
const frasco = (m: Massa, x: number, y: number, z: number, cor: string, s = 1) => {m.cil(0.19 * s, 0.17 * s, 0.55 * s, cor, x, y, z, {lados: 14, r: 0.07 * s}); m.cil(0.08 * s, 0.08 * s, 0.12 * s, BR, x, y + 0.54 * s, z, {lados: 10, r: 0.02 * s}); m.caixa(0.22 * s, 0.07 * s, 0.12 * s, BR, x + 0.05 * s, y + 0.64 * s, z, {r: 0.03 * s}); m.cil(0.195 * s, 0.185 * s, 0.2 * s, BR, x, y + 0.15 * s, z, {lados: 14, r: 0.01});};

export const criarFarmacia = (): Modulo => {
  const g = new THREE.Group(), cx = -22.5, z0 = -8.5, zf = -3.5;
  g.position.set(cx, 0, -6);
  const rel = (x: number) => x - cx, zz = (z: number) => z + 6;
  const F = zz(zf), T = zz(z0), px = rel(A.farmaciaPorta.x);

  // ---------- casca ----------
  const m = new Massa();
  m.caixa(10.4, 0.05, 7, '#EFE9D4', 0, 0, 0.55, {r: 0.02}); // piso da calçada, rente ao chão
  m.caixa(0.5, 4.5, 5, AM, -4.25, 0, 0, {r: 0.16, s: 3}); m.caixa(0.5, 4.5, 5, AM, 4.25, 0, 0, {r: 0.16, s: 3}); m.caixa(9, 4.5, 0.4, AM, 0, 0, T + 0.2, {r: 0.14, s: 3});
  m.caixa(9, 1.55, 0.44, AM, 0, 3, F - 0.22, {r: 0.1, s: 3}); // testeira
  // frente: montantes entre os vãos. Porta px±1,1; vitrine esquerda estreita, direita larga
  const e0 = -4.5, pE = px - 1.1, pD = px + 1.1, d1 = 4.5;
  m.caixa(0.5, 3.1, 0.44, AM, pE - 0.25, 0, F - 0.22, {r: 0.09}); m.caixa(0.5, 3.1, 0.44, AM, pD + 0.25, 0, F - 0.22, {r: 0.09});
  const vit = [[e0 + 0.5, pE - 0.5], [pD + 0.5, d1 - 0.5]];
  vit.forEach(([a, b]) => {
    const w = b - a, c = (a + b) / 2;
    m.caixa(w + 0.2, 0.72, 0.5, AZ, c, 0, F - 0.2, {r: 0.09}); m.caixa(w + 0.3, 0.13, 0.66, BR, c, 0.7, F - 0.14, {r: 0.05});
    for (const x of [a + 0.03, b - 0.03]) m.caixa(0.14, 2.3, 0.2, BR, x, 0.8, F - 0.1, {r: 0.05});
    m.caixa(w, 0.14, 0.2, BR, c, 2.92, F - 0.1, {r: 0.05});
    if (w > 2) m.caixa(0.1, 2.2, 0.14, BR, c + 0.55, 0.8, F - 0.1, {r: 0.04, s: 1});
  });
  // batente da porta e folhas de correr abertas
  for (const l of [-1, 1]) m.caixa(0.16, 3.05, 0.54, BR, px + l * 1.12, 0, F - 0.2, {r: 0.06});
  m.caixa(2.42, 0.16, 0.54, BR, px, 2.96, F - 0.2, {r: 0.06});
  m.caixa(2.1, 0.07, 1.1, AZ, px, 0.03, F + 0.62, {r: 0.03}); m.caixa(1.86, 0.03, 0.88, '#3179CF', px, 0.085, F + 0.62, {r: 0.01, s: 1}); // tapete
  // rodapé, pilares e cornija azuis
  for (const l of [-1, 1]) {
    m.caixa(0.62, 4.6, 0.62, AZ, l * 4.32, 0, F - 0.16, {r: 0.16}); m.caixa(0.74, 0.5, 0.74, '#07306B', l * 4.32, 0, F - 0.16, {r: 0.12});
    m.caixa(0.6, 0.55, 5.06, AZ, l * 4.28, 0, 0, {r: 0.12});
    m.em(l * 4.5, 0, -0.6, l * Math.PI / 2, () => {
      m.caixa(2.3, 1.75, 0.18, BR, 0, 1.3, 0, {r: 0.09}); m.caixa(2, 1.45, 0.1, TINTA.vidro, 0, 1.45, 0.08, {r: 0.05}); m.caixa(0.1, 1.45, 0.08, BR, 0, 1.45, 0.13, {r: 0.03, s: 1});
      m.caixa(2.5, 0.26, 0.36, AZ, 0, 0.98, 0.18, {r: 0.09}); flores(m, 0, 1.22, 0.2, 2.2, TINTA.coral, 10);
    });
  }
  m.caixa(9.5, 0.44, 5.14, AZ, 0, 4.36, 0, {r: 0.18, s: 3}); m.caixa(9.2, 0.16, 5.08, BR, 0, 4.24, 0, {r: 0.07}); m.caixa(8.5, 0.1, 4.5, '#E3E8EE', 0, 4.76, 0, {r: 0.04});
  for (const [w, d, x, z] of [[9.4, 0.4, 0, F - 0.2], [9.4, 0.4, 0, T - 0.02], [0.4, 5.3, -4.52, 0], [0.4, 5.3, 4.52, 0]]) m.caixa(w, 0.42, d, AM, x, 4.7, z, {r: 0.14});
  // laje: ar-condicionado, caixa d'água, claraboia
  m.em(3, 4.86, -1.2, 0, () => caixaDagua(m, 0, 0, 0, 1.05));
  m.caixa(1.3, 0.8, 0.9, '#E3E8EE', -3, 4.84, -1, {r: 0.12}); m.toro(0.27, 0.05, '#9FB0C6', -3.2, 5.24, -0.54); m.cil(0.09, 0.09, 0.06, '#9FB0C6', -3.2, 5.24, -0.55, {rx: Math.PI / 2, r: 0.01});
  m.caixa(1.1, 0.24, 1.1, BR, 0, 4.84, -1.4, {r: 0.08}); m.bola(0.46, TINTA.vidro, 0, 5.02, -1.4, {esc: [1, 0.7, 1]});
  // toldo de ponta a ponta
  toldo(m, 0, 3.86, F + 0.02, 8.7, 1.15, AZ, BR, 0.62);
  m.caixa(8.9, 0.18, 0.2, AZ, 0, 3.78, F + 0.06, {r: 0.07});
  // arandelas
  for (const x of [pE - 0.25, pD + 0.25]) {m.caixa(0.2, 0.3, 0.12, AZ, x, 2, F + 0.02, {r: 0.05}); m.bola(0.17, '#FFF3B8', x, 2.4, F + 0.14, {det: 9});}
  // vasos com topiaria e bancada de flores
  const vaso = (x: number, z: number, s: number) => {m.cil(0.32 * s, 0.42 * s, 0.6 * s, AZ, x, 0.04, z); m.cil(0.45 * s, 0.45 * s, 0.12 * s, BR, x, 0.56 * s, z, {r: 0.04}); m.cil(0.06, 0.06, 0.6 * s, TINTA.terra, x, 0.6 * s, z, {lados: 8, r: 0.02}); m.bola(0.5 * s, TINTA.folha, x, 1.3 * s, z); m.bola(0.34 * s, '#6CC46A', x, 1.92 * s, z); for (const [a, b] of [[0.3, 1.4], [-0.25, 1.2], [0, 2.05], [0.1, 1.05]]) m.bola(0.08 * s, TINTA.sol, x + a * s, b * s, z + 0.38 * s, {det: 5});};
  vaso(-4.35, F + 0.62, 0.95); vaso(4.55, F + 0.62, 0.95);
  // cestão de ofertas
  m.caixa(1.15, 0.5, 0.62, AM, 3.35, 0.04, F + 0.46, {r: 0.1}); m.caixa(1.2, 0.12, 0.68, AZ, 3.35, 0.5, F + 0.46, {r: 0.05});
  for (let i = 0; i < 8; i++) m.bola(0.17, CORES[i % 5], 2.95 + (i % 4) * 0.27, 0.68 + (i > 3 ? 0.07 : 0), F + 0.33 + Math.floor(i / 4) * 0.26, {det: 8});
  // placa lateral com a cruz
  m.caixa(0.14, 0.14, 0.9, AZ, 4.42, 3.28, F + 0.45, {r: 0.04});
  m.em(4.42, 2.6, F + 1.32, 0, () => {m.caixa(0.22, 1.15, 1.15, BR, 0, -0.2, 0, {r: 0.1}); for (const l of [-1, 1]) m.placa('cruzf', cruz(0.78, 0.27), 0.1, AZ, l * 0.12, 0.375, 0, {ry: Math.PI / 2, r: 0.03});});
  g.add(m.malha(0.2, 0.5));

  // ---------- interior aceso ----------
  const i = new Massa();
  i.caixa(8.2, 0.06, 4.6, '#FFFDF2', 0, 0.02, 0, {r: 0.02});
  for (let a = 0; a < 8; a++) for (let b = 0; b < 4; b++) if ((a + b) % 2) i.caixa(1, 0.02, 1.1, '#DCEBFA', -3.5 + a, 0.075, -1.6 + b * 1.1, {r: 0.008, s: 1});
  i.caixa(8.1, 4.2, 0.1, '#FFF7C4', 0, 0, T + 0.46, {r: 0.03}); i.caixa(0.08, 4.2, 4.4, '#FFF1A8', -3.97, 0, 0, {r: 0.03}); i.caixa(0.08, 4.2, 4.4, '#FFF1A8', 3.97, 0, 0, {r: 0.03});
  i.caixa(8.2, 0.1, 4.5, '#FFFFFF', 0, 4.1, 0, {r: 0.03});
  for (const x of [-2.4, 0.2, 2.6]) i.caixa(1.3, 0.1, 0.5, '#FFFFFF', x, 4.02, 0.6, {r: 0.04});
  // estantes no fundo
  let n = 0;
  for (const [x, w] of [[-2.75, 2.2], [-0.35, 2.2], [2.05, 2.2]]) {
    i.caixa(w, 3.3, 0.6, AZ, x, 0.05, T + 0.8, {r: 0.09}); i.caixa(w - 0.24, 2.96, 0.3, '#DCEBFA', x, 0.24, T + 0.98, {r: 0.04});
    for (let l = 0; l < 4; l++) {
      const y = 0.26 + l * 0.74; i.caixa(w - 0.2, 0.08, 0.52, BR, x, y, T + 1.16, {r: 0.03, s: 1});
      let q = x - w / 2 + 0.24;
      while (q < x + w / 2 - 0.3) {
        const k = n++ % 7, cor = CORES[(n * 3 + l) % 8];
        if (k === 2 || k === 5) {frasco(i, q + 0.14, y + 0.08, T + 1.2, cor, 0.74); q += 0.34;} else if (k === 4) {pote(i, q + 0.14, y + 0.08, T + 1.2, cor, 0.8); q += 0.38;} else {const lw = 0.24 + (k % 3) * 0.07, h = 0.34 + ((k * 5) % 4) * 0.06; i.caixa(lw, h, 0.26, cor, q + lw / 2, y + 0.08, T + 1.2, {r: 0.03, s: 1}); i.caixa(lw * 0.7, h * 0.3, 0.02, BR, q + lw / 2, y + 0.08 + h * 0.35, T + 1.335, {r: 0.008, s: 1}); q += lw + 0.05;}
      }
    }
  }
  // balcão com caixa
  i.caixa(2.6, 1.05, 0.7, BR, 1.1, 0.06, -0.35, {r: 0.12}); i.caixa(2.62, 0.3, 0.72, AM, 1.1, 0.42, -0.35, {r: 0.06}); i.caixa(2.8, 0.12, 0.84, AZ, 1.1, 1.08, -0.35, {r: 0.05});
  i.caixa(0.6, 0.42, 0.12, '#26365E', 1.6, 1.36, -0.4, {rx: -0.2, r: 0.05}); i.caixa(0.12, 0.2, 0.12, BR, 1.6, 1.18, -0.45, {r: 0.03}); pote(i, 0.35, 1.2, -0.35, '#FF9FB4', 0.9);
  // vitrines: pedestais com produtos grandes
  const ped = (x: number, h: number, cor: string) => i.cil(0.34, 0.34, h, cor, x, 0.72, F - 0.62, {lados: 20, r: 0.05});
  ped(1.05, 0.25, AM); frasco(i, 1.05, 0.97, F - 0.62, '#FF9FB4', 1.35);
  ped(1.85, 0.6, AZ); pote(i, 1.85, 1.32, F - 0.62, '#5FA8F0', 1.35);
  ped(2.65, 0.32, BR); frasco(i, 2.65, 1.04, F - 0.62, '#7DD3A0', 1.4);
  ped(3.45, 0.55, AM); i.caixa(0.5, 0.5, 0.34, TINTA.coral, 3.45, 1.27, F - 0.62, {r: 0.07}); i.caixa(0.34, 0.16, 0.03, BR, 3.45, 1.45, F - 0.44, {r: 0.01, s: 1});
  const ve = (vit[0][0] + vit[0][1]) / 2; i.cil(0.32, 0.32, 0.4, AM, ve, 0.72, F - 0.62, {lados: 20, r: 0.05}); frasco(i, ve, 1.12, F - 0.62, '#B79CF0', 1.35);
  i.caixa(3.5, 0.68, 0.75, AZ, 2.25, 0.05, F - 0.75, {r: 0.05}); i.caixa(vit[0][1] - vit[0][0], 0.68, 0.75, AZ, ve, 0.05, F - 0.75, {r: 0.05});
  g.add(i.malha(0.52, 0));

  // reflexo de vidro: duas faixas diagonais por vitrine
  const vidro = new THREE.MeshBasicMaterial({color: '#ffffff', transparent: true, opacity: 0.28, depthWrite: false}), rf: THREE.BufferGeometry[] = [];
  const [va, vb] = vit[1];
  for (const [x, w] of [[va + 0.55, 0.42], [va + 1.15, 0.16], [vb - 0.75, 0.3]]) {const s = new THREE.Shape(); s.moveTo(x, 0.86); s.lineTo(x + w, 0.86); s.lineTo(x + w + 0.45, 2.9); s.lineTo(x + 0.45, 2.9); rf.push(new THREE.ShapeGeometry(s));}
  rf.forEach((r) => {const v = new THREE.Mesh(r, vidro); v.position.z = F - 0.08; g.add(v);});

  // ---------- placa redonda ----------
  const placa = new THREE.Group(), base = 3.75; // gira pela base, presa na testeira
  const L = A.farmaciaLetreiro; placa.position.set(rel(L.x), base, zz(L.z) - 0.1);
  const p = new Massa(), cy = L.y - base;
  p.cil(2.12, 2.12, 0.42, AZ, 0, cy, -0.28, {rx: Math.PI / 2, lados: 56, r: 0.12});
  p.toro(1.98, 0.16, AZ, 0, cy, 0.14, {voltas: 64}); p.toro(1.8, 0.05, BR, 0, cy, 0.17, {voltas: 64});
  for (let k = 0; k < 24; k++) {const a = (k / 24) * Math.PI * 2; p.bola(0.075, '#FFF7CF', Math.cos(a) * 1.98, cy + Math.sin(a) * 1.98, 0.27, {det: 6});}
  for (const x of [-0.9, 0.9]) p.caixa(0.26, 1.3, 0.26, AZ, x, 0.5, -0.36, {r: 0.08});
  placa.add(p.malha(0.2, 0));
  const tela = document.createElement('canvas'); tela.width = tela.height = 1024;
  const ctx = tela.getContext('2d')!; ctx.fillStyle = TINTA.amarelo; ctx.fillRect(0, 0, 1024, 1024); desenharLogo(ctx, 512, 512, 512);
  const tex = new THREE.CanvasTexture(tela); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const face = new THREE.Mesh(new THREE.CircleGeometry(1.8, 64), new THREE.MeshBasicMaterial({map: tex}));
  face.position.set(0, cy, 0.16); placa.add(face);
  g.add(placa);

  return {grupo: g, atualizar(t) {
    const k = brota(t, -0.7) * recolhe(t, 24);
    g.visible = k > 0.001; g.scale.setScalar(Math.max(1e-4, k));
    // pancada do balão: recua de uma vez, volta passando do ponto e assenta
    const T0 = M.balaoChega, bate = seg(t, T0, T0 + 0.07, 0, 1, 'whip') * (1 - seg(t, T0 + 0.07, T0 + 0.85, 0, 1, 'popOver'));
    placa.rotation.x = -0.3 * bate + 0.008 * Math.sin(t * 1.7); placa.rotation.z = 0.05 * bate + 0.006 * Math.sin(t * 1.1);
    placa.scale.set(1 + 0.05 * bate, 1 - 0.05 * bate, 1);
  }};
};

