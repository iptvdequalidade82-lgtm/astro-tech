import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {seg} from '../lib/tempo';
import {COR, CROMO, ale, caixa, emite, laca, luzPura, malha, mat, sombra, type Modulo} from './base';
import {vestir} from './superficies';
import type {Parte, Texturas} from './texturas';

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
  const cz = laca('#15171C', 0.3, 0.3), cz2 = laca('#0E1014', 0.34, 0.3), banco = mat('#17191E', 0.55, 0, 'couro'), pt = mat('#1D2026', 0.42), pn = mat('#17181C', 0.82, 0, 'couro', 1.6), vm = mat('#E0201F', 0.3), lj = mat('#FF9A1F', 0.3);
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
  corpo.add(caixa(0.07, 0.12, 0.5, 0.03, emite('#FF1A12', 2.4), X(90), Y(600), 0));
  const luz = new THREE.MeshBasicMaterial({color: '#fff'}); const farol = caixa(0.1, 0.13, 0.72, 0.05, luz, X(1182), Y(676), 0); farol.rotation.z = 0.32; corpo.add(caixa(0.12, 0.2, 0.78, 0.06, pt, X(1172), Y(672), 0), farol);
  const em = cil(0.085, 0.085, 0.05, mat('#F2542D', 0.25), X(1046), Y(478), 0); em.rotation.z = -PI / 2 + 0.62; corpo.add(em);
  // rodas
  const roda = (x: number, y: number) => {
    const r = new THREE.Group(); r.position.set(X(x), Y(y), 0); const pneu = malha(new THREE.TorusGeometry(0.312, 0.088, 14, 40), pn); pneu.scale.z = 1.35; r.add(pneu, malha(new THREE.TorusGeometry(0.235, 0.03, 10, 36), pt));
    const c = cil(0.1, 0.1, 0.2, pt); c.rotation.x = PI / 2; r.add(c); for (let i = 0; i < 5; i++) { const a = (i / 5) * PI * 2; const b = caixa(0.055, 0.2, 0.07, 0.02, mat('#59606F', 0.28, 0.9, 'metal'), cos(a) * 0.16, sin(a) * 0.16, 0); b.rotation.z = a - PI / 2; r.add(b); } corpo.add(r); return r;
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

/** Loja da Ideal Farma: fachada em z=0, fundo para trás. */
export const criarLoja = (tex: Texturas) => {
  const g = new THREE.Group(), W = 11, H = 6.6, br = mat('#F7F9FC', 0.5), az = mat('#0A78BE', 0.42, 0.1, 'metal', 0.6), nv = mat(COR.azulEsc, 0.4, 0.1, 'metal', 0.6), vm = mat(COR.red, 0.35), parede = mat('#F4F1EA', 0.8, 0, 'reboco'), lb = mat('#FBFAF6', 0.75, 0, 'tecido'), lv = mat('#D9121A', 0.7, 0, 'tecido');
  g.add(caixa(W, H, 5, 0.12, parede, 0, H / 2, -2.75), caixa(W + 0.5, 2.7, 0.7, 0.14, az, 0, 5.05, 0.05), caixa(W + 0.7, 0.24, 5.6, 0.08, nv, 0, H + 0.05, -2.5), caixa(W + 0.54, 0.18, 0.76, 0.06, vm, 0, 3.72, 0.06));
  const fund = placaTex(tex.loja, W - 1.4, 3.1, false); fund.position.set(0, 1.72, -0.2); g.add(fund);
  for (let i = 0; i <= 4; i++) g.add(caixa(i % 4 ? 0.12 : 0.75, 3.4, 0.34, 0.04, i % 4 ? br : az, -W / 2 + 0.4 + (i * (W - 0.8)) / 4, 1.7, 0.02)); g.add(caixa(W, 0.4, 0.42, 0.05, nv, 0, 0.2, 0.02));
  // juntas dos painéis metálicos da testeira
  for (let i = 0; i < 8; i++) { const x = -W / 2 + 0.55 + (i * (W - 1.1)) / 7; if (abs(x) > 2.4) g.add(caixa(0.035, 2.5, 0.02, 0.005, mat('#06345C', 0.6), x, 5.05, 0.405)); } for (const s of [-1, 1]) g.add(caixa(3.1, 0.03, 0.02, 0.005, mat('#06345C', 0.6), s * 4.05, 5.05, 0.405));
  // toldo listrado
  for (let i = 0; i < 16; i++) { const w = (W + 0.3) / 16, q = caixa(w, 0.09, 1.5, 0.03, i % 2 ? lb : lv, -(W + 0.3) / 2 + w * (i + 0.5), 3.3, 0.85); q.rotation.x = 0.36; g.add(q); const f = cil(w / 2, w / 2, 0.09, i % 2 ? lb : lv, q.position.x, 3.03, 1.55, 18); f.rotation.x = PI / 2; g.add(f); }
  sombra(g); fund.castShadow = false;
  // vitrine: vidro que pega o reflexo do céu
  const vid = malha(new THREE.PlaneGeometry(W - 1.4, 3.1), new THREE.MeshStandardMaterial({color: '#9FC4E4', transparent: true, opacity: 0.16, roughness: 0.04, metalness: 0.6, envMapIntensity: 2.4, depthWrite: false}), 0, 1.72, -0.06); g.add(vid);
  // cartão do logo com luzes em volta
  const logo = new THREE.Group(); logo.position.set(0, 5.05, 0.5); const lw = 4.2, lh = lw * 725 / 960; logo.add(caixa(lw + 0.5, lh + 0.4, 0.26, 0.16, mat('#fff', 0.4))); const L = placaTex(tex.logo, lw, lh); L.position.z = 0.14; logo.add(L); logo.children[0].castShadow = true; g.add(logo);
  const lamp: THREE.Mesh[] = [], geo = new THREE.SphereGeometry(0.1, 10, 8), pos: number[][] = []; for (let i = 0; i < 22; i++) pos.push([-W / 2 + (i * W) / 21, 6.32], [-W / 2 + (i * W) / 21, 3.92]);
  pos.forEach(([x, y]) => { if (abs(x) < 2.6) return; const m = malha(geo, luzPura('#fff'), x, y, 0.44); lamp.push(m); g.add(m); });
  return {grupo: g, logo, interior: fund.material as THREE.MeshBasicMaterial, luzes: (t: number, on: number, noite: number) => lamp.forEach((m, i) => { const v = 0.5 + 0.5 * sin((i >> 1) * 2.1 - t * 9); (m.material as THREE.MeshBasicMaterial).color.set(on < 0.5 ? '#DDE6F2' : '#FFC04A').multiplyScalar(on < 0.5 ? 0.9 : (1.1 + 1.6 * noite) * (0.55 + 1.5 * v * v)); })};
};

/** Caixa de presente gigante. A tampa e as quatro paredes abrem entre a e a+0.5. */
export const criarPresente = () => {
  const g = new THREE.Group(), L = 4.2, H = 3.1, az = vestir(new THREE.MeshPhysicalMaterial({color: '#0A7ECB', roughness: 0.42, metalness: 0.15, clearcoat: 0.6, clearcoatRoughness: 0.18}), 'papel'), fita = vestir(new THREE.MeshPhysicalMaterial({color: '#DE1019', roughness: 0.38, sheen: 1, sheenRoughness: 0.3, sheenColor: new THREE.Color('#FF7A6A')}), 'tecido'), dentro = mat('#EAF4FF', 0.7, 0, 'papel');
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
  const g = new THREE.Group(), R = 1.55, CY = 3.0, nv = laca(COR.azulEsc, 0.35, 0.2), vm = laca(COR.red, 0.35, 0.2);
  g.add(cil(1.0, 1.3, 0.5, nv, 0, 0.25, 0, 36), cil(0.75, 0.95, 1.0, vm, 0, 0.98, 0, 36), cil(1.05, 0.8, 0.24, mat('#fff', 0.3), 0, 1.55, 0, 36)); const aro = malha(new THREE.TorusGeometry(0.62, 0.09, 12, 40), CROMO(), 0, CY + 1.43, 0); aro.rotation.x = PI / 2; g.add(aro); sombra(g);
  const mv = new THREE.MeshPhysicalMaterial({color: '#E4F4FF', transparent: true, opacity: 1, roughness: 0.02, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.01, envMapIntensity: 1.5, depthWrite: false}); mv.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', 'diffuseColor.a=.07+.85*pow(1.-abs(dot(normal,normalize(vViewPosition))),2.6)+.3*smoothstep(.8,2.,max(outgoingLight.r,outgoingLight.b));\n#include <opaque_fragment>'); };
  const vidro = malha(new THREE.SphereGeometry(R, 48, 32), mv, 0, CY, 0); vidro.renderOrder = 5; g.add(vidro);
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
  const g = new THREE.Group(), pt = mat('#23262E', 0.35), carne = mat('#7E3319', 0.42, 0, 'carne'), carne2 = mat('#A8481F', 0.38, 0, 'carne'), linguica = mat('#B23A20', 0.28, 0, 'carne', 0.7), brasa = vestir(new THREE.MeshStandardMaterial({color: '#1A0D08', roughness: 0.95, emissive: '#FF4A10', emissiveIntensity: 3}), 'carne', 0, 1.6);
  const t0 = malha(new THREE.CylinderGeometry(0.85, 0.85, 3.2, 30, 1, false, PI, PI), laca('#D2141A', 0.4, 0.3)); t0.rotation.z = PI / 2; t0.rotation.y = 0; t0.position.y = 1.75; t0.scale.set(1, 1, 1); g.add(t0);
  g.add(caixa(3.0, 0.1, 1.4, 0.04, brasa, 0, 1.72, 0), caixa(3.4, 0.12, 0.12, 0.04, pt, 0, 1.78, 0.82), caixa(3.4, 0.12, 0.12, 0.04, pt, 0, 1.78, -0.82)); for (const s of [-1, 1]) for (const z of [-0.5, 0.5]) g.add(tubo([s * 1.2, 1.2, z], [s * 1.45, 0, z * 1.4], 0.06, pt));
  const esp = Array.from({length: 6}, (_, i) => { const e = new THREE.Group(); e.position.set(-1.25 + i * 0.5, 2.08, 0); e.add(tubo([0, 0, -1.15], [0, 0, 1.45], 0.028, CROMO()), tubo([0, 0, 1.4], [0, 0, 1.85], 0.07, mat('#A66A38', 0.6, 0, 'madeira'))); if (i % 2) { const l = malha(new THREE.CapsuleGeometry(0.17, 0.55, 6, 14), linguica, 0, 0, -0.4); l.rotation.x = PI / 2; const l2 = l.clone(); l2.position.z = 0.5; e.add(l, l2); } else for (let j = 0; j < 4; j++) { const c = caixa(0.42, 0.36, 0.4, 0.12, j % 2 ? carne : carne2, 0, 0, -0.78 + j * 0.47); c.rotation.z = j; e.add(c); } g.add(e); return e; }); sombra(g);
  const nF = 34, fum = new THREE.InstancedMesh(new THREE.PlaneGeometry(1.5, 1.5), new THREE.MeshBasicMaterial({map: tex.fumaca, transparent: true, opacity: 0.17, color: '#B9A8B8', depthWrite: false}), nF), nC = 90, chi = new THREE.InstancedMesh(new THREE.BoxGeometry(0.05, 0.05, 0.05), emite('#FF9420', 5), nC); fum.frustumCulled = chi.frustumCulled = false; g.add(fum, chi); const o = new THREE.Object3D();
  return {grupo: g, atualizar(t: number) {
    esp.forEach((e, i) => { e.rotation.z = t * 2.2 + i; }); brasa.emissiveIntensity = 2.6 + 0.7 * sin(t * 11) + 0.4 * sin(t * 23);
    for (let i = 0; i < nF; i++) { const k = (t * 0.42 + i / nF) % 1; o.position.set((ale(i) - 0.5) * 2.2 + sin(t + i) * 0.3 * k + k * 0.8, 2.3 + k * 3.4, (ale(i, 1) - 0.5) - k * 1.2); o.scale.setScalar(sin(k * PI) * (0.7 + 1.5 * k)); o.updateMatrix(); fum.setMatrixAt(i, o.matrix); } fum.instanceMatrix.needsUpdate = true;
    for (let i = 0; i < nC; i++) { const k = (t * 0.9 + ale(i, 3)) % 1; o.position.set((ale(i, 4) - 0.5) * 2.8 + sin(t * 5 + i) * 0.16, 1.9 + k * 2.6, (ale(i, 5) - 0.5) * 1.3); o.scale.setScalar(1.4 * (1 - k)); o.updateMatrix(); chi.setMatrixAt(i, o.matrix); } chi.instanceMatrix.needsUpdate = true;
  }};
};

/** Carrinho de pipoca; as pipocas pulam para fora. */
export const criarPipoca = (tex: Texturas) => {
  const g = new THREE.Group(), vm = laca('#DB121A', 0.36, 0.1), br = mat('#FBFAF6', 0.75, 0, 'tecido'), am = mat('#FFC034', 0.26, 0.85, 'metal');
  g.add(caixa(2.5, 1.25, 1.5, 0.08, vm, 0, 1.25, 0), caixa(2.7, 0.14, 1.7, 0.05, am, 0, 1.92, 0), caixa(2.7, 0.2, 1.7, 0.05, vm, 0, 3.9, 0), caixa(2.3, 0.06, 1.3, 0.02, emite('#FFD089', 2.2), 0, 3.77, 0)); for (const x of [-1.2, 1.2]) for (const z of [-0.7, 0.7]) g.add(tubo([x, 1.95, z], [x, 3.85, z], 0.06, am));
  for (let i = 0; i < 10; i++) { const f = cil(0.02, 0.27, 0.9, i % 2 ? br : vm, -1.22 + i * 0.27, 4.35, 0, 4); f.scale.z = 3; g.add(f); } const pl = placaTex(tex.pipoca, 2.3, 0.63); pl.position.set(0, 1.28, 0.77); g.add(pl);
  const rodas = [-1, 1].map((s) => { const r = new THREE.Group(); r.position.set(s * 0.95, 0.55, 0.85); r.add(malha(new THREE.TorusGeometry(0.48, 0.06, 10, 30), am)); for (let i = 0; i < 4; i++) { const b = caixa(0.05, 0.92, 0.05, 0.02, am); b.rotation.z = (i * PI) / 4; r.add(b); } g.add(r); return r; }); sombra(g);
  // pipoca estourada: cinco lóbulos fundidos numa geometria só, instanciada
  const lob = mergeGeometries([[0, 0, 0, 0.1], [0.09, 0.04, 0.02, 0.085], [-0.07, 0.06, 0.04, 0.08], [0.01, -0.03, 0.09, 0.075], [-0.02, 0.05, -0.09, 0.08]].map(([x, y, z, e]) => new THREE.IcosahedronGeometry(e, 1).translate(x, y, z)));
  const n = 460, M = 330, flor = new THREE.InstancedMesh(lob, mat('#FFF6D8', 0.8, 0, 'papel', 3), n); flor.frustumCulled = false; flor.castShadow = true; g.add(flor); const o = new THREE.Object3D(), cr = [new THREE.Color('#FFFFFF'), new THREE.Color('#FFE9A6'), new THREE.Color('#FFF7DF')]; for (let i = 0; i < n; i++) flor.setColorAt(i, cr[i % 3]);
  return {grupo: g, rodas, atualizar(t: number, a: number) {
    for (let i = 0; i < n; i++) {
      if (i < M) { const y = ale(i, 1) * 1.15; o.position.set((ale(i) - 0.5) * 2.2, 2.05 + y * (1 - 0.35 * abs(ale(i) - 0.5)) + 0.05 * abs(sin(t * 14 + i)), (ale(i, 2) - 0.5) * 1.2); o.scale.setScalar(1 + ale(i, 3) * 0.5); }
      else { const per = 1.15, tt = t - a - ale(i, 4) * per, u = ((tt % per) + per) % per, c = floor(tt / per), an = ale(i, 5 + (c % 7)) * PI * 2, v = 1.2 + ale(i, 12 + (c % 5)) * 2.6; o.position.set(cos(an) * v * u, 3.9 + (5.4 + ale(i, 6) * 3.4) * u - 11 * u * u, abs(sin(an)) * v * u + 0.6 * u); o.scale.setScalar(tt > 0 && (t - a < 1.9 || i % 6 === 0) ? 1.15 * min(1, u * 9) : 0); }
      o.rotation.set(i + t * 3 * (i >= M ? 1 : 0), i * 2, i * 3); o.updateMatrix(); flor.setMatrixAt(i, o.matrix);
    } flor.instanceMatrix.needsUpdate = true;
  }};
};

/** Papel picado disparado de um ponto. */
export const criarConfete = (at: number, x: number, y: number, z: number, n0 = 120, forca = 1): Modulo => {
  const n = n0 * 3;
  const im = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.17, 0.1), new THREE.MeshStandardMaterial({side: THREE.DoubleSide, roughness: 0.25, metalness: 0.35}), n), cs = [COR.yellow, COR.white, COR.azul, COR.red].map((c) => new THREE.Color(c)); for (let i = 0; i < n; i++) im.setColorAt(i, cs[i % 4]);
  im.frustumCulled = false; const o = new THREE.Object3D();
  return {grupo: im, atualizar(t) { const u = t - at; im.visible = u > 0 && u < 3.6; if (!im.visible) return;
    for (let i = 0; i < n; i++) { const a = ale(i) * PI * 2, v = (4 + ale(i, 1) * 9) * forca, k = (1 - Math.exp(-u * 2.6)) / 2.6; o.position.set(x + cos(a) * v * k + 0.22 * sin(u * 5 + i), max(0.06, y + (7 + ale(i, 2) * 10) * k * forca - 2.0 * u * u), z + sin(a) * v * k * 0.8); o.rotation.set(u * (4 + ale(i, 4) * 8), i, u * 5 * (ale(i, 5) - 0.5)); if (o.position.y <= 0.061) o.rotation.set(-PI / 2, 0, i); o.scale.setScalar(seg(u, 0, 0.08) * seg(u, 3.0, 3.6, 1, 0)); o.updateMatrix(); im.setMatrixAt(i, o.matrix); } im.instanceMatrix.needsUpdate = true; }};
};
/** Fogos: esfera de pontos que abre e cai. */
export const criarFogo = (at: number, x: number, y: number, z: number, cor: string, r = 3.3): Modulo => {
  const n = 150, E = 5, im = new THREE.InstancedMesh(new THREE.SphereGeometry(0.085, 6, 5), emite(cor, 5), n * E); im.frustumCulled = false; const o = new THREE.Object3D();
  return {grupo: im, atualizar(t) { const u = t - at; im.visible = u > -0.3 && u < 1.3; if (!im.visible) return; for (let j = 0; j < n * E; j++) { const i = floor(j / E), e = j % E, w = u - e * 0.035; // cada faísca deixa quatro ecos: rastro
    if (u < 0) { o.position.set(x + 0.05 * sin(j), y + u * 16 - j * 0.05, z); o.scale.setScalar(j < 40 ? 1.8 - j * 0.045 : 0); } else { const c = 1 - 2 * (i + 0.5) / n, a = i * 2.39996, s = Math.sqrt(1 - c * c), k = r * 1.15 * (1 - Math.exp(-max(0, w) * 4.4)) * (i % 3 ? 1 : 0.6); o.position.set(x + cos(a) * s * k, y + c * k - 1.1 * w * w, z + sin(a) * s * k); o.scale.setScalar(w > 0 ? max(0, 1.5 * (1 - u / 1.3) * (1 - e * 0.17)) * (0.75 + 0.25 * sin(t * 50 + i)) : 0); } o.rotation.set(0, 0, 0); o.updateMatrix(); im.setMatrixAt(j, o.matrix); } im.instanceMatrix.needsUpdate = true; }};
};
export const criarCoracao = (r: number, m: THREE.Material) => { const s = new THREE.Shape(); s.moveTo(0, -1); s.bezierCurveTo(-0.5, -0.55, -1.15, -0.1, -1.15, 0.42); s.bezierCurveTo(-1.15, 0.95, -0.4, 1.15, 0, 0.55); s.bezierCurveTo(0.4, 1.15, 1.15, 0.95, 1.15, 0.42); s.bezierCurveTo(1.15, -0.1, 0.5, -0.55, 0, -1); const o = malha(new THREE.ExtrudeGeometry(s, {depth: 0.3, bevelEnabled: true, bevelSize: 0.12, bevelThickness: 0.14, bevelSegments: 5, curveSegments: 16}), m, 0, 0, 0); o.scale.setScalar(r); o.castShadow = true; return o; };
/** Modelo real repetido: mesma geometria e mesmos materiais em todas as cópias; cada cópia é uma malha própria para sair do cálculo quando está fora do quadro. lug = [x, z, escala, giro]. */
export const plantar = (ps: Parte[], lug: number[][], y = 0) => {
  const g = new THREE.Group(), mats: THREE.MeshStandardMaterial[] = [];
  ps.forEach((p) => {
    // três tons de folha; a emissão fraca faz a luz que atravessa
    const ms = (p.folha ? [0.25, 0.28, 0.31] : [0]).map((h) => { const m = new THREE.MeshStandardMaterial({map: p.tex, roughness: p.folha ? 0.5 : 0.85, side: p.folha ? THREE.DoubleSide : THREE.FrontSide, alphaTest: p.folha ? 0.4 : 0}); if (p.folha) { m.color.setHSL(h, 0.45, 0.68); m.emissive.set('#fff'); m.emissiveMap = p.tex; m.emissiveIntensity = 0.12; } return m; });
    mats.push(ms[0]); p.geo.computeBoundingSphere();
    lug.forEach(([x, z, e, r], i) => { const o = malha(p.geo, ms[i % ms.length], x, y, z); o.rotation.y = r ?? i * 2.4; o.scale.set(e, e * (0.92 + 0.16 * ale(i, 9)), e); o.castShadow = o.receiveShadow = true; g.add(o); });
  });
  return {grupo: g, mats};
};
export const criarMicrofone = () => {
  const g = new THREE.Group(), cab = new THREE.Group(), pt = mat('#16181E', 0.38, 0.6, 'metal'), aco = mat('#C9CED8', 0.3, 1, 'metal'), anel = emite('#FF2A1E', 4);
  g.add(cil(0.62, 0.7, 0.1, pt, 0, 0.05, 0, 48), tubo([0, 0.08, 0], [0, 1.25, 0], 0.045, CROMO()));
  const gr = new THREE.InstancedMesh(new THREE.TorusGeometry(1, 0.018, 6, 44), aco, 30), o = new THREE.Object3D(); for (let i = 0; i < 30; i++) { const v = i < 15; if (v) { const y = -0.5 + i / 14; const r = Math.sqrt(max(0.02, 1 - (y * 1.7) ** 2 * 0.32)); o.position.set(0, y * 0.72, 0); o.rotation.set(PI / 2, 0, 0); o.scale.set(0.38 * r, 0.38 * r, 1); } else { o.position.set(0, 0, 0); o.rotation.set(0, ((i - 15) / 15) * PI, 0); o.scale.set(0.38, 0.46, 1); } o.updateMatrix(); gr.setMatrixAt(i, o.matrix); }
  const nuc = malha(new THREE.SphereGeometry(0.34, 30, 22), mat('#23262E', 0.9, 0, 'tecido', 2)); nuc.scale.y = 1.22; cab.add(nuc, gr, cil(0.4, 0.4, 0.09, aco, 0, 0, 0, 44), cil(0.3, 0.2, 0.5, pt, 0, -0.66, 0, 40)); const lz = malha(new THREE.TorusGeometry(0.29, 0.022, 10, 44), anel, 0, -0.45, 0); lz.rotation.x = PI / 2; cab.add(lz); cab.position.y = 1.95; g.add(cab);
  sombra(g); return {grupo: g, cab, anel};
};
/** Gramado: lâminas instanciadas, vento no vértice. area devolve x,z ou null. */
export const criarGrama = (n: number, area: (i: number) => [number, number]) => {
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute([-0.035, 0, 0, 0.035, 0, 0, -0.02, 0.16, 0.02, 0.02, 0.16, 0.02, 0, 0.32, 0.07], 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(Array(5).fill([0, 0.94, 0.34]).flat(), 3)); geo.setIndex([0, 1, 2, 1, 3, 2, 2, 3, 4]);
  const uT = {value: 0}, m = new THREE.MeshStandardMaterial({side: THREE.DoubleSide, roughness: 0.7}); m.onBeforeCompile = (s) => { s.uniforms.uT = uT; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uT;').replace('#include <begin_vertex>', 'vec3 transformed=position;{vec4 w=instanceMatrix*vec4(0.,0.,0.,1.);float b=position.y*position.y*3.;transformed.x+=b*(.25*sin(uT*2.2+w.x*.7+w.z*.5)+.1*sin(uT*5.3+w.x*2.));}'); };
  const im = new THREE.InstancedMesh(geo, m, n), o = new THREE.Object3D(), c = new THREE.Color(); im.frustumCulled = false; im.receiveShadow = true;
  for (let i = 0; i < n; i++) { const [x, z] = area(i); o.position.set(x, -0.09, z); o.rotation.set((ale(i, 3) - 0.5) * 0.5, ale(i, 4) * 6.3, 0); o.scale.set(1, 0.7 + ale(i, 5) * 0.9, 1); o.updateMatrix(); im.setMatrixAt(i, o.matrix); im.setColorAt(i, c.setHSL(0.25 + 0.05 * ale(i, 6), 0.6, 0.24 + 0.16 * ale(i, 7))); }
  return {grupo: im, atualizar(t: number) { uT.value = t; }};
};
export {RoundedBoxGeometry};
