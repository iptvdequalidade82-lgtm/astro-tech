import * as THREE from 'three';
import {HEIGHT, INSTA, WIDTH} from '../config';
import {mistura, seg} from '../lib/tempo';
import {COR, OURO, ale, malha, mat, sombra} from './base';
import {LOGO_FIM, SALTOS, criarEstacoes, lente} from './estacoes';
import {NOMES, capsula, criarCarrinho, produto} from './pecas';
import {B, camera, dCarro, giroCarro, xCarro, yCarro} from './rota';
import type {Texturas} from './texturas';

/** Cores de cada trecho, por segundo: [t, fundo claro, fundo escuro, piso claro, piso escuro]. */
const ZONAS: [number, string, string, string, string][] = [
  [0, '#EE1014', '#B90408', '#F4EFEE', '#E0070C'], [2.98, '#EE1014', '#B90408', '#F4EFEE', '#E0070C'],
  [3.08, '#FFD21F', '#FFB800', '#FFFFFF', '#FFC90A'], [6.6, '#FFD21F', '#FFB800', '#FFFFFF', '#FFC90A'],
  [6.7, '#E80C10', '#A80306', '#F4EFEE', '#C60509'], [8.98, '#E80C10', '#A80306', '#F4EFEE', '#C60509'],
  [9.08, '#19D4FF', '#00AEE8', '#FFFFFF', '#1FB9EE'], [10.28, '#19D4FF', '#00AEE8', '#FFFFFF', '#1FB9EE'],
  [10.38, '#F2181B', '#B50509', '#FFF4D6', '#E0070C'], [11.68, '#F2181B', '#B50509', '#FFF4D6', '#E0070C'],
  [11.78, '#FFD21F', '#FFB800', '#FFFFFF', '#FFC90A'], [14.04, '#FFD21F', '#FFB800', '#FFFFFF', '#FFC90A'],
  [14.12, '#19D4FF', '#00AEE8', '#FFFFFF', '#1FB9EE'], [15.5, '#19D4FF', '#00AEE8', '#FFFFFF', '#1FB9EE'],
  [15.72, '#19D4FF', '#00AEE8', '#FFFFFF', '#1FB9EE'], [17.6, '#19D4FF', '#00AEE8', '#FFFFFF', '#1FB9EE'],
  [17.7, '#EE1014', '#B00307', '#F4EFEE', '#D2060A'], [99, '#EE1014', '#B00307', '#F4EFEE', '#D2060A'],
];
const cores = ZONAS.map((z) => z.slice(1).map((c) => new THREE.Color(c as string)));

export const criarMundo = (canvas: HTMLCanvasElement, tex: Texturas) => {
  const r = new THREE.WebGLRenderer({canvas, antialias: true, preserveDrawingBuffer: true});
  r.setSize(WIDTH, HEIGHT, false); r.toneMapping = THREE.NoToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
  const cena = new THREE.Scene(), cam = new THREE.PerspectiveCamera(50, WIDTH / HEIGHT, 0.3, 160);

  // estúdio de luz só para reflexos
  const pm = new THREE.PMREMGenerator(r), est = new THREE.Scene(); est.background = new THREE.Color('#8D8784');
  const lz = (x: number, y: number, z: number, w: number, h: number, k: number) => { const m = new THREE.MeshBasicMaterial({color: new THREE.Color(k, k, k), side: THREE.DoubleSide}); const o = malha(new THREE.PlaneGeometry(w, h), m, x, y, z); o.lookAt(0, 0, 0); est.add(o); };
  lz(0, 9, 2, 9, 3, 5); lz(0, 8, -7, 7, 2, 4); lz(-9, 3, 5, 2, 8, 4); lz(9, 4, 4, 2, 7, 3.4); lz(0, 3, 10, 6, 3, 2.2); lz(0, -9, 0, 20, 20, 0.35);
  cena.environment = pm.fromScene(est, 0.02).texture; cena.environmentIntensity = 0.72;
  const amb = new THREE.HemisphereLight('#ffffff', '#ffd9cf', 0.95), sol = new THREE.DirectionalLight('#fff7ec', 2.0);
  sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); sol.shadow.camera.left = -14; sol.shadow.camera.right = 14; sol.shadow.camera.top = 20; sol.shadow.camera.bottom = -20; sol.shadow.camera.near = 1; sol.shadow.camera.far = 70; sol.shadow.bias = -0.0006; sol.shadow.normalBias = 0.035; sol.shadow.radius = 4;
  cena.add(amb, sol, sol.target);
  const nevoa = new THREE.Fog('#ff0000', 34, 105); cena.fog = nevoa;

  // fundo: raios de encarte girando em volta do ponto de fuga
  const un = {uA: {value: new THREE.Color()}, uB: {value: new THREE.Color()}, uC: {value: new THREE.Vector2()}, uT: {value: 0}};
  const ceu = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({uniforms: un, depthWrite: false, depthTest: false, vertexShader: 'varying vec2 v;void main(){v=position.xy;gl_Position=vec4(position.xy,1.,1.);}', fragmentShader: `varying vec2 v;uniform vec3 uA,uB;uniform vec2 uC;uniform float uT;void main(){vec2 p=(v-uC)*vec2(.5625,1.);float a=atan(p.y,p.x)/6.28318*22.+uT;float f=abs(fract(a)-.5);float w=fwidth(a);float k=smoothstep(.25-w,.25+w,f);k=mix(.5,k,smoothstep(.04,.5,length(p)));vec3 c=mix(uB,uA,k);c+=.10*exp(-length(p)*2.6);gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}`}));
  ceu.frustumCulled = false; ceu.renderOrder = -10; cena.add(ceu);

  // piso xadrez encerado, cor por trecho
  const up = {uP1: {value: new THREE.Color()}, uP2: {value: new THREE.Color()}};
  const pm2 = new THREE.MeshStandardMaterial({color: '#fff', roughness: 0.22}); pm2.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, up); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;uniform vec3 uP1,uP2;').replace('#include <color_fragment>', `vec2 q=vW.xz/2.2;vec2 w2=max(fwidth(q),1e-4);vec2 i2=2.*(abs(fract((q-.5*w2)*.5)-.5)-abs(fract((q+.5*w2)*.5)-.5))/w2;float ch=.5-.5*i2.x*i2.y;diffuseColor.rgb=mix(uP1,uP2,ch);`);
  };
  const piso = malha(new THREE.PlaneGeometry(130, 190), pm2); piso.rotation.x = -Math.PI / 2; piso.receiveShadow = true; cena.add(piso);

  // bandeirinhas atravessando a pista
  const tri = new THREE.Shape(); tri.moveTo(-0.3, 0); tri.lineTo(0.3, 0); tri.lineTo(0, -0.68); const nF = 41, nB = 27;
  const ban = new THREE.InstancedMesh(new THREE.ShapeGeometry(tri), new THREE.MeshStandardMaterial({side: THREE.DoubleSide, roughness: 0.6}), nF * nB), cb = [COR.yellow, COR.white, COR.cyan, COR.red].map((c) => new THREE.Color(c));
  for (let i = 0; i < nF * nB; i++) ban.setColorAt(i, cb[(i + Math.floor(i / nB)) % 4]); ban.frustumCulled = false; cena.add(ban);
  /** Trechos sem bandeirinha, para nunca tapar letreiro. */
  const TAPA = [[25, 37], [47, 54], [62, 69], [77, 105], [104, 124], [128, 143], [152, 221]];
  const fioD = (k: number) => 4 + k * 6.05;

  // laterais: ilhas de promoção com produto gigante sobre pilha de caixas
  const ilhas: {g: THREE.Group; d: number}[] = [];
  for (let i = 0; i < 40; i++) { const s = i % 2 ? 1 : -1, d = 8 + (i >> 1) * 11.4 + (i % 2) * 4; if (d > 34 && d < 97) continue; if (Math.abs(d - 101) < 7 || Math.abs(d - 192) < 5 || d > 230) continue;
    const g = new THREE.Group(), n = NOMES[(i * 7) % NOMES.length], cor = [COR.red, COR.yellow, COR.cyan][i % 3]; g.add(malha(new THREE.CylinderGeometry(1.75, 1.95, 0.9, 30), mat(cor, 0.3), 0, 0.45, 0), malha(new THREE.CylinderGeometry(1.8, 1.8, 0.14, 30), mat('#fff', 0.3), 0, 0.95, 0)); sombra(g);
    const p = produto(tex, n, 3.6); p.position.y = 1; p.castShadow = true; g.add(p); g.position.set(s * (7.4 + ale(i) * 0.8), 0, -d); g.rotation.y = -s * 0.3; cena.add(g); ilhas.push({g, d}); }

  // riscos de velocidade
  const nR = 46, risc = new THREE.InstancedMesh(new THREE.BoxGeometry(0.035, 0.035, 1), new THREE.MeshBasicMaterial({color: '#fff', transparent: true, opacity: 0.55, depthWrite: false}), nR); risc.frustumCulled = false; cena.add(risc);

  // carrinho, pilotos e compras
  const car = criarCarrinho(tex.marca), carro = new THREE.Group(), corpo = new THREE.Group(); corpo.add(car.grupo); carro.add(corpo); cena.add(carro); const ESC = 0.86; carro.scale.setScalar(ESC);
  const pil = [0, 1].map(() => { const c = capsula(0.38, 1.75), p = new THREE.Group(); p.add(c); cena.add(p); return p; });
  const compras = SALTOS.map(([n]) => { const p = produto(tex, n, 1.05); cena.add(p); return p; });
  const poeira = new THREE.InstancedMesh(new THREE.SphereGeometry(0.16, 10, 8), mat('#fff', 0.9), 26); poeira.frustumCulled = false; cena.add(poeira);
  const moedasC = Array.from({length: 9}, (_, i) => { const m = malha(new THREE.CylinderGeometry(0.17, 0.17, 0.045, 18), OURO(), (ale(i, 1) - 0.5) * 0.8, 1.05 + ale(i, 2) * 0.3, -0.1 + ale(i, 3) * 0.5); m.rotation.set(ale(i, 4) * 3, 0, ale(i, 5) * 3); m.castShadow = true; corpo.add(m); return m; });

  // cápsulas oficiais do logo, na assinatura
  const cw = LOGO_FIM.h * 1.4, oficial = new THREE.Mesh(new THREE.PlaneGeometry(cw, LOGO_FIM.h), new THREE.MeshBasicMaterial({map: tex.capsulas, transparent: true, depthWrite: false})); oficial.position.set(0, LOGO_FIM.y, LOGO_FIM.z + 0.3); cena.add(oficial);

  const ests = criarEstacoes(tex, INSTA); ests.forEach((e) => cena.add(e.grupo));

  const o = new THREE.Object3D(), v = new THREE.Vector3(), qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), eu = new THREE.Euler();
  const posCarro = (t: number) => ({x: xCarro(t), y: yCarro(t), z: -dCarro(t)});
  const atualizar = (t: number) => {
    // cor do trecho
    let i = 0; while (i < ZONAS.length - 2 && t > ZONAS[i + 1][0]) i++; const k = seg(t, ZONAS[i][0], ZONAS[i + 1][0], 0, 1, 'softInOut'), a = cores[i], b = cores[i + 1];
    un.uA.value.lerpColors(a[0], b[0], k); un.uB.value.lerpColors(a[1], b[1], k); up.uP1.value.lerpColors(a[2], b[2], k); up.uP2.value.lerpColors(a[3], b[3], k); nevoa.color.lerpColors(un.uB.value, un.uA.value, 0.5); un.uT.value = t * 0.42;
    // câmera
    const c = camera(t); lente.d = c.d; cam.position.set(c.x, c.y, -c.d); cam.up.set(Math.sin(c.rola), Math.cos(c.rola), 0); cam.lookAt(c.ox, c.oy, -c.od); cam.fov = c.fov; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    v.set(0, 3, -c.d - 60).project(cam); un.uC.value.set(v.x, v.y);
    // carrinho
    const p = posCarro(t), va = (dCarro(t + 0.03) - dCarro(t - 0.03)) / 0.06, vf = (dCarro(t + 0.1) - dCarro(t + 0.04)) / 0.06, ac = Math.max(-1, Math.min(1, (vf - va) / 9)), lat = (xCarro(t + 0.06) - xCarro(t - 0.06)) / 0.12, vy = (yCarro(t + 0.02) - yCarro(t - 0.02)) / 0.04;
    carro.position.set(p.x, p.y, p.z); carro.rotation.set(0, giroCarro(t) - lat * 0.09, 0); corpo.rotation.set(ac * 0.16 + vy * 0.022, 0, -lat * 0.05); corpo.position.y = 0.025 * Math.abs(Math.sin(t * 31)) * Math.min(1, va / 10);
    car.rodas.forEach((w) => { w.rotation.x = -dCarro(t) / (0.15 * ESC); }); moedasC.forEach((m, j) => { m.visible = t > B.econ + 0.45 + j * 0.09; });
    carro.updateMatrixWorld(true);
    // pilotos: de pé no cesto, balançam com atraso; no fim saltam para cima do logo
    pil.forEach((q, j) => {
      const s = j ? 1 : -1, at = t - 0.07 - j * 0.035, la = (xCarro(at + 0.06) - xCarro(at - 0.06)) / 0.12, v1 = (dCarro(at + 0.03) - dCarro(at - 0.03)) / 0.06, v2 = (dCarro(at + 0.1) - dCarro(at + 0.04)) / 0.06, aa = Math.max(-1.2, Math.min(1.2, (v2 - v1) / 8));
      const hop = Math.abs(Math.sin(t * 7.3 + j * 1.5)) * 0.1 + Math.max(0, vy) * 0.03;
      o.position.set(s * 0.37, 1.95 + hop, 0.18 + j * 0.12); o.rotation.set(aa * 0.38, 0, -la * 0.1 - s * 0.24 + 0.06 * Math.sin(t * 7.3 + j)); o.scale.setScalar(1); corpo.add(o); o.updateWorldMatrix(true, false); o.matrixWorld.decompose(q.position, q.quaternion, v); corpo.remove(o);
      qa.setFromEuler(eu.set(0, 0, -Math.PI / 2)); q.quaternion.multiply(qa); q.scale.setScalar(ESC * 1.08);
      const t0 = B.fim - 0.22 + j * 0.1, dur = 0.62, kk = Math.max(0, Math.min(1, (t - t0) / dur));
      if (kk > 0) {
        // pouso na pose do logo oficial
        const ax = j ? 0.47 : -0.62, ay = j ? 0.18 : -0.52, rot = j ? -0.93 : 0.33, u = Math.max(0, t - t0 - dur), e = Math.exp(-u * 9) * Math.cos(u * 26);
        const px = LOGO_FIM.h * 0.44 * ax * 1.1, py = LOGO_FIM.y + LOGO_FIM.h * 0.44 * ay * 0.8;
        q.position.set(mistura(q.position.x, px, kk), mistura(3.4, py, kk) + 4 * 4.2 * kk * (1 - kk), mistura(-dCarro(t) + 6.5, LOGO_FIM.z + 0.6, kk));
        qb.setFromEuler(eu.set(0, 0, rot + (1 - kk) * (j ? -9 : 9))); q.quaternion.copy(qb); const es = mistura(1.0, 1.42, kk); q.scale.set(es * (1 + 0.12 * (kk === 1 ? e : 0)), es * (1 - 0.18 * (kk === 1 ? e : 0)), es);
      }
      q.visible = t < B.fim + 0.62;
    });
    const ko = seg(t, B.fim + 0.6, B.fim + 0.95, 0.86, 1, 'popOver'); oficial.visible = t >= B.fim + 0.62; oficial.scale.setScalar(ko * (1 + 0.012 * Math.sin(t * 5)));
    // compras: arco da gôndola ao cesto
    compras.forEach((m, j) => {
      const [, ts, s, pos] = SALTOS[j], dur = 0.62, kk = Math.max(0, Math.min(1, (t - ts) / dur)); m.visible = t > ts && t < B.entra + 0.3; if (!m.visible) return;
      v.set(...pos).applyMatrix4(corpo.matrixWorld); const zi = -dCarro(ts + dur) - 0.5, yf = v.y + (kk === 1 ? 0.03 * Math.abs(Math.sin(t * 13 + j)) : 0);
      m.position.set(mistura(s * 4.1, v.x, kk), mistura(2.2, yf, kk) + 4 * 1.7 * kk * (1 - kk), mistura(zi, v.z, kk)); m.rotation.set(0, kk < 1 ? (1 - kk) * s * 7 : 0.3 * Math.sin(j * 2), (j % 2 ? 1 : -1) * 0.13 + (1 - kk) * s * 2); m.scale.setScalar(mistura(1.5, ESC, kk));
    });
    // poeirinha nas freadas e pousos
    for (let j = 0; j < 26; j++) { const ev = [1.75, 7.0, B.salta + 0.5, B.tela + 0.24, 18.0][j % 5], u = t - ev - ale(j) * 0.12, l = 0.5; o.scale.setScalar(u > 0 && u < l ? (0.6 + ale(j, 1)) * Math.sin((u / l) * Math.PI) : 0); const z0 = -dCarro(ev); o.position.set(xCarro(ev) + (ale(j, 2) - 0.5) * (1 + u * 7), 0.15 + u * 1.2, z0 + 0.8 + ale(j, 3) * 1.5 + u); o.rotation.set(0, 0, 0); o.updateMatrix(); poeira.setMatrixAt(j, o.matrix); } poeira.instanceMatrix.needsUpdate = true;
    // riscos
    const fr = Math.max(0, Math.min(1, (Math.abs(c.v) - 11) / 16)); risc.visible = fr > 0; if (fr > 0) { for (let j = 0; j < nR; j++) { const an = ale(j) * Math.PI * 2, ra = 3.4 + ale(j, 1) * 4.5, prof = 42; const zz = (((ale(j, 2) * prof - c.d * 1.0) % prof) + prof) % prof; o.position.set(Math.cos(an) * ra, Math.max(0.3, 3 + Math.sin(an) * ra), -c.d - zz); o.rotation.set(0, 0, 0); o.scale.set(1, 1, 1 + fr * 5); o.updateMatrix(); risc.setMatrixAt(j, o.matrix); } risc.instanceMatrix.needsUpdate = true; (risc.material as THREE.MeshBasicMaterial).opacity = 0.5 * fr; }
    // bandeirinhas
    for (let f = 0; f < nF; f++) for (let j = 0; j < nB; j++) { const x = (j / (nB - 1) - 0.5) * 21, d = fioD(f), on = Math.sin(t * 5 + f * 1.3 + j * 0.5); o.position.set(x, 9.6 - 1.6 * (1 - (x / 10.5) ** 2) + 0.06 * on, -d); o.rotation.set(0.28 * on + c.v * 0.012, 0, -0.03 * x); o.scale.setScalar(f * 6.05 + 4 > c.d - 2 && d < c.d + 62 && !TAPA.some(([p, q]) => d > p && d < q) && d < 226 ? 1.15 : 0); o.updateMatrix(); ban.setMatrixAt(f * nB + j, o.matrix); } ban.instanceMatrix.needsUpdate = true;
    ilhas.forEach(({g, d}) => { g.visible = d > c.d - 1 && d < c.d + 70; });
    piso.position.z = -c.d - 85; sol.position.set(-9, 22, -c.d + 4); sol.target.position.set(1.5, 0, -c.d - 13); sol.target.updateMatrixWorld();
    ests.forEach((e) => { e.grupo.visible = t >= e.de && t < e.ate; if (e.grupo.visible) e.atualizar(t); });
    r.render(cena, cam);
  };
  return {atualizar, destruir: () => { r.dispose(); pm.dispose(); }};
};
