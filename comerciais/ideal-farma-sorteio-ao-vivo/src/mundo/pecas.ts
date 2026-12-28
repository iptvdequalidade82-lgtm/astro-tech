import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {seg} from '../lib/tempo';
import {COR, CROMO, ale, caixa, luzPura, malha, mat, sombra, type Modulo} from './base';
import type {Texturas} from './texturas';

const {PI, sin, cos, abs, max, min, floor} = Math;
export const cil = (r1: number, r2: number, h: number, m: THREE.Material, x = 0, y = 0, z = 0, n = 24) => malha(new THREE.CylinderGeometry(r1, r2, h, n), m, x, y, z);
export const tubo = (a: number[], b: number[], r: number, m: THREE.Material, r2 = r) => {
  const A = new THREE.Vector3(a[0], a[1], a[2]), B = new THREE.Vector3(b[0], b[1], b[2]);
  const o = malha(new THREE.CylinderGeometry(r2, r, A.distanceTo(B), 14), m);
  o.position.copy(A).add(B).multiplyScalar(0.5); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize()); return o;
};
export const placaTex = (t: THREE.Texture, w: number, h: number, transp = true) => malha(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({map: t, transparent: transp, side: THREE.DoubleSide}));

/** Moto do prêmio em 3D, traçada sobre a foto de perfil (px da foto -> m). Frente = +x, rodas no chão. */
export const criarMoto = () => {
  const E = 0.0025, g = new THREE.Group(), corpo = new THREE.Group(); g.add(corpo);
  const X = (x: number) => (x - 705) * E, Y = (y: number) => (1140 - y) * E;
  const cz = mat('#B4B9C6', 0.24), cz2 = mat('#9BA1B0', 0.3), banco = mat('#8A90A0', 0.45), pt = mat('#1D2026', 0.42), pn = mat('#17181C', 0.75), vm = mat('#E0201F', 0.3), lj = mat('#FF9A1F', 0.3);
  const ext = (pts: number[][], larg: number, m: THREE.Material, b = 0.05, curva = true) => {
    const v = pts.map(([x, y]) => new THREE.Vector2(X(x), Y(y))), sh = new THREE.Shape();
    if (curva) { const n = v.length; const meio = (i: number) => v[i % n].clone().add(v[(i + 1) % n]).multiplyScalar(0.5); const p0 = meio(n - 1); sh.moveTo(p0.x, p0.y); for (let i = 0; i < n; i++) { const q = meio(i); const a = v[i]; const d0 = meio(i + n - 1), k = 0.62; // canto arredondado
      const e1 = a.clone().lerp(d0, 1 - k), e2 = a.clone().lerp(q, 1 - k); sh.lineTo(e1.x, e1.y); sh.quadraticCurveTo(a.x, a.y, e2.x, e2.y); sh.lineTo(q.x, q.y); } }
    else { v.forEach((p, i) => (i ? sh.lineTo(p.x, p.y) : sh.moveTo(p.x, p.y))); }
    const o = malha(new THREE.ExtrudeGeometry(sh, {depth: larg - 2 * b, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: 5, curveSegments: 8}), m, 0, 0, -(larg - 2 * b) / 2); corpo.add(o); return o;
  };
  // traseira, assoalho e escudo frontal
  ext([[96, 588], [300, 596], [606, 636], [622, 742], [600, 800], [640, 910], [640, 1002], [430, 985], [372, 868], [300, 780], [205, 655]], 0.72, cz, 0.12);
  ext([[600, 900], [950, 900], [1040, 940], [980, 1004], [600, 1002]], 0.8, cz2, 0.06);
  ext([[905, 432], [1000, 386], [1066, 470], [1182, 640], [1202, 716], [1112, 762], [1082, 868], [1012, 968], [900, 990], [886, 900], [940, 850], [974, 690], [950, 560]], 0.86, cz, 0.16);
  ext([[226, 640], [300, 606], [604, 646], [614, 742], [440, 840], [392, 840]], 0.75, cz2, 0.05); // vinco lateral
  ext([[104, 576], [120, 502], [330, 508], [530, 524], [588, 560], [608, 626], [330, 604]], 0.66, banco, 0.1);
  // encosto, lanterna, farol, emblema
  corpo.add(caixa(0.16, 0.24, 0.46, 0.07, banco, X(82), Y(398), 0)); for (const s of [-1, 1]) corpo.add(tubo([X(76), Y(445), s * 0.09], [X(82), Y(552), s * 0.09], 0.022, CROMO()), tubo([X(82), Y(552), s * 0.2], [X(232), Y(590), s * 0.36], 0.024, CROMO()));
  corpo.add(caixa(0.07, 0.12, 0.5, 0.03, vm, X(90), Y(600), 0));
  const luz = new THREE.MeshBasicMaterial({color: '#fff'}); const farol = caixa(0.1, 0.13, 0.72, 0.05, luz, X(1182), Y(676), 0); farol.rotation.z = 0.32; corpo.add(caixa(0.12, 0.2, 0.78, 0.06, pt, X(1172), Y(672), 0), farol);
  const em = cil(0.085, 0.085, 0.05, mat('#F2542D', 0.25), X(1046), Y(478), 0); em.rotation.z = -PI / 2 + 0.62; corpo.add(em);
  // rodas
  const roda = (x: number, y: number) => {
    const r = new THREE.Group(); r.position.set(X(x), Y(y), 0); const pneu = malha(new THREE.TorusGeometry(0.312, 0.088, 14, 40), pn); pneu.scale.z = 1.35; r.add(pneu, malha(new THREE.TorusGeometry(0.235, 0.03, 10, 36), pt));
    const c = cil(0.1, 0.1, 0.2, pt); c.rotation.x = PI / 2; r.add(c); for (let i = 0; i < 5; i++) { const a = (i / 5) * PI * 2; const b = caixa(0.055, 0.2, 0.07, 0.02, mat('#3A3F4B', 0.3), cos(a) * 0.16, sin(a) * 0.16, 0); b.rotation.z = a - PI / 2; r.add(b); } corpo.add(r); return r;
  };
  const rodas = [roda(196, 985), roda(1218, 985)];
  // para-lamas
  const para = (x: number, y: number, a0: number, a1: number, w: number) => { const sh = new THREE.Shape(); sh.absarc(X(x), Y(y), 0.5, a0, a1, false); sh.absarc(X(x), Y(y), 0.42, a1, a0, true); corpo.add(malha(new THREE.ExtrudeGeometry(sh, {depth: w, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.03, bevelSegments: 2, curveSegments: 20}), cz, 0, 0, -w / 2)); };
  para(196, 985, 0.62, 3.0, 0.26); para(1218, 985, 0.62, 3.3, 0.26);
  for (const s of [-1, 1]) {
    corpo.add(tubo([X(1126), Y(740), s * 0.17], [X(1176), Y(860), s * 0.17], 0.03, CROMO()), tubo([X(1170), Y(850), s * 0.17], [X(1236), Y(990), s * 0.17], 0.046, pt), tubo([X(1196), Y(908), s * 0.21], [X(1224), Y(968), s * 0.21], 0.024, lj));
    corpo.add(tubo([X(150), Y(992), s * 0.2], [X(400), Y(925), s * 0.24], 0.055, mat('#6D7280', 0.3)), tubo([X(300), Y(800), s * 0.26], [X(205), Y(955), s * 0.24], 0.02, CROMO()));
    for (let i = 0; i < 7; i++) { const k = 0.18 + i * 0.1, m = malha(new THREE.TorusGeometry(0.055, 0.019, 8, 16), vm, X(300 - 95 * k), Y(800 + 155 * k), s * (0.26 - 0.02 * k)); m.rotation.set(PI / 2, 0.52, 0); corpo.add(m); }
    // guidão, manopla, espelho
    corpo.add(tubo([X(905), Y(250), s * 0.1], [X(868), Y(212), s * 0.5], 0.026, pt), tubo([X(868), Y(212), s * 0.42], [X(858), Y(208), s * 0.66], 0.042, pn), tubo([X(876), Y(214), s * 0.4], [X(866), Y(90), s * 0.56], 0.016, pt));
    const e = malha(new THREE.SphereGeometry(0.14, 20, 14), pt, X(850), Y(58), s * 0.6); e.scale.set(0.35, 0.8, 1.15); corpo.add(e); const v = malha(new THREE.SphereGeometry(0.12, 18, 12), CROMO(), X(838), Y(58), s * 0.6); v.scale.set(0.2, 0.78, 1.1); corpo.add(v);
    corpo.add(tubo([X(545), Y(960), s * 0.4], [X(545), Y(960), s * 0.55], 0.05, pt));
  }
  corpo.add(tubo([X(945), Y(410), 0], [X(905), Y(240), 0], 0.06, pt), caixa(0.2, 0.09, 0.36, 0.04, pt, X(975), Y(325), 0));
  sombra(g); farol.castShadow = false;
  /** Pontos de assento e guidão, para quem pilota. */
  return {grupo: g, corpo, rodas, luz, raio: 0.4, assento: [X(470), Y(505)] as const, garupa: [X(225), Y(500)] as const, mao: [X(862), Y(212)] as const};
};

/** Boneco do logo: corpo liso e cabeça de bola. Base em y=0, olha para +z. */
export const criarBoneco = (corpo: string, cabeca: string, alt = 1) => {
  const g = new THREE.Group(), p: THREE.Vector2[] = [[0.001, 0], [0.36, 0], [0.42, 0.06], [0.41, 0.25], [0.33, 0.75], [0.27, 1.1], [0.2, 1.24], [0.08, 1.3], [0.001, 1.3]].map(([x, y]) => new THREE.Vector2(x, y));
  const curva = new THREE.SplineCurve(p).getPoints(28).map((v) => new THREE.Vector2(max(0.0001, v.x), v.y));
  const m = mat(corpo, 0.22); g.add(malha(new THREE.LatheGeometry(curva, 26), m));
  const cab = new THREE.Group(); cab.position.y = 1.55; cab.add(malha(new THREE.SphereGeometry(0.36, 26, 20), mat(cabeca, 0.18))); g.add(cab);
  for (const s of [-1, 1]) { const o = malha(new THREE.SphereGeometry(0.058, 12, 10), mat('#fff', 0.2), s * 0.125, 0.05, 0.325); o.scale.set(1, 1.35, 0.6); const q = malha(new THREE.SphereGeometry(0.03, 10, 8), mat('#0B0F1C', 0.2), s * 0.125, 0.05, 0.36); q.scale.y = 1.4; cab.add(o, q); }
  const bracos = [-1, 1].map((s) => { const b = new THREE.Group(); b.position.set(s * 0.25, 1.08, 0); b.add(malha(new THREE.CapsuleGeometry(0.085, 0.5, 5, 12), m, 0, -0.27, 0)); g.add(b); return b; });
  sombra(g); g.scale.setScalar(alt); return {grupo: g, cab, bracos, alt};
};
export type Boneco = ReturnType<typeof criarBoneco>;
/** Dança: pulo, balanço e braços. f = fase, a = animação 0..1. */
export const danca = (b: Boneco, t: number, f: number, a = 1) => {
  const h = t * 6.9 + f * 6.3, up = abs(sin(h)); b.grupo.position.y += up * 0.34 * a * b.alt; const sq = (1 - up) * 0.1 * a; b.grupo.scale.set(b.alt * (1 + sq * 0.7), b.alt * (1 - sq), b.alt * (1 + sq * 0.7));
  b.grupo.rotation.z = sin(h) * 0.12 * a; b.cab.rotation.z = -sin(h) * 0.2 * a; b.bracos.forEach((q, j) => { const s = j ? 1 : -1; q.rotation.z = s * (0.25 + a * (2.1 + 0.45 * sin(h * 2 + j))); });
};

/** Loja da Ideal Farma: fachada em z=0, fundo para trás. */
export const criarLoja = (tex: Texturas) => {
  const g = new THREE.Group(), W = 11, H = 6.6, br = mat('#F7F9FC', 0.5), az = mat(COR.azul, 0.3), nv = mat(COR.azulEsc, 0.35), vm = mat(COR.red, 0.3);
  g.add(caixa(W, H, 5, 0.12, br, 0, H / 2, -2.75), caixa(W + 0.5, 2.7, 0.7, 0.14, az, 0, 5.05, 0.05), caixa(W + 0.7, 0.24, 5.6, 0.08, nv, 0, H + 0.05, -2.5), caixa(W + 0.54, 0.18, 0.76, 0.06, vm, 0, 3.72, 0.06));
  const fund = placaTex(tex.loja, W - 1.4, 3.1, false); fund.position.set(0, 1.72, -0.2); g.add(fund);
  for (let i = 0; i <= 4; i++) g.add(caixa(i % 4 ? 0.12 : 0.75, 3.4, 0.34, 0.04, i % 4 ? br : az, -W / 2 + 0.4 + (i * (W - 0.8)) / 4, 1.7, 0.02)); g.add(caixa(W, 0.4, 0.42, 0.05, nv, 0, 0.2, 0.02));
  // toldo listrado
  for (let i = 0; i < 16; i++) { const w = (W + 0.3) / 16, q = caixa(w, 0.09, 1.5, 0.03, i % 2 ? br : vm, -(W + 0.3) / 2 + w * (i + 0.5), 3.3, 0.85); q.rotation.x = 0.36; g.add(q); const f = cil(w / 2, w / 2, 0.09, i % 2 ? br : vm, q.position.x, 3.03, 1.55, 18); f.rotation.x = PI / 2; g.add(f); }
  sombra(g); fund.castShadow = false;
  // cartão do logo com luzes em volta
  const logo = new THREE.Group(); logo.position.set(0, 5.05, 0.5); const lw = 4.2, lh = lw * 725 / 960; logo.add(caixa(lw + 0.5, lh + 0.4, 0.26, 0.16, mat('#fff', 0.4))); const L = placaTex(tex.logo, lw, lh); L.position.z = 0.14; logo.add(L); logo.children[0].castShadow = true; g.add(logo);
  const lamp: THREE.Mesh[] = [], geo = new THREE.SphereGeometry(0.1, 10, 8), pos: number[][] = []; for (let i = 0; i < 22; i++) pos.push([-W / 2 + (i * W) / 21, 6.32], [-W / 2 + (i * W) / 21, 3.92]);
  pos.forEach(([x, y]) => { if (abs(x) < 2.6) return; const m = malha(geo, luzPura('#fff'), x, y, 0.44); lamp.push(m); g.add(m); });
  return {grupo: g, logo, luzes: (t: number, on: number) => lamp.forEach((m, i) => (m.material as THREE.MeshBasicMaterial).color.set(on < 0.5 ? '#DDE6F2' : ((i >> 1) + floor(t * 7)) % 3 ? '#FFF1B0' : '#FFB52B'))};
};

/** Caixa de presente gigante. A tampa e as quatro paredes abrem entre a e a+0.5. */
export const criarPresente = () => {
  const g = new THREE.Group(), L = 4.2, H = 3.1, az = mat(COR.azul, 0.25), fita = mat(COR.red, 0.22), dentro = mat('#EAF4FF', 0.6);
  const par = [0, 1, 2, 3].map((i) => { const eixo = new THREE.Group(), q = new THREE.Group(); eixo.rotation.y = (i * PI) / 2; q.position.z = L / 2; q.add(caixa(L, H, 0.14, 0.05, az, 0, H / 2, 0), caixa(0.8, H + 0.02, 0.18, 0.03, fita, 0, H / 2, 0.01), malha(new THREE.PlaneGeometry(L - 0.2, H - 0.2), dentro, 0, H / 2, -0.08)); q.children[2].rotation.y = PI; eixo.add(q); g.add(eixo); return q; });
  const tampa = new THREE.Group(); tampa.position.y = H; tampa.add(caixa(L + 0.4, 0.6, L + 0.4, 0.1, az, 0, 0.1, 0), caixa(0.82, 0.62, L + 0.44, 0.04, fita, 0, 0.11, 0), caixa(L + 0.44, 0.62, 0.82, 0.04, fita, 0, 0.11, 0));
  for (const s of [-1, 1]) { const l = malha(new THREE.TorusGeometry(0.62, 0.2, 14, 30), fita, s * 0.68, 0.82, 0); l.scale.set(1.15, 0.72, 1.4); l.rotation.z = s * 0.42; tampa.add(l); } tampa.add(malha(new THREE.SphereGeometry(0.34, 18, 14), fita, 0, 0.66, 0)); g.add(tampa); sombra(g);
  return {grupo: g, abrir: (t: number, a: number) => {
    const u = t - a, k = seg(t, a, a + 0.42, 0, 1, 'whip'); par.forEach((q) => { q.rotation.x = k * (PI / 2) + (u > 0.42 ? 0.05 * Math.exp(-(u - 0.42) * 8) * -abs(sin((u - 0.42) * 22)) : 0); q.position.y = k * 0.09; });
    const v = max(0, u); tampa.position.set(v * 2.6, H + v * 19 - 13 * v * v, -v * 5); tampa.rotation.set(-v * 4, v * 2, -v * 5); tampa.visible = u < 1.35;
  }};
};

/** Globo de acrílico cheio de cupons. */
export const criarGlobo = (tex: Texturas, n: number, tempos: (i: number) => number, origem: number[]) => {
  const g = new THREE.Group(), R = 1.55, CY = 3.0, nv = mat(COR.azulEsc, 0.3), vm = mat(COR.red, 0.28);
  g.add(cil(1.0, 1.3, 0.5, nv, 0, 0.25, 0, 36), cil(0.75, 0.95, 1.0, vm, 0, 0.98, 0, 36), cil(1.05, 0.8, 0.24, mat('#fff', 0.3), 0, 1.55, 0, 36)); const aro = malha(new THREE.TorusGeometry(0.62, 0.09, 12, 40), CROMO(), 0, CY + 1.43, 0); aro.rotation.x = PI / 2; g.add(aro); sombra(g);
  const vidro = malha(new THREE.SphereGeometry(R, 48, 32), new THREE.MeshStandardMaterial({color: '#CFEBFF', transparent: true, opacity: 0.3, roughness: 0.03, metalness: 0.1, envMapIntensity: 2.2, depthWrite: false}), 0, CY, 0); vidro.renderOrder = 5; g.add(vidro);
  const cup = new THREE.InstancedMesh(new THREE.BoxGeometry(0.78, 0.39, 0.025), new THREE.MeshStandardMaterial({map: tex.cupom, roughness: 0.5}), n); cup.frustumCulled = false; cup.castShadow = true; g.add(cup);
  const o = new THREE.Object3D(), alvo = Array.from({length: n}, (_, i) => { const k = i / n, y = -R * 0.8 + k * R * 1.35, r = Math.sqrt(max(0, (R * 0.84) ** 2 - y * y)) * Math.sqrt(ale(i, 1)), a = ale(i, 2) * PI * 2; return [cos(a) * r, CY + y, sin(a) * r]; });
  return {grupo: g, atualizar(t: number, gira: number) {
    cup.visible = t > tempos(0);
    for (let i = 0; i < n; i++) {
      const at = tempos(i), d = 0.62, k = min(1, max(0, (t - at) / d)), [x, y, z] = alvo[i], as = i % 3 ? [(ale(i, 6) - 0.5) * 5, 9.5, (ale(i, 7) - 0.5) * 3] : origem;
      const b = CY + R + 0.4; let px, py, pz; if (k < 0.72) { const q = k / 0.72; px = as[0] * (1 - q); pz = as[2] * (1 - q); py = as[1] + (b - as[1]) * q + 4 * (i % 3 ? 0.2 : 2.6) * q * (1 - q); } else { const q = (k - 0.72) / 0.28; px = x * q; pz = z * q; py = b + (y - b) * q; }
      const an = gira * (0.6 + ale(i, 8)), c = cos(an), s = sin(an); o.position.set(px * c + pz * s, py + (k === 1 ? sin(gira * 5 + i) * 0.09 * min(1, gira) : 0), -px * s + pz * c);
      o.rotation.set(ale(i, 3) * 6 + (1 - k) * 9, ale(i, 4) * 6 + an, ale(i, 5) * 6 + (1 - k) * 7); o.scale.setScalar(t > at ? 1 : 0); o.updateMatrix(); cup.setMatrixAt(i, o.matrix);
    }
    cup.instanceMatrix.needsUpdate = true;
  }};
};

/** Churrasqueira de tambor com espetos, brasa e fumaça. */
export const criarChurrasco = (tex: Texturas) => {
  const g = new THREE.Group(), pt = mat('#23262E', 0.35), carne = mat('#8A3B22', 0.45), carne2 = mat('#B5532E', 0.4), linguica = mat('#C0432B', 0.3), brasa = new THREE.MeshBasicMaterial({color: '#FF6A1A'});
  const t0 = malha(new THREE.CylinderGeometry(0.85, 0.85, 3.2, 30, 1, false, PI, PI), mat(COR.red, 0.28)); t0.rotation.z = PI / 2; t0.rotation.y = 0; t0.position.y = 1.75; t0.scale.set(1, 1, 1); g.add(t0);
  g.add(caixa(3.0, 0.1, 1.4, 0.04, brasa, 0, 1.72, 0), caixa(3.4, 0.12, 0.12, 0.04, pt, 0, 1.78, 0.82), caixa(3.4, 0.12, 0.12, 0.04, pt, 0, 1.78, -0.82)); for (const s of [-1, 1]) for (const z of [-0.5, 0.5]) g.add(tubo([s * 1.2, 1.2, z], [s * 1.45, 0, z * 1.4], 0.06, pt));
  const esp = Array.from({length: 6}, (_, i) => { const e = new THREE.Group(); e.position.set(-1.25 + i * 0.5, 2.08, 0); e.add(tubo([0, 0, -1.15], [0, 0, 1.45], 0.028, CROMO()), tubo([0, 0, 1.4], [0, 0, 1.85], 0.07, mat('#9A6234', 0.6))); if (i % 2) { const l = malha(new THREE.CapsuleGeometry(0.17, 0.55, 6, 14), linguica, 0, 0, -0.4); l.rotation.x = PI / 2; const l2 = l.clone(); l2.position.z = 0.5; e.add(l, l2); } else for (let j = 0; j < 4; j++) { const c = caixa(0.42, 0.36, 0.4, 0.12, j % 2 ? carne : carne2, 0, 0, -0.78 + j * 0.47); c.rotation.z = j; e.add(c); } g.add(e); return e; }); sombra(g);
  const nF = 26, fum = new THREE.InstancedMesh(new THREE.PlaneGeometry(1.5, 1.5), new THREE.MeshBasicMaterial({map: tex.fumaca, transparent: true, opacity: 0.5, depthWrite: false}), nF), nC = 30, chi = new THREE.InstancedMesh(new THREE.BoxGeometry(0.05, 0.05, 0.05), new THREE.MeshBasicMaterial({color: '#FFB02E'}), nC); fum.frustumCulled = chi.frustumCulled = false; g.add(fum, chi); const o = new THREE.Object3D();
  return {grupo: g, atualizar(t: number) {
    esp.forEach((e, i) => { e.rotation.z = t * 2.2 + i; }); brasa.color.setRGB(1, 0.32 + 0.12 * sin(t * 11), 0.06);
    for (let i = 0; i < nF; i++) { const k = (t * 0.42 + i / nF) % 1; o.position.set((ale(i) - 0.5) * 2.2 + sin(t + i) * 0.3 * k + k * 0.8, 2.3 + k * 3.4, (ale(i, 1) - 0.5) - k * 1.2); o.scale.setScalar(sin(k * PI) * (0.7 + 1.5 * k)); o.updateMatrix(); fum.setMatrixAt(i, o.matrix); } fum.instanceMatrix.needsUpdate = true;
    for (let i = 0; i < nC; i++) { const k = (t * 0.9 + ale(i, 3)) % 1; o.position.set((ale(i, 4) - 0.5) * 2.8 + sin(t * 5 + i) * 0.16, 1.9 + k * 2.6, (ale(i, 5) - 0.5) * 1.3); o.scale.setScalar(1.4 * (1 - k)); o.updateMatrix(); chi.setMatrixAt(i, o.matrix); } chi.instanceMatrix.needsUpdate = true;
  }};
};

/** Carrinho de pipoca; as pipocas pulam para fora. */
export const criarPipoca = (tex: Texturas) => {
  const g = new THREE.Group(), vm = mat(COR.red, 0.28), br = mat('#fff', 0.35), am = mat(COR.yellow, 0.3);
  g.add(caixa(2.5, 1.25, 1.5, 0.08, vm, 0, 1.25, 0), caixa(2.7, 0.14, 1.7, 0.05, am, 0, 1.92, 0), caixa(2.7, 0.2, 1.7, 0.05, vm, 0, 3.9, 0)); for (const x of [-1.2, 1.2]) for (const z of [-0.7, 0.7]) g.add(tubo([x, 1.95, z], [x, 3.85, z], 0.06, am));
  for (let i = 0; i < 10; i++) { const f = cil(0.02, 0.27, 0.9, i % 2 ? br : vm, -1.22 + i * 0.27, 4.35, 0, 4); f.scale.z = 3; g.add(f); } const pl = placaTex(tex.pipoca, 2.3, 0.63); pl.position.set(0, 1.28, 0.77); g.add(pl);
  const rodas = [-1, 1].map((s) => { const r = new THREE.Group(); r.position.set(s * 0.95, 0.55, 0.85); r.add(malha(new THREE.TorusGeometry(0.48, 0.06, 10, 30), am)); for (let i = 0; i < 4; i++) { const b = caixa(0.05, 0.92, 0.05, 0.02, am); b.rotation.z = (i * PI) / 4; r.add(b); } g.add(r); return r; }); sombra(g);
  const n = 190, flor = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.15, 1), mat('#FFF6D8', 0.7), n); flor.frustumCulled = false; flor.castShadow = true; g.add(flor); const o = new THREE.Object3D(), cr = [new THREE.Color('#FFFFFF'), new THREE.Color('#FFE9A6'), new THREE.Color('#FFF7DF')]; for (let i = 0; i < n; i++) flor.setColorAt(i, cr[i % 3]);
  return {grupo: g, rodas, atualizar(t: number, a: number) {
    for (let i = 0; i < n; i++) {
      if (i < 110) { const y = ale(i, 1) * 1.15; o.position.set((ale(i) - 0.5) * 2.2, 2.05 + y * (1 - 0.35 * abs(ale(i) - 0.5)) + 0.05 * abs(sin(t * 14 + i)), (ale(i, 2) - 0.5) * 1.2); o.scale.setScalar(1 + ale(i, 3) * 0.5); }
      else { const per = 1.15, tt = t - a - ale(i, 4) * per, u = ((tt % per) + per) % per, c = floor(tt / per), an = ale(i, 5 + (c % 7)) * PI * 2, v = 1.2 + ale(i, 12 + (c % 5)) * 2.6; o.position.set(cos(an) * v * u, 3.9 + (5.4 + ale(i, 6) * 3.4) * u - 11 * u * u, abs(sin(an)) * v * u + 0.6 * u); o.scale.setScalar(tt > 0 && (t - a < 1.9 || i % 4 === 0) ? 1.15 * min(1, u * 9) : 0); }
      o.rotation.set(i + t * 3 * (i >= 110 ? 1 : 0), i * 2, i * 3); o.updateMatrix(); flor.setMatrixAt(i, o.matrix);
    } flor.instanceMatrix.needsUpdate = true;
  }};
};

/** Papel picado disparado de um ponto. */
export const criarConfete = (at: number, x: number, y: number, z: number, n = 120, forca = 1): Modulo => {
  const im = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.22, 0.13), new THREE.MeshStandardMaterial({side: THREE.DoubleSide, roughness: 0.4}), n), cs = [COR.yellow, COR.white, COR.azul, COR.red].map((c) => new THREE.Color(c)); for (let i = 0; i < n; i++) im.setColorAt(i, cs[i % 4]);
  im.frustumCulled = false; const o = new THREE.Object3D();
  return {grupo: im, atualizar(t) { const u = t - at; im.visible = u > 0 && u < 3; if (!im.visible) return;
    for (let i = 0; i < n; i++) { const a = ale(i) * PI * 2, v = (4 + ale(i, 1) * 9) * forca, k = (1 - Math.exp(-u * 2.6)) / 2.6; o.position.set(x + cos(a) * v * k, max(0.06, y + (7 + ale(i, 2) * 10) * k * forca - 2.4 * u * u), z + sin(a) * v * k * 0.8); o.rotation.set(u * (4 + ale(i, 4) * 8), i, u * 5 * (ale(i, 5) - 0.5)); if (o.position.y <= 0.061) o.rotation.set(-PI / 2, 0, i); o.scale.setScalar(seg(u, 0, 0.08) * seg(u, 2.5, 3, 1, 0)); o.updateMatrix(); im.setMatrixAt(i, o.matrix); } im.instanceMatrix.needsUpdate = true; }};
};
/** Fogos: esfera de pontos que abre e cai. */
export const criarFogo = (at: number, x: number, y: number, z: number, cor: string, r = 3.3): Modulo => {
  const n = 80, im = new THREE.InstancedMesh(new THREE.SphereGeometry(0.14, 8, 6), new THREE.MeshBasicMaterial({color: cor}), n); im.frustumCulled = false; const o = new THREE.Object3D();
  return {grupo: im, atualizar(t) { const u = t - at; im.visible = u > -0.3 && u < 1.3; if (!im.visible) return; for (let i = 0; i < n; i++) { if (u < 0) { o.position.set(x, y + u * 16 - i * 0.05, z); o.scale.setScalar(i < 9 ? 1.2 - i * 0.12 : 0); } else { const c = 1 - 2 * (i + 0.5) / n, a = i * 2.39996, s = Math.sqrt(1 - c * c), k = r * (1 - Math.exp(-u * 4.4)) * (i % 3 ? 1 : 0.6); o.position.set(x + cos(a) * s * k, y + c * k - 0.9 * u * u, z + sin(a) * s * k); o.scale.setScalar(max(0, 1.5 * (1 - u / 1.3))); } o.rotation.set(0, 0, 0); o.updateMatrix(); im.setMatrixAt(i, o.matrix); } im.instanceMatrix.needsUpdate = true; }};
};
export const criarCoracao = (r: number, m: THREE.Material) => { const s = new THREE.Shape(); s.moveTo(0, -1); s.bezierCurveTo(-0.5, -0.55, -1.15, -0.1, -1.15, 0.42); s.bezierCurveTo(-1.15, 0.95, -0.4, 1.15, 0, 0.55); s.bezierCurveTo(0.4, 1.15, 1.15, 0.95, 1.15, 0.42); s.bezierCurveTo(1.15, -0.1, 0.5, -0.55, 0, -1); const o = malha(new THREE.ExtrudeGeometry(s, {depth: 0.3, bevelEnabled: true, bevelSize: 0.12, bevelThickness: 0.14, bevelSegments: 5, curveSegments: 16}), m, 0, 0, 0); o.scale.setScalar(r); o.castShadow = true; return o; };
export const arvore = (h: number) => { const g = new THREE.Group(), v = mat('#4DB04A', 0.6), v2 = mat('#6CCB5F', 0.6); g.add(cil(0.12, 0.17, h * 0.5, mat('#8A5A35', 0.8), 0, h * 0.25, 0, 10), malha(new THREE.IcosahedronGeometry(h * 0.3, 2), v, 0, h * 0.62, 0), malha(new THREE.IcosahedronGeometry(h * 0.21, 2), v2, h * 0.16, h * 0.83, 0.08), malha(new THREE.IcosahedronGeometry(h * 0.18, 2), v, -h * 0.17, h * 0.79, -0.05)); return sombra(g); };
export {RoundedBoxGeometry};
