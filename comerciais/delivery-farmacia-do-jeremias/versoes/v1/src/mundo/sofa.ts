import * as THREE from 'three';
import {mistura as mx, seg} from '../lib/tempo';
import {fala, M} from '../tempos';
import {mat, tecido, TINTA} from './materiais';
import {bola, caixa, criarMao, criarRosto, dobra, malha, membro, P3, rolo, rosca, torno, tubo, V} from './pecas-objetos';
import {CASA_Z, chao, mola, naJanela, sofaV, sofaZ, vooSofa} from './percurso';

const CABELO = '#5A3322', BLUSA = '#D9363C', CALCA = '#F6F1E6';
/** Onde a sacola pousa, no mundo. */
export const COLO = V(0.02, 1.62, CASA_Z + 0.62);
/** Celular na mão, para a câmera de cima do ombro. */
export const CEL = {p: V(0.06, 2.4, CASA_Z + 1.32), rx: -0.42};

const criarSofa = () => {
  const g = new THREE.Group(), T = tecido(TINTA.sofa), T2 = tecido('#FFD93B'), pe = '#7A4A2A';
  g.add(caixa(3.7, 0.55, 1.75, 0.16, T, [0, 0.52, 0]), caixa(3.5, 1.45, 0.55, 0.24, T, [0, 1.42, -0.66], [-0.12, 0, 0]));
  for (const l of [-1, 1]) {
    g.add(caixa(0.52, 1.0, 1.8, 0.24, T, [l * 1.72, 0.86, 0.02]), caixa(1.42, 0.36, 1.35, 0.15, T2, [l * 0.73, 0.93, 0.16]), caixa(1.42, 0.98, 0.36, 0.17, T2, [l * 0.73, 1.56, -0.32], [-0.16, 0, 0]));
    for (const z of [-0.65, 0.65]) g.add(rolo(0.08, 0.055, 0.28, pe, [l * 1.6, 0.14, z]));
  }
  return g;
};
/** Almofada de goiaba: Carlópolis é a Capital Nacional da Goiaba. */
const criarGoiaba = () => {
  const g = new THREE.Group(); g.add(bola(0.42, tecido('#9CC24A', 1), [0, 0, 0], [1, 1, 0.42]), bola(0.36, tecido('#F27F86', 1), [0, 0, 0.055], [1, 1, 0.4]), bola(0.2, tecido('#F9A3A3', 1), [0, 0, 0.13], [1, 1, 0.3]));
  for (let i = 0; i < 11; i++) {const a = (i / 11) * 6.283, r = 0.13 + 0.03 * (i % 2); g.add(bola(0.022, '#FFF0C9', [Math.cos(a) * r, Math.sin(a) * r, 0.185], [1, 1.4, 0.6]));}
  return g;
};
const criarAbajur = () => {
  const g = new THREE.Group(), cupula = new THREE.MeshStandardMaterial({color: '#FFF1CE', emissive: '#FFC766', emissiveIntensity: 0.75, roughness: 0.8, side: THREE.DoubleSide});
  g.add(rolo(0.36, 0.42, 0.09, TINTA.noite, [0, 0.05, 0]), rolo(0.035, 0.035, 3.1, '#C79A4B', [0, 1.6, 0]), malha(new THREE.CylinderGeometry(0.34, 0.6, 0.72, 36, 1, true), cupula, [0, 3.3, 0]), bola(0.13, new THREE.MeshBasicMaterial({color: '#FFE9B0'}), [0, 3.2, 0]));
  return g;
};
const criarGato = () => {
  const g = new THREE.Group(), c = '#F0F0EE', m = '#8E8B8C', cab = new THREE.Group(), cauda = new THREE.Group();
  g.add(bola(0.27, c, [0, 0.24, -0.05], [0.85, 0.85, 1.25]), bola(0.2, m, [0, 0.36, -0.2], [0.85, 0.6, 1]));
  for (const l of [-1, 1]) g.add(tubo([[l * 0.13, 0.2, 0.2], [l * 0.14, 0.04, 0.28]], 0.065, c), bola(0.1, c, [l * 0.18, 0.07, -0.25]));
  cab.position.set(0, 0.5, 0.24); cab.add(bola(0.23, c, [0, 0, 0], [1.08, 0.95, 0.92]), bola(0.19, m, [0, 0.09, -0.06], [1.08, 0.85, 0.85]));
  const olhos: THREE.Object3D[] = [];
  for (const l of [-1, 1]) {
    const or = malha(new THREE.ConeGeometry(0.085, 0.17, 20), m, [l * 0.14, 0.23, 0], [0, 0, -l * 0.3]); cab.add(or);
    const o = new THREE.Group(); o.position.set(l * 0.09, 0.03, 0.19); o.add(bola(0.058, '#CFE06A', [0, 0, 0], [1, 1.1, 0.4]), bola(0.034, '#15110F', [0, 0, 0.02], [0.8, 1.2, 0.4])); olhos.push(o); cab.add(o);
    for (let i = 0; i < 2; i++) cab.add(tubo([[l * 0.07, -0.05 - i * 0.02, 0.2], [l * 0.27, -0.03 - i * 0.06, 0.16]], 0.006, '#FFFFFF'));
  }
  cab.add(bola(0.075, '#FFFFFF', [0, -0.065, 0.185], [1.2, 0.75, 0.6]), bola(0.026, '#F08A8A', [0, -0.03, 0.225]));
  cauda.position.set(0, 0.28, -0.36); cauda.add(tubo([[0, 0, 0], [0, 0.12, -0.18], [0, 0.4, -0.22], [0, 0.6, -0.12]], 0.06, m)); g.add(cab, cauda);
  return {g, cab, cauda, olhos};
};

export const criarConjunto = () => {
  const grupo = new THREE.Group(), corpo = new THREE.Group(), sofa = criarSofa(), goiaba = criarGoiaba(), listra = caixa(0.8, 0.8, 0.26, 0.13, tecido(TINTA.azul, 1)), abajur = criarAbajur(), gato = criarGato();
  // tapete ondulando atrás
  const tg = new THREE.PlaneGeometry(5.6, 3.6, 28, 26); tg.rotateX(-Math.PI / 2); const base = (tg.attributes.position.array as Float32Array).slice();
  const cv = document.createElement('canvas'); cv.width = cv.height = 512; const cx = cv.getContext('2d')!; cx.fillStyle = '#F7EBD3'; cx.fillRect(0, 0, 512, 512); cx.lineWidth = 26; cx.strokeStyle = TINTA.vermelho; cx.strokeRect(34, 34, 444, 444); cx.lineWidth = 12; cx.strokeStyle = TINTA.azul; cx.strokeRect(74, 74, 364, 364);
  for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) {cx.fillStyle = (i + j) % 2 ? TINTA.azul : '#E9B93A'; cx.save(); cx.translate(128 + i * 64, 128 + j * 64); cx.rotate(Math.PI / 4); cx.fillRect(-13, -13, 26, 26); cx.restore();}
  const tt = new THREE.CanvasTexture(cv); tt.colorSpace = THREE.SRGBColorSpace; tt.anisotropy = 8;
  const tapete = new THREE.Mesh(tg, new THREE.MeshStandardMaterial({map: tt, roughness: 0.95, side: THREE.DoubleSide})); tapete.receiveShadow = tapete.castShadow = true;

  // pessoa
  const p = new THREE.Group(), tronco = new THREE.Group(), cab = new THREE.Group(), R = 0.47;
  const BL = tecido(BLUSA, 0.3), CA = tecido(CALCA, 0.3);
  tronco.add(torno([[0.001, -0.12], [0.33, -0.1], [0.4, 0.1], [0.34, 0.42], [0.36, 0.7], [0.25, 0.92], [0.12, 1.0]], BL), rosca(0.15, 0.045, '#FFFFFF', [0, 0.99, 0.01], [Math.PI / 2, 0, 0]), rolo(0.115, 0.13, 0.2, TINTA.pele, [0, 1.06, 0]));
  tronco.children[0].scale.z = 0.8;
  const rosto = criarRosto(R, '#5B3A22', CABELO);
  const calota = malha(new THREE.SphereGeometry(R * 1.09, 40, 26, 0, Math.PI * 2, 0, Math.PI * 0.56), CABELO); calota.rotation.x = -0.62; calota.position.set(0, 0.02, -0.03);
  const coque = new THREE.Group(); coque.position.set(0, R * 1.02, -R * 0.5); coque.add(bola(R * 0.42, CABELO, [0, R * 0.22, 0], [1, 0.92, 1]), rosca(R * 0.3, R * 0.075, TINTA.amarelo, [0, 0, 0.02], [Math.PI / 2 - 0.3, 0, 0]));
  cab.add(bola(R, TINTA.pele, [0, 0, 0], [0.98, 1.02, 0.97]), calota, coque, rosto.g);
  for (const l of [-1, 1]) cab.add(bola(R * 0.19, TINTA.pele, [l * R * 0.98, -R * 0.06, 0], [0.6, 1, 0.8]), bola(R * 0.055, TINTA.sol, [l * R * 1.04, -R * 0.26, 0.02]), bola(R * 0.36, CABELO, [l * R * 0.4, R * 0.86, R * 0.36], [1.25, 0.45, 0.8]), bola(R * 0.17, CABELO, [l * R * 0.9, R * 0.22, R * 0.2], [0.6, 1.5, 0.9]));
  const mE = criarMao(0.13, TINTA.pele, 1), mD = criarMao(0.13, TINTA.pele, -1); // E = esquerda da tela
  const bE = membro(0.115, BL, TINTA.pele, mE.g), bD = membro(0.115, BL, TINTA.pele, mD.g);
  const pantufa = () => {const f = new THREE.Group(); f.add(bola(0.19, tecido('#F4A6AE', 1), [0, 0, 0.1], [0.85, 0.72, 1.35]), bola(0.055, '#FFFFFF', [-0.07, 0.14, 0.15]), bola(0.055, '#FFFFFF', [0.07, 0.14, 0.15]), rosca(0.115, 0.045, '#FFFFFF', [0, 0.07, -0.03], [Math.PI / 2, 0, 0])); return f;};
  const fE = pantufa(), fD = pantufa(), lE = membro(0.155, CA, CA, fE), lD = membro(0.155, CA, CA, fD);
  const cel = new THREE.Group(); cel.add(caixa(0.42, 0.84, 0.05, 0.024, TINTA.noite)); const tela = malha(new THREE.PlaneGeometry(0.37, 0.77), new THREE.MeshBasicMaterial({color: '#fff', toneMapped: false}), [0, 0, 0.027]); tela.castShadow = false; cel.add(tela);
  p.add(tronco, cab, bE.g, bD.g, lE.g, lD.g, cel);
  corpo.add(sofa, goiaba, listra, abajur, gato.g, p); grupo.add(corpo, tapete);

  return {grupo, tela, atualizar(t: number) {
    const z = sofaZ(t), v = sofaV(t), voa = t > vooSofa.sai && t < vooSofa.cai, y = t < M.volta ? vooSofa.y(t) : chao(z), corre = Math.min(1, Math.abs(v) / 24), rua = t < M.pousa;
    // para onde o corpo é jogado: atrás na arrancada, à frente na freada, balança ao pousar
    const freada = naJanela(t, M.freia, 4.75, 0.14, 0.3), re = naJanela(t, 4.92, M.pousa - 0.08, 0.2, 0.12);
    const joga = -0.3 * corre * (t < M.freia ? 1 : 0) + 0.62 * freada + 0.42 * re - 0.35 * mola(t, M.pousa, 0.6);
    const u = (t - vooSofa.sai) / 0.72, inclina = voa ? mx(-0.24, 0.2, u) : -Math.atan((chao(z + 0.8) - chao(z - 0.8)) / 1.6);
    const bate = mola(t, vooSofa.cai) + 0.8 * mola(t, M.pousa) + 0.6 * mola(t, 4.42), treme = corre * (voa ? 0 : 1);
    corpo.position.set(0.05 * Math.sin(t * 9) * corre, y + 0.03 * treme * Math.abs(Math.sin(t * 41)), z);
    corpo.rotation.set(inclina + 0.13 * freada * (t < 4.6 ? 1 : 0) - 0.09 * re, 0.05 * Math.sin(t * 4.3) * corre + 0.16 * seg(t, M.freia, 4.35, 0, 1, 'whip') * seg(t, 4.85, 5.2, 1, 0, 'softInOut'), 0.025 * Math.sin(t * 7.7) * corre);
    corpo.scale.set(1 + 0.05 * bate, 1 - 0.1 * bate, 1 + 0.05 * bate);
    // almofadas: a goiaba voa na freada e volta na ré
    const solta = seg(t, M.freia + 0.06, 4.5, 0, 1, 'whip') * seg(t, 4.95, 6.3, 1, 0, 'softInOut'), pulo = Math.max(0, Math.sin(Math.min(1, Math.max(0, u)) * Math.PI)) * (voa ? 1 : 0);
    goiaba.position.set(1.12 + 0.3 * solta, 1.5 + 0.5 * pulo + 0.95 * solta, 0.1 + 1.7 * solta); goiaba.rotation.set(-0.25 + 2.2 * solta, -0.2, 0.25 + 1.2 * solta + 0.5 * pulo);
    listra.position.set(-1.12 - 0.15 * solta, 1.5 + 0.35 * pulo + 0.5 * solta, 0.02 + 0.9 * solta); listra.rotation.set(-0.25 - 1.1 * solta, 0.15, -0.2 - 0.4 * pulo);
    abajur.position.set(-2.5, 0, -0.55); abajur.rotation.set(joga * 0.75, 0, 0.07 * Math.sin(t * 6) * corre + 0.12 * mola(t, M.pousa, 0.8));
    // gato no encosto do braço
    const susto = rua ? Math.max(corre, freada) : 0; gato.g.position.set(1.72, 1.34 + 0.45 * pulo, 0.05 + 0.32 * freada); gato.g.rotation.set(joga * 0.5, rua ? 0 : -0.35, 0); gato.g.scale.set(1.15, 1.15 * (1 - 0.16 * susto), 1.15);
    gato.cab.rotation.set(-0.1 * susto + 0.05 * Math.sin(t * 1.4), rua ? 0 : -0.3 + 0.4 * Math.sin(t * 0.9), 0); gato.cauda.rotation.set(-1.1 * corre * (t < M.freia ? 1 : -0.4), 0, 0.45 * Math.sin(t * (2 + 8 * susto)));
    gato.olhos.forEach((o) => o.scale.setScalar(1 + 0.45 * susto)); 
    // tapete vai junto
    const a = tg.attributes.position, arr = a.array as Float32Array, lado = v >= 0 ? 1 : -1;
    for (let i = 0; i < a.count; i++) {
      const bx = base[i * 3], bz = base[i * 3 + 2], atras = Math.max(0, (-bz * lado + 0.6) / 2.4), wz = z + 0.75 + bz * (1 + 0.12 * corre);
      arr[i * 3] = bx; arr[i * 3 + 2] = wz; arr[i * 3 + 1] = Math.max(chao(wz), chao(wz - 0.3), chao(wz + 0.3)) + 0.05 + (y - chao(z)) * 0.8 + corre * (0.1 + atras * (0.28 + 0.2 * Math.sin(bz * 3.2 + t * 32 * lado)) + 0.05 * Math.sin(bx * 4 + t * 21));
    }
    a.needsUpdate = true; tg.computeVertexNormals();

    // ---- corpo da pessoa ----
    const ar = 0.012 * Math.sin(t * 2.2), quica = 0.34 * pulo + 0.32 * Math.max(0, Math.sin(Math.min(1, Math.max(0, (t - M.pousa) / 0.34)) * Math.PI));
    const pega = seg(t, M.joga + 0.1, M.pega - 0.02, 0, 1, 'softInOut'), abraca = seg(t, M.pega, M.pega + 0.25, 0, 1, 'popOver');
    const q = V(0, 1.24 + quica, 0.02 + 0.2 * freada), inc = -0.16 + joga + 0.1 * pega - 0.04 * abraca + 0.05 * mola(t, M.pega);
    tronco.position.copy(q); tronco.rotation.set(inc, 0, 0.03 * Math.sin(t * 1.6)); tronco.scale.y = 1 + ar;
    const naT = (x: number, h: number, zz: number) => V(x, h, zz).applyEuler(tronco.rotation).add(q);
    const noCel = naJanela(t, 7.0, M.corteFarmacia + 0.2, 0.35, 0.1), chama = naJanela(t, fala('Precisou') - 0.12, M.corteFinal - 0.02, 0.24, 0.02), joia = seg(t, M.logo - 0.1, M.logo + 0.16, 0, 1, 'popOver');
    cab.position.copy(naT(0, 1.46 + ar, 0.03)); const festa = t > M.pega ? Math.sin((t - M.pega) * 5.2) : 0;
    cab.rotation.set(inc * 0.35 + 0.42 * noCel + 0.08 * chama - 0.12 * pega * (1 - abraca), 0.12 * Math.sin(t * 1.1) * (1 - corre) + 0.35 * pega * (1 - abraca), 0.06 * Math.sin(t * 1.7) + 0.09 * festa * (t < 16.4 || t > 17.4 ? 1 : 0.3));
    coque.rotation.set(-joga * 0.9 + 0.3 * bate, 0, 0.2 * Math.sin(t * 13) * corre);
    const boca = t < M.freia ? 1 : t < M.pousa - 0.1 ? 2 : t < 6.62 ? 2 : t < 7.5 ? 1 : t < M.joga ? 0 : 1;
    rosto.por(t, boca as 0 | 1 | 2, t < M.freia ? 0.35 + 0.65 * pulo : t < 6.6 ? 1 : pega * (1 - abraca) * 0.6, (t > 6.72 && t < 7.4) || (t > M.pega + 0.05 && t < 16.4) || (t > M.assina + 0.5 && t % 2.2 < 0.7), 0.6 * pega * (1 - abraca), noCel);
    // braços
    const oE = naT(-0.36, 0.8, 0), oD = naT(0.36, 0.8, 0), abana = Math.sin(t * 17) * 0.06 * corre;
    const segura = V(-1.42, 1.42, 0.62), aponta = naT(0.62, 1.02, 0.95).add(V(0, abana, 0)), altoE = naT(-0.85, 1.72 + abana, 0.15), altoD = naT(0.85, 1.72 - abana, 0.15);
    let hE = segura.clone(), hD = aponta.clone();
    hE.lerp(altoE, pulo).lerp(naT(-0.55, 0.75 + abana, 1.0), Math.max(freada, re)); hD.lerp(altoD, pulo).lerp(naT(0.55, 0.75 - abana, 1.0), Math.max(freada, re));
    const desc = seg(t, M.pousa - 0.1, M.pousa + 0.3, 0, 1, 'softInOut'); hE.lerp(V(-0.52, 1.3, 0.55), desc); hD.lerp(V(0.52, 1.3, 0.55), desc);
    const pov = t >= M.corteCelular && t < M.corteFarmacia, celL = pov ? CEL.p.clone().sub(V(0, 0, CASA_Z)) : V(0.1, 1.86, 0.98), toque = [M.envia, M.abreConversa].reduce((s, k) => s + naJanela(t, k - 0.12, k + 0.03, 0.1, 0.12), 0);
    const dy = pov ? -0.33 : -0.22; hD.lerp(celL.clone().add(V(0.22, dy - 0.02 + 0.03 * toque, -0.05)), noCel); hE.lerp(celL.clone().add(V(-0.22, dy, -0.05)), noCel);
    hE.lerp(V(-0.5, 1.95, 0.85), pega); hD.lerp(V(0.5, 1.95, 0.85), pega); hE.lerp(V(-0.62, 1.66, 0.74), abraca); hD.lerp(V(0.62, 1.66, 0.74), abraca);
    const celPos = V(0.78, 2.32 + 0.03 * Math.sin(t * 9), 0.72); hD.lerp(celPos.clone().add(V(0.0, -0.36, -0.03)), chama);
    const jp = V(0.86, 2.18 + 0.05 * Math.sin((t - M.logo) * 6) * Math.exp(-(t - M.logo) * 1.2), 0.7); hD.lerp(jp, joia);
    bE.por(oE, dobra(oE, hE, 0.5, 0.52, V(-0.8, -1, -0.1)), hE, pov ? 0.6 : 1); bD.por(oD, dobra(oD, hD, 0.5, 0.52, V(0.8, -1, -0.1)), hD, pov ? 0.6 : 1);
    mD.joinha(joia, pov ? 0.66 : 1); mE.joinha(0, pov ? 0.66 : 1); mD.g.rotation.set(0, -0.35 * joia, 0);
    // pernas: esticam para a frente na corrida
    const chuta = Math.min(1, corre * (t < M.freia ? 1 : 0) + 0.8 * re + pulo * 0.4), bal = Math.sin(t * 19) * 0.07 * corre;
    for (const [l, f, s] of [[lE, fE, -1], [lD, fD, 1]] as const) {
      const h = V(s * 0.2, q.y + 0.02, q.z + 0.1), pes = V(s * 0.27, 0.32, 1.12).lerp(V(s * 0.36, 1.38 + s * bal + 0.25 * pulo, 1.52), chuta).lerp(V(s * 0.36, 0.55, 1.5), freada * 0.8); if (!rua) pes.y += 0.05 * Math.max(0, Math.sin(t * 5 + s)) * abraca * (t < 16.4 ? 1 : 0);
      l.por(h, dobra(h, pes, 0.76, 0.82, V(s * 0.12, 1, 0.5)), pes); f.rotation.set(-0.95 * chuta - 0.3 * freada, s * 0.12, 0);
    }
    cab.visible = !pov; cel.visible = noCel > 0.02 || chama > 0.02;
    if (chama > 0.02) {cel.position.copy(celPos); cel.rotation.set(-0.08, -0.22, -0.06);} else {cel.position.copy(celL); cel.rotation.set(pov ? CEL.rx : -0.8, Math.PI, 0, 'YXZ');}
  }};
};
export type {P3}; void mat;
