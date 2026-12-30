import * as THREE from 'three';
import {seg} from '../lib/tempo';
import {LARGURA, LETRAS} from '../marca/letras';
import {SVGLoader} from 'three/examples/jsm/loaders/SVGLoader.js';
import {M} from '../tempos';
import {mat, matVertice, texAsfalto, texGrama, texTabua, TINTA} from './materiais';
import {Massa} from './pecas-base';
import {casaVaranda, casinha, Esquema, igreja, janela, lojinha, predinho} from './pecas-casinhas';
import {araucaria, arbusto, arvore, carrinho, canteiro, goiabeira, nuvem, poste, tufo} from './pecas-natureza';
import {acaso, bola, caixa, extrudar, malha, rolo, tubo, V} from './pecas-objetos';
import {chao, LETREIRO_Z, mola} from './percurso';

const RUA = 3.6, FIM = 106;
const ESQ: Esquema[] = [
  {parede: '#F6DDB6', telhado: '#C4573E', telha: '#D46A4C', porta: '#3E6E8E', detalhe: '#D9B98A', vaso: '#E8505B'}, {parede: '#CFE0EE', telhado: '#A84B3C', telha: '#BC5D48', porta: '#D98C2B', detalhe: '#9DB8CF', vaso: '#F2B441'},
  {parede: '#F7EBDD', telhado: '#8C4A3A', telha: '#A25A45', porta: '#4C8A5B', detalhe: '#D6C2A6', vaso: '#E46A8D'}, {parede: '#F2C6A8', telhado: '#7A4B40', telha: '#91594A', porta: '#2F4C7C', detalhe: '#D39F7F', vaso: '#F4D35E'}, {parede: '#DCE8C6', telhado: '#B8553F', telha: '#CB674D', porta: '#8A4B32', detalhe: '#B4C795', vaso: '#EE6352'}];
const inst = (geo: THREE.BufferGeometry, l: [number, number, number, number?][], g: THREE.Group, solo = true) => {
  const m = new THREE.InstancedMesh(geo, matVertice(), l.length), o = new THREE.Object3D(); m.castShadow = m.receiveShadow = true; m.frustumCulled = false;
  l.forEach(([x, z, ry, s = 1], i) => {o.position.set(x, solo ? chaoLado(x, z) : 0, z); o.rotation.y = ry; o.scale.setScalar(s); o.updateMatrix(); m.setMatrixAt(i, o.matrix);}); g.add(m); return m;
};
/** Fora da rua o terreno sobe de leve para o horizonte. */
const chaoLado = (x: number, z: number) => chao(z) * (Math.abs(x) < 7 ? 1 : 0) + Math.max(0, Math.abs(x) - 16) * 0.1;

export const criarRua = () => {
  const g = new THREE.Group();
  const faixa = (x0: number, x1: number, y: number, m: THREE.Material, nz = 160) => {
    const p = new THREE.PlaneGeometry(x1 - x0, FIM - 0.6, 1, nz); p.rotateX(-Math.PI / 2); p.translate((x0 + x1) / 2, 0, (FIM + 0.6) / 2); const a = p.attributes.position; for (let i = 0; i < a.count; i++) a.setY(i, chao(a.getZ(i)) + y); p.computeVertexNormals(); const me = new THREE.Mesh(p, m); me.receiveShadow = true; g.add(me);
  };
  const grama = new THREE.PlaneGeometry(300, 420, 60, 60); grama.rotateX(-Math.PI / 2); const ga = grama.attributes.position; for (let i = 0; i < ga.count; i++) {const x = ga.getX(i), z = ga.getZ(i); ga.setY(i, -0.02 + Math.max(0, Math.abs(x) - 16) * 0.1 + 1.6 * Math.max(0, Math.min(1, (Math.abs(x) - 30) / 30)) * Math.sin(x * 0.07 + z * 0.045));} grama.computeVertexNormals();
  const gm = new THREE.Mesh(grama, new THREE.MeshStandardMaterial({map: texGrama(), roughness: 1})); gm.receiveShadow = true; gm.position.z = 40; g.add(gm);
  const asf = texAsfalto(); faixa(-RUA, RUA, 0.02, new THREE.MeshStandardMaterial({map: asf, roughness: 0.94}));
  const cal = new THREE.MeshStandardMaterial({color: '#DCD3C2', roughness: 0.95});
  for (const l of [-1, 1]) {faixa(l > 0 ? RUA + 0.25 : -RUA - 2.3, l > 0 ? RUA + 2.3 : -RUA - 0.25, 0.16, cal); faixa(l > 0 ? RUA : -RUA - 0.28, l > 0 ? RUA + 0.28 : -RUA, 0.18, new THREE.MeshStandardMaterial({color: '#F4EEE2', roughness: 0.9}));}
  // faixa central tracejada; na lombada, zebrado amarelo
  const tr = new THREE.InstancedMesh(new THREE.BoxGeometry(0.16, 0.02, 1.6), mat('#F6F2E8', 0.8), 24), o = new THREE.Object3D(); let k = 0; for (let z = 7; z < 100; z += 4) if (Math.abs(z - 52) > 6) {o.position.set(0, 0.035, z); o.updateMatrix(); tr.setMatrixAt(k++, o.matrix);} tr.count = k; tr.receiveShadow = true; g.add(tr);
  for (let i = 0; i < 9; i++) {const x = -3.2 + i * 0.8, p = new THREE.PlaneGeometry(0.42, 6.4, 1, 14); p.rotateX(-Math.PI / 2); p.translate(x, 0, 52); const a = p.attributes.position; for (let j = 0; j < a.count; j++) {a.setX(j, a.getX(j) + (a.getZ(j) - 52) * 0.08); a.setY(j, chao(a.getZ(j)) + 0.035);} p.computeVertexNormals(); const m = new THREE.Mesh(p, mat('#F7C92B', 0.8)); m.receiveShadow = true; g.add(m);}
  // casas dos dois lados, viradas para a rua
  const tipos = [casinha, casaVaranda, lojinha, casinha, predinho]; const l: [number, number][] = [[-9, 14], [9, 13], [-9.2, 21], [9.4, 21], [-9, 28.5], [9, 29], [-9.4, 36], [9.2, 37], [-9, 44], [9, 45], [-9.4, 60], [9.2, 61], [-9, 68], [9, 69], [-9.2, 76], [9.4, 77], [-9, 84.5], [9, 85], [-9.4, 92]];
  l.forEach(([x, z], i) => {const m = new THREE.Mesh(tipos[(i * 3 + (i >> 1)) % 5](ESQ[(i * 2 + (i >> 2)) % 5]), matVertice()); m.castShadow = m.receiveShadow = true; m.position.set(x, chaoLado(x, z), z); m.rotation.y = (x > 0 ? -1 : 1) * Math.PI / 2; m.scale.setScalar(1.12); g.add(m);});
  const ig = new THREE.Mesh(igreja(), matVertice()); ig.castShadow = true; ig.position.set(-24, 0.8, 52); ig.rotation.y = Math.PI / 2 - 0.3; ig.scale.setScalar(1.25); g.add(ig);
  const L = (n: number, f: (i: number) => [number, number, number, number?]) => Array.from({length: n}, (_, i) => f(i)), lado = (i: number) => (i % 2 ? 1 : -1);
  inst(goiabeira(), L(22, (i) => [lado(i) * (12.8 + 3 * acaso(i, 1)), 4 + i * 4.4, acaso(i, 2) * 6, 0.9 + 0.5 * acaso(i, 3)]), g); inst(arvore('#5F9A45', '#77B154'), L(26, (i) => [lado(i) * (19 + 16 * acaso(i, 4)), -30 + i * 6, acaso(i, 5) * 6, 1.3 + 0.8 * acaso(i, 6)]), g);
  inst(araucaria(), L(16, (i) => [lado(i) * (24 + 20 * acaso(i, 7)), -40 + i * 10, 0, 2 + acaso(i, 8)]), g); inst(poste(), L(12, (i) => [lado(i) * 4.3, 11 + i * 7.6, 0, 1.15]), g);
  inst(arbusto('#F3C04A'), L(20, (i) => [lado(i) * 6.7, 10.5 + i * 4.4, acaso(i) * 6, 0.8]), g); inst(canteiro('#E8505B'), L(8, (i) => [lado(i) * 6.6, 17 + i * 9.7, Math.PI / 2]), g); inst(tufo(), L(260, (i) => [lado(i) * (6.3 + 12 * acaso(i, 9) ** 1.5), 2 + 100 * acaso(i, 10), acaso(i) * 6, 0.6 + 0.8 * acaso(i, 11)]), g);
  [['#D9503F', -2.75, 34], ['#4F8FBF', -2.75, 43], ['#F0F0EA', -2.75, 66], ['#E3A52F', -2.75, 82]].forEach(([c, x, z]) => {const m = new THREE.Mesh(carrinho(c as string), matVertice()); m.castShadow = true; m.position.set(x as number, 0.02, z as number); m.rotation.y = Math.PI / 2; m.scale.setScalar(1.05); g.add(m);});
  // morros e nuvens
  for (let i = 0; i < 12; i++) g.add(bola(26 + 12 * acaso(i, 1), i % 2 ? '#8DB868' : '#7BAA62', [(i % 2 ? 1 : -1) * (30 + 26 * acaso(i, 2)), -13, i < 6 ? -80 - 10 * i : 150 + 10 * (i - 6)], [1.5, 0.8, 1]));
  g.add(bola(40, '#86B26A', [6, -26, 190], [2, 0.9, 1]), bola(44, '#86B26A', [-8, -28, -110], [2, 0.9, 1]));
  const nv = new THREE.InstancedMesh(nuvem(), new THREE.MeshStandardMaterial({color: '#fff', emissive: '#FFF4E4', emissiveIntensity: 0.45, roughness: 1}), 16); for (let i = 0; i < 16; i++) {o.position.set((acaso(i, 1) - 0.5) * 130, 26 + 16 * acaso(i, 2), i < 8 ? -90 - 20 * acaso(i, 3) : 170 + 20 * acaso(i, 3)); o.scale.setScalar(2.6 + 2.4 * acaso(i, 4)); o.updateMatrix(); nv.setMatrixAt(i, o.matrix);} g.add(nv);
  return g;
};

/** CARLÓPOLIS! de pé na rua: brota, e o sofá atravessa. */
export const criarLetreiro = () => {
  const g = new THREE.Group(), E = 5.5 / LARGURA, frente = new THREE.MeshStandardMaterial({color: '#FFE02E', roughness: 0.45, emissive: '#FFC400', emissiveIntensity: 0.18}), lado = mat('#2F4488', 0.5);
  const ls = LETRAS.map((l, i) => {
    const d = new SVGLoader().parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${l.d}"/></svg>`), sh = d.paths.flatMap((p) => SVGLoader.createShapes(p)), ge = new THREE.ExtrudeGeometry(sh, {depth: 330, bevelEnabled: true, bevelSize: 14, bevelThickness: 20, bevelSegments: 3, curveSegments: 14}); ge.translate(-l.w / 2, 0, -165);
    const m = new THREE.Mesh(ge, [frente, lado]); m.castShadow = m.receiveShadow = true; const p = new THREE.Group(); m.scale.set(E, E * 1.7, E); p.add(m); g.add(p); return {p, x: (l.x + l.w / 2 - LARGURA / 2) * E, i};
  });
  return {g, atualizar(t: number) {
    g.visible = t < 2.3; ls.forEach(({p, x, i}) => {
      const k = seg(t, 0.32 + i * 0.035, 0.7 + i * 0.035, 0, 1, 'popOver'), u = Math.max(0, t - M.bate + 0.05), s = acaso(i, 1) - 0.5; p.scale.set(1, Math.max(0.001, k), 1);
      p.position.set(x * (1 + 1.6 * u) + s * 4 * u, 0.05 + (6 + 5 * acaso(i, 2)) * u - 11 * u * u, LETREIRO_Z + (17 + 9 * acaso(i, 3)) * u); if (u > 0) p.position.y = Math.max(p.position.y, 0.1); p.rotation.set((3 + 5 * acaso(i, 4)) * u, s * 7 * u, s * 9 * u);
    });
  }};
};

/** Casa de boneca: a fachada inteira são duas folhas que abrem para a rua. */
export const criarCasa = () => {
  const g = new THREE.Group(), H = 9.9, W = 8.6, F = -6, parede = new THREE.MeshStandardMaterial({color: '#5169AE', roughness: 0.9}), lat = new THREE.MeshStandardMaterial({color: '#6179BC', roughness: 0.9}), branco = '#FBF7EE';
  const pl = (w: number, h: number, m: THREE.Material, p: [number, number, number], ry = 0) => {const me = malha(new THREE.PlaneGeometry(w, h), m, p, [0, ry, 0]); g.add(me);};
  const fora = new Massa(); fora.caixa(W + 0.7, H + 0.1, 0.3, '#F6E7CC', 0, 0, F - 0.2, {r: 0.05}); for (const l of [-1, 1]) fora.caixa(0.32, H + 0.1, 6.4, '#F6E7CC', l * (W / 2 + 0.17), 0, -2.9, {r: 0.05}); fora.caixa(W + 1.1, 0.36, 7, '#E9D3AE', 0, H, -2.9, {r: 0.1});
  fora.em(0, 0, -2.9, 0, () => {const e = ESQ[0]; for (const l of [-1, 1]) for (let i = 0; i < 9; i++) {const s = (i + 0.5) * 0.66, a = 0.62; fora.caixa(0.82, 0.26, 7.6, i % 2 ? e.telha : e.telhado, l * Math.cos(a) * s, H + 3.5 - Math.sin(a) * s, 0, {rz: -l * (a - 0.09), r: 0.1});} fora.placa('oit', () => {const s = new THREE.Shape(); s.moveTo(-4.7, 0); s.lineTo(4.7, 0); s.lineTo(0, 3.35); s.closePath(); return s;}, 6.9, '#F6E7CC', 0, H + 0.2, 0, {r: 0.08});});
  fora.cil(0.85, 0.85, 0.3, branco, 0, H + 1.45, 0.5, {rx: Math.PI / 2}); fora.cil(0.64, 0.64, 0.3, TINTA.vidro, 0, H + 1.45, 0.58, {rx: Math.PI / 2}); g.add(fora.malha());
  const tabua = new THREE.MeshStandardMaterial({map: texTabua(), roughness: 0.62}), piso = malha(new THREE.BoxGeometry(W + 0.6, 0.2, 7), tabua, [0, -0.085, -2.7]); g.add(piso);
  pl(W, H, parede, [0, H / 2, F]); pl(6.4, H, lat, [-W / 2, H / 2, -2.9], Math.PI / 2); pl(6.4, H, lat, [W / 2, H / 2, -2.9], -Math.PI / 2);
  // lambri branco, rodapé
  const lam = new Massa(); for (let i = 0; i < 14; i++) lam.caixa(0.56, 1.25, 0.05, branco, -W / 2 + 0.32 + i * 0.613, 0.1, F + 0.05, {r: 0.02}); lam.caixa(W, 0.12, 0.13, branco, 0, 1.36, F + 0.07, {r: 0.04}); lam.caixa(W, 0.22, 0.1, branco, 0, 0.02, F + 0.08, {r: 0.03});
  for (const l of [-1, 1]) {lam.caixa(0.1, 1.38, 6.2, branco, l * (W / 2 - 0.03), 0, -2.9, {r: 0.03}); lam.em(l * (W / 2 - 0.02), 0, -2.6, -l * Math.PI / 2, () => janela(lam, 0, 3.6, 0, 1.7, 2.1, branco));} g.add(lam.malha());
  // estante, planta, quadro
  for (const y of [2.7, 3.6]) {g.add(caixa(1.7, 0.09, 0.42, 0.03, '#B9794A', [3.05, y, F + 0.25])); for (let i = 0; i < 6; i++) g.add(caixa(0.14, 0.42 + 0.14 * acaso(i, y), 0.28, 0.02, ['#D9363C', '#F7C92B', '#F3EBDC', '#7FA36B', '#F2A541', '#E9E2D2'][i], [2.42 + i * 0.17, y + 0.28 + 0.07 * acaso(i, y), F + 0.25], [0, 0, i === 5 ? -0.16 : 0]));} g.add(bola(0.2, '#F4A6AE', [3.68, 2.92, F + 0.28]));
  const vaso = new THREE.Group(); vaso.add(rolo(0.42, 0.3, 0.7, '#F3EBDC', [0, 0.35, 0])); for (let i = 0; i < 13; i++) {const a = i * 2.4, r = 0.35 + 0.5 * acaso(i, 1), h = 1.5 + 1.3 * acaso(i, 2), f = bola(0.3, i % 2 ? '#4F8F45' : '#6BA955', [Math.cos(a) * r, h, Math.sin(a) * r * 0.7], [0.62, 1.3, 0.2]); f.rotation.set(0.4 * Math.sin(a), -a, -0.7 * Math.cos(a)); vaso.add(f, tubo([[0, 0.6, 0], [Math.cos(a) * r * 0.4, h * 0.7, Math.sin(a) * r * 0.3], [Math.cos(a) * r, h, Math.sin(a) * r * 0.7]], 0.022, '#5C8A42'));} vaso.position.set(-3.5, 0.02, -5.0); g.add(vaso);
  const mesa = new THREE.Group(); mesa.add(rolo(0.5, 0.5, 0.07, '#B9794A', [0, 0.98, 0]), rolo(0.05, 0.05, 0.95, '#8A5632', [0, 0.5, 0]), rolo(0.3, 0.34, 0.06, '#8A5632', [0, 0.05, 0]), rolo(0.13, 0.11, 0.24, TINTA.vermelho, [0.1, 1.13, 0.05]), bola(0.13, '#B8CF55', [-0.18, 1.13, 0.1])); mesa.position.set(-3.55, 0.02, -1.9); g.add(mesa);
  // folhas da fachada: inteiras por fora, abertas de par em par
  const folhas = [-1, 1].map((l) => {
    const p = new THREE.Group(), m = new Massa(), w = W / 2 + 0.1; m.caixa(w, H, 0.24, '#F6E7CC', -l * w / 2, 0, 0, {r: 0.06}); m.caixa(w + 0.05, 0.5, 0.32, '#D9B98A', -l * w / 2, 0, 0, {r: 0.05});
    for (const z of [1, -1]) m.em(0, 0, z * 0.12, z > 0 ? 0 : Math.PI, () => {const X = -l * w / 2 * z; janela(m, X, 6.9, 0, 1.6, 1.9, branco, {veneziana: '#4C8A5B'}); janela(m, X, 3.2, 0, 1.6, 1.9, branco, {veneziana: '#4C8A5B', floreira: z > 0 ? '#E8505B' : undefined});});
    p.add(m.malha()); p.position.set(l * (W / 2 + 0.3), 0, 0.45); g.add(p); return {p, l};
  });
  const luz = new THREE.PointLight('#FFD9A0', 26, 11, 1.8); luz.position.set(-2.2, 3.4, -2.2); g.add(luz); const luz2 = new THREE.PointLight('#FFF1DC', 40, 16, 1.7); luz2.position.set(0.5, 6.8, -0.8); g.add(luz2);
  // jardim da frente e capacho
  const j = new Massa(); for (const l of [-1, 1]) for (let i = 0; i < 4; i++) {m0(j, l * (4.7 + i * 0.95), 1.6 + 0.2 * (i % 2));} j.caixa(3.2, 0.08, 1.0, '#B9794A', 0, 0.03, 1.25, {r: 0.03}); g.add(j.malha());
  return {g, atualizar(t: number) {const a = seg(t, -0.12, 0.42, 0.25, 1, 'popOver') + 0.03 * mola(t, M.pousa, 0.6); folhas.forEach(({p, l}) => {p.rotation.y = l * 2.72 * a;});}};
};
const m0 = (m: Massa, x: number, z: number) => {m.bola(0.42, TINTA.folha, x, 0.32, z); m.bola(0.13, '#E8505B', x - 0.15, 0.68, z + 0.2, {det: 7}); m.bola(0.13, '#FBF7EE', x + 0.2, 0.6, z + 0.25, {det: 7});};

/** Farmácia: letreiro branco comprido, pilares, vidro e salão claro com prateleiras. Sem toldo (regra do usuário). */
export const criarFarmacia = (logo: THREE.Material, selo: THREE.Material, prop: number) => {
  const g = new THREE.Group(), W = 15, H = 4.1, D = 7, m = new Massa(), az = '#3E57A6';
  m.caixa(W, 0.18, D, '#EDEBE6', 0, 0, -D / 2, {r: 0.02}); m.caixa(W, 6.6, 0.25, '#F5F3EE', 0, 0, -D, {r: 0.02}); for (const l of [-1, 1]) m.caixa(0.3, 6.6, D, '#F5F3EE', l * W / 2, 0, -D / 2, {r: 0.02}); m.caixa(W, 0.25, D, '#F5F3EE', 0, H + 0.1, -D / 2, {r: 0.02});
  m.caixa(W + 0.5, 3.0, 0.7, '#FBFAF7', 0, H, 0.05, {r: 0.08}); m.caixa(W + 0.6, 0.2, 0.8, az, 0, H - 0.04, 0.07, {r: 0.05}); m.caixa(W + 0.6, 0.2, 0.8, '#DB2B32', 0, H + 2.95, 0.07, {r: 0.05});
  for (const x of [-7.3, -3.0, 3.0, 7.3]) {m.caixa(0.55, H, 0.55, '#FBFAF7', x, 0, 0.05, {r: 0.04}); m.caixa(0.6, 0.9, 0.6, az, x, 0, 0.05, {r: 0.04});}
  for (const x of [-5.15, 5.15]) m.caixa(3.8, 0.5, 0.2, '#DADDE4', x, 0, 0, {r: 0.03}); for (const x of [-6.2, -4.1, 4.1, 6.2]) m.caixa(0.07, H, 0.1, '#C5CAD4', x, 0, 0, {r: 0.02});
  // prateleiras com caixinhas sem marca
  const C = ['#4D7FC4', '#E8505B', '#F7C92B', '#FFFFFF', '#5DB08A', '#F29A4A', '#B98AC9']; for (let p = 0; p < 5; p++) {const y = 0.5 + p * 0.72; m.caixa(W - 1, 0.07, 0.6, '#FFFFFF', 0, y, -D + 0.5, {r: 0.02, s: 1}); for (let i = 0; i < 46; i++) if (acaso(i, p) > 0.08) m.caixa(0.22, 0.3 + 0.24 * acaso(i, p + 9), 0.26, C[((i / 3) | 0) * 3 % 7 + (acaso(i, p + 20) > 0.8 ? 0 : 0)], -6.7 + i * 0.297, y + 0.07, -D + 0.55, {r: 0.02, s: 1});}
  for (const x of [-4.6, 4.6]) {m.caixa(3, 1.15, 0.9, '#FFFFFF', x, 0.1, -3.2, {r: 0.06}); m.caixa(3.1, 0.1, 1, az, x, 1.25, -3.2, {r: 0.04}); for (let i = 0; i < 9; i++) m.caixa(0.24, 0.4, 0.24, C[i % 7], x - 1.2 + i * 0.3, 1.35, -3.2, {r: 0.03, s: 1});}
  const corpo = m.malha(0, 0); (corpo as THREE.Mesh).material = new THREE.MeshStandardMaterial({vertexColors: true, roughness: 0.55}); g.add(corpo);
  const vid = new THREE.MeshPhysicalMaterial({color: '#DDEBF5', roughness: 0.05, transparent: true, opacity: 0.16}); for (const x of [-5.15, 5.15]) {const v = malha(new THREE.PlaneGeometry(3.8, H - 0.5), vid, [x, H / 2 + 0.25, 0.04]); v.castShadow = false; g.add(v);}
  const h = 2.78, l = malha(new THREE.PlaneGeometry(h * prop, h), logo, [0, H + 1.5, 0.42]); l.castShadow = false; g.add(l); void selo;
  const luz = new THREE.PointLight('#FFFFFF', 60, 16, 1.5); luz.position.set(0, 3.4, -2.6); g.add(luz); const calc = malha(new THREE.BoxGeometry(24, 0.16, 7), new THREE.MeshStandardMaterial({color: '#DCD3C2', roughness: 0.95}), [0, 0.06, 1.4]); g.add(calc);
  g.position.set(0, 0, 108); g.rotation.y = Math.PI; return g;
};
void extrudar; void V;
