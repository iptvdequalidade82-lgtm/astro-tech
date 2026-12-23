import * as THREE from 'three';
import {mistura, seg} from '../lib/tempo';
import {M} from '../tempos';
import {A} from './ancoras';
import type {Modulo} from './tipos';
import {mat, sombra, TINTA} from './materiais';
import {bola, caixa, dobra, membro, NAVY, rosca, torno, V} from './pecas-objetos';
import {CELULAR, elasticoPorta, ESC_SACOLA, I, pesNaPorta, presenca, sacolaNasMaos, TROCA_DE_LUGAR} from './coreografia';

const CABELO = '#6B3F22', CALCA = TINTA.laranja;
const base = new THREE.Matrix4(), bx = V(0, 0, 0), bz = V(0, 0, 0);
/** Orienta um objeto pelo eixo do corpo (para cima) e por onde ele olha. */
const virar = (o: THREE.Object3D, cima: THREE.Vector3, frente: THREE.Vector3) => {
  const y = cima.clone().normalize();
  bx.crossVectors(y, frente).normalize(); bz.crossVectors(bx, y);
  o.quaternion.setFromRotationMatrix(base.makeBasis(bx, y, bz));
};

/** Desenho chato que acompanha a curva do rosto (boca aberta, língua). */
const naPele = (g: THREE.BufferGeometry, x: number, y: number, folga: number, cor: string) => {
  const p = g.getAttribute('position');
  for (let i = 0; i < p.count; i++) {
    const a = p.getX(i) + x, b = p.getY(i) + y;
    p.setXYZ(i, a, b, Math.sqrt(Math.max(0, 1 - (a / 0.458) ** 2 - (b / 0.431) ** 2)) * 0.44 + folga);
  }
  g.computeVertexNormals();
  return new THREE.Mesh(g, mat(cor));
};

/** Um só personagem: ou está no sofá, ou está na porta. */
export const criarPersonagem = (): Modulo => {
  const g = new THREE.Group(), tronco = new THREE.Group(), cabeca = new THREE.Group(), olhos = new THREE.Group(), felizes = new THREE.Group();
  tronco.add(torno([[0.001, -0.2], [0.3, -0.19], [0.43, 0.02], [0.44, 0.24], [0.36, 0.5], [0.22, 0.68], [0.12, 0.74]], TINTA.branco),
    bola(0.43, CALCA, [0, -0.04, 0], [1, 0.52, 1]), rosca(0.17, 0.05, TINTA.azul, [0, 0.68, 0.01], [Math.PI / 2, 0, 0]));
  for (const y of [0.3, 0.48]) tronco.add(bola(0.028, TINTA.azul, [0, y, y === 0.3 ? 0.425 : 0.365], [1, 1, 0.5]));
  // cabeça: origem no centro
  cabeca.add(bola(0.44, TINTA.pele, [0, 0, 0], [1.04, 0.98, 1]), bola(0.075, TINTA.pele, [0, -0.03, 0.44]), bola(0.1, TINTA.pele, [0.45, -0.03, 0], [0.6, 1, 1]), bola(0.1, TINTA.pele, [-0.45, -0.03, 0], [0.6, 1, 1]));
  const calota = new THREE.Mesh(new THREE.SphereGeometry(0.475, 32, 20, 0, Math.PI * 2, 0, Math.PI * 0.5), mat(CABELO)); calota.rotation.x = -0.52; calota.position.set(0, 0.035, -0.02); calota.scale.set(1.03, 1, 1);
  cabeca.add(calota, bola(0.17, CABELO, [-0.17, 0.38, 0.24], [1.25, 0.62, 0.8]), bola(0.17, CABELO, [0.09, 0.42, 0.22], [1.3, 0.66, 0.85]), bola(0.12, CABELO, [0.28, 0.34, 0.24], [1.1, 0.7, 0.8]), bola(0.1, CABELO, [0.04, 0.53, 0.02], [0.9, 1, 0.9]));
  for (const x of [-0.155, 0.155]) {
    olhos.add(bola(0.056, NAVY, [x, 0.05, 0.405], [1, 1.3, 0.6]));
    felizes.add(rosca(0.06, 0.02, NAVY, [x, 0.03, 0.42], [0, x * 1.6, 0], Math.PI));
    cabeca.add(bola(0.075, TINTA.rosa, [x * 1.75, -0.09, 0.345], [1, 0.72, 0.5]));
  }
  const boca = rosca(0.125, 0.023, NAVY, [0, -0.115, 0.4], [-0.2, 0, Math.PI], Math.PI);
  const riso = naPele(new THREE.RingGeometry(0.001, 0.15, 28, 8, Math.PI, Math.PI), 0, -0.115, 0.012, NAVY), lingua = naPele(new THREE.RingGeometry(0.001, 0.055, 20, 4), 0, -0.2, 0.018, TINTA.rosa);
  cabeca.add(olhos, felizes, boca, riso, lingua);

  const mao = () => bola(0.115, TINTA.pele, [0, 0, 0]);
  const pe = () => {const p = new THREE.Group(); p.add(bola(0.15, TINTA.amarelo, [0, 0, 0.07], [0.85, 0.75, 1.45]), rosca(0.105, 0.035, TINTA.azul, [0, 0.07, 0], [Math.PI / 2, 0, 0])); return p;};
  const peE = pe(), peD = pe();
  const bE = membro(0.112, TINTA.branco, TINTA.pele, mao()), bD = membro(0.112, TINTA.branco, TINTA.pele, mao());
  const lE = membro(0.15, CALCA, CALCA, peE), lD = membro(0.15, CALCA, CALCA, peD);
  // celular: tela acende em verde quando ele ergue
  const cel = new THREE.Group(), telaVerde = caixa(0.36, 0.62, 0.03, 0.012, TINTA.whatsapp, [0, 0, 0.045]);
  cel.add(caixa(0.44, 0.76, 0.08, 0.035, NAVY), caixa(0.36, 0.62, 0.02, 0.008, TINTA.branco, [0, 0, 0.042]), telaVerde, caixa(0.12, 0.12, 0.03, 0.03, NAVY, [-0.1, 0.24, -0.045]));
  g.add(tronco, cabeca, bE.g, bD.g, lE.g, lD.g, cel);
  sombra(g);

  // tela com luz própria; o resto ganha um pouco de brilho dentro de casa, para não apagar na sombra
  const tela = telaVerde as THREE.Mesh; tela.material = new THREE.MeshBasicMaterial({color: TINTA.whatsapp});
  const mats = new Map<THREE.Material, THREE.MeshStandardMaterial>();
  g.traverse((o) => {
    const m = o as THREE.Mesh; if (!m.isMesh || m === tela) return;
    const de = m.material as THREE.MeshStandardMaterial;
    if (!mats.has(de)) {const c = de.clone(); c.emissive.copy(c.color); mats.set(de, c);}
    m.material = mats.get(de)!;
  });

  const noSofa = (t: number) => {
    const S = A.sofa, w = (x: number, y: number, z: number) => V(S.x + x, S.y + y, S.z + z);
    const ar = 0.018 * Math.sin(t * 2.4), balanca = Math.sin(t * 5.6);
    const ergue = seg(t, M.celular - 0.04, M.celular + 0.36, 0, 1, 'popOver');
    const agacha = 0.05 * seg(t, M.celular - 0.2, M.celular - 0.04, 0, 1, 'softInOut') * (1 - Math.min(1, ergue));
    const solta = seg(t, M.balaoSai, M.balaoSai + 0.12, 0, 1, 'whip') * seg(t, M.balaoSai + 0.12, M.balaoSai + 0.5, 1, 0, 'softInOut'); // coice do balão
    const quadril = w(0.4, 1.12 + ar * 0.5 - agacha, 0.18), pescoco = w(-0.24 + 0.08 * ergue, 1.63 + ar + 0.05 * ergue - agacha, 0.22);
    tronco.position.copy(quadril); tronco.scale.set(1, 1, 1);
    virar(tronco, pescoco.clone().sub(quadril), V(0.1, 0.62, 0.8));
    cabeca.position.copy(w(-0.5 + 0.1 * ergue, 1.93 + ar + 0.07 * ergue - agacha, 0.32));
    virar(cabeca, V(-0.42 + 0.22 * ergue + 0.05 * Math.sin(t * 2.8), 1, -0.05), V(0.16 + 0.12 * Math.sin(t * 1.3), 0.05 + 0.12 * ergue, 1));
    // pés para cima, no braço do sofá, tornozelos cruzados, balançando
    const pes: [typeof lE, THREE.Object3D, THREE.Vector3, THREE.Vector3][] = [
      [lE, peE, w(0.45, 1.12, 0.34), w(1.36 + 0.03 * balanca, 1.92 + 0.08 * balanca, 0.38)],
      [lD, peD, w(0.45, 1.12, 0.02), w(1.5, 1.585, 0.16)]];
    for (const [l, p, q, f] of pes) {l.por(q, dobra(q, f, 0.62, 0.6, V(-0.3, 1, 0.1)), f); virar(p, V(-0.85, 0.3, 0), V(0.25 + 0.18 * balanca, 1, 0.55));}
    const oD = w(-0.12, 1.55 + ar, 0.44), oE = w(-0.26, 1.6 + ar, -0.12);
    const baixo = w(0.28, 1.62 + ar + 0.02 * Math.sin(t * 7), 0.88), alto = CELULAR.clone().add(V(0, -0.3 + 0.02 * Math.sin(t * 3) - 0.07 * solta, 0));
    const mD = baixo.lerp(alto, ergue); mD.y += 0.12 * Math.sin(Math.min(1, ergue) * Math.PI);
    bD.por(oD, dobra(oD, mD, 0.46, 0.46, V(0.4, -1, 0.5)), mD);
    const mE = w(-0.82, 1.78 + ar, -0.06); bE.por(oE, dobra(oE, mE, 0.42, 0.42, V(-0.8, 0.5, -0.2)), mE); // mão atrás da cabeça
    cel.visible = true; cel.position.copy(mD).add(V(0, 0.27, 0.05));
    cel.rotation.set(mistura(-0.95, -0.06, ergue) - 0.18 * solta, mistura(2.5, 0.0, ergue), mistura(0.25, 0.05, ergue) + 0.03 * Math.sin(t * 3));
    telaVerde.visible = ergue > 0.5;
    const pisca = [5.75, 7.1, 8.25].reduce((k, b) => k * (1 - 0.92 * Math.max(0, 1 - Math.abs(t - b) / 0.075)), 1);
    olhos.scale.set(1, pisca, 1); olhos.position.y = 0.05 * (1 - pisca);
    const ri = t > M.celular + 0.1; olhos.visible = true; felizes.visible = false; boca.visible = !ri; riso.visible = lingua.visible = ri;
  };
  const naPorta = (t: number) => {
    const p = pesNaPorta(t), e = elasticoPorta(t), w = (x: number, y: number, z: number) => V(p.x + x, p.y + y * e, p.z + z);
    const anda = seg(t, M.portaAbre + 0.05, M.portaAbre + 0.12) * seg(t, M.entrega - 0.08, M.entrega + 0.05, 1, 0);
    const ar = 0.014 * Math.sin(t * 5), curva = 0.1 * seg(t, M.entrega - 0.2, M.entrega, 0, 1, 'softInOut') * seg(t, M.entrega, M.entrega + 0.18, 1, 0, 'softInOut');
    const quadril = w(0, 0.72, 0); tronco.position.copy(quadril); tronco.scale.set(1 / Math.sqrt(e), e, 1 / Math.sqrt(e));
    virar(tronco, V(0, 1, curva), V(0, 0, 1));
    cabeca.position.copy(w(0.02 * Math.sin(t * 3), 1.84 + ar, curva * 0.9));
    const festa = seg(t, M.entrega, M.entrega + 0.2, 0, 1, 'softInOut');
    virar(cabeca, V(0.1 * festa * Math.sin((t - M.entrega) * 7), 1, curva), V(-0.12 * (1 - festa), 0.02 - 0.12 * (1 - festa) + 0.14 * festa, 1));
    const noAr = Math.max(0, p.y - 0.1) * seg(t, I.pulo1, I.pulo1 + 0.05), passo = Math.sin(seg(t, M.portaAbre + 0.11, M.entrega, 0, 1, 'softInOut') * Math.PI * 4) * 0.3 * anda;
    for (const [l, f, s] of [[lE, peE, -1], [lD, peD, 1]] as const) {
      const q = w(s * 0.19, 0.66, 0), c = w(s * (0.2 + 0.16 * Math.min(1, noAr)), 0.12, 0.02 + s * passo - 0.3 * Math.min(1, noAr));
      c.y = Math.max(c.y + 0.22 * Math.min(1, noAr), 0.12);
      l.por(q, dobra(q, c, 0.3, 0.3, V(s * 0.3, 0, 1)), c); virar(f, V(0, 1, -0.7 * Math.min(1, noAr)), V(s * 0.2, 0, 1));
    }
    // braços: abertos ao sair, fecham na sacola, sobem com ela no pulo
    const s0 = sacolaNasMaos(t), pega = seg(t, M.entrega - 0.24, M.entrega, 0, 1, 'softInOut');
    for (const [b, s] of [[bE, -1], [bD, 1]] as const) {
      const o = w(s * 0.34, 1.24, 0.06), m = w(s * 0.62, 1.12, 0.45).lerp(V(s0.x + s * (0.75 * ESC_SACOLA.porta + 0.07), s0.y + 0.42, s0.z - 0.02), pega);
      b.por(o, dobra(o, m, 0.46, 0.46, V(s * 1, -0.5, 0)), m);
    }
    cel.visible = false;
    const f = t > M.entrega - 0.02; olhos.visible = !f; felizes.visible = f; olhos.scale.set(1, 1, 1); olhos.position.y = 0; boca.visible = false; riso.visible = lingua.visible = true;
  };
  return {grupo: g, atualizar(t) {
    const p = t < TROCA_DE_LUGAR;
    if (p) noSofa(t); else naPorta(t);
    const luz = p ? 0.34 : mistura(0.3, 0.1, seg(t, M.portaAbre + 0.1, M.entrega, 0, 1, 'softInOut'));
    mats.forEach((m) => {m.emissiveIntensity = luz;});
    const e = p ? 1 : presenca(t, 0);
    g.visible = t > 0.9 && e > 0.002;
    // encolhe em direção ao próprio pé
    const c = p ? A.sofa : pesNaPorta(t);
    g.scale.setScalar(Math.max(0.001, e)); g.position.set(c.x * (1 - e), 0, c.z * (1 - e));
  }};
};
