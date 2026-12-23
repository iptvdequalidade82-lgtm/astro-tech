import * as THREE from 'three';
import {seg} from '../lib/tempo';
import {desenharRosto} from '../marca/logo';
import {M} from '../tempos';
import {A} from './ancoras';
import {TINTA} from './materiais';
import {Massa, brota, recolhe, triangulo} from './pecas-base';
import {flores, janela, telhadoOitao, toldo} from './pecas-casinhas';
import type {Modulo} from './tipos';

const AZ = TINTA.azul, BR = '#FAFAF5', PAREDE = '#FBF6E8', CEU = '#A9D4F7';

export const criarCasa = (): Modulo => {
  const g = new THREE.Group(), X0 = 22.5, Z0 = -5;
  g.position.set(X0, 0, Z0);
  const x = (v: number) => v - X0, z = (v: number) => v - Z0, F = z(-2.5), T = z(-7.5), S = A.sala, H = 5;
  const sx0 = x(S.x0), sx1 = x(S.x1), dx = x(A.casaPorta.x), teto = 4.55;

  // ---------- casca ----------
  const m = new Massa();
  m.caixa(0.5, H, 5, PAREDE, -4.25, 0, 0, {r: 0.16, s: 3}); m.caixa(0.4, H, 5, PAREDE, 4.3, 0, 0, {r: 0.16, s: 3}); m.caixa(9, H, 0.3, PAREDE, 0, 0, T + 0.15, {r: 0.1, s: 3});
  // laje e telhado ficam numa malha que não faz sombra: assim o sol entra na sala e ilumina quem está no sofá
  const c = new Massa(); c.caixa(9, H - teto + 0.05, 4.9, PAREDE, 0, teto, 0, {r: 0.14, s: 3});
  m.caixa(0.32, teto + 0.1, 4.7, PAREDE, sx1 + 0.16, 0, 0, {r: 0.05}); // divisória sala/hall
  // moldura gorda da sala aberta: base, montantes e verga azuis
  m.caixa(sx1 - sx0 + 0.5, 0.3, 5.1, AZ, (sx0 + sx1) / 2, 0, 0.03, {r: 0.09}); c.caixa(sx1 - sx0 + 0.3, 0.28, 0.3, AZ, (sx0 + sx1) / 2, teto - 0.12, F - 0.06, {r: 0.11});
  for (const v of [sx0 - 0.02, sx1 + 0.02]) m.caixa(0.28, teto, 0.32, AZ, v, 0.1, F - 0.06, {r: 0.11});
  // frente do hall: montantes, verga e batente
  const hx0 = dx - 0.9, hx1 = dx + 0.9;
  m.caixa(hx0 - sx1 - 0.1, teto, 0.34, PAREDE, (hx0 + sx1) / 2 + 0.05, 0, F - 0.17, {r: 0.05}); m.caixa(4.5 - hx1, H - 0.1, 0.34, PAREDE, (4.5 + hx1) / 2, 0, F - 0.17, {r: 0.1});
  m.caixa(2.4, H - 3.05, 0.34, PAREDE, dx, 3.05, F - 0.17, {r: 0.05});
  for (const l of [-1, 1]) m.caixa(0.2, 3.06, 0.5, BR, dx + l * 0.97, 0, F - 0.12, {r: 0.07});
  m.caixa(2.16, 0.22, 0.52, BR, dx, 2.98, F - 0.12, {r: 0.08});
  // luminária e telhadinho sobre a porta
  toldo(m, dx, 4.1, F + 0.02, 2.5, 1, TINTA.sol, BR, 0.5);
  m.caixa(0.2, 0.34, 0.14, AZ, x(26.5), 2.1, F + 0.04, {r: 0.05}); m.bola(0.17, '#FFF3B8', x(26.5), 2.56, F + 0.14, {det: 9});
  // rodapé externo
  for (const l of [-1, 1]) m.caixa(0.24, 0.5, 5.14, '#BFD9F2', l * 4.45, 0, 0, {r: 0.09});
  m.caixa(4.5 - hx1 + 0.05, 0.5, 0.2, '#BFD9F2', (4.5 + hx1) / 2 + 0.03, 0, F + 0.02, {r: 0.08});
  // telhado de oitão para a frente + janelinha redonda do sótão + chaminé
  const est = {parede: PAREDE, telhado: '#1F63B8', telha: '#3179CF', porta: AZ, detalhe: BR, vaso: TINTA.coral};
  telhadoOitao(c, 9, 5, H, 3.5, est, 0.5);
  m.caixa(9.1, 0.26, 0.24, BR, 0, H - 0.12, F, {r: 0.1});
  m.cil(0.86, 0.86, 0.2, BR, 0, H + 1.35, F - 0.02, {rx: Math.PI / 2, r: 0.06, lados: 32}); m.cil(0.66, 0.66, 0.12, TINTA.vidro, 0, H + 1.35, F + 0.12, {rx: Math.PI / 2, r: 0.03, lados: 32});
  m.caixa(0.09, 1.3, 0.08, BR, 0, H + 0.7, F + 0.25, {r: 0.03, s: 1}); m.caixa(1.3, 0.09, 0.08, BR, 0, H + 1.31, F + 0.25, {r: 0.03, s: 1});
  m.caixa(1.5, 0.28, 0.4, TINTA.madeira, 0, H + 0.24, F + 0.18, {r: 0.09}); flores(m, 0, H + 0.5, F + 0.2, 1.3, TINTA.coral, 10);
  m.caixa(0.85, 2.5, 0.85, PAREDE, 2.6, H + 0.8, -0.9, {r: 0.12}); m.caixa(1.1, 0.3, 1.1, TINTA.coral, 2.6, H + 3.2, -0.9, {r: 0.11}); m.cil(0.26, 0.22, 0.3, TINTA.coral, 2.6, H + 3.45, -0.9, {r: 0.05});
  // janelas das laterais
  for (const l of [-1, 1]) m.em(l * 4.5, 0, 0, l * Math.PI / 2, () => {for (const v of [-1.1, 1.1]) janela(m, v, 2.4, 0, 1.2, 1.3, BR, {floreira: TINTA.rosa});});
  // jardim: cerca, caixa de correio, canteiros
  m.caixa(1.75, 0.07, 0.86, AZ, dx, 0, F + 0.62, {r: 0.03}); m.caixa(1.5, 0.03, 0.62, TINTA.sol, dx, 0.055, F + 0.62, {r: 0.01, s: 1}); // capacho
  for (const [a, b] of [[27.35, -1.7]]) {m.cil(0.3, 0.42, 0.6, TINTA.coral, x(a), 0, z(b)); m.cil(0.46, 0.46, 0.12, BR, x(a), 0.54, z(b), {r: 0.04}); m.bola(0.52, TINTA.folha, x(a), 1.05, z(b)); m.bola(0.38, '#6CC46A', x(a) + 0.12, 1.55, z(b)); for (const [c, d] of [[0.2, 1.2], [-0.2, 0.95], [0.05, 1.7]]) m.bola(0.09, TINTA.sol, x(a) + c, d, z(b) + 0.42, {det: 5});}
  const estaca = (a: number, b: number) => {m.caixa(0.24, 0.74, 0.13, BR, a, 0, b, {r: 0.05}); m.caixa(0.17, 0.17, 0.13, BR, a, 0.63, b, {rz: Math.PI / 4, r: 0.04});};
  for (let k = 0; k < 6; k++) estaca(x(28.2) + k * 0.38, z(-1.2)); for (const y of [0.2, 0.46]) m.caixa(2.2, 0.1, 0.08, BR, x(29.15), y, z(-1.27), {r: 0.03, s: 1});
  for (let k = 0; k < 5; k++) estaca(x(15.9) + k * 0.38, z(-1.7)); for (const y of [0.2, 0.46]) m.caixa(1.8, 0.1, 0.08, BR, x(16.66), y, z(-1.77), {r: 0.03, s: 1});
  m.caixa(4.7, 0.2, 0.62, BR, (sx0 + sx1) / 2, 0, F + 0.4, {r: 0.08}); m.caixa(4.5, 0.1, 0.44, TINTA.terra, (sx0 + sx1) / 2, 0.13, F + 0.4, {r: 0.04}); flores(m, (sx0 + sx1) / 2, 0.16, F + 0.4, 4.4, TINTA.coral, 10);
  g.add(m.malha(0.2, 0.5));

  // ---------- interior ----------
  const i = new Massa(), cx = (sx0 + sx1) / 2, W = sx1 - sx0, P = S.piso, zf = z(S.z0);
  for (let k = 0; k < 8; k++) i.caixa(W + 0.02, 0.05, 0.6, k % 2 ? '#E3AE72' : '#EDBC82', cx, P, zf + 0.32 + k * 0.6 - 0.02, {r: 0.02, s: 1}); // tábuas
  i.caixa(W + 0.1, teto - P, 0.08, CEU, cx, P, zf + 0.04, {r: 0.02}); for (const v of [sx0 + 0.03, sx1 - 0.03]) i.caixa(0.07, teto - P, 4.5, '#93C6F1', v, P, 0, {r: 0.02});
  for (let k = 0; k < 9; k++) i.caixa(0.16, 3.05, 0.03, '#BBDEFA', sx0 + 0.36 + k * 0.51, P + 1.15, zf + 0.09, {r: 0.01, s: 1}); // papel de parede
  i.caixa(W, 1.1, 0.12, BR, cx, P, zf + 0.09, {r: 0.03}); i.caixa(W, 0.12, 0.2, BR, cx, P + 1.08, zf + 0.12, {r: 0.05});
  c.caixa(W, 0.08, 4.5, BR, cx, teto - 0.1, 0, {r: 0.02});
  // sofá: assento a 0,9 do piso
  const s = x(A.sofa.x), sz = z(A.sofa.z), A1 = '#1C62BE', A2 = '#2F7BDB';
  i.caixa(3.1, 0.55, 1.6, A1, s, P + 0.12, sz - 0.05, {r: 0.16, s: 3}); i.caixa(3.05, 1.75, 0.55, A1, s, P + 0.25, sz - 0.72, {r: 0.25, s: 3, rx: -0.08});
  for (const l of [-1, 1]) {
    i.caixa(1.3, 0.34, 1.42, A2, s + l * 0.655, P + 0.56, sz + 0.06, {r: 0.15, s: 3}); i.caixa(1.28, 1, 0.4, A2, s + l * 0.65, P + 0.86, sz - 0.48, {r: 0.19, s: 3, rx: -0.12});
    i.caixa(0.42, 1.02, 1.62, A1, s + l * 1.52, P + 0.12, sz, {r: 0.19, s: 3}); i.cil(0.27, 0.27, 1.64, A1, s + l * 1.52, P + 1.12, sz - 0.82, {rx: Math.PI / 2, r: 0.09});
    for (const v of [-0.6, 0.6]) i.cil(0.07, 0.1, 0.16, TINTA.madeira, s + l * 1.45, P, sz + v, {lados: 8, r: 0.02});
  }
  i.caixa(0.62, 0.62, 0.24, TINTA.sol, s + 1.08, P + 0.95, sz - 0.12, {r: 0.11, s: 3, rx: -0.3, rz: -0.22}); i.caixa(0.52, 0.52, 0.22, BR, s - 1.12, P + 0.93, sz - 0.14, {r: 0.1, s: 3, rx: -0.3, rz: 0.2});
  // tapete em anéis, luminária, quadro, prateleira, mesinha com planta
  i.cil(1.75, 1.75, 0.07, TINTA.sol, s, P + 0.04, sz + 1.45, {esc: [1.12, 1, 0.52], lados: 40, r: 0.03}); i.cil(1.45, 1.45, 0.03, BR, s, P + 0.1, sz + 1.45, {esc: [1.12, 1, 0.52], lados: 40, r: 0.01}); i.cil(1.2, 1.2, 0.03, TINTA.sol, s, P + 0.115, sz + 1.45, {esc: [1.12, 1, 0.52], lados: 40, r: 0.01});
  const lx = sx0 + 0.42, lz = zf + 0.55;
  i.cil(0.3, 0.26, 0.1, AZ, lx, P + 0.04, lz, {r: 0.03}); i.cil(0.05, 0.05, 2.5, AZ, lx, P + 0.1, lz, {lados: 8, r: 0.02});
  const qx = s + 0.05, qy = P + 2.85;
  i.caixa(1.75, 1.2, 0.12, TINTA.madeira, qx, qy - 0.6, zf + 0.14, {r: 0.05}); i.caixa(1.5, 0.95, 0.05, '#D6EEFF', qx, qy - 0.475, zf + 0.2, {r: 0.02, s: 1});
  i.cil(0.2, 0.2, 0.04, TINTA.sol, qx + 0.38, qy + 0.18, zf + 0.22, {rx: Math.PI / 2, r: 0.01}); i.placa('m1', triangulo(1, 0.52), 0.04, TINTA.folha, qx - 0.22, qy - 0.46, zf + 0.25, {r: 0.01}); i.placa('m2', triangulo(0.8, 0.36), 0.04, '#8ED16F', qx + 0.3, qy - 0.46, zf + 0.28, {r: 0.01});
  i.caixa(1, 0.1, 0.34, BR, sx1 - 0.62, P + 2.35, zf + 0.26, {r: 0.03}); [['#FF7E6B', 0.42], [AZ, 0.5], [TINTA.sol, 0.38], ['#7DD3A0', 0.46]].forEach(([c, h], k) => i.caixa(0.13, h as number, 0.26, c as string, sx1 - 0.98 + k * 0.15, P + 2.45, zf + 0.27, {r: 0.03, s: 1})); i.cil(0.09, 0.12, 0.2, TINTA.coral, sx1 - 0.28, P + 2.45, zf + 0.26, {lados: 10, r: 0.03}); i.bola(0.17, TINTA.folha, sx1 - 0.28, P + 2.78, zf + 0.26, {det: 7});
  const mx = sx1 - 0.42, mz = sz + 0.75;
  i.cil(0.24, 0.2, 0.08, BR, mx, P + 0.04, mz, {r: 0.03}); i.cil(0.06, 0.06, 0.72, BR, mx, P + 0.1, mz, {lados: 8, r: 0.02}); i.cil(0.38, 0.38, 0.1, BR, mx, P + 0.8, mz, {r: 0.04}); i.cil(0.13, 0.18, 0.24, TINTA.coral, mx, P + 0.9, mz, {lados: 14, r: 0.03});
  for (const [a, b, c] of [[0, 0.36, 0], [0.13, 0.26, 0.4], [-0.13, 0.26, -0.4], [0.02, 0.24, 0.05]]) i.bola(0.15, a ? '#6CC46A' : TINTA.folha, mx + a * 1.1, P + 1.08 + b, mz + (c ? 0.05 : -0.05), {esc: [0.72, 1.5, 0.72], rz: -c, det: 8});
  // hall atrás da porta
  const hc = (sx1 + 0.32 + 4.1) / 2, hw = 4.1 - sx1 - 0.32;
  i.caixa(hw, 0.08, 4.6, '#EDBC82', hc, 0.01, 0, {r: 0.02}); i.caixa(hw, teto, 0.08, '#FFE98F', hc, 0, T + 0.36, {r: 0.02}); i.caixa(0.06, teto, 4.6, '#FFE27A', 4.06, 0, 0, {r: 0.02}); i.caixa(0.06, teto, 4.6, '#FFE27A', sx1 + 0.36, 0, 0, {r: 0.02});
  i.caixa(hw * 0.62, 0.9, 0.08, AZ, hc, 2, T + 0.44, {r: 0.04}); i.caixa(hw * 0.5, 0.7, 0.05, '#D6EEFF', hc, 2.1, T + 0.5, {r: 0.02}); i.caixa(1.3, 0.85, 0.5, BR, hc, 0.08, T + 0.72, {r: 0.08});
  const cob = c.malha(0.3, 0); cob.castShadow = false; g.add(i.malha(0.24, 0), cob);
  // cúpula da luminária, acesa
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.52, 0.62, 28, 1, false), new THREE.MeshStandardMaterial({color: TINTA.sol, emissive: '#FFC933', emissiveIntensity: 0.55, roughness: 0.7}));
  cup.position.set(lx + 0.06, P + 2.75, lz); g.add(cup);

  // ---------- porta: gira na dobradiça da direita, para dentro ----------
  const porta = new THREE.Group(), pm = new Massa(); porta.position.set(hx1, 0, F - 0.2);
  pm.caixa(1.76, 2.94, 0.16, TINTA.sol, -0.89, 0.04, 0, {r: 0.07});
  for (const l of [-1, 1]) {pm.caixa(1.24, 0.95, 0.05, '#FFE15C', -0.89, 0.3, l * 0.075, {r: 0.02}); pm.cil(0.44, 0.44, 0.1, BR, -0.89, 2.1, l * 0.06 - 0.05, {rx: Math.PI / 2, lados: 28, r: 0.03}); pm.cil(0.33, 0.33, 0.06, TINTA.vidro, -0.89, 2.1, l * 0.1 - 0.03, {rx: Math.PI / 2, lados: 28, r: 0.02}); pm.bola(0.11, AZ, -1.55, 1.42, l * 0.15, {det: 9});}
  porta.add(pm.malha(0.2, 0)); g.add(porta);

  // ---------- campainha ----------
  const C = A.campainha, camp = new THREE.Group(), cm = new Massa(); camp.position.set(x(C.x), C.y, z(C.z));
  cm.caixa(0.62, 0.78, 0.12, AZ, 0, -0.39, -0.1, {r: 0.055, s: 3}); g.add(camp); camp.add(cm.malha(0.2, 0));
  const tela = document.createElement('canvas'); tela.width = tela.height = 256; const ctx = tela.getContext('2d')!; ctx.fillStyle = TINTA.amarelo; ctx.fillRect(0, 0, 256, 256); desenharRosto(ctx, 128, 128, 112);
  const tex = new THREE.CanvasTexture(tela); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const botao = new THREE.Group(), bm = new Massa().cil(0.28, 0.28, 0.16, TINTA.amarelo, 0, 0, -0.08, {rx: Math.PI / 2, lados: 32, r: 0.05}); botao.add(bm.malha(0.2, 0));
  const face = new THREE.Mesh(new THREE.CircleGeometry(0.25, 40), new THREE.MeshBasicMaterial({map: tex})); face.position.z = 0.085; botao.add(face); camp.add(botao);

  // fumacinha da chaminé
  const fumo = new THREE.InstancedMesh(new THREE.SphereGeometry(0.42, 14, 10), new THREE.MeshStandardMaterial({color: '#F7F9FC', emissive: '#ffffff', emissiveIntensity: 0.15, roughness: 0.9}), 5);
  fumo.frustumCulled = false; g.add(fumo); const T4 = new THREE.Matrix4();

  return {grupo: g, atualizar(t) {
    const k = brota(t, -0.7) * recolhe(t, 24);
    g.visible = k > 0.001; g.scale.setScalar(Math.max(1e-4, k));
    porta.rotation.y = seg(t, M.portaAbre, M.portaAbre + 0.6, 0, -1.55, 'popOver');
    const ap = seg(t, M.campainha, M.campainha + 0.06, 0, 1, 'glide') * (1 - seg(t, M.campainha + 0.12, M.campainha + 0.34, 0, 1, 'softLand'));
    botao.position.z = -0.1 * ap; camp.scale.setScalar(1 + 0.07 * ap);
    for (let n = 0; n < 5; n++) {const f = (t * 0.36 + n / 5) % 1, e = Math.sin(Math.PI * Math.min(1, f * 1.08)) * (0.6 + f * 0.75); fumo.setMatrixAt(n, T4.makeScale(Math.max(1e-4, e), Math.max(1e-4, e), Math.max(1e-4, e)).setPosition(2.6 + f * 1.1 + 0.12 * Math.sin(f * 9), H + 3.8 + f * 2.7, -0.9));}
    fumo.instanceMatrix.needsUpdate = true;
  }};
};

