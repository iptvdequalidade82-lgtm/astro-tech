import * as THREE from 'three';
import {T} from '../config';
import {mistura, seg} from '../lib/tempo';
import {COR, CROMO, OURO, ale, caixa, luzPura, malha, mat, sombra, texto3D, type Letra, type Modulo, type Texto} from './base';
import {NOMES, capsula, criarBoneco, criarConfete, criarGondolas, estrela, placa, produto} from './pecas';
import {GLIFOS} from './glifos';
import {B, EST} from './rota';
import {PROD, type Nome, type Texturas} from './texturas';

/** Módulo com janela de vida: fora dela nada é desenhado. */
export type Estacao = Modulo & {de: number; ate: number};
const {exp, cos, sin, max, min, PI} = Math;
const AM = () => mat(COR.yellow, 0.26), VM = () => mat(COR.red, 0.26), BR = () => mat(COR.white, 0.3), VD = () => mat(COR.redDeep, 0.35), CI = () => mat(COR.cyan, 0.28), AZ = () => mat('#0B6FB4', 0.3);

/** Bate no lugar: queda acelerada, esmaga no impacto e volta. at = instante do impacto. */
const cai = (l: Letra, t: number, at: number, y0 = 0, h = 11, q = 0.24) => {
  const o = l.o, a = at - q; o.visible = t > a;
  if (t < at) { const k = max(0, (t - a) / q); o.position.y = y0 + h * (1 - k * k); o.scale.set(0.9, 1.16, 1); o.rotation.z = (1 - k) * (ale(l.i, 3) - 0.5) * 0.9; return; }
  const u = t - at, e = exp(-u * 9) * cos(u * 27);
  o.position.y = y0; o.scale.set(1 + 0.24 * e, 1 - 0.36 * e, 1 + 0.2 * e); o.rotation.z = (ale(l.i, 5) - 0.5) * 0.35 * exp(-u * 7) * sin(u * 24);
};
/** Salta do nada com mola. */
const salta = (o: THREE.Object3D, t: number, at: number, d = 0.42) => { const k = seg(t, at, at + d, 0, 1, 'popOver'); o.visible = t > at; o.scale.setScalar(max(0.001, k)); return k; };
/** Onde está a câmera (m), atualizado a cada quadro: nada pode tapar a lente. */
export const lente = {d: 0};
const wp = new THREE.Vector3();
const longeDaLente = (o: THREE.Object3D, e = 1) => { o.getWorldPosition(wp); const k = min(1, max(0, (-wp.z - lente.d - 2.6) / 3)); o.visible = k > 0.02; o.scale.setScalar(max(0.001, e * k)); };
/** Strike: o objeto é arremessado e quica no chão. */
const arremessa = (o: THREE.Object3D, u: number, i: number, bx: number, by: number, piso: number, f = 1) => {
  const vx = (bx * 2.6 + (ale(i, 7) - 0.5) * 7) * f, vy = (7 + ale(i, 8) * 9) * f, vz = -(5 + ale(i, 9) * 15) * f;
  let y = by + vy * u - 13 * u * u; const tq = (vy + Math.sqrt(vy * vy + 52 * max(0, by - piso))) / 26;
  if (u > tq) { const w = u - tq; y = piso + max(0, 5 * w - 13 * w * w); }
  o.position.set(bx + vx * u, y, vz * u); o.rotation.set((ale(i, 10) - 0.5) * 16 * u, (ale(i, 11) - 0.5) * 12 * u, (ale(i, 12) - 0.5) * 18 * u); longeDaLente(o);
};
const linha = (str: string, o: Parameters<typeof texto3D>[1], x: number, y: number, z = 0) => { const tx = texto3D(str, o); tx.grupo.position.set(x, y, z); return tx; };
const papelao = () => mat('#D79A57', 0.75);
const caixote = (s: number, i: number) => { const g = new THREE.Group(); g.add(caixa(s, s, s, 0.05, papelao()), caixa(s * 1.005, s * 0.16, s * 1.01, 0.01, i % 3 ? VM() : AM())); return sombra(g); };

/** A. "É AMANHÃ!" em cima da pilha de caixas; strike; calendário vira de 27 para 28. */
const abertura = (): Estacao => {
  const g = new THREE.Group(); g.position.z = -EST.amanha;
  const cx: {o: THREE.Object3D; x: number; y: number}[] = []; const s = 1.06;
  for (let l = 0; l < 2; l++) for (let i = 0; i < 7 - l; i++) { const o = caixote(1, l * 7 + i), x = (i - (6 - l) / 2) * s, y = 0.5 + l * 1.0; o.position.set(x, y, 0); g.add(o); cx.push({o, x, y}); }
  const base = 2.0;
  const am = linha('AMANHÃ!', {larg: 7.0, estica: 1.85, prof: 0.7, frente: AM(), lado: VD(), contorno: BR()}, 0, base);
  const ee = linha('É', {cap: 1.75, estica: 1.05, prof: 0.7, frente: BR(), lado: CI(), contorno: VD()}, 0, base + 2.45);
  g.add(am.grupo, ee.grupo);
  const conf = criarConfete(B.bate, 0, 2, 0, 110); g.add(conf.grupo);
  return {de: 0, ate: 3.4, grupo: g, atualizar(t) {
    const u = t - B.bate; conf.atualizar(t);
    const tremor = [T('e1'), T('amanha')].reduce((a, at) => a + (t > at ? exp(-(t - at) * 9) * sin((t - at) * 40) : 0), 0);
    cx.forEach(({o, x, y}, i) => { if (u > 0) arremessa(o, u, i, x, y, 0.5, 0.9); else { o.position.set(x, y - tremor * 0.05 * y, 0); o.rotation.set(0, (ale(i) - 0.5) * 0.25, 0); } });
    am.letras.forEach((l) => { if (u > 0) { l.o.scale.setScalar(1); arremessa(l.o, u, l.i + 30, l.x, 0, 0.3 - base); } else { l.o.position.set(l.x, 0, 0); l.o.rotation.set(0, 0, 0); cai(l, t, T('amanha') + 0.02 + l.i * 0.055); } });
    const e = ee.letras[0]; if (u > 0) { e.o.scale.setScalar(1); arremessa(e.o, u, 50, 0.4, 0, -4, 1.1); } else { e.o.position.set(0, 0, 0); cai(e, t, T('e1') + 0.05); }
  }};
};
const calendario = (): Estacao => {
  const g = new THREE.Group(); g.position.z = -EST.dia28; const W = 6.9, H = 5.7, Y = 3.1;
  const folha = (n: string, frente: THREE.Material) => { const f = new THREE.Group(); f.add(caixa(W, H, 0.14, 0.06, BR(), 0, -H / 2, 0)); const tx = linha(n, {cap: 3.35, estica: 1.12, prof: 0.45, frente, lado: VD()}, 0, -H + 1.55, 0.3); f.add(tx.grupo); return sombra(f); };
  g.add(caixa(W + 0.9, H + 1.9, 0.5, 0.2, VM(), 0, Y + H / 2 + 0.55, -0.42));
  for (const s of [-1, 1]) g.add(caixa(0.8, Y + 1, 0.8, 0.1, VD(), s * (W / 2 + 0.2), Y / 2, -0.4), malha(new THREE.TorusGeometry(0.42, 0.1, 10, 22), CROMO(), s * 1.9, Y + H + 0.3, 0.05));
  const f28 = folha('28', VM()), f27 = folha('27', mat('#B9BDC6', 0.4)); f28.position.set(0, Y + H, 0); f27.position.set(0, Y + H, 0.62);
  const dz = linha('DE DEZEMBRO!', {larg: 6.3, estica: 1.45, prof: 0.4, frente: AM(), lado: VD(), contorno: VM()}, 0, Y + 0.32, 0.45);
  g.add(f28, f27, dz.grupo); sombra(g);
  const conf = criarConfete(T('oito'), 0, 6, 1, 90); g.add(conf.grupo);
  return {de: 0, ate: 3.7, grupo: g, atualizar(t) {
    const k = seg(t, B.bate + 0.08, B.bate + 0.5, 0, 1, 'gentleIn'); f27.rotation.x = -k * 2.9; f27.position.y = Y + H + seg(t, B.bate + 0.45, B.bate + 0.8, 0, 12, 'gentleIn'); f27.visible = t < B.bate + 0.85;
    const u = max(0, t - T('oito')); f28.scale.setScalar(1 + 0.12 * exp(-u * 7) * (t > T('oito') ? cos(u * 22) : 0)); conf.atualizar(t);
    dz.letras.forEach((l) => cai(l, t, T('de1') + 0.05 + l.i * 0.035, 0, 7, 0.2));
  }};
};

/** B/C. Corredor: placas descem do teto, produtos pulam no carrinho. */
const placaDesce = (d: number, cor: THREE.Material, borda: THREE.Material, w: number, h: number, y: number, linhas: {tx: string; larg: number; est: number; y: number; m: THREE.Material; lado: THREE.Material; em: number[]}[], at: number, ate: number, sobe = 99): Estacao => {
  const p = placa(w, h, cor, borda), g = p.g; g.position.set(0, y, -d);
  const ls = linhas.map((l) => { const t3 = linha(l.tx, {larg: l.larg, estica: l.est, prof: 0.28, frente: l.m, lado: l.lado}, 0, l.y, 0.3); g.add(t3.grupo); const nc = l.tx.split(' ').flatMap((w2, i) => [...w2].map(() => i)); return {t3, em: l.em, nc}; });
  return {de: at - 0.3, ate, grupo: g, atualizar(t) {
    p.pisca(t); const u = max(0, t - at), k = seg(t, at - 0.28, at, 0, 1, 'gentleIn');
    g.position.y = y + (1 - k) * 9 + 0.5 * exp(-u * 5.5) * sin(u * 17) * (t > at ? -1 : 0) + seg(t, sobe, sobe + 0.3, 0, 14, 'accelExit'); g.rotation.x = 0.3 * exp(-u * 2.4) * sin(u * 8.5); g.rotation.z = 0.045 * exp(-u * 2) * sin(u * 6.5);
    ls.forEach(({t3, em, nc}) => t3.letras.forEach((l) => { const a = em[min(em.length - 1, nc[l.i])] + l.i * 0.008 - 0.03; salta(l.o, t, a, 0.34); l.o.position.y = seg(t, a, a + 0.3, -0.5, 0, 'popOver'); }));
  }};
};
const corredor = (tex: Texturas): Estacao[] => {
  const gond = criarGondolas(tex, 41, 90);
  return [
    {grupo: gond, de: 1.4, ate: 7.6, atualizar() {}},
    placaDesce(EST.placa1, VM(), BR(), 7.2, 2.9, 6.3, [{tx: 'VOCÊS', larg: 4.2, est: 1.35, y: 0.12, m: BR(), lado: VD(), em: [T('voces')]}, {tx: 'PEDIRAM,', larg: 6.5, est: 1.35, y: -1.32, m: AM(), lado: VD(), em: [T('pediram')]}], T('voces') - 0.05, 4.4),
    placaDesce(EST.placa2, AM(), VM(), 7.2, 2.9, 6.3, [{tx: 'A GENTE', larg: 4.6, est: 1.3, y: 0.12, m: VM(), lado: VD(), em: [T('a1'), T('gente')]}, {tx: 'ATENDEU!', larg: 6.6, est: 1.35, y: -1.32, m: VM(), lado: VD(), em: [T('atendeu')]}], T('a1') - 0.05, 5.6),
    placaDesce(EST.placa3, VM(), AM(), 7.4, 3.9, 6.4, [{tx: 'AS TÃO', larg: 3.4, est: 1.25, y: 0.92, m: BR(), lado: VD(), em: [T('as'), T('tao')]}, {tx: 'ESPERADAS', larg: 6.5, est: 1.35, y: -0.36, m: BR(), lado: VD(), em: [T('esperadas')]}, {tx: 'OFERTAS', larg: 6.6, est: 1.4, y: -1.82, m: AM(), lado: VD(), em: [T('ofertas')]}], T('as') - 0.05, 7.2, B.fecha - 0.24),
  ];
};
/** Produtos que saltam da gôndola para dentro do carrinho. [nome, saída (s), lado, posição no cesto] */
export const SALTOS: [Nome, number, number, [number, number, number]][] = [
  ['huggies', T('pediram') + 0.25, -1, [-0.3, 1.0, -0.62]], ['shampoo-clear', T('a1') + 0.0, 1, [0.36, 1.05, -0.5]], ['listerine', T('gente') + 0.1, -1, [0.02, 1.05, -0.72]],
  ['nivea-milk', T('atendeu') + 0.0, 1, [-0.48, 1.05, -0.25]], ['creme-dental-colgate', T('atendeu') + 0.22, -1, [0.5, 1.1, -0.18]], ['protetor-solar', T('atendeu') + 0.48, 1, [-0.12, 1.1, -0.45]], ['perfume-azul', T('tao') + 0.1, -1, [0.24, 1.15, -0.75]],
];

/** C. FECHA MÊS despenca sobre o portal, letreiro oficial acende, bonecos de posto dançam. */
export const letreiro = (tex: Texturas, w: number) => {
  const g = new THREE.Group(), h = w * 346 / 2280;
  g.add(caixa(w + 1.1, h + 0.75, 0.3, 0.14, BR(), 0, 0, -0.06), caixa(w + 0.85, h + 0.5, 0.36, 0.12, VM()));
  const m = new THREE.MeshBasicMaterial({map: tex.marca, transparent: true, depthWrite: false}); g.add(malha(new THREE.PlaneGeometry(w, h), m, 0, 0, 0.2));
  return {g: sombra(g), m};
};
const fechaMes = (tex: Texturas): Estacao => {
  const g = new THREE.Group(); g.position.z = -EST.fecha; const Y = 3.0;
  g.add(caixa(9.0, 0.5, 1.8, 0.12, VM(), 0, Y - 0.25, 0));
  for (const s of [-1, 1]) g.add(caixa(1.1, Y, 1.5, 0.1, VM(), s * 3.9, Y / 2, 0), caixa(1.2, 0.3, 1.6, 0.08, AM(), s * 3.9, 0.15, 0));
  const lamp: THREE.Mesh[] = []; const lg = new THREE.SphereGeometry(0.11, 10, 8);
  for (let i = 0; i < 17; i++) { const l = malha(lg, luzPura('#fff'), -4.2 + i * 0.525, Y - 0.25, 0.94); g.add(l); lamp.push(l); }
  sombra(g);
  const mes = linha('MÊS', {larg: 7.3, estica: 1.0, prof: 1.0, frente: AM(), lado: VD(), contorno: BR()}, 0, Y);
  const fe = linha('FECHA', {larg: 7.3, estica: 1.3, prof: 1.0, frente: BR(), lado: AZ(), contorno: VD()}, 0, Y + mes.alt + 0.75);
  g.add(mes.grupo, fe.grupo);
  const let3 = letreiro(tex, 6.6); let3.g.position.set(0, Y + mes.alt + fe.alt + 1.85, 0); g.add(let3.g);
  const bon = [criarBoneco(COR.cyan, COR.yellow, 0, 7), criarBoneco(COR.yellow, COR.red, 1.4, 7), criarBoneco(COR.yellow, COR.cyan, 2.3, 5.6), criarBoneco(COR.cyan, COR.red, 0.8, 5.6)];
  bon.forEach((b, i) => { b.grupo.position.set((i % 2 ? 1 : -1) * (i < 2 ? 5.5 : 5.0), 0, i < 2 ? -0.6 : 3.4); g.add(b.grupo); });
  const c1 = criarConfete(B.fecha, 0, 6, -2.5, 80), c2 = criarConfete(B.mes, 0, 4, -2.5, 130, 1.2); g.add(c1.grupo, c2.grupo);
  return {de: 5.4, ate: 9.6, grupo: g, atualizar(t) {
    lamp.forEach((l, i) => (l.material as THREE.MeshBasicMaterial).color.set((i + Math.floor(t * 10)) % 3 ? '#FFF6C9' : '#FF9E00'));
    // o tranco do MÊS faz o FECHA pular
    fe.letras.forEach((l) => { cai(l, t, B.fecha + l.i * 0.03, 0, 12, 0.26); const u = t - B.mes; if (u > 0) l.o.position.y += max(0, 5.2 * u - 15 * u * u) * (0.7 + 0.5 * ale(l.i)); });
    mes.letras.forEach((l) => { cai(l, t, B.mes + l.i * 0.03, 0, 16, 0.28); const u = t - B.marca; if (u > 0) l.o.scale.multiplyScalar(1 + 0.05 * exp(-u * 6) * cos(u * 20)); });
    // ola nas letras enquanto a marca é dita
    for (const w of [fe, mes]) w.letras.forEach((l) => { const u = t - T('drogarias') - l.i * 0.06; if (u > 0 && u < 0.4) l.o.position.y += 0.55 * sin((u / 0.4) * PI); });
    const k = salta(let3.g, t, B.marca, 0.4); let3.g.rotation.x = (1 - min(1, k)) * -1.4; let3.m.opacity = t < B.marca + 0.18 ? 0.2 : t < B.marca + 0.24 ? 1 : t < B.marca + 0.29 ? 0.35 : 1;
    bon.forEach((b, i) => { b.grupo.scale.y = max(0.02, seg(t, B.fecha - 0.55 + i * 0.12, B.fecha - 0.1 + i * 0.12, 0, 1, 'popOver')); b.atualizar(t); }); c1.atualizar(t); c2.atualizar(t);
  }};
};

/** D. CUIDAR (colunas = cápsulas gigantes) e ECONOMIZAR (colunas = pilhas de moeda, chuva de moedas). */
const cuidar = (tex: Texturas): Estacao => {
  const g = new THREE.Group(); g.position.z = -EST.cuidar; const Y = 3.3;
  const col = [-1, 1].map((s) => { const c = capsula(0.72, 3.5); c.rotation.z = PI / 2 * -s; c.position.set(s * 3.6, 1.75, 0); const w = new THREE.Group(); w.add(c); g.add(w); return w; });
  const viga = caixa(9.2, 0.4, 1.5, 0.15, BR(), 0, Y + 0.05, 0); sombra(viga); g.add(viga);
  const cu = linha('CUIDAR,', {larg: 7.4, estica: 1.6, prof: 0.8, frente: BR(), lado: VM(), contorno: VM()}, 0, Y + 0.3);
  const eh = linha('É HORA DE', {larg: 6.0, estica: 1.35, prof: 0.6, frente: AM(), lado: AZ(), contorno: AZ()}, 0, Y + cu.alt + 0.85); g.add(cu.grupo, eh.grupo);
  const pr = (['bepantol', 'nivea-facial', 'huggies', 'intimus', 'oleo-johnsons', 'serum'] as Nome[]).map((n, i) => { const p = produto(tex, n, 3); p.position.set((i % 2 ? 1 : -1) * (5.4 + (i >> 1) * 0.7), 0, 5 - (i >> 1) * 3.4); g.add(p); return p; });
  return {de: 8.2, ate: 10.7, grupo: g, atualizar(t) {
    col.forEach((c, i) => { c.scale.y = max(0.01, seg(t, T('e2') - 0.25 + i * 0.06, T('e2') + 0.15 + i * 0.06, 0, 1, 'popOver')); }); viga.visible = t > T('e2') - 0.05; viga.position.y = Y + 0.05 + seg(t, T('e2') - 0.05, T('e2') + 0.15, 6, 0, 'gentleIn');
    const em = [T('e2'), T('hora'), T('hora'), T('hora'), T('hora'), T('de3'), T('de3')];
    eh.letras.forEach((l) => { const a = em[l.i] + 0.02 + l.i * 0.012; salta(l.o, t, a, 0.36); l.o.rotation.y = seg(t, a, a + 0.4, -2.2, 0, 'snapSettle'); });
    cu.letras.forEach((l) => { const a = B.cuidar - 0.05 + l.i * 0.035; salta(l.o, t, a, 0.42); l.o.position.y = 0.4 * exp(-max(0, t - a) * 5) * sin(max(0, t - a) * 18); });
    pr.forEach((p, i) => { const a = T('e2') - 0.1 + i * 0.09; p.position.y = seg(t, a, a + 0.4, -3.4, 0, 'popOver'); p.rotation.z = 0.05 * sin(t * 7 + i); });
  }};
};
const economizar = (): Estacao => {
  const g = new THREE.Group(); g.position.z = -EST.econ; const Y = 3.6;
  const geoM = new THREE.CylinderGeometry(0.9, 0.9, 0.24, 26), pil: THREE.Mesh[] = [];
  for (const s of [-1, 1]) for (let i = 0; i < 14; i++) { const m = malha(geoM, OURO(), s * 3.7 + (ale(i, s) - 0.5) * 0.16, 0.13 + i * 0.255, (ale(i, s + 4) - 0.5) * 0.16); g.add(m); pil.push(m); }
  sombra(g);
  const ve = linha('DE VERDADE!', {larg: 6.8, estica: 1.45, prof: 0.6, frente: BR(), lado: VM(), contorno: VM()}, 0, Y);
  const ec = linha('ECONOMIZAR', {larg: 7.3, estica: 2.3, prof: 0.8, frente: mat('#FFCB1A', 0.18, 0.12), lado: mat('#E08A00', 0.3, 0.1), contorno: VD()}, 0, Y + ve.alt + 0.55);
  const de = linha('DE', {cap: 0.95, estica: 1.2, prof: 0.5, frente: BR(), lado: VM(), contorno: VM()}, 0, Y + ve.alt + ec.alt + 1.2); g.add(ve.grupo, ec.grupo, de.grupo); const altE = [de, ec, ve].map((w) => w.grupo.position.y);
  // chuva de moedas ao redor do carrinho
  const N = 170, ch = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.21, 0.21, 0.05, 18), OURO(), N); ch.castShadow = true; ch.frustumCulled = false; const o = new THREE.Object3D(); g.add(ch);
  return {de: 9.7, ate: 12.3, grupo: g, atualizar(t) {
    pil.forEach((m, i) => { const k = i % 14, a = T('de4') - 0.25 + k * 0.022, y = 0.13 + k * 0.255; m.visible = t > a; m.position.y = y + max(0, 1 - (t - a) / 0.16) * 5; });
    const sobe = seg(t, B.saiEcon - 0.3, B.saiEcon + 0.02, 0, 14, 'accelExit'); [de, ec, ve].forEach((w, i) => { w.grupo.position.y = altE[i] + sobe; });
    de.letras.forEach((l) => salta(l.o, t, T('de4') + 0.02 * l.i, 0.3));
    ec.letras.forEach((l) => cai(l, t, B.econ + 0.06 + l.i * 0.042, 0, 9, 0.22));
    ve.letras.forEach((l) => { const a = (l.i < 2 ? B.verdade : T('verdade')) + l.i * 0.02; salta(l.o, t, a, 0.4); l.o.rotation.z = 0.5 * exp(-max(0, t - a) * 7) * sin(max(0, t - a) * 20); });
    for (let i = 0; i < N; i++) {
      const a = B.econ - 0.1 + ale(i) * 1.55, u = t - a, x = (ale(i, 1) - 0.5) * 11, z = 3 + ale(i, 2) * 15, v = 3 + ale(i, 3) * 3; let y = 11 - v * u - 9 * u * u, tq = (-v + Math.sqrt(v * v + 36 * 11)) / 18;
      if (u > tq) { const w = u - tq; y = max(0.05, 4.4 * w - 11 * w * w); }
      o.position.set(x + (u > tq ? (u - tq) * (ale(i, 6) - 0.5) * 2 : 0), y, z); const g2 = min(u, tq + 0.4); o.rotation.set(g2 * 9 * (ale(i, 4) + 0.3) * (y <= 0.051 ? 0 : 1), 0, g2 * 7 * (y <= 0.051 ? 0 : 1)); o.scale.setScalar(u > 0 ? 1.25 : 0); o.updateMatrix(); ch.setMatrixAt(i, o.matrix);
    }
    ch.instanceMatrix.needsUpdate = true;
  }};
};

/** E. PAGANDO; MENOS! despenca, amassa as caixas e o susto joga PAGANDO para cima. Depois o carrinho atravessa tudo. */
const pagandoMenos = (): Estacao[] => {
  const g = new THREE.Group(); g.position.z = -EST.menos;
  const cx: {o: THREE.Object3D; x: number; y: number}[] = [];
  for (let l = 0; l < 3; l++) for (let i = 0; i < 7; i++) { const o = caixote(1.08, l * 5 + i), x = (i - 3) * 1.13; g.add(o); cx.push({o, x, y: 0.54 + l * 1.08}); }
  const me = linha('MENOS!', {larg: 7.9, estica: 1.75, prof: 1.1, frente: VM(), lado: VD(), contorno: BR()}, 0, 0);
  const pa = linha('PAGANDO', {larg: 7.0, estica: 1.4, prof: 0.7, frente: BR(), lado: AZ(), contorno: AZ()}, 0, 0); g.add(me.grupo, pa.grupo);
  const conf = criarConfete(B.menos, 0, 2, 1.5, 130, 1.15), conf2 = criarConfete(B.salta + 0.1, 0, 2.5, 0, 80); g.add(conf.grupo, conf2.grupo);
  const strike = B.salta + 0.13, alt0 = 3.24, alt1 = 2.0;
  return [
    placaDesce(EST.placa4, BR(), VM(), 7.2, 2.7, 7.0, [{tx: 'E TERMINAR', larg: 6.2, est: 1.3, y: 0.12, m: VM(), lado: VD(), em: [T('e3'), T('terminar')]}, {tx: 'O ANO', larg: 3.6, est: 1.3, y: -1.2, m: VM(), lado: VD(), em: [T('o'), T('ano')]}], T('e3') + 0.12, 12.95),
    {de: 11.0, ate: 14.9, grupo: g, atualizar(t) {
      g.visible = t < strike + 0.56; const some = (o: THREE.Object3D) => { o.scale.multiplyScalar(max(0.001, seg(t, strike + 0.3, strike + 0.54, 1, 0, 'gentleIn'))); }; // libera a vista do celular
      const u = t - B.menos, sq = u > 0 ? mistura(alt1 / alt0, 1, 0) + 0.12 * exp(-u * 8) * -cos(u * 24) : 1, topo = alt0 * sq, st = t - strike; conf.atualizar(t); conf2.atualizar(t);
      cx.forEach(({o, x, y}, i) => { if (st > 0) { arremessa(o, st, i, x * 1.5, y * sq, 0.45, 0.85); some(o); } else { o.position.set(x * (1 + (1 - sq) * 0.12), y * sq, 0); o.scale.set(1 + (1 - sq) * 0.12, sq, 1.05); o.rotation.set(0, (ale(i) - 0.5) * 0.12, u > 0 ? (ale(i, 2) - 0.5) * 0.14 : 0); } });
      me.letras.forEach((l) => { if (st > 0) { l.o.scale.setScalar(1); arremessa(l.o, st, l.i + 70, l.x, topo, 0.3, 1.1); some(l.o); } else { l.o.position.set(l.x, 0, 0); l.o.rotation.set(0, 0, 0); cai(l, t, B.menos + l.i * 0.006, topo, 17, 0.26); } });
      const yM = alt1 + me.alt + 0.55;
      pa.letras.forEach((l) => {
        const a = B.pagando - 0.04 + l.i * 0.05; l.o.visible = t > a;
        if (st > 0) { l.o.scale.setScalar(1); arremessa(l.o, st, l.i + 90, l.x, yM, 0.3, 1.1); some(l.o); return; }
        l.o.position.x = l.x; l.o.scale.setScalar(max(0.001, seg(t, a, a + 0.32, 0, 1, 'popOver')));
        const s0 = B.menos - 0.13, w = t - s0; // foge do MENOS! e cai em cima dele
        l.o.position.y = w < 0 ? alt0 : min(99, max(yM, w < 0.13 ? alt0 : -1) + (() => { const k = min(1, w / 0.46); return mistura(alt0 - yM, 0, k) + 3.6 * 4 * k * (1 - k) * 0.5; })());
        l.o.rotation.z = w > 0 && w < 0.7 ? sin(w * 16) * 0.22 * (1 - w / 0.7) * (l.i % 2 ? 1 : -1) : 0;
      });
    }},
  ];
};

/** F. Celular gigante: olhos arregalados, @ da loja; a tela abre em círculo e o carrinho mergulha. */
const celular = (tex: Texturas, insta: string): Estacao => {
  const g = new THREE.Group(); g.position.z = -EST.celular; const W = 7.0, H = 12.4;
  const furo = {value: 0}, hot = new THREE.Vector2(0, -2.7);
  const fura = (m: THREE.Material, anel: boolean) => { m.onBeforeCompile = (s) => { s.uniforms.uR = furo; s.uniforms.uC = {value: hot}; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vL;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvL=position.xy;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vL;uniform float uR;uniform vec2 uC;').replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nfloat dd=distance(vL,uC);if(dd<uR)discard;').replace('#include <opaque_fragment>', `#include <opaque_fragment>\n${anel ? 'if(uR>0.01&&dd<uR+0.35)gl_FragColor=vec4(1.,.86,.25,1.);' : ''}`); }; return m; };
  const corpo = new THREE.Shape(); { const w = W / 2 + 0.35, h = H / 2 + 0.35, r = 1.15; corpo.moveTo(-w + r, -h); corpo.lineTo(w - r, -h); corpo.absarc(w - r, -h + r, r, -PI / 2, 0); corpo.lineTo(w, h - r); corpo.absarc(w - r, h - r, r, 0, PI / 2); corpo.lineTo(-w + r, h); corpo.absarc(-w + r, h - r, r, PI / 2, PI); corpo.lineTo(-w, -h + r); corpo.absarc(-w + r, -h + r, r, PI, PI * 1.5); }
  const ca = malha(new THREE.ExtrudeGeometry(corpo, {depth: 0.7, bevelEnabled: true, bevelThickness: 0.12, bevelSize: 0.12, bevelSegments: 3}), fura(new THREE.MeshStandardMaterial({color: '#15171C', roughness: 0.25, metalness: 0.6}), false), 0, H / 2 + 0.4, -0.8); ca.castShadow = true; g.add(ca);
  // tela: a arte oficial da marca, preenchendo a altura
  const arte = tex.arte.clone(); arte.needsUpdate = true; const sh = new THREE.Shape(); { const w = W / 2, h = H / 2, r = 0.85; sh.moveTo(-w + r, -h); sh.lineTo(w - r, -h); sh.absarc(w - r, -h + r, r, -PI / 2, 0); sh.lineTo(w, h - r); sh.absarc(w - r, h - r, r, 0, PI / 2); sh.lineTo(-w + r, h); sh.absarc(-w + r, h - r, r, PI / 2, PI); sh.lineTo(-w, -h + r); sh.absarc(-w + r, -h + r, r, PI, PI * 1.5); }
  const gt = new THREE.ShapeGeometry(sh, 10); { const p = gt.getAttribute('position'), uv = gt.getAttribute('uv') as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) uv.setXY(i, 0.02 + 0.13 * (p.getX(i) / W + 0.5), 0.02 + 0.96 * (p.getY(i) / H + 0.5)); }
  const te = malha(gt, fura(new THREE.MeshBasicMaterial({map: arte}), true), 0, H / 2 + 0.4, 0.06); g.add(te);
  const l1 = linha('FIQUE', {larg: 3.4, estica: 1.25, prof: 0.5, frente: BR(), lado: VD(), contorno: VD()}, 0, 9.0, 0.5);
  const l2 = linha('DE OLHO', {larg: 6.0, estica: 1.6, prof: 0.7, frente: AM(), lado: VD(), contorno: VD()}, 0, 7.05, 0.5);
  const l3 = linha('NO NOSSO', {larg: 4.0, estica: 1.2, prof: 0.4, frente: BR(), lado: VD(), contorno: VD()}, 0, 6.0, 0.5);
  const l4 = linha('INSTAGRAM', {larg: 6.3, estica: 1.65, prof: 0.6, frente: BR(), lado: mat('#C2187A', 0.3), contorno: mat('#D6247F', 0.3)}, 0, 4.35, 0.5); g.add(l1.grupo, l2.grupo, l3.grupo, l4.grupo);
  const pil = arroba(insta, 5.6); pil.position.set(0, 3.35, 0.75); g.add(pil); const altC = [l1.grupo, l2.grupo, l3.grupo, l4.grupo, pil].map((w) => w.position.y);
  const olhos = [-1, 1].map((s) => { const e = new THREE.Group(); e.add(malha(new THREE.SphereGeometry(1.15, 32, 24), mat('#fff', 0.1))); const p = new THREE.Group(); p.add(malha(new THREE.SphereGeometry(0.62, 26, 18), mat('#0C86C9', 0.1), 0, 0, 0.72), malha(new THREE.SphereGeometry(0.36, 22, 16), mat('#0B0B0E', 0.05), 0, 0, 1.07), malha(new THREE.SphereGeometry(0.11, 12, 10), luzPura('#fff'), 0.16, 0.2, 1.37)); e.add(p); const palp = malha(new THREE.SphereGeometry(1.22, 28, 14, 0, PI * 2, 0, PI / 2), VM()); e.add(palp); e.position.set(s * 1.3, H + 1.25, 0.3); g.add(sombra(e)); return {e, p, palp}; });
  return {de: 13.2, ate: 16.6, grupo: g, atualizar(t) {
    const u = max(0, t - T('fique') + 0.1); g.position.y = seg(t, T('fique') - 0.35, T('fique') + 0.05, -15, 0, 'popOver'); g.rotation.x = -0.06 * exp(-u * 3) * sin(u * 11);
    const pop = (w: Texto, a: number, d = 0.02) => w.letras.forEach((l) => { const at = a + l.i * d; salta(l.o, t, at, 0.36); l.o.position.z = seg(t, at, at + 0.3, 2.5, 0, 'snapSettle'); });
    pop(l1, T('fique')); pop(l2, T('olho') - 0.12); pop(l3, T('no')); pop(l4, T('instagram') - 0.12, 0.02); salta(pil, t, T('nosso') + 0.05, 0.4);
    const ab = seg(t, B.tela - 0.2, B.tela + 0.1, 0, 1, 'accelExit'); [l1.grupo, l2.grupo, l3.grupo, l4.grupo, pil].forEach((w, i) => { w.position.x = (i % 2 ? 1 : -1) * ab * 11; w.position.y = altC[i] + ab * (i < 3 ? 7 : -1); w.rotation.z = (i % 2 ? -1 : 1) * ab * 0.8; });
    olhos.forEach(({p, palp}, i) => { const dx = -1.4 * sin(t * 3.1) * 0.2, alvo = seg(t, T('olho') - 0.1, T('olho') + 0.15, 0, 1); p.rotation.set(mistura(-0.2, 0.55, alvo), dx + (i ? -0.12 : 0.12), 0); const pisca = max(0, 1 - Math.abs(t - T('instagram') - 0.35) / 0.09); palp.rotation.x = -1.25 * alvo + 1.6 * pisca + 0.3; });
    furo.value = seg(t, B.tela - 0.16, B.tela + 0.32, 0, 9.5, 'glide');
  }};
};
/** Pílula com o @ em 2D nítido (canvas). */
export const arroba = (txt: string, w: number, cor = COR.white, fundo = '#C2187A') => {
  const c = document.createElement('canvas'); c.width = 1400; c.height = 250; const x = c.getContext('2d')!;
  x.fillStyle = '#fff'; x.beginPath(); x.roundRect(4, 4, 1392, 242, 121); x.fill();
  x.fillStyle = fundo; x.beginPath(); x.roundRect(18, 18, 1364, 214, 107); x.fill();
  // câmera do Instagram, traço simples
  x.strokeStyle = cor; x.lineWidth = 15; x.beginPath(); x.roundRect(80, 65, 120, 120, 34); x.stroke(); x.beginPath(); x.arc(140, 125, 29, 0, 7); x.stroke(); x.fillStyle = cor; x.beginPath(); x.arc(173, 92, 9, 0, 7); x.fill();
  const lg = [...txt].reduce((a, ch) => a + GLIFOS[ch].a, 0), e = 1070 / lg; x.save(); x.translate(240, 125 + 0.27 * 1000 * e); x.scale(e, -e);
  for (const ch of txt) { x.fill(new Path2D(GLIFOS[ch].d)); x.translate(GLIFOS[ch].a, 0); } x.restore();
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4;
  const g = new THREE.Group(), h = w * 250 / 1400; g.add(malha(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({map: tx, transparent: true}), 0, 0, 0)); return g;
};

/** G. NÃO PERCA NENHUMA OFERTA!: tudo flutua, produtos em órbita, explosão de oferta. */
const naoPerca = (tex: Texturas): Estacao => {
  const g = new THREE.Group(); g.position.z = -EST.perca;
  const ofe = linha('OFERTA!', {larg: 7.0, estica: 1.75, prof: 0.9, frente: VM(), lado: VD(), contorno: BR()}, 0, 3.5, 0.9);
  const nen = linha('NENHUMA', {larg: 6.6, estica: 1.35, prof: 0.6, frente: BR(), lado: AZ(), contorno: AZ()}, 0, 7.0, 0.5);
  const nao = linha('NÃO PERCA', {larg: 7.2, estica: 1.5, prof: 0.6, frente: AM(), lado: VD(), contorno: VD()}, 0, 8.95, 0.5);
  const est = estrela(4.7, 0.5, AM(), mat('#D98300', 0.35)), est2 = estrela(5.3, 0.4, VM(), VD()); est.position.set(0, 4.6, -0.5); est2.position.set(0, 4.6, -1.0); g.add(est, est2, ofe.grupo, nen.grupo, nao.grupo);
  const orb = NOMES.slice(1, 13).map((n) => { const p = produto(tex, n, 1.9); (p.geometry as THREE.PlaneGeometry).translate(0, -PROD[n][1] * 0.95, 0); g.add(p); return p; });
  return {de: 15.3, ate: 18.0, grupo: g, atualizar(t) {
    const k = seg(t, B.saiPerca, B.saiPerca + 0.34, 0, 1, 'accelExit');
    nao.letras.forEach((l) => { const a = (l.i < 3 ? B.perca : T('perca')) + (l.i % 3) * 0.03 - 0.03; salta(l.o, t, a, 0.36); l.o.rotation.z = 0.05 * sin(t * 5 + l.i); l.o.position.y = 0.13 * sin(t * 4 + l.i * 0.7) + k * 14; });
    nen.letras.forEach((l) => { const a = T('nenhuma') + l.i * 0.03 - 0.03; salta(l.o, t, a, 0.36); l.o.position.y = 0.11 * sin(t * 4 + l.i * 0.7 + 1) + k * 15; });
    ofe.letras.forEach((l) => { salta(l.o, t, B.oferta + l.i * 0.02 - 0.02, 0.4); l.o.position.y = k * 17; l.o.position.z = seg(t, B.oferta, B.oferta + 0.3, 6, 0, 'snapSettle'); });
    [est, est2].forEach((e, i) => { const q = seg(t, B.oferta - 0.06 + i * 0.05, B.oferta + 0.35 + i * 0.05, 0, 1, 'popOver'); e.visible = q > 0; e.scale.set(max(0.001, q), max(0.001, q * 0.62), 1); e.rotation.z = 0; e.position.y = 4.7 + k * 17; e.scale.multiplyScalar(1 + 0.025 * sin(t * 16)); });
    orb.forEach((p, i) => { const a = (i / 12) * PI * 2 + t * 1.5, q = seg(t, B.tela - 0.1 + i * 0.03, B.tela + 0.4 + i * 0.03, 0, 1, 'popOver'); p.position.set(cos(a) * 5.4, 5.6 + sin(a * 2 + 1) * 3.6, sin(a) * 2 - 1.4 + k * 3); longeDaLente(p, max(0.001, q)); p.rotation.set(0, 0, 0.3 * sin(t * 2.4 + i * 2)); });
  }};
};

/** H. A loja: letreiro oficial, portas abrem, VEM! salta para fora; assinatura no mesmo plano. */
export const LOGO_FIM = {y: 10.35, z: -EST.loja + 0.5, h: 2.75};
const loja = (tex: Texturas, insta: string): Estacao => {
  const g = new THREE.Group(); g.position.z = -EST.loja; const pw = 5.4, ph = 3.7;
  const branco = mat('#FBF7F6', 0.45);
  for (const s of [-1, 1]) { g.add(caixa(4.2, 6.1, 1, 0.08, branco, s * (pw / 2 + 2.1), 3.05, -0.5), caixa(0.36, ph, 1.2, 0.06, VM(), s * (pw / 2 + 0.05), ph / 2, -0.4)); const vit = caixa(2.7, 2.9, 0.1, 0.05, mat('#BFEBFA', 0.08), s * (pw / 2 + 1.95), 1.95, 0.03); g.add(vit);
    (['huggies', 'nivea-milk', 'listerine', 'perfume-azul', 'shampoo-clear', 'nivea-facial'] as Nome[]).slice(s > 0 ? 3 : 0, s > 0 ? 6 : 3).forEach((n, i) => { const p = produto(tex, n, 1.35); p.position.set(s * (pw / 2 + 1.1 + i * 0.85), 0.62, 0.16 + i * 0.02); g.add(p); }); }
  g.add(caixa(pw + 8.6, 2.5, 1, 0.1, branco, 0, ph + 1.2, -0.5), caixa(pw + 8.9, 3.0, 1.4, 0.16, VM(), 0, 7.55, -0.4), caixa(pw + 9.2, 0.28, 1.6, 0.08, AM(), 0, 9.12, -0.4), caixa(pw + 9.2, 0.2, 1.6, 0.06, AM(), 0, 6.02, -0.4));
  g.add(caixa(pw + 10, 0.16, 3.2, 0.05, mat('#EDE6E4', 0.4), 0, 0.02, 1.2));
  // interior iluminado
  const fundo = tex.loja.clone(); fundo.needsUpdate = true; fundo.repeat.set(1, 0.62); fundo.offset.set(0, 0.16); g.add(malha(new THREE.PlaneGeometry(9.5, 5.6), new THREE.MeshBasicMaterial({map: fundo}), 0, 2.6, -7));
  sombra(g);
  const marcaM = new THREE.MeshBasicMaterial({map: tex.marca, transparent: true, depthWrite: false}); const wl = 7.7; const marca = malha(new THREE.PlaneGeometry(wl, wl * 346 / 2280), marcaM, 0, 7.5, 0.34); g.add(marca);
  const portas = [-1, 1].map((s) => { const p = new THREE.Group(); p.add(malha(new THREE.BoxGeometry(pw / 2, ph, 0.08), new THREE.MeshStandardMaterial({color: '#D8F5FF', roughness: 0.05, transparent: true, opacity: 0.45})), caixa(0.1, ph, 0.14, 0.02, CROMO(), -s * pw / 4 + s * 0.05, 0, 0)); p.position.set(s * pw / 4, ph / 2, -0.5); g.add(p); return {p, s}; });
  // faixa giratória: VOCÊ TAMBÉM! de um lado, FECHA MÊS, DE 28 A 31/12 do outro
  const fx = new THREE.Group(); fx.position.set(0, 4.72, 0.75); fx.add(caixa(8.2, 1.75, 0.5, 0.14, AM()), caixa(8.45, 2.0, 0.3, 0.12, BR())); sombra(fx);
  const vt = linha('VOCÊ TAMBÉM!', {larg: 7.5, estica: 1.85, prof: 0.3, frente: VM(), lado: VD()}, 0, 0, 0.32); vt.grupo.position.y = -vt.alt / 2;
  // as ofertas valem de 28 a 31/12: a assinatura mostra o período inteiro, em placa maior e em duas linhas
  const verso = new THREE.Group(); verso.rotation.x = PI; verso.add(sombra(caixa(8.2, 2.95, 0.5, 0.14, AM(), 0, 0, 0.02)), sombra(caixa(8.45, 3.2, 0.3, 0.12, BR())));
  const fm = linha('FECHA MÊS', {larg: 4.9, estica: 1.3, prof: 0.3, frente: VM(), lado: VD()}, 0, 0.5, 0.34), dt = linha('DE 28 A 31/12', {larg: 7.3, estica: 1.75, prof: 0.36, frente: BR(), lado: VD(), contorno: VM()}, 0, -1.1, 0.38); verso.add(fm.grupo, dt.grupo); fx.add(vt.grupo, verso); g.add(fx);
  const vp = linha('VEM PARA A', {larg: 7.2, estica: 1.5, prof: 0.6, frente: AM(), lado: VD(), contorno: BR()}, 0, 9.35, 0); g.add(vp.grupo);
  const vem = linha('VEM!', {larg: 4.7, estica: 1.45, prof: 1.0, frente: AM(), lado: VD(), contorno: BR()}, 0, 0, 0); g.add(vem.grupo);
  const pil = arroba(insta, 6.6); pil.position.set(0, 2.1, 1.9); g.add(pil);
  const bon = [criarBoneco(COR.cyan, COR.yellow, 0.4, 3.7), criarBoneco(COR.yellow, COR.cyan, 1.9, 3.7)]; bon.forEach((b, i) => { b.grupo.position.set(i ? 5.15 : -5.15, 0, 0.75); g.add(b.grupo); });
  const fila = (['nivea-milk', 'bepantol', 'listerine', 'intimus', 'shampoo-clear', 'nivea-facial', 'oleo-johnsons'] as Nome[]).map((n, i) => { const p = produto(tex, n, 1.75); p.position.set((i - 3) * 1.22, 0, 4.4 + (i % 2) * 0.6); p.castShadow = true; g.add(p); return p; });
  const cf = [criarConfete(B.vem + 0.05, 0, 2, 2, 120, 1.3), criarConfete(B.fim + 0.42, 0, 9.4, -1, 90, 1.1)]; cf.forEach((c) => g.add(c.grupo));
  return {de: 16.6, ate: 99, grupo: g, atualizar(t) {
    const chega = seg(t, T('vem') - 0.2, T('vem') + 0.2, 0, 1, 'popOver'); g.scale.y = max(0.01, chega);
    const some = (i: number) => max(0, t - B.fim - 0.3 - i * 0.012);
    const em = [T('vem'), T('vem'), T('vem'), T('para'), T('para'), T('para'), T('para'), T('a2')];
    vp.letras.forEach((l) => { const u = some(l.i); if (u > 0) { l.o.scale.setScalar(1); arremessa(l.o, u * 1.15, l.i + 120, l.x, 0, -9, 0.9); l.o.position.y += 9 * u; if (u > 0.9) l.o.visible = false; } else { l.o.position.set(l.x, 0, 0); cai(l, t, em[l.i] + 0.12 + l.i * 0.02, 0, 6, 0.18); } });
    marcaM.opacity = t < B.marcaLoja ? 0.12 : t < B.marcaLoja + 0.06 ? 1 : t < B.marcaLoja + 0.1 ? 0.3 : 1; const p1 = t - B.marcaLoja; marca.scale.setScalar(1 + (p1 > 0 ? 0.13 * exp(-p1 * 6) * cos(p1 * 16) : 0) + 0.012 * sin(t * 5));
    const nv = (l: Letra) => (l.i < 4 ? B.tambem : T('tambem')) + (l.i % 4) * 0.03 - 0.03; vt.letras.forEach((l) => { salta(l.o, t, nv(l), 0.36); l.o.rotation.z = 0.06 * sin(t * 11 + l.i); });
    const v = t - B.fim - 0.05; fx.rotation.x = v > 0 ? PI * seg(v, 0, 0.5, 0, 1, 'crashIn') : 0; fx.position.y = 4.72 - 0.35 * seg(v, 0, 0.4); fx.scale.setScalar(seg(t, B.tambem - 0.15, B.tambem + 0.2, 0.001, 1, 'popOver'));
    vt.grupo.visible = v < 0.25; verso.visible = v > 0; const w = v - 0.35; dt.grupo.scale.setScalar(1 + (w > 0 ? 0.025 * sin(w * 9) : 0));
    const ab = seg(t, B.entra - 0.3, B.entra - 0.05, 0, 1, 'softLand') ; portas.forEach(({p, s}) => { p.position.x = s * pw / 4 * (1 + ab * 1.95); });
    // VEM! sai pela porta, cresce em cima do público e passa pela câmera
    const a = B.vem - 0.06, e = t - a; vem.grupo.visible = e > 0 && t < B.vem + 0.92; const k = seg(t, a, a + 0.26, 0, 1, 'snapSettle'), f = seg(t, B.vem + 0.5, B.vem + 0.9, 0, 1, 'accelExit');
    vem.grupo.position.set(0, mistura(0.4, 3.6, k) + f * 1.2, mistura(-3, 9.0, k) + f * 12); vem.grupo.scale.setScalar(mistura(0.2, 1, k)); vem.letras.forEach((l) => { l.o.rotation.z = 0.35 * exp(-max(0, e - l.i * 0.03) * 7) * sin(max(0, e - l.i * 0.03) * 22); l.o.position.y = 0.2 * sin(e * 14 - l.i); });
    fila.forEach((p, i) => { const at = B.fim + 0.5 + Math.abs(i - 3) * 0.05; salta(p, t, at, 0.4); p.position.y = max(0, 3.2 * (t - at) - 9 * (t - at) ** 2); p.rotation.z = 0.035 * sin(t * 6 + i * 1.7); });
    salta(pil, t, B.fim + 0.62, 0.42); bon.forEach((b) => { b.grupo.visible = t > T('vem') + 0.1; b.atualizar(t); }); cf.forEach((c) => c.atualizar(t));
  }};
};
export const criarEstacoes = (tex: Texturas, insta: string): Estacao[] => [abertura(), calendario(), ...corredor(tex), fechaMes(tex), cuidar(tex), economizar(), ...pagandoMenos(), celular(tex, insta), naoPerca(tex), loja(tex, insta)];
