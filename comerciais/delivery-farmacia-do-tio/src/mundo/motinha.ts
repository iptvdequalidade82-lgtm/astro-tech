import * as THREE from 'three';
import {mistura, seg} from '../lib/tempo';
import {M} from '../tempos';
import type {Modulo} from './tipos';
import {mat, sombra, TINTA} from './materiais';
import {acaso, bola, caixa, carinha, criarBolinhas, dobra, extrudar, membro, NAVY, rolo, rosca, tubo, V} from './pecas-objetos';
import {batida, BAU, distMoto, EIXO, I, matrizMoto, naMoto, presenca, RODA, velMoto} from './coreografia';

const roda = () => {
  const g = new THREE.Group();
  g.add(rosca(RODA - 0.115, 0.115, NAVY), rolo(0.2, 0.2, 0.13, TINTA.branco, [0, 0, 0], [Math.PI / 2, 0, 0]), rolo(0.075, 0.075, 0.2, TINTA.azul, [0, 0, 0], [Math.PI / 2, 0, 0]));
  for (let i = 0; i < 5; i++) {const a = (i * Math.PI * 2) / 5; g.add(rolo(0.032, 0.032, 0.16, NAVY, [Math.cos(a) * 0.135, Math.sin(a) * 0.135, 0], [Math.PI / 2, 0, 0]));}
  return g;
};

/** Entregador sentado: polo amarela de gola azul, capacete azul. Origem = quadril. */
const entregador = () => {
  const g = new THREE.Group(), tronco = new THREE.Group(), cabeca = new THREE.Group();
  const corpo = bola(0.36, TINTA.amarelo, [0, 0.3, 0], [0.86, 1.18, 1]);
  tronco.add(corpo, bola(0.33, NAVY, [0, -0.02, 0], [1, 0.62, 1.08]), rosca(0.17, 0.055, TINTA.azul, [0.03, 0.66, 0], [Math.PI / 2, 0.12, 0]));
  tronco.add(caixa(0.05, 0.2, 0.1, 0.02, TINTA.azul, [0.29, 0.5, 0], [0, 0, 0.42]));
  cabeca.position.set(0.04, 0.98, 0);
  cabeca.add(bola(0.32, TINTA.pele), bola(0.055, TINTA.pele, [0.325, -0.02, 0]));
  for (const z of [-0.115, 0.115]) cabeca.add(bola(0.042, NAVY, [0.29, 0.045, z], [0.6, 1.35, 1]), bola(0.055, TINTA.rosa, [0.245, -0.075, z * 1.75], [0.45, 0.7, 1]));
  cabeca.add(rosca(0.105, 0.02, NAVY, [0.278, -0.07, 0], [0, Math.PI / 2, Math.PI], Math.PI));
  // capacete: calota cobrindo topo e nuca, com aba e faixa
  const calota = new THREE.Mesh(new THREE.SphereGeometry(0.395, 32, 20, 0, Math.PI * 2, 0, Math.PI * 0.56), mat(TINTA.azul));
  calota.rotation.z = 0.36; calota.position.y = 0.03;
  const borda = rosca(0.382, 0.036, TINTA.branco, [0.024, 0.03 - 0.068, 0], [Math.PI / 2, 0.36, 0]);
  borda.rotation.set(0, 0, 0.36); borda.rotateX(Math.PI / 2);
  cabeca.add(calota, borda);
  const faixa = rosca(0.392, 0.028, TINTA.amarelo, [0, 0.03, 0], [0, 0, 0.36], Math.PI); cabeca.add(faixa);
  g.add(tronco, cabeca);
  return {g, tronco, cabeca};
};

export const criarMotinha = (): Modulo => {
  const grupo = new THREE.Group(), moto = new THREE.Group();
  moto.matrixAutoUpdate = false;
  // carroceria: um perfil lateral só, extrudado e arredondado
  const s = new THREE.Shape();
  s.moveTo(0.62, 1.12); s.quadraticCurveTo(0.7, 1.14, 0.73, 1.05); s.lineTo(0.9, 0.62); s.quadraticCurveTo(0.93, 0.5, 0.8, 0.5); s.lineTo(0.66, 0.36); s.quadraticCurveTo(0.6, 0.28, 0.5, 0.28);
  s.lineTo(-0.36, 0.28); s.quadraticCurveTo(-0.5, 0.3, -0.56, 0.44); s.quadraticCurveTo(-0.66, 0.66, -0.86, 0.66); s.quadraticCurveTo(-1.08, 0.66, -1.16, 0.52); s.quadraticCurveTo(-1.32, 0.74, -1.2, 0.9);
  s.lineTo(-0.28, 0.86); s.quadraticCurveTo(-0.14, 0.86, -0.12, 0.7); s.lineTo(-0.08, 0.5); s.quadraticCurveTo(-0.05, 0.44, 0.04, 0.44); s.lineTo(0.34, 0.44); s.quadraticCurveTo(0.44, 0.46, 0.47, 0.56); s.closePath();
  const fr = roda(), tr = roda();
  fr.position.set(EIXO, RODA, 0); tr.position.set(-EIXO, RODA, 0);
  moto.add(extrudar(s, 0.52, 0.07, TINTA.amarelo),
    caixa(1.02, 0.17, 0.5, 0.08, TINTA.azul, [-0.6, 0.98, 0]), // banco
    caixa(0.66, 0.06, 0.62, 0.028, TINTA.azul, [0.16, 0.46, 0]), // assoalho
    caixa(0.62, 0.1, 0.6, 0.045, TINTA.azul, [-0.72, 0.76, 0]), // friso lateral
    fr, tr,
    extrudar(paralama(), 0.3, 0.04, TINTA.azul, [EIXO, RODA, 0]),
    tubo([[EIXO, RODA, 0.13], [0.72, 0.9, 0.12]], 0.035, TINTA.cinza), tubo([[EIXO, RODA, -0.13], [0.72, 0.9, -0.12]], 0.035, TINTA.cinza),
    tubo([[0.64, 1.02, 0], [0.55, 1.36, 0]], 0.055, TINTA.cinza),
    tubo([[0.4, 1.44, -0.44], [0.55, 1.4, -0.24], [0.57, 1.38, 0], [0.55, 1.4, 0.24], [0.4, 1.44, 0.44]], 0.045, NAVY),
    bola(0.17, TINTA.amarelo, [0.62, 1.33, 0], [0.9, 1, 1.15]), bola(0.12, TINTA.branco, [0.72, 1.33, 0], [0.55, 1, 1]),
    caixa(0.1, 0.09, 0.26, 0.04, '#FF5A4D', [-1.24, 0.82, 0]),
    tubo([[-0.45, 0.3, 0.27], [-1.12, 0.36, 0.3]], 0.062, TINTA.cinza));
  for (const z of [-1, 1]) moto.add(tubo([[0.5, 1.4, z * 0.3], [0.46, 1.62, z * 0.4]], 0.018, TINTA.cinza), bola(0.085, TINTA.azul, [0.45, 1.68, z * 0.42], [0.45, 1, 1]));
  // baú aberto por cima, com tampa que gira
  const {w, h, d} = BAU, bau = new THREE.Group(), tampa = new THREE.Group(), e = 0.07;
  bau.position.set(BAU.x, BAU.y, 0);
  bau.add(caixa(w, 0.1, d, 0.04, TINTA.amarelo, [0, 0.05, 0]), caixa(w, h, e, 0.03, TINTA.amarelo, [0, h / 2, d / 2 - e / 2]), caixa(w, h, e, 0.03, TINTA.amarelo, [0, h / 2, -d / 2 + e / 2]),
    caixa(e, h, d, 0.03, TINTA.amarelo, [w / 2 - e / 2, h / 2, 0]), caixa(e, h, d, 0.03, TINTA.amarelo, [-w / 2 + e / 2, h / 2, 0]),
    caixa(w + 0.05, 0.13, d + 0.05, 0.05, TINTA.azul, [0, 0.07, 0]));
  tampa.position.set(0, h, -d / 2); // dobradiça do lado da calçada: aberta, vira fundo para a sacola
  tampa.add(caixa(w + 0.08, 0.15, d + 0.08, 0.06, TINTA.azul, [0, 0.05, d / 2]), caixa(0.3, 0.1, 0.07, 0.03, TINTA.branco, [0, 0.0, d + 0.04]));
  bau.add(tampa); moto.add(bau);
  const ent = entregador(); ent.g.position.set(-0.14, 1.12, 0); moto.add(ent.g);
  const mao = () => bola(0.095, TINTA.pele), pe = () => {const p = new THREE.Group(); p.add(caixa(0.34, 0.16, 0.19, 0.075, TINTA.branco, [0.07, -0.03, 0])); return p;};
  const bE = membro(0.088, TINTA.amarelo, TINTA.pele, mao()), bD = membro(0.088, TINTA.amarelo, TINTA.pele, mao());
  const pE = membro(0.115, NAVY, NAVY, pe()), pD = membro(0.115, NAVY, NAVY, pe());
  moto.add(bE.g, bD.g, pE.g, pD.g);
  sombra(moto);
  bau.add(carinha(0.42, [0, 0.58, d / 2 + 0.006]), carinha(0.42, [0, 0.58, -d / 2 - 0.006], [0, Math.PI, 0]), carinha(0.42, [-w / 2 - 0.006, 0.58, 0], [0, -Math.PI / 2, 0]));
  grupo.add(moto);

  // fumacinha: 34 bolinhas, cada uma nasce num instante fixo no escapamento
  const N = 34, fumaca = criarBolinhas(N, TINTA.branco); grupo.add(fumaca.m);
  const nasce = (i: number) => i < 20 ? M.partida + 0.02 + i * 0.032 : M.chegada - 0.42 + (i - 20) * 0.03;

  return {grupo, atualizar(t) {
    moto.matrix.copy(matrizMoto(t)); moto.matrixWorldNeedsUpdate = true;
    moto.visible = presenca(t, 0.55) > 0.002;
    fr.rotation.z = tr.rotation.z = -distMoto(t) / RODA;
    // tampa: espera aberta, fecha com a sacola dentro, a freada joga para cima
    const abre = seg(t, I.sacolaPula - 0.35, I.sacolaPula - 0.05, 0, 1, 'popOver') * seg(t, I.tampaFecha - 0.13, I.tampaFecha, 1, 0, 'accelExit') + batida(t, I.tampaFecha, 0.05, 0.25)
      + seg(t, I.tampaAbre, I.tampaAbre + 0.18, 0, 1, 'whip') * seg(t, 14.15, 14.4, 1, 0, 'softInOut');
    tampa.rotation.x = -1.8 * Math.max(0, abre);
    // o corpo atrasa em relação à moto: joga para trás na arrancada, para a frente na freada
    const v = velMoto(t - 0.05), dv = velMoto(t) - velMoto(t - 0.1), corre = Math.min(1, v / 22);
    const joga = Math.max(-0.24, Math.min(0.3, -dv * 0.03)) - 0.16 * corre;
    ent.g.position.y = 1.12 - 0.05 * seg(t, M.partida - 0.28, M.partida - 0.04, 0, 1, 'softInOut') * seg(t, M.partida, M.partida + 0.2, 1, 0) + 0.012 * Math.sin(t * 5.2) + 0.025 * corre * Math.sin(t * 34);
    ent.tronco.rotation.z = joga; ent.cabeca.position.set(0.04 - Math.sin(joga) * 0.98, 0.98 * Math.cos(joga), 0);
    ent.cabeca.rotation.z = -joga * 0.4;
    // olha para a sacola, depois para a estrada, depois para a porta
    const paraSacola = seg(t, 10.85, 11.1, 0, 1, 'softInOut') * seg(t, M.partida - 0.28, M.partida - 0.1, 1, 0, 'softInOut');
    const paraCamera = seg(t, 2, 2.4, 0, 1, 'softInOut') * seg(t, 10.85, 11.1, 1, 0, 'softInOut');
    const paraPorta = seg(t, I.sacolaVoa, I.sacolaVoa + 0.25, 0, 1, 'softInOut');
    ent.cabeca.rotation.y = 0.75 * paraSacola + 0.12 * paraCamera * Math.sin(t * 1.7) + 0.75 * paraPorta;
    const ombro = (z: number) => V(-0.24 - Math.sin(joga) * 0.5 + 0.02, ent.g.position.y + 0.5 * Math.cos(joga), z * 0.33);
    const punho = (z: number) => V(0.41, 1.45, z * 0.42);
    // acena com o braço do lado da porta depois de parar
    const acena = seg(t, M.campainha + 0.1, M.campainha + 0.35, 0, 1, 'popOver');
    const alto = V(-0.05 + 0.02, 2.35, -0.72 - 0.16 * Math.sin((t - M.campainha) * 13));
    const maoE = punho(-1).lerp(alto, acena), oE = ombro(-1), oD = ombro(1);
    bE.por(oE, dobra(oE, maoE, 0.36, 0.38, V(-0.2, mistura(-1, -0.3, acena), -0.7)), maoE);
    bD.por(oD, dobra(oD, punho(1), 0.36, 0.38, V(-0.2, -1, 0.7)), punho(1));
    for (const [m, z] of [[pE, -1], [pD, 1]] as const) {
      const q = V(-0.2, ent.g.position.y - 0.03, z * 0.17), p = V(0.2, 0.62, z * 0.22);
      m.por(q, dobra(q, p, 0.42, 0.42, V(1, 0.7, z * 0.25)), p);
    }
    fumaca.por((i) => {
      const t0 = nasce(i), k = (t - t0) / (0.42 + 0.22 * acaso(i));
      if (k <= 0 || k >= 1) return null;
      const p = naMoto(t0, i < 20 ? V(-1.2, 0.3, 0.3 - 0.6 * acaso(i, 3)) : V(-0.84 + 0.4 * acaso(i, 5), 0.12, (acaso(i, 3) - 0.5) * 0.7));
      p.add(V((acaso(i, 1) - 0.5) * 0.9 * k, 0.1 + 0.95 * k * acaso(i, 2), (acaso(i, 4) - 0.5) * 0.9 * k));
      return {p, r: (0.16 + 0.16 * acaso(i, 6)) * seg(k, 0, 0.3, 0.3, 1) * seg(k, 0.35, 1, 1, 0, 'softInOut')};
    });
  }};
};
const paralama = () => {
  const p = new THREE.Shape(); const a = 0.25, b = Math.PI * 0.92;
  p.absarc(0, 0, RODA + 0.13, a, b, false); p.absarc(0, 0, RODA + 0.05, b, a, true); p.closePath(); return p;
};
