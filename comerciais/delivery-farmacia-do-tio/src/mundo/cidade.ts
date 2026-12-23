import * as THREE from 'three';
import {seg} from '../lib/tempo';
import type {Modulo} from './tipos';
import {BOCA, naRota} from './rota';
import {CHAPA, matChao, TINTA} from './materiais';
import {acaso, Enxame, Lugar, Massa, retangulo} from './pecas-base';
import {casaVaranda, casinha, Esquema, igreja, coreto, lojinha, predinho} from './pecas-casinhas';
import {araucaria, arbusto, arvore, banco, canteiro, carrinho, cerca, cipreste, correio, nuvem, patinho, poste, tufo} from './pecas-natureza';
import {criarAnel, criarBoca, criarCovinhas, criarFita, criarLago, criarTerreno, curva} from './pecas-chao';

const E: Record<string, Esquema> = {
  azul: {parede: TINTA.parede, telhado: '#1F63B8', telha: '#3179CF', porta: TINTA.sol, detalhe: '#BFD9F2', vaso: TINTA.rosa},
  ceu: {parede: '#BFE0FA', telhado: TINTA.azul, telha: '#1C60B4', porta: TINTA.coral, detalhe: TINTA.parede, vaso: TINTA.sol},
  coral: {parede: '#FFF1CF', telhado: '#EE6A4C', telha: '#F78463', porta: TINTA.azul, detalhe: '#F3D79A', vaso: TINTA.rosa},
  celeste: {parede: '#7DB8F2', telhado: TINTA.parede, telha: '#E3ECF6', porta: TINTA.azul, detalhe: TINTA.azul, vaso: TINTA.sol},
  rosa: {parede: '#FFC2C6', telhado: '#2F74C8', telha: '#4A8EDB', porta: TINTA.parede, detalhe: TINTA.parede, vaso: TINTA.sol},
};

export const criarCidade = (): Modulo => {
  const g = new THREE.Group(), vivos: {atualizar(t: number): void}[] = [];
  const chapado = (o: {malha: THREE.Object3D; atualizar(t: number): void}) => {g.add(o.malha); vivos.push(o);};
  const enxame = (geo: THREE.BufferGeometry, l: Lugar[], balanco = 0, semente = 0) => {const e = new Enxame(geo, l, balanco, semente); g.add(e.malha); vivos.push(e); return e;};

  // ---------- chão ----------
  const planoGeo = new THREE.PlaneGeometry(700, 700); planoGeo.rotateX(-Math.PI / 2);
  planoGeo.setAttribute('fase', new THREE.BufferAttribute(new Float32Array(4), 1));
  const chao = new THREE.Mesh(planoGeo, matChao(TINTA.amarelo, TINTA.amarelo)); chao.receiveShadow = true; g.add(chao);

  // céu: azul claro no alto, névoa amarela no horizonte. Só o lado de dentro aparece, então não atrapalha a vista de cima.
  const ceuGeo = new THREE.SphereGeometry(185, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2 + 0.05), cp = ceuGeo.attributes.position, cc = new Float32Array(cp.count * 3);
  const c0 = new THREE.Color('#FFF3A0'), c1 = new THREE.Color('#D9F0FF'), c2 = new THREE.Color('#8CCBFA'), cx = new THREE.Color();
  for (let i = 0; i < cp.count; i++) {const h = Math.max(0, cp.getY(i) / 185); if (h < 0.12) cx.lerpColors(c0, c1, h / 0.12); else cx.lerpColors(c1, c2, Math.min(1, (h - 0.12) / 0.45)); cc.set([cx.r, cx.g, cx.b], i * 3);}
  ceuGeo.setAttribute('color', new THREE.BufferAttribute(cc, 3));
  g.add(new THREE.Mesh(ceuGeo, new THREE.MeshBasicMaterial({vertexColors: true, side: THREE.BackSide})));
  // morros ao fundo
  const morro = (cor: string) => new Massa().bola(10, cor, 0, 0, 0, {det: 20, esc: [2.1, 0.75, 1.1]}).geo(0);
  enxame(morro('#B9D94A'), [{x: -62, z: -92, s: 1.3, ini: -0.9}, {x: 22, z: -104, s: 1.5, ini: -0.9}, {x: 98, z: -62, s: 1.4, ry: -0.7, ini: -0.9}, {x: -112, z: -28, s: 1.3, ry: 1, ini: -0.9}]);
  enxame(morro('#93CB5E'), [{x: -24, z: -116, s: 1.8, ini: -0.9}, {x: 66, z: -100, s: 1.7, ry: -0.3, ini: -0.9}, {x: -104, z: -70, s: 1.8, ry: 0.6, ini: -0.9}, {x: 122, z: -20, s: 1.5, ry: -1.2, ini: -0.9}]);

  // terrenos: [largura, fundo, raio, cor, x, z, giro]
  const LOTE = '#FFF58F', GRAMA = '#D3E34F', HORTA = '#BBD946';
  const terrenos: [number, number, number, string, number, number, number, number][] = [
    [27, 9.6, 2.6, LOTE, 0, 0.2, 0, 16.35], [27.4, 9.6, 3, GRAMA, 0, -8.8, 0, 16.3],
    [9.5, 8, 2, GRAMA, 0.8, -20.6, 0, 16.28], [8, 7, 2, LOTE, -10.6, -19.6, 0, 16.28], [8, 7, 2, LOTE, 12, -19.6, 0, 16.28],
    [14, 9, 3, GRAMA, 0.4, 19.6, 0, 16.28], [8, 8, 2.4, GRAMA, -16.2, 15.6, 0.5, 16.28], [8, 8, 2.4, GRAMA, 17, 15.6, -0.5, 16.28],
    [17, 12, 3, GRAMA, -46, -22, 0.3, 16.2], [15, 13, 3, HORTA, -44, 4, -0.2, 16.2], [16, 13, 3, GRAMA, 46, -20, -0.25, 16.2], [15, 12, 3, HORTA, 45, 3, 0.2, 16.2],
    [18, 11, 3, HORTA, -14, -42, 0.1, 16.2], [18, 12, 3, GRAMA, 13, -43, -0.1, 16.2], [16, 13, 3, GRAMA, -30, 36, 0.4, 16.2], [16, 13, 3, HORTA, 32, 35, -0.4, 16.2], [20, 14, 3, GRAMA, -2, 47, 0.05, 16.2],
    [20, 14, 3, GRAMA, -40, -52, 0.2, 16.2], [20, 14, 3, HORTA, 41, -54, -0.2, 16.2],
  ];
  terrenos.forEach(([w, h, r, cor, x, z, giro, sai], i) => {const o = criarTerreno(retangulo(w, h, r)(), cor, x, z, 0.012 + (i % 2) * 0.004, sai); o.malha.rotation.y = giro; chapado(o);});

  // ---------- ruas ----------
  const avenida = curva([-15.6, 5.8], [-15.7, 0], [-15.7, -8], [-15.2, -12.6], [-12.4, -14.9], [-6, -15.2], [1, -15.2], [8, -15.2], [12.8, -14.9], [15.5, -12.6], [16, -8], [16, 0], [15.8, 6.6]);
  const ruas: [THREE.CatmullRomCurve3, number, number][] = [
    [avenida, 2.1, 16.32], [curva([-8.6, 9.4], [-9.4, 16], [-9.6, 25]), 2, 16.3], [curva([9.6, 9.9], [10.4, 16], [10.8, 24.6]), 2, 16.3],
    [curva([-20.9, 1], [-22.5, -0.8], [-25.4, -1.6], [-30, -1], [-40, 2], [-52, -6], [-80, -8]), 3, 16.25], [curva([20.4, 3.4], [22.8, 1.2], [25.8, 0.1], [30, 0], [40, -4], [54, -2], [80, -9]), 3, 16.25],
    [curva([-9.6, 25], [-10, 34], [-16, 46], [-14, 70]), 2, 16.22], [curva([10.8, 24.6], [12, 34], [18, 45], [17, 70]), 2, 16.22], [curva([15.5, -12.6], [21, -20], [27, -32], [25, -50], [30, -80]), 2, 16.22], [curva([-15.2, -12.6], [-21, -20], [-29, -33], [-27, -52], [-32, -80]), 2, 16.22],
  ];
  const calcada = TINTA.parede;
  // as duas saídas (índices 3 e 4) têm o azul da estrada, para ela parecer seguir viagem
  ruas.forEach(([c, w, s], i) => {chapado(criarFita(c, w + 0.9, calcada, 0.028, s)); chapado(criarFita(c, w, i === 3 || i === 4 ? TINTA.azul : '#2A66B4', 0.042, s));});
  chapado(criarFita(BOCA, 4.7, calcada, 0.03, 16.4));
  chapado(criarBoca());
  chapado(criarAnel('#FFE79A'));
  [0, 1].forEach((i) => {const l = criarLago(i); g.add(...l.malhas); vivos.push(l);});
  criarCovinhas().forEach(chapado);

  // praça das letras: filete claro e piso em losangos
  const filete = criarTerreno(retangulo(25.6, 8.2, 2)(), calcada, 0, 0.2, 0.02, 16.35), miolo = criarTerreno(retangulo(25, 7.6, 1.8)(), LOTE, 0, 0.2, 0.026, 16.35); chapado(filete); chapado(miolo);
  const losango = new Massa().caixa(0.72, 0.02, 0.72, '#FFFBE0', 0, 0, 0, {r: 0.008, s: 1}).geo(0);
  enxame(losango, Array.from({length: 39}, (_, i) => ({x: -10.8 + (i % 13) * 1.8, z: -2.1 + Math.floor(i / 13) * 2.3, ry: Math.PI / 4, y: 0.02, sai: 16.25 + acaso(i, 2) * 0.1}))).malha.castShadow = false;

  // tracejado e faixas de pedestre
  const traco = new Massa().caixa(0.92, 0.07, 0.2, '#FFF7D6', 0, 0, 0, {r: 0.03, s: 1}).geo(0), tracos: Lugar[] = [];
  const noPlano = (c: THREE.Curve<THREE.Vector3>, u: number, lado = 0) => {const p = c.getPointAt(u), t = c.getTangentAt(u); return {x: p.x - t.z * lado, z: p.z + t.x * lado, ry: Math.atan2(-t.z, t.x)};};
  const faixas = [0.085, 0.9];
  for (let i = 0; i < 31; i++) {const u = (i + 0.5) / 31; if (faixas.every((f) => Math.abs(f - u) > 0.03)) {const {pos, angulo} = naRota(u); tracos.push({x: pos.x, z: pos.z, ry: angulo, y: 0.03});}}
  for (const [c, , ] of ruas.slice(0, 3)) {const n = Math.round(c.getLength() / 2); for (let i = 1; i < n - 1; i++) tracos.push({...noPlano(c, (i + 0.5) / n), s: 0.72, y: 0.03});}
  for (const f of faixas) for (let k = -2; k <= 2; k++) {const p = noPlano(BOCA, f, k * 0.56); tracos.push({...p, y: 0.03, s: 1.35});}
  const tr = enxame(traco, tracos); tr.malha.castShadow = false;

  // ---------- construções ----------
  const S = Math.PI;
  enxame(casinha(E.azul), [{x: -11.9, z: -18.9}, {x: 21.4, z: -13, ry: -0.35}, {x: -41, z: -23, ry: 0.4}, {x: 49, z: -23, ry: -0.5}, {x: 17, z: -43, ry: -0.2}, {x: -33, z: 34, ry: 0.5}]);
  enxame(casinha(E.coral), [{x: -20.9, z: -13.2, ry: 0.35}, {x: 12.6, z: -18.8}, {x: 42, z: -17, ry: -0.4}, {x: -18, z: -42, ry: 0.15}, {x: 36, z: 32, ry: -0.5}, {x: -44, z: -52}]);
  enxame(casaVaranda(E.ceu), [{x: -6.4, z: -19.5}, {x: 41.5, z: 1.5, ry: -0.6}, {x: -48, z: -17, ry: 0.5}, {x: -10, z: -45}, {x: 38, z: -55}]);
  enxame(casaVaranda(E.rosa), [{x: 7.9, z: -19.6}, {x: -42, z: 3.5, ry: 0.6}, {x: 10, z: -46}, {x: 17.6, z: 19.2, ry: -0.5, s: 0.86}]);
  enxame(lojinha(E.coral), [{x: -17.6, z: -17.4, ry: 0.5, s: 0.94}, {x: 46, z: -30, ry: -0.3}]);
  enxame(lojinha(E.azul), [{x: 18.4, z: -17.2, ry: -0.5, s: 0.94}, {x: -49, z: -30, ry: 0.4}, {x: -16.6, z: 19.4, ry: 0.5, s: 0.86}]);
  enxame(predinho(E.celeste), [{x: -8.5, z: -33}, {x: 30, z: -26, ry: -0.4}, {x: -36, z: -38, ry: 0.3}]);
  enxame(predinho(E.ceu), [{x: 9, z: -33.5}, {x: -31, z: -25, ry: 0.4}, {x: 36, z: -40, ry: -0.3}]);
  enxame(igreja(), [{x: 0.8, z: -20.9, s: 0.86, ini: -0.3}]);
  enxame(coreto(), [{x: -11.2, z: -8.8, s: 0.82}]);

  // ---------- verde e mobiliário ----------
  const espalha = (n: number, semente: number, r0: number, r1: number, livre = (_x: number, _z: number) => true): Lugar[] => {
    const l: Lugar[] = [];
    for (let i = 0; l.length < n && i < n * 12; i++) {
      const a = acaso(i, semente) * 6.283, r = r0 + (r1 - r0) * Math.sqrt(acaso(i, semente + 1)), x = Math.cos(a) * r, z = Math.sin(a) * r * 0.95;
      if (ruaPerto(x, z) < 2.4 || !livre(x, z) || PREDIOS.some(([px, pz]) => Math.hypot(px - x, pz - z) < 4.4) || l.some((q) => Math.hypot(q.x - x, q.z - z) < 2.6)) continue;
      l.push({x, z, ry: acaso(i, semente + 2) * 6.28, s: 0.82 + acaso(i, semente + 3) * 0.4});
    }
    return l;
  };
  const amostras = [...ruas.map(([c]) => c.getSpacedPoints(70)), BOCA.getSpacedPoints(70)].flat();
  const ruaPerto = (x: number, z: number) => amostras.reduce((m, p) => Math.min(m, Math.hypot(p.x - x, p.z - z)), 99);
  const PREDIOS = [[-41, -23], [49, -23], [17, -43], [-33, 34], [42, -17], [-18, -42], [36, 32], [-44, -52], [41.5, 1.5], [-48, -17], [-10, -45], [38, -55], [-42, 3.5], [10, -46], [46, -30], [-49, -30], [-8.5, -33], [30, -26], [-36, -38], [9, -33.5], [-31, -25], [36, -40]];
  const longeDaCamera = (x: number, z: number) => !(z > 20 && Math.abs(x) < 24);

  enxame(arvore('#5DBB5E', '#7CCB66'), [{x: -4.4, z: -38, ini: -0.35}, {x: 2.6, z: -41, s: 1.15, ini: -0.2}, {x: 19.6, z: -34, ini: -0.3}, {x: -20.4, z: -34, ini: -0.25}, {x: 13, z: -53, ini: -0.1}, {x: -13.2, z: -12.2}, {x: 1.2, z: -12.4, s: 0.9}, {x: 12.6, z: -6.6}, {x: -24.7, z: -11.5}, {x: 25.4, z: -10.6}, {x: 4, z: 21.5, s: 0.8}, {x: -29.2, z: -9}, {x: 21.5, z: 13.8, s: 0.8}, {x: -15.2, z: -21.6}, {x: 29.6, z: 3.6, s: 0.8}, ...espalha(16, 11, 36, 74, longeDaCamera)], 0.022, 1);
  enxame(arvore('#A6D455', '#C2E06A', TINTA.coral), [{x: 13, z: -11.8, s: 0.9}, {x: -12.8, z: -5.6, s: 0.75}, {x: -4.2, z: 20.4, s: 0.8}, {x: 16.2, z: -21.4}, {x: -21, z: 14.2, s: 0.8}, ...espalha(10, 23, 36, 70, longeDaCamera)], 0.022, 40);
  enxame(arvore('#FF9FB4', '#FFB9C6'), [{x: -1.2, z: -42.5, ini: -0.3}, {x: -14, z: -52, ini: -0.15}, {x: 1.1, z: -7.4, s: 0.72}, {x: 5.2, z: -23, s: 0.9}, {x: -29.6, z: 3.6, s: 0.85}, {x: 28.8, z: -9.6, s: 0.95}, {x: -25, z: 9.8, s: 0.75}, ...espalha(6, 37, 36, 66, longeDaCamera)], 0.022, 80);
  enxame(araucaria(), [{x: -4.6, z: -24, s: 1.1}, {x: -23.5, z: -16.6}, {x: 24, z: -16.4}, {x: 10.4, z: -23}, {x: -27.6, z: -17}, ...espalha(16, 51, 37, 80, longeDaCamera)], 0.014, 120);
  enxame(cipreste(), [{x: 4.9, z: -17.6, s: 0.8}, {x: -3, z: -17.6, s: 0.8}, {x: -28.2, z: -13}, {x: 27.8, z: -14}, {x: 0, z: 23.4, s: 0.85}, {x: 26, z: 12.6, s: 0.8}, ...espalha(10, 67, 36, 72, longeDaCamera)], 0.014, 160);
  enxame(arbusto(), [{x: -9.2, z: -12.6, s: 0.8}, {x: 10.8, z: -12.4, s: 0.8}, {x: -14, z: 11.4, s: 0.7}, {x: 13.8, z: 12.6, s: 0.7}, {x: -23, z: 6.6, s: 0.7}, {x: 24.4, z: 8, s: 0.7}, {x: 6.6, z: 17.4, s: 0.8}, {x: -6, z: 17, s: 0.8}, ...espalha(14, 81, 33, 60, longeDaCamera)], 0.012, 200);
  enxame(arbusto(TINTA.rosa), [{x: -8.9, z: -5.6, s: 0.7}, {x: 10.6, z: -5.2, s: 0.7}, {x: 2, z: 16.6, s: 0.8}, {x: -12.2, z: 14.2, s: 0.7}, {x: 19.6, z: 11, s: 0.65}, {x: -18.4, z: 9.6, s: 0.65}, ...espalha(8, 97, 33, 56, longeDaCamera)], 0.012, 230);
  enxame(canteiro(TINTA.coral), [{x: -11, z: 5.2, ry: -0.35}, {x: 5, z: 7.6, ry: 0.05}, {x: -3.2, z: -15.2 + 2.1}, {x: 1.8, z: 14}]);
  enxame(canteiro(TINTA.rosa), [{x: -5, z: 7.4, ry: -0.12}, {x: 11.4, z: 6, ry: 0.4}, {x: 5, z: -13.1}, {x: -4.2, z: 13.9, ry: -0.1}]);
  enxame(tufo(), Array.from({length: 90}, (_, i) => {const a = acaso(i, 7) * 6.283, r = 5 + 52 * Math.sqrt(acaso(i, 8)); return {x: Math.cos(a) * r, z: Math.sin(a) * r, ry: a * 3, s: 0.8 + acaso(i, 9) * 0.5};}).filter((p) => ruaPerto(p.x, p.z) > 2.9 && !(Math.abs(p.x) > 17 && Math.abs(p.x) < 28 && p.z > -9 && p.z < -1) && !(Math.abs(p.x) < 13 && p.z > -4 && p.z < 3)), 0.05, 260);

  const postes: Lugar[] = [0.18, 0.82].map((u) => {const p = noPlano(BOCA, u, -2.8); return {x: p.x, z: p.z, s: 0.82};});
  [0.24, 0.42, 0.62, 0.8].forEach((u) => {const p = noPlano(avenida, u, -1.9); postes.push({x: p.x, z: p.z, s: 0.9});});
  enxame(poste(), postes);
  enxame(banco(), [{x: -8.4, z: 6.2, ry: -0.3}, {x: 8.4, z: 6.7, ry: 0.22}, {x: 0.2, z: -5.2, s: 0.9}, {x: 0, z: 14.2, ry: S}, {x: -8.6, z: -13.2, s: 0.9}]);
  enxame(correio(TINTA.sol), [{x: -9.6, z: -15.2 - 1.9, s: 0.9}, {x: 10.2, z: -17.1, s: 0.9}, {x: -14.4, z: 17.2, s: 0.9}]);
  // calçadão: bancos de flor, moitas e luzes em volta
  const volta = (a: number, k = 1): Lugar => ({x: Math.cos(a) * 28.9 * k, z: Math.sin(a) * 26.3 * k, ry: -a + Math.PI / 2, s: 0.8});
  const livreAnel = (p: Lugar) => ruaPerto(p.x, p.z) > 2.1 && !(p.z > -11 && p.z < 1.5);
  const voltas = Array.from({length: 60}, (_, i) => volta((i / 60) * 6.283)).filter(livreAnel);
  enxame(arbusto(TINTA.sol), voltas.filter((_, i) => i % 4 === 0), 0.012, 300);
  enxame(canteiro(TINTA.azulClaro), voltas.filter((_, i) => i % 4 === 1));
  enxame(poste(), voltas.filter((_, i) => i % 4 === 2));
  enxame(banco(), voltas.filter((_, i) => i % 4 === 3).map((p) => ({...p, ry: (p.ry ?? 0) + (p.z > 0 ? Math.PI : 0)})));
  const cercas: Lugar[] = [];
  for (const [x, n] of [[-13.6, 2], [6, 2], [11, 2]] as const) for (let i = 0; i < n; i++) cercas.push({x: x + i * 1.7 - 0.2, z: -16.85, s: 0.85});
  [[-44.5, 8.6], [-42.4, 8.6], [-40.3, 8.6], [40, 6.8], [42.1, 6.8], [44.2, 6.8]].forEach(([x, z]) => cercas.push({x, z, s: 1.05}));
  enxame(cerca(), cercas);

  // carros: três parados e um passeando pela avenida
  const paradoEm = (u: number, lado: number, vira = 0): Lugar => {const p = noPlano(avenida, u, lado); return {...p, ry: p.ry + vira, s: 0.85, y: 0.04};};
  enxame(carrinho(TINTA.coral), [paradoEm(0.33, 0.95)]);
  enxame(carrinho(TINTA.sol), [paradoEm(0.7, 0.95), {x: 37, z: -3.4, ry: 0.3, s: 0.9}]);
  const passeio: Lugar[] = [{x: 0, z: 0, s: 0.85, ini: -1, y: 0.04}], carro = new Enxame(carrinho(TINTA.parede), passeio);
  carro.movel = true; g.add(carro.malha);
  const patos: Lugar[] = [{x: 0, z: 0, s: 0.8, ini: -0.6, y: 0.06}, {x: 0, z: 0, s: 0.55, ini: -0.5, y: 0.06}, {x: 0, z: 0, s: 0.8, ini: -0.5, y: 0.06}], pato = new Enxame(patinho(), patos);
  pato.movel = true; g.add(pato.malha);

  // ---------- nuvens ----------
  const nuvens: Lugar[] = [{x: -19, z: -27, y: 14, s: 1.15}, {x: 17, z: -30, y: 16.5, s: 1.35}, {x: -44, z: -34, y: 17, s: 1.5}, {x: 45, z: -36, y: 14.5, s: 1.3}, {x: 1, z: -52, y: 20, s: 1.7}, {x: -36, z: -8, y: 13, s: 0.95}, {x: 38, z: -9, y: 13.5, s: 1}];
  const ceu = new THREE.InstancedMesh(nuvem(), new THREE.MeshStandardMaterial({vertexColors: true, roughness: 0.9, emissive: '#ffffff', emissiveIntensity: 0.12}), nuvens.length);
  ceu.frustumCulled = false; g.add(ceu);
  const M4 = new THREE.Matrix4();

  return {grupo: g, atualizar(t) {
    CHAPA.value = seg(t, 16.75, 17.12, 0, 1, 'softInOut');
    const c = noPlano(avenida, 0.04 + ((t * 0.034 + 0.12) % 0.92), 0.5); Object.assign(passeio[0], {x: c.x, z: c.z, ry: c.ry}); carro.atualizar(t);
    const nada = (p: Lugar, cx: number, cz: number, rx: number, rz: number, v: number, f: number) => {const a = t * v + f; p.x = cx + Math.cos(a) * rx; p.z = cz + Math.sin(a) * rz; p.ry = -a - Math.PI / 2 * Math.sign(v); p.y = 0.05 + Math.sin(t * 2.4 + f) * 0.03;};
    nada(patos[0], -4.4, -10.2, 1.7, 1.5, 0.32, 1); nada(patos[1], -4.4, -10.2, 1.7, 1.5, 0.32, 0.25); nada(patos[2], 6.4, -9, 1.6, 1.4, -0.28, 2);
    pato.atualizar(t);
    vivos.forEach((v) => v.atualizar(t));
    nuvens.forEach((n, i) => {
      const s = (n.s ?? 1) * Math.max(1e-4, seg(t, 15.9 + i * 0.03, 16.45 + i * 0.03, 1, 0, 'accelExit'));
      ceu.setMatrixAt(i, M4.makeScale(s, s * (1 + 0.02 * Math.sin(t * 1.3 + i)), s).setPosition(n.x + t * (0.32 + 0.08 * (i % 3)), (n.y ?? 0) + 0.35 * Math.sin(t * 0.7 + i * 1.9), n.z));
    });
    ceu.instanceMatrix.needsUpdate = true; ceu.visible = t < 16.8;
  }};
};
