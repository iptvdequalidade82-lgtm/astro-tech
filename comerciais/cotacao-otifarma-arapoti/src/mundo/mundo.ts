import * as THREE from 'three';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {HEIGHT, P, WIDTH} from '../config';
import {EASE} from '../lib/motion';
import {ale, COR, golpe, malha, mat, type Modulo, sombra} from './base';
import {criarPapel, desenhoReceita} from './papel';
import {PECAS} from './pecas';
import {BATE, BOTAO, cam, FLIP1, FLIP2, HITS, HOPS, ITENS_T, ITENS_X, LANDS, posPapel, posVerde, RAIO, SAIDA, TOQUE, VIRA} from './rota';

/** Mesa: campo azul pintado, setas acesas, trilhos com lâmpadas. */
const mesa = (): Modulo => {
  const fosco = (c: string) => new THREE.MeshLambertMaterial({color: c, reflectivity: 0, emissive: c, emissiveIntensity: 0.27}); // sem reflexo do ambiente: a mesa cobre a tela toda e isso corta o tempo de render
  const g = new THREE.Group(), Z0 = 26, Z1 = -205, L = Z0 - Z1, zc = (Z0 + Z1) / 2;
  const piso = malha(new THREE.PlaneGeometry(14, L), fosco('#3A8BF0'), 0, 0, zc); piso.rotation.x = -Math.PI / 2; g.add(piso);
  const faixa = (x: number, w: number, c: string, y: number) => {const o = malha(new THREE.PlaneGeometry(w, L), fosco(c), x, y, zc); o.rotation.x = -Math.PI / 2; g.add(o);};
  faixa(-6.1, 0.35, COR.branco, 0.012); faixa(6.1, 0.35, COR.branco, 0.012); faixa(-5.5, 0.35, COR.verde, 0.012); faixa(5.5, 0.35, COR.verde, 0.012);
  const pint = (z: number, r: number, c1: string, c2: string) => {const a = malha(new THREE.CircleGeometry(r, 72), fosco(c1), 0, 0.02, z), b = malha(new THREE.RingGeometry(r + 0.25, r + 0.55, 72), fosco(c2), 0, 0.02, z); a.rotation.x = b.rotation.x = -Math.PI / 2; g.add(a, b);};
  pint(1.5, 4.7, COR.azulClaro, COR.branco); pint(-23, 4.4, '#246DCB', COR.amarelo); pint(-53.5, 4.6, COR.verde, COR.branco); pint(-74, 4.8, COR.azulClaro, COR.branco); pint(-97, 4.7, '#246DCB', COR.amarelo); pint(-116, 4.6, COR.verde, COR.branco); pint(-136, 4.8, COR.azulClaro, COR.branco); pint(-160, 4.9, '#6CC76A', COR.branco);
  for (const l of [-1, 1]) {g.add(malha(new THREE.BoxGeometry(0.9, 1.5, L), fosco(COR.branco), l * 7.4, 0.75, zc)); g.add(malha(new THREE.BoxGeometry(0.45, 0.5, L), fosco(COR.verde), l * 6.85, 0.75, zc));}
  sombra(g); g.traverse((o) => {o.castShadow = false;});
  const M = new THREE.Matrix4(), C = new THREE.Color(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), U = new THREE.Vector3(1, 1, 1);
  const NL = 154, lamp = new THREE.InstancedMesh(new THREE.SphereGeometry(0.27, 14, 10), new THREE.MeshBasicMaterial(), NL); for (let i = 0; i < NL; i++) lamp.setMatrixAt(i, M.makeTranslation(i % 2 ? 7.4 : -7.4, 1.62, Z0 - 2 - (i >> 1) * 3)); lamp.frustumCulled = false; g.add(lamp);
  const s = new THREE.Shape(); ([[-1.1, -0.5], [0, 0.45], [1.1, -0.5], [1.1, 0.15], [0, 1.1], [-1.1, 0.15]] as const).forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
  const sg = new THREE.ShapeGeometry(s); sg.rotateX(-Math.PI / 2); const zs: number[] = []; for (let z = -7; z > -178; z -= 2.1) if (![-23, -53.5, -74, -97, -116, -136, -160].some((q) => Math.abs(z - q) < 6)) zs.push(z);
  const seta = new THREE.InstancedMesh(sg, new THREE.MeshBasicMaterial(), zs.length); zs.forEach((z, i) => seta.setMatrixAt(i, M.compose(V.set(0, 0.03, z), Q, U))); seta.frustumCulled = false; g.add(seta);
  const nb = 90, bk = new THREE.InstancedMesh(new THREE.SphereGeometry(0.5, 12, 8), new THREE.MeshBasicMaterial(), nb); bk.frustumCulled = false; g.add(bk);
  return {grupo: g, atualizar(t) {
    const f = Math.floor(t * 9); for (let i = 0; i < NL; i++) lamp.setColorAt(i, C.set(((i >> 1) + f) % 3 === 0 ? COR.amarelo : '#FFFFFF')); lamp.instanceColor!.needsUpdate = true;
    zs.forEach((_, i) => {const k = (((i - t * 16) % 6) + 6) % 6; seta.setColorAt(i, C.set(k < 1.5 ? COR.amarelo : '#8CC2FF'));}); seta.instanceColor!.needsUpdate = true;
    for (let i = 0; i < nb; i++) {const l = i % 2 ? 1 : -1; bk.setMatrixAt(i, M.makeTranslation(l * (10 + ale(i) * 9), -3 - ale(i, 1) * 8 + Math.sin(t + i) * 0.4, 20 - ale(i, 2) * 225)); bk.setColorAt(i, C.set([COR.azulClaro, COR.verde, COR.azul][i % 3]));} bk.instanceMatrix.needsUpdate = true; bk.instanceColor!.needsUpdate = true;
  }};
};
/** Estouros de partículas e ondas de choque nos toques. */
const faiscas = (): Modulo => {
  const B: [number, number, number, number, number, string[]][] = [[P.caro + 0.02, 1, 4, 4, 14, [COR.vermelho, COR.amarelo]], [FLIP1, 0, 1, 4, 10, [COR.branco, COR.amarelo]], ...HITS.map((h): [number, number, number, number, number, string[]] => [h.t, h.x, 1.2, h.z, 9, [COR.amarelo, COR.branco]]), [FLIP2, 0, 1, -37.6, 10, [COR.branco, COR.amarelo]],
    [TOQUE, 0, 3.4, -53.5, 34, [COR.verde, COR.branco, COR.amarelo]], [SAIDA, 1.3, 6.4, -76, 14, [COR.verdeVivo, COR.branco]], ...ITENS_T.map((h, i): [number, number, number, number, number, string[]] => [h, ITENS_X[i], 1.5, -96, 8, [COR.amarelo, COR.branco]]), [BATE, 1.5, 1.5, -115, 12, [COR.amarelo, COR.branco]], [P.compra, 0, 5, -118, 22, [COR.verdeVivo, COR.amarelo, COR.branco]],
    [BOTAO, 0, 2.6, -136, 34, [COR.verdeVivo, COR.amarelo, COR.branco, COR.azulClaro]], [VIRA, 0, 3.6, -136, 14, [COR.branco, COR.amarelo]], [P.casa, 0, 2.6, -157, 34, [COR.verdeVivo, COR.amarelo, COR.branco, COR.vermelho]], [P.oti2 + 0.04, 0, 14.6, -184, 40, [COR.amarelo, COR.branco, COR.verdeVivo]], [P.tela + 0.06, 0, 8.4, -184.2, 30, [COR.amarelo, COR.branco, COR.verdeVivo]]];
  const N = B.reduce((a, b) => a + b[4], 0), im = new THREE.InstancedMesh(new THREE.BoxGeometry(0.36, 0.36, 0.09), new THREE.MeshBasicMaterial(), N), g = new THREE.Group(); im.frustumCulled = false; g.add(im);
  const C = new THREE.Color(); let j = 0; B.forEach((b) => {for (let i = 0; i < b[4]; i++) im.setColorAt(j++, C.set(b[5][i % b[5].length]));});
  const ondas = B.map((b) => {const o = malha(new THREE.RingGeometry(0.82, 1, 56), new THREE.MeshBasicMaterial({color: '#fff', transparent: true, depthWrite: false})); o.rotation.x = b[2] > 6 ? 0 : -Math.PI / 2; o.position.set(b[1], b[2] > 6 ? b[2] : 0.06, b[3]); g.add(o); return o;});
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), V = new THREE.Vector3(), S = new THREE.Vector3();
  return {grupo: g, atualizar(t) {
    let q = 0; B.forEach(([t0, x, y, z, n], k) => {
      const u = t - t0, vivo = u >= 0 && u < 1.1, f = n > 20 ? 1.35 : 0.9, frente = y > 6 && z < -180;
      for (let i = 0; i < n; i++, q++) {
        if (!vivo) {im.setMatrixAt(q, M.makeScale(0, 0, 0)); continue;}
        const a = (i / n) * 6.283 + ale(i, k), v = (5 + ale(i, k + 3) * 7) * f, r = (1 - Math.exp(-2.6 * u)) / 2.6 + 0.1, up = (6 + ale(i, k + 5) * 8) * f;
        if (frente) V.set(x + Math.cos(a) * v * r * 1.5, y + Math.sin(a) * v * r * 1.5 - 5 * u * u, z + 1.5); else V.set(x + Math.cos(a) * v * r, Math.max(0.1, y + up * r * 1.4 - 9 * u * u), z + Math.sin(a) * v * r);
        im.setMatrixAt(q, M.compose(V, Q.setFromEuler(E.set(u * (4 + i), u * 7 + i, i)), S.setScalar(Math.max(0.001, Math.min(1, u * 18) * (1 - EASE.accelExit(u / 1.1))))));
      }
      const o = ondas[k], w = u / 0.45; o.visible = u >= 0 && w < 1 && B[k][3] > -180; if (o.visible) {o.scale.setScalar(0.5 + EASE.whip(w) * (n > 20 ? 6.5 : 3.2)); (o.material as THREE.MeshBasicMaterial).opacity = 0.85 * (1 - w);}
    }); im.instanceMatrix.needsUpdate = true;
  }};
};
/** Rastro atrás da bolinha. */
const rastro = (): Modulo => {
  const g = new THREE.Group(), N = 22, L = [...Array(N).keys()].map((i) => {const m = new THREE.MeshBasicMaterial({color: '#fff', transparent: true, opacity: 0.13 * (1 - i / N), depthWrite: false}); const o = malha(new THREE.SphereGeometry(RAIO * 0.92 * (1 - i / N), 20, 14), m); g.add(o); return {o, m};});
  return {grupo: g, atualizar(t) {
    const verde = t > SAIDA, on = (t > FLIP1 && t < P.mandar - 0.15) || (t > SAIDA + 0.1 && t < VIRA - 0.05);
    L.forEach(({o, m}, i) => {const s = t - (i + 1) * 0.0085; o.visible = on && s > (verde ? SAIDA : FLIP1); if (!o.visible) return; const [x, y, z] = verde ? posVerde(s) : posPapel(s); o.position.set(x, y, z); m.color.set(verde ? COR.verdeVivo : '#fff');});
  }};
};
export const criarMundo = (cv: HTMLCanvasElement, img: HTMLImageElement) => {
  const r = new THREE.WebGLRenderer({canvas: cv, antialias: true, preserveDrawingBuffer: true}); r.setPixelRatio(1); r.setSize(WIDTH, HEIGHT, false); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap;
  const c = new THREE.Scene(); c.background = new THREE.Color(COR.azulFundo); c.fog = new THREE.Fog(COR.azulFundo, 44, 84);
  const pm = new THREE.PMREMGenerator(r); c.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; c.environmentIntensity = 0.34;
  const logo = new THREE.Texture(img); logo.colorSpace = THREE.SRGBColorSpace; logo.anisotropy = 8; logo.needsUpdate = true;
  c.add(new THREE.HemisphereLight('#ffffff', '#7FB0F5', 0.55)); const sol = new THREE.DirectionalLight('#FFF4E0', 1.75); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); sol.shadow.bias = -0.0006; sol.shadow.normalBias = 0.05; sol.shadow.radius = 5;
  Object.assign(sol.shadow.camera, {left: -13, right: 13, top: 20, bottom: -20, near: 1, far: 70}); c.add(sol, sol.target);
  const rec = desenhoReceita(), ms: Modulo[] = [mesa(), criarPapel(rec), ...PECAS(logo, rec), faiscas(), rastro()]; ms.forEach((m) => c.add(m.grupo));
  const k = new THREE.PerspectiveCamera(38, WIDTH / HEIGHT, 1, 140);
  const TREME: [number, number][] = [[P.caro + 0.02, 0.35], ...HITS.map((h): [number, number] => [h.t, 0.13]), [TOQUE, 0.42], [BATE, 0.15], [BOTAO, 0.4], [HOPS[2], 0.2], [P.oti2 + 0.02, 0.2], [LANDS[0], 0.12]];
  return {atualizar(t: number) {
    ms.forEach((m) => m.atualizar(t)); let s = 0; TREME.forEach(([h, a]) => {s += golpe(t, h, 0.28) * a;});
    const bola = t < P.mandar ? posPapel(t) : t > SAIDA && t < VIRA ? posVerde(t) : [0, 0, 0], fx = (t > FLIP1 && t < 18 ? bola[0] * 0.07 : 0) + Math.sin(t * 0.9) * 0.12, fy = cam.y(t), fz = cam.z(t), d = cam.d(t), a = (cam.p(t) * Math.PI) / 180;
    k.position.set(fx * 1.6 + Math.sin(t * 91) * s, fy + Math.sin(a) * d + Math.cos(t * 83) * s, fz + Math.cos(a) * d); k.lookAt(fx, fy, fz); k.rotateZ(Math.sin(t * 77) * s * 0.012);
    sol.position.set(-9, 26, fz + 9); sol.target.position.set(0, 0, fz - 3); sol.target.updateMatrixWorld(); r.render(c, k);
  }, destruir() {r.dispose(); r.forceContextLoss();}};
};
