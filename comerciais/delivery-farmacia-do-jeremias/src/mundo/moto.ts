import * as THREE from 'three';
import {mistura as mx, seg} from '../lib/tempo';
import {M} from '../tempos';
import {TINTA} from './materiais';
import {acaso, bola, caixa, criarBolinhas, criarMao, criarRosto, dobra, extrudar, malha, membro, rolo, rosca, torno, tubo, V} from './pecas-objetos';
import {chao, mola, motoV, motoZ, naJanela, sofaV, sofaZ, vooMoto, vooSofa} from './percurso';
import {COLO} from './sofa';

const EIXO = 0.86, RODA = 0.34, NAVY = TINTA.noite, BAU = {x: -0.92, y: 1.12, w: 0.98, h: 0.92, d: 0.98};
const roda = () => {const g = new THREE.Group(); g.add(rosca(RODA - 0.1, 0.1, '#2A2C35'), rolo(0.19, 0.19, 0.12, '#C9CED8', [0, 0, 0], [Math.PI / 2, 0, 0]), rolo(0.07, 0.07, 0.2, NAVY, [0, 0, 0], [Math.PI / 2, 0, 0])); for (let i = 0; i < 5; i++) {const a = i * 1.2566; g.add(rolo(0.034, 0.034, 0.15, NAVY, [Math.cos(a) * 0.125, Math.sin(a) * 0.125, 0], [Math.PI / 2, 0, 0]));} return g;};
export const criarSacola = (selo: THREE.Material) => {
  const g = new THREE.Group(), pap = '#FFFDF6'; g.add(caixa(0.82, 0.86, 0.5, 0.045, pap, [0, 0.43, 0]), caixa(0.84, 0.13, 0.52, 0.04, TINTA.azul, [0, 0.1, 0]));
  for (const z of [0.2, -0.2]) g.add(tubo([[-0.2, 0.84, z], [-0.18, 1.05, z], [0.18, 1.05, z], [0.2, 0.84, z]], 0.024, TINTA.azul));
  for (const s of [1, -1]) g.add(malha(new THREE.PlaneGeometry(0.56, 0.56), selo, [0, 0.5, s * 0.258], [0, s > 0 ? 0 : Math.PI, 0])); return g;
};
export const criarMoto = (selo: THREE.Material) => {
  const grupo = new THREE.Group(), moto = new THREE.Group(), fr = roda(), tr = roda(), pintura = new THREE.MeshPhysicalMaterial({color: '#3E57A6', roughness: 0.28, clearcoat: 0.8, clearcoatRoughness: 0.15});
  const s = new THREE.Shape(); s.moveTo(0.62, 1.12); s.quadraticCurveTo(0.7, 1.14, 0.73, 1.05); s.lineTo(0.9, 0.62); s.quadraticCurveTo(0.93, 0.5, 0.8, 0.5); s.lineTo(0.66, 0.36); s.quadraticCurveTo(0.6, 0.28, 0.5, 0.28); s.lineTo(-0.36, 0.28); s.quadraticCurveTo(-0.5, 0.3, -0.56, 0.44); s.quadraticCurveTo(-0.66, 0.66, -0.86, 0.66); s.quadraticCurveTo(-1.08, 0.66, -1.16, 0.52); s.quadraticCurveTo(-1.32, 0.74, -1.2, 0.9); s.lineTo(-0.28, 0.86); s.quadraticCurveTo(-0.14, 0.86, -0.12, 0.7); s.lineTo(-0.08, 0.5); s.quadraticCurveTo(-0.05, 0.44, 0.04, 0.44); s.lineTo(0.34, 0.44); s.quadraticCurveTo(0.44, 0.46, 0.47, 0.56); s.closePath();
  const pl = new THREE.Shape(); pl.absarc(0, 0, RODA + 0.12, 0.25, 2.9, false); pl.absarc(0, 0, RODA + 0.05, 2.9, 0.25, true); pl.closePath();
  fr.position.set(EIXO, RODA, 0); tr.position.set(-EIXO, RODA, 0);
  moto.add(extrudar(s, 0.5, 0.06, pintura), caixa(1.0, 0.16, 0.48, 0.075, '#2B2B33', [-0.6, 0.98, 0]), caixa(0.64, 0.05, 0.58, 0.022, '#2B2B33', [0.16, 0.46, 0]), fr, tr, extrudar(pl, 0.26, 0.03, pintura, [EIXO, RODA, 0]),
    tubo([[EIXO, RODA, 0.13], [0.72, 0.9, 0.12]], 0.035, '#C9CED8'), tubo([[EIXO, RODA, -0.13], [0.72, 0.9, -0.12]], 0.035, '#C9CED8'), tubo([[0.64, 1.02, 0], [0.55, 1.36, 0]], 0.055, '#C9CED8'),
    tubo([[0.4, 1.44, -0.46], [0.55, 1.4, -0.24], [0.57, 1.38, 0], [0.55, 1.4, 0.24], [0.4, 1.44, 0.46]], 0.045, NAVY), bola(0.19, pintura, [0.63, 1.33, 0], [0.9, 1, 1.2]), bola(0.13, new THREE.MeshStandardMaterial({color: '#fff', emissive: '#FFF0C0', emissiveIntensity: 1.6}), [0.75, 1.33, 0], [0.5, 1, 1]),
    caixa(0.1, 0.09, 0.26, 0.04, '#FF4238', [-1.24, 0.82, 0]), tubo([[-0.45, 0.3, 0.27], [-1.12, 0.36, 0.3]], 0.06, '#C9CED8'));
  const frente = new THREE.Group(); frente.position.set(0.89, 0.85, 0); frente.rotation.z = 0.38; frente.add(malha(new THREE.CircleGeometry(0.19, 40), selo, [0, 0, 0], [0, Math.PI / 2, 0])); moto.add(frente);
  for (const z of [-1, 1]) moto.add(tubo([[0.5, 1.4, z * 0.3], [0.46, 1.64, z * 0.42]], 0.018, '#C9CED8'), bola(0.085, NAVY, [0.45, 1.7, z * 0.44], [0.45, 1, 1]));
  const bau = new THREE.Group(), tampa = new THREE.Group(), {w, h, d} = BAU, A = '#FFD52E'; bau.position.set(BAU.x, BAU.y, 0);
  bau.add(caixa(w, 0.08, d, 0.03, A, [0, 0.04, 0])); for (const z of [-1, 1]) bau.add(caixa(w, h, 0.06, 0.025, A, [0, h / 2, z * (d / 2 - 0.03)]), malha(new THREE.PlaneGeometry(0.66, 0.66), selo, [0, h / 2, z * (d / 2 + 0.004)], [0, z > 0 ? 0 : Math.PI, 0]));
  for (const x of [-1, 1]) bau.add(caixa(0.06, h, d, 0.025, A, [x * (w / 2 - 0.03), h / 2, 0])); bau.add(malha(new THREE.PlaneGeometry(0.66, 0.66), selo, [-w / 2 - 0.004, h / 2, 0], [0, -Math.PI / 2, 0]));
  tampa.position.set(-w / 2, h, 0); tampa.add(caixa(w + 0.06, 0.12, d + 0.06, 0.05, TINTA.azul, [w / 2, 0.05, 0])); bau.add(tampa); moto.add(bau);
  // entregador: óculos e sorriso do avatar do logo, capacete vermelho
  const ent = new THREE.Group(), tronco = new THREE.Group(), cab = new THREE.Group(), R = 0.42, POLO = '#3E57A6';
  tronco.add(torno([[0.001, -0.1], [0.32, -0.08], [0.37, 0.12], [0.33, 0.45], [0.35, 0.68], [0.24, 0.88], [0.12, 0.95]], POLO), rosca(0.15, 0.05, TINTA.amarelo, [0, 0.93, 0], [Math.PI / 2, 0, 0]), malha(new THREE.CircleGeometry(0.1, 32), selo, [0.37, 0.6, 0], [0, Math.PI / 2, 0]), rolo(0.11, 0.12, 0.2, TINTA.pele, [0, 1.0, 0]));
  cab.rotation.y = Math.PI / 2; const giraCab = new THREE.Group(); giraCab.add(cab); giraCab.position.y = 1.36;
  const rosto = criarRosto(R, '#5B3A22', '#3A2419'); cab.add(bola(R, TINTA.pele, [0, 0, 0], [0.98, 1.02, 0.97]), rosto.g);
  const casco = new THREE.MeshPhysicalMaterial({color: TINTA.vermelho, roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.1}), cal = malha(new THREE.SphereGeometry(R * 1.2, 44, 28, 0, Math.PI * 2, 0, Math.PI * 0.57), casco); cal.rotation.x = -0.5; cal.position.set(0, 0.05, -0.03);
  const aba = rosca(R * 1.17, R * 0.07, '#FFFFFF', [0, 0.05 - 0.1 * R, -0.03], [Math.PI / 2 - 0.5, 0, 0]); cab.add(cal, aba);
  const arm = '#4A4A52'; for (const l of [-1, 1]) {const a = rosca(R * 0.3, R * 0.035, arm, [l * R * 0.38, R * 0.08, R * 1.02], [0, l * 0.2, 0]); a.scale.y = 0.82; cab.add(a, tubo([[l * R * 0.67, R * 0.14, R * 0.94], [l * R * 0.96, R * 0.12, R * 0.3]], R * 0.03, arm));} cab.add(tubo([[-R * 0.09, R * 0.12, R * 1.07], [R * 0.09, R * 0.12, R * 1.07]], R * 0.03, arm));
  ent.add(tronco, giraCab); ent.position.set(-0.2, 1.12, 0); moto.add(ent);
  const mE = criarMao(0.115, TINTA.pele, 1), mD = criarMao(0.115, TINTA.pele, -1), bE = membro(0.1, POLO, TINTA.pele, mE.g), bD = membro(0.1, POLO, TINTA.pele, mD.g);
  const tenis = () => {const p = new THREE.Group(); p.add(caixa(0.36, 0.17, 0.2, 0.08, '#FFFFFF', [0.07, -0.03, 0]), caixa(0.38, 0.06, 0.21, 0.028, TINTA.vermelho, [0.07, -0.1, 0])); return p;};
  const pE = membro(0.13, NAVY, NAVY, tenis()), pD = membro(0.13, NAVY, NAVY, tenis()); moto.add(bE.g, bD.g, pE.g, pD.g); grupo.add(moto);
  const sacola = criarSacola(selo); grupo.add(sacola);
  const N = 90, poeira = criarBolinhas(N, new THREE.MeshStandardMaterial({color: '#EFE6D6', roughness: 1, transparent: true, opacity: 0.75})); grupo.add(poeira.m);
  // poeira: [início, fim, de quem]
  const RAJ: [number, number, 's' | 'm'][] = [[-0.3, 1.3, 's'], [vooSofa.cai, vooSofa.cai + 0.12, 's'], [M.freia, 4.4, 's'], [M.pousa, M.pousa + 0.05, 's'], [M.arranca, 12.7, 'm'], [vooMoto.cai, vooMoto.cai + 0.1, 'm'], [14.12, 14.55, 'm']];
  const lugar = (t: number, p: THREE.Vector3) => p.applyMatrix4(matriz(t));
  const matriz = (t: number) => {
    const z = motoZ(t), y = vooMoto.y(t), u = (t - vooMoto.sai) / 0.55, voa = u > 0 && u < 1, x = 1.3 + 0.9 * seg(t, 13.9, 14.55, 0, 1, 'softInOut') - (t > M.corteFinal ? 0.1 : 0);
    const rx = voa ? mx(0.34, -0.22, u) : -0.15 * naJanela(t, 14.15, 14.5) + 0.3 * naJanela(t, M.arranca, 12.25, 0.08, 0.3), deriva = 0.75 * seg(t, 14.05, 14.5, 0, 1, 'whip');
    return new THREE.Matrix4().compose(V(x, y - 0.05 * mola(t, vooMoto.cai), z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0.06 * Math.sin(t * 5) * Math.min(1, -motoV(t) / 20) - 0.12 * deriva * naJanela(t, 14.1, 14.4), Math.PI / 2 + deriva, rx, 'YXZ')), V(1, 1, 1));
  };
  return {grupo, atualizar(t: number) {
    moto.matrixAutoUpdate = false; moto.matrix.copy(matriz(t)); moto.matrixWorldNeedsUpdate = true; grupo.visible = true; moto.visible = sacola.visible = t > M.corteFarmacia - 0.1;
    fr.rotation.z = tr.rotation.z = motoZ(t) / RODA; const corre = Math.min(1, Math.abs(motoV(t)) / 24);
    const abre = seg(t, M.caiNoBau + 0.12, M.caiNoBau + 0.26, 1, 0, 'accelExit') + seg(t, M.joga - 0.12, M.joga + 0.05, 0, 1, 'whip') * seg(t, 15.2, 15.5, 1, 0, 'softInOut'); tampa.rotation.z = 1.9 * Math.max(0, abre) + 0.12 * mola(t, M.caiNoBau + 0.26, 0.3);
    const joga = -0.26 * corre + 0.3 * naJanela(t, 14.15, 14.5) + 0.05 * mola(t, vooMoto.cai), voa = t > vooMoto.sai && t < vooMoto.cai;
    ent.position.y = 1.12 + (voa ? 0.16 * Math.sin(((t - vooMoto.sai) / 0.55) * Math.PI) : 0) + 0.01 * Math.sin(t * 3); tronco.rotation.z = joga; giraCab.position.set(-Math.sin(joga) * 1.36, Math.cos(joga) * 1.36, 0);
    const olhaSala = seg(t, 14.4, 14.7, 0, 1, 'softInOut'), camera = seg(t, 15.3, 15.6, 0, 1, 'softInOut'), olhaBau = naJanela(t, 11.0, 11.8, 0.1, 0.15);
    giraCab.rotation.set(0, mx(0.75 * olhaSala, 2.05, camera) + 1.0 * olhaBau + 0.12 * Math.sin(t * 1.3), 0.05 * Math.sin(t * 2.1)); rosto.por(t + 1.3, 1, voa ? 0.7 : 0, camera > 0.9 && t > M.logo && t < M.logo + 0.9);
    const joia = seg(t, M.logo + 0.05, M.logo + 0.3, 0, 1, 'popOver'), arre = naJanela(t, M.joga - 0.1, M.joga + 0.5, 0.12, 0.25);
    const om = (z: number) => V(-0.2 - Math.sin(joga) * 0.76, ent.position.y + 0.76, z * 0.32), pu = (z: number) => V(0.42, 1.46, z * 0.43);
    // -z local = lado de dentro da casa depois da derrapagem
    const hE = pu(-1).lerp(V(0.1, 2.35, -0.95), arre).lerp(V(0.18, 2.12 + 0.05 * Math.sin((t - M.logo) * 6) * Math.exp(-(t - M.logo) * 1.2), -0.92), joia), hD = pu(1);
    bE.por(om(-1), dobra(om(-1), hE, 0.42, 0.44, V(-0.2, -1, -0.7)), hE); bD.por(om(1), dobra(om(1), hD, 0.42, 0.44, V(-0.2, -1, 0.7)), hD); mD.joinha(0); mE.joinha(joia, 1 + 0.2 * joia); mE.g.rotation.y = 2.4 * joia;
    for (const [m, z] of [[pE, -1], [pD, 1]] as const) {const q = V(-0.2, ent.position.y - 0.02, z * 0.17), p = V(0.2, 0.58, z * 0.22).lerp(V(0.05, 0.14, z * 0.52), z > 0 ? seg(t, 14.45, 14.65, 0, 1, 'softInOut') : 0); m.por(q, dobra(q, p, 0.46, 0.5, V(1, 0.7, z * 0.3)), p);}
    // sacola: balcão -> baú -> colo
    if (t < M.caiNoBau) {const u = seg(t, 11.02, M.caiNoBau, 0, 1, 'cruise'), a = V(-1.2, 1.2, 104.5), b = lugar(t, V(BAU.x, BAU.y + 0.1, 0)); sacola.position.copy(a).lerp(b, u); sacola.position.y += 2.4 * Math.sin(u * Math.PI); sacola.rotation.set(0, Math.PI / 2 * u, -u * Math.PI * 2); sacola.scale.setScalar(1);}
    else if (t < M.joga) {sacola.position.copy(lugar(t, V(BAU.x, BAU.y + 0.1, 0))); sacola.scale.setScalar(0.85); sacola.quaternion.setFromRotationMatrix(matriz(t)); sacola.visible &&= t < M.caiNoBau + 0.2;}
    else {const u = Math.min(1, (t - M.joga) / (M.pega - M.joga)), a = lugar(M.joga, V(BAU.x, BAU.y + 0.5, 0)), q = mola(t, M.pega); sacola.position.copy(a).lerp(COLO, u); sacola.position.y += 1.5 * Math.sin(u * Math.PI) - 0.42 * u; sacola.rotation.set(-0.12 * u, (1 - u) * 2.4, u * Math.PI * 2); sacola.scale.set(1 + 0.06 * q, 1 - 0.12 * q, 1 + 0.06 * q);}
    poeira.por((i) => {
      const k = i % RAJ.length, [a, b, q] = RAJ[k], n = (i - k) / RAJ.length, tot = Math.floor(N / RAJ.length), t0 = a + (b - a) * (n / tot), id = (t - t0) / (0.5 + 0.35 * acaso(i)); if (id <= 0 || id >= 1) return null;
      const base = q === 's' ? V((acaso(i, 3) - 0.5) * 4.2, chao(sofaZ(t0)) + 0.15, sofaZ(t0) - 1 * Math.sign(sofaV(t0) || 1)) : lugar(t0, V(-0.9, 0.1, (acaso(i, 3) - 0.5) * 0.7));
      base.add(V((acaso(i, 1) - 0.5) * 2.2 * id, (0.3 + 1.1 * acaso(i, 2)) * id, (acaso(i, 4) - 0.5) * 2 * id)); return {p: base, r: (q === 's' ? 0.34 : 0.2) * (0.6 + 0.8 * acaso(i, 6)) * seg(id, 0, 0.25, 0.3, 1) * seg(id, 0.3, 1, 1, 0, 'softInOut')};
    });
  }};
};
