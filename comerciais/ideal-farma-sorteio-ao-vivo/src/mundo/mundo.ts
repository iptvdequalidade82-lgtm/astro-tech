import * as THREE from 'three';
import {HEIGHT, T, WIDTH} from '../config';
import {mistura, seg} from '../lib/tempo';
import {COR, CROMO, ale, caixa, malha, mat, sombra, trilho} from './base';
import {criarFalas} from './falas';
import {arvore, cil, criarBoneco, criarChurrasco, criarConfete, criarCoracao, criarFogo, criarGlobo, criarLoja, criarMoto, criarPipoca, criarPresente, danca, placaTex, tubo, type Boneco} from './pecas';
import type {Texturas} from './texturas';

const {PI, sin, cos, abs, max, min, exp, atan2} = Math;
/** Batidas que mandam no movimento (s). Usadas também no mapa de som (scripts/som.py). */
export const B = {cai: 0.4, abre: T('moto') - 0.14, sacola: T('ainda') + 0.1, cupom: T('cupom') - 0.05, tarde: T('dia30'), celular: T('ao') - 0.02, churras: T('churrasco') - 0.02, pipoca: T('pipoca') - 0.02, chega: T('chame') + 0.1, abraco: T('ideal2') + 0.3, moto: T('e3') + 0.1, freia: T('rodas') + 0.12, fim: T('fim') + 0.3};

/** Céu por horário: [t, topo, base, chão, luz do sol, força do sol, luz ambiente]. */
const CEU: [number, string, string, string, string, number, number][] = [
  [0, '#1D9BE8', '#BFEBFF', '#8ED16B', '#fff6e2', 2.3, 1.0], [B.tarde - 0.1, '#1D9BE8', '#BFEBFF', '#8ED16B', '#fff6e2', 2.3, 1.0],
  [T('vivo') - 0.1, '#E8562F', '#FFC36B', '#9CC25A', '#FFB469', 2.1, 0.85], [T('tem'), '#7A2D86', '#FF8A5B', '#6FA060', '#FF9A6A', 1.45, 0.74],
  [T('venha'), '#131A5E', '#6B3FA8', '#4C7F6A', '#9FB4FF', 0.95, 0.66], [99, '#0B1246', '#3E3AA0', '#457565', '#9FB4FF', 0.95, 0.66],
];
const cc = CEU.map((c) => c.slice(1, 5).map((x) => new THREE.Color(x as string)));

/** Câmera: [t, x, y, z, olha x, y, z, lente]. */
const CAM: number[][] = [
  [0, 3.2, 1.5, 13.5, 0, 5.6, 3, 62], [0.4, 2.4, 1.9, 16.4, 0, 5.2, 3, 54], [1.9, 0.6, 2.8, 17.8, 0, 5.0, 3, 50], [3.3, -1.2, 3.2, 17.0, 0, 5.2, 3, 50],
  [4.0, -4.6, 2.6, 13.6, 0, 5.4, 0, 60], [5.0, -3.4, 3.6, 16.2, 0, 7.4, 0, 55], [6.2, -1.6, 4.4, 17.0, 0, 7.4, 0, 53], [6.9, 2.4, 3.6, 17.4, 0, 5.0, 3, 52], [8.5, 1.2, 3.0, 16.6, 0, 4.7, 3, 50],
  [9.2, -1.4, 2.4, 16.0, 0, 4.7, 4, 52], [10.0, -4.4, 2.5, 15.2, 0, 4.7, 3.6, 52], [11.0, 2.0, 3.0, 15.6, 0.4, 4.7, 3.6, 52], [11.7, 9.4, 3.2, 18.0, 8.9, 5.4, 3, 51],
  [14.2, 7.6, 3.4, 17.6, 8.9, 5.3, 3, 50], [15.2, 7.4, 3.6, 17.4, 9.1, 5.3, 3, 50], [17.65, 10.8, 3.6, 17.6, 9.1, 5.3, 3, 50], [18.3, 2.2, 3.8, 19.6, 0, 7.4, 0, 52], [19.7, -0.8, 4.4, 20.0, 0, 7.2, 0, 50],
  [20.25, -7.0, 2.6, 18.6, -8.3, 4.9, 3, 52], [22.3, -9.6, 3.0, 18.4, -8.3, 4.7, 3, 50], [23.15, -5.2, 2.4, 17.6, -3.8, 4.0, 6, 52], [23.75, -3.0, 2.6, 17.4, -3.5, 4.0, 6, 51], [24.2, 2.8, 2.6, 18.0, 3.6, 4.4, 6, 52],
  [24.6, 3.9, 3.0, 18.6, 3.0, 4.8, 5, 52], [25.3, 1.5, 4.6, 22.6, 0, 5.4, 1, 52], [26.6, -3.8, 7.0, 23.6, 0, 5.2, 1, 52], [28.4, 3.2, 5.6, 22.4, 0, 5.5, 1, 52],
  [29.2, 1.8, 5.0, 17.6, 0, 7.4, 0, 53], [31.9, -1.4, 5.6, 18.2, 0, 7.7, 0, 52], [32.6, 3.4, 2.2, 20.4, 2.0, 5.2, 3, 55], [33.6, -1.6, 2.0, 21.0, -0.6, 5.2, 3, 54], [34.6, 0.4, 3.2, 21.6, 0, 5.5, 2, 53], [35.6, 0, 4.6, 24.6, 0, 5.6, 1, 50], [38, 0, 4.8, 23.9, 0, 5.6, 1, 50],
];
const cam7 = [1, 2, 3, 4, 5, 6, 7].map((i) => trilho(CAM.map((k) => [k[0], k[i]])));

export const criarMundo = (canvas: HTMLCanvasElement, tex: Texturas) => {
  const r = new THREE.WebGLRenderer({canvas, antialias: true, preserveDrawingBuffer: true}); r.setSize(WIDTH, HEIGHT, false); r.toneMapping = THREE.NoToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap;
  const cena = new THREE.Scene(), cam = new THREE.PerspectiveCamera(50, WIDTH / HEIGHT, 0.3, 160);
  // estúdio de luz só para reflexos
  const pm = new THREE.PMREMGenerator(r), est = new THREE.Scene(); est.background = new THREE.Color('#8A8F98');
  const lz = (x: number, y: number, z: number, w: number, h: number, k: number) => { const o = malha(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({color: new THREE.Color(k, k, k), side: THREE.DoubleSide}), x, y, z); o.lookAt(0, 0, 0); est.add(o); };
  lz(0, 9, 2, 9, 3, 5); lz(-9, 3, 5, 2, 8, 4); lz(9, 4, 4, 2, 7, 3.4); lz(0, 3, 10, 6, 3, 2.2); lz(0, -9, 0, 20, 20, 0.4); cena.environment = pm.fromScene(est, 0.02).texture;
  const amb = new THREE.HemisphereLight('#ffffff', '#cfe6ff', 1), sol = new THREE.DirectionalLight('#fff', 2.2); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); Object.assign(sol.shadow.camera, {left: -17, right: 17, top: 17, bottom: -14, near: 1, far: 70}); sol.shadow.bias = -0.0006; sol.shadow.normalBias = 0.035; sol.shadow.radius = 4;
  const lamp = [-6.5, 6.5].map((x) => { const p = new THREE.PointLight('#FFB45C', 0, 26, 1.4); p.position.set(x, 6.6, 9.5); cena.add(p); return p; }); cena.add(amb, sol, sol.target);

  // céu
  const un = {uA: {value: new THREE.Color()}, uB: {value: new THREE.Color()}, uN: {value: 0}, uT: {value: 0}};
  const ceu = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({uniforms: un, depthWrite: false, depthTest: false, vertexShader: 'varying vec2 v;void main(){v=position.xy;gl_Position=vec4(position.xy,1.,1.);}', fragmentShader: `varying vec2 v;uniform vec3 uA,uB;uniform float uN,uT;float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}void main(){vec3 c=mix(uB,uA,smoothstep(-.75,.95,v.y));vec2 g=(v+vec2(uT*.004,0.))*vec2(14.,25.);vec2 i=floor(g);vec2 f=fract(g)-.5;float s=h(i);float d=length(f-(vec2(h(i+3.),h(i+7.))-.5)*.6);c+=uN*step(.62,s)*smoothstep(.07,.02,d)*(.5+.5*sin(uT*3.+s*40.))*smoothstep(-.1,.5,v.y);gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}`})); ceu.frustumCulled = false; ceu.renderOrder = -10; cena.add(ceu);
  const nuvem = mat('#ffffff', 0.9), nuvens = Array.from({length: 9}, (_, i) => { const g = new THREE.Group(); for (let j = 0; j < 5; j++) { const b = malha(new THREE.SphereGeometry(1.1 + ale(i, j) * 0.9, 18, 14), nuvem, (j - 2) * 1.25, ale(i, j + 5) * 0.7, ale(i, j + 9)); b.scale.y = 0.75; g.add(b); } g.position.set(((i * 7.7) % 46) - 23, 6 + ale(i, 20) * 13, -15 - ale(i, 21) * 14); cena.add(g); return g; });

  // maquete: placa de grama, calçada, rua
  const grama = new THREE.MeshStandardMaterial({roughness: 0.85}), mq = new THREE.Group(); cena.add(mq);
  mq.add(caixa(34, 1.4, 25, 0.5, grama, 0, -0.78, 3), caixa(34.02, 0.9, 24.6, 0.4, mat('#A9713F', 0.9), 0, -1.7, 3), caixa(33.9, 0.16, 7.4, 0.05, mat('#AEBBCB', 0.7), 0, -0.04, 3.7), caixa(33.96, 0.1, 6.4, 0.04, mat('#59606E', 0.8), 0, -0.05, 10.7), caixa(33.9, 0.2, 0.24, 0.05, mat('#fff', 0.5), 0, -0.02, 7.45));
  for (let i = 0; i < 13; i++) mq.add(caixa(1.4, 0.03, 0.2, 0.01, mat('#fff', 0.6), -15.6 + i * 2.6, 0.01, 11.2)); mq.traverse((o) => { o.receiveShadow = true; });
  const loja = criarLoja(tex); cena.add(loja.grupo);
  // vizinhança em miniatura
  const verdes: THREE.Object3D[] = []; [[-7.6, 1.2, 3.0], [7.0, 0.6, 3.2], [-13.4, 5, 3.6], [14.2, 4.6, 3.4], [-11.8, -3, 4.2], [12.2, -3.4, 4.4], [15.3, 0.2, 3.2], [-15.2, -0.4, 3.4]].forEach(([x, z, h]) => { const a = arvore(h); a.position.set(x, 0, z); verdes.push(a); cena.add(a); });
  const casa = (x: number, z: number, w: number, h: number, c: string, tl: string) => { const g = new THREE.Group(); g.add(caixa(w, h, 4, 0.1, mat(c, 0.5), 0, h / 2, 0)); const p = new THREE.Shape(); p.moveTo(-w / 2 - 0.3, 0); p.lineTo(w / 2 + 0.3, 0); p.lineTo(0, w * 0.36); const te = malha(new THREE.ExtrudeGeometry(p, {depth: 4.4, bevelEnabled: false}), mat(tl, 0.5), 0, h, -2.2); g.add(te); for (const s of [-1, 1]) g.add(caixa(w * 0.22, h * 0.3, 0.12, 0.03, mat('#CDEBFF', 0.15), s * w * 0.25, h * 0.6, 2.0)); g.add(caixa(w * 0.2, h * 0.42, 0.12, 0.03, mat(tl, 0.4), 0, h * 0.21, 2.0)); sombra(g); g.position.set(x, 0, z); cena.add(g); };
  casa(-9.4, -4.6, 4.4, 3.4, '#FFD98A', '#D9532C'); casa(9.6, -4.8, 4.6, 3.8, '#FFB9A3', '#3C78B5'); casa(-14.2, -5.2, 3.6, 3, '#BDE6D0', '#C24A3A'); casa(14.4, -5.4, 3.8, 3.2, '#D9CCF5', '#C24A3A');

  // varal de luzes
  const varais: [number[], number[]][] = [[[-5.6, 6.9, 0.3], [-13.6, 6.4, 1.6]], [[5.6, 6.9, 0.3], [13.6, 6.4, 1.6]], [[-5.6, 6.9, 0.3], [-16.2, 7.6, -2.4]], [[5.6, 6.9, 0.3], [16.2, 7.6, -2.4]]]; const nL = 13, bl = new THREE.InstancedMesh(new THREE.SphereGeometry(0.13, 10, 8), new THREE.MeshBasicMaterial({color: '#fff'}), nL * varais.length); bl.frustumCulled = false; cena.add(bl); const oo = new THREE.Object3D();
  varais.forEach(([a, b], v) => { let ant = a; for (let i = 0; i < nL; i++) { const k = (i + 0.5) / nL, p = [mistura(a[0], b[0], k), mistura(a[1], b[1], k) - 1.3 * 4 * k * (1 - k), mistura(a[2], b[2], k)]; cena.add(tubo(ant, p, 0.018, mat('#20242E', 0.6))); ant = p; oo.position.set(p[0], p[1] - 0.12, p[2]); oo.updateMatrix(); bl.setMatrixAt(v * nL + i, oo.matrix); } cena.add(tubo(ant, b, 0.018, mat('#20242E', 0.6))); if (abs(b[0])) { const q = tubo([b[0], 0, b[2]], b, 0.07, mat('#20242E', 0.5)); q.castShadow = true; cena.add(q); } });

  // presente, moto
  const pres = criarPresente(), palco = cil(2.3, 2.45, 0.3, mat('#fff', 0.3), 0, 0.15, 4.4, 60); const aro = cil(2.42, 2.52, 0.14, mat(COR.red, 0.3), 0, 0.07, 4.4, 60); sombra(palco); sombra(aro); pres.grupo.position.set(0, 0, 4.4); const moto = criarMoto(); cena.add(pres.grupo, palco, aro, moto.grupo);
  const rota = new THREE.CatmullRomCurve3([[11.5, 9.0], [8, 8.9], [3, 8.6], [-2.0, 8.2], [-3.8, 9.0], [-2.6, 10.0], [-0.1, 9.5]].map(([x, z]) => new THREE.Vector3(x, 0, z)), false, 'centripetal'); const anda = trilho([[B.moto, 0], [B.moto + 0.9, 0.42], [B.freia - 0.5, 0.78], [B.freia, 0.97], [B.freia + 0.35, 1], [40, 1]]);

  // sacola + globo
  const X1 = 9.0, sac = new THREE.Group(), corpoS = caixa(2.4, 2.7, 1.2, 0.06, mat('#fff', 0.5), 0, 1.35, 0), ft = placaTex(tex.sacola, 2.3, 2.6, false); ft.position.set(0, 1.35, 0.62); sac.add(corpoS, ft); for (const z of [-0.4, 0.4]) { const a = malha(new THREE.TorusGeometry(0.5, 0.055, 10, 24, PI), mat(COR.azul, 0.4), 0, 2.65, z); sac.add(a); }
  const cx = [['#0A86CE', -0.65, 0.7, 0.75], ['#E5141B', 0.05, 0.95, 0.6], ['#FFC21A', 0.7, 0.6, 0.55]].map(([c, x, h, w]) => caixa(w as number, h as number, 0.5, 0.06, mat(c as string, 0.35), x as number, 2.7 + (h as number) / 2 - 0.25, 0)); cx.forEach((c) => sac.add(c)); sombra(sac); ft.castShadow = false; sac.position.set(X1 - 2.1, 0.05, 5.2); cena.add(sac);
  const nC = 90, tc = (i: number) => (i === 0 ? B.cupom : i < 6 ? B.cupom + 0.25 + i * 0.09 : T('quanto') + 0.1 + (i - 6) * 0.029); const globo = criarGlobo(tex, nC, tc, [-3.4, 3.2, 1]); globo.grupo.position.set(X1 + 1.7, 0, 4.4); cena.add(globo.grupo);
  // cupom herói
  const cup = new THREE.Group(); const cf = placaTex(tex.cupom, 4.6, 2.3, false); cf.position.z = 0.05; const cb = caixa(4.72, 2.42, 0.08, 0.03, mat(COR.navy, 0.4)); cup.add(cb, cf); cb.castShadow = true; cena.add(cup);

  // celular ao vivo + locutor
  const X2 = -8.3, alvoRT = new THREE.WebGLRenderTarget(540, 990, {type: THREE.HalfFloatType, samples: 4}), camL = new THREE.PerspectiveCamera(36, 540 / 990, 0.3, 90); const cel = new THREE.Group(); const cw = 3.75, ch = cw * 990 / 540;
  cel.add(caixa(cw + 0.4, ch + 0.5, 0.36, 0.17, mat('#14161D', 0.2, 0.4)), caixa(cw + 0.5, ch + 0.6, 0.22, 0.1, CROMO(), 0, 0, -0.05)); const tela = malha(new THREE.PlaneGeometry(cw, ch), new THREE.MeshBasicMaterial({map: alvoRT.texture}), 0, 0, 0.19); const selo = placaTex(tex.selo, 1.9, 0.516), leg = placaTex(tex.legenda, 3.3, 0.953); selo.position.set(-0.75, ch / 2 - 0.55, 0.24); leg.position.set(0, -ch / 2 + 0.85, 0.24); sombra(cel); cel.add(tela, selo, leg); cena.add(cel);
  const cor = Array.from({length: 14}, (_, i) => { const c = criarCoracao(0.2 + ale(i) * 0.12, mat([COR.red, '#FF5A7A', COR.yellow][i % 3], 0.25)); c.castShadow = false; cel.add(c); return c; });
  const loc = criarBoneco('#0B4FA0', '#E5141B', 1.5), tab = new THREE.Group(); tab.add(cil(1.3, 1.4, 0.4, mat(COR.yellow, 0.3), 0, 0.2, 0, 40), cil(1.32, 1.42, 0.1, mat('#fff', 0.3), 0, 0.05, 0, 40)); sombra(tab); const PL = [X2 + 2.05, 5.2]; tab.position.set(PL[0], 0, PL[1]); cena.add(tab, loc.grupo); const mic = new THREE.Group(); mic.add(malha(new THREE.CylinderGeometry(0.045, 0.06, 0.36, 12), CROMO(), 0, -0.16, 0), malha(new THREE.SphereGeometry(0.115, 16, 12), mat('#1C1F27', 0.6), 0, 0.07, 0)); loc.grupo.add(mic);

  // churrasco e pipoca
  const chu = criarChurrasco(tex); chu.grupo.scale.setScalar(1.1); const pip = criarPipoca(tex); cena.add(chu.grupo, pip.grupo);
  // gente: [x, z, corpo, cabeça, tamanho, chegada]
  const CO = [[COR.azul, COR.azulEsc], [COR.red, COR.redDeep], ['#FFFFFF', COR.azul], [COR.yellow, COR.red], ['#56B947', '#2B7A3A'], ['#FF8FB1', '#C73B6B'], ['#8E6BE0', '#4B2FA0']];
  const pess: {b: Boneco; x: number; z: number; at: number}[] = []; const LUG = [[-1.9, 7.9], [2.0, 8.0], [-5.9, 9.4], [6.0, 9.3], [-0.2, 9.0], [-2.9, 10.6], [3.0, 10.7], [-7.6, 7.9], [7.7, 7.8], [-4.4, 11.6], [4.6, 11.7], [0.9, 11.4], [-1.2, 12.2], [-8.8, 10.4], [8.9, 10.3], [-6.6, 12.3], [6.8, 12.4], [2.2, 12.8], [-10.8, 8.4], [10.9, 8.4], [-11.4, 11.6], [11.5, 11.7]];
  LUG.forEach(([x, z], i) => { const c = CO[(i * 3) % CO.length], b = criarBoneco(c[0], c[1], [1, 0.95, 0.62, 1.05, 0.7][i % 5]); cena.add(b.grupo); pess.push({b, x, z, at: B.chega + 0.05 + i * 0.095}); });
  [[-1.5, 6.6, 1], [1.4, 6.5, 0.7], [0.1, 6.0, 1.05], [-2.6, 5.0, 0.9], [2.6, 5.0, 1]].forEach(([x, z, e], i) => { const c = CO[(i * 2 + 3) % CO.length], b = criarBoneco(c[0], c[1], e); cena.add(b.grupo); pess.push({b, x, z, at: B.moto + 0.15 + i * 0.12}); });
  // os dois do logo
  const azul = criarBoneco(COR.azul, '#2B2C8F', 1.35), verm = criarBoneco('#B5121A', '#D8232A', 1.35), amor = criarCoracao(0.62, mat(COR.red, 0.18)); cena.add(azul.grupo, verm.grupo, amor);
  const regra = placaTex(tex.regra, 9.4, 1.939); cena.add(regra);

  const conf = [criarConfete(B.cai, 0, 0.2, 4.4, 60, 0.7), criarConfete(B.abre + 0.08, 0, 1.5, 4.4, 170, 1.1), criarConfete(T('festa'), -5, 1, 7, 110, 1.1), criarConfete(T('festa') + 0.05, 5, 1, 7, 110, 1.1), criarConfete(B.fim + 0.12, -4, 7, 1, 120, 1), criarConfete(B.fim + 0.16, 4, 7, 1, 120, 1)]; conf.forEach((c) => cena.add(c.grupo));
  const fogos = [[T('festa') + 0.1, -5.5, 14, -6, '#FFC21A'], [T('festa') + 0.45, 5.6, 15, -6, '#FF5A5F'], [T('voce2') + 0.1, 4.8, 13.6, -4, '#7FD1FF'], [B.freia, -5.4, 14.5, -5, '#FF5A5F'], [B.freia + 0.4, 5.2, 13.6, -5, '#FFC21A'], [B.fim + 0.5, -4.8, 15, -5, '#7FD1FF'], [B.fim + 0.95, 5.4, 14.6, -5, '#FF5A5F'], [B.fim + 1.5, -5.6, 13.8, -5, '#FFC21A']].map((a) => criarFogo(a[0] as number, a[1] as number, a[2] as number, a[3] as number, a[4] as string)); fogos.forEach((f) => cena.add(f.grupo));
  const falas = criarFalas(); cena.add(falas.grupo);

  const v = new THREE.Vector3(), w = new THREE.Vector3(), bn = new THREE.Color(), quente = new THREE.Color('#FFE08A'), frio = new THREE.Color('#E9EEF5');
  const tranco = (t: number, a: number, k: number, f = 44) => (t < a ? 0 : k * exp(-(t - a) * 8) * sin((t - a) * f));
  /** Queda com amassada: devolve altura e escalas. */
  const queda = (o: THREE.Object3D, t: number, a: number, x: number, z: number, e = 1, h = 13) => { const q = 0.26, u = t - a; o.visible = u > -q; const k = min(1, max(0, (u + q) / q)), s = u > 0 ? exp(-u * 8) * cos(u * 25) : 0; o.position.set(x, h * (1 - k * k), z); o.scale.set(e * (1 + 0.16 * s), e * (1 - 0.26 * s), e * (1 + 0.16 * s)); };
  const some = (o: THREE.Object3D, t: number, a: number, e = 1) => { const k = seg(t, a, a + 0.22, 1, 0, 'accelExit'); if (k <= 0.01) o.visible = false; else if (k < 1) o.scale.setScalar(e * k); };

  const atualizar = (t: number) => {
    let i = 0; while (i < CEU.length - 2 && t > CEU[i + 1][0]) i++; const k = seg(t, CEU[i][0], CEU[i + 1][0], 0, 1, 'softInOut'), a = cc[i], b = cc[i + 1], N = seg(t, T('ao'), T('venha'), 0, 1, 'cruise');
    un.uA.value.lerpColors(a[0], b[0], k); un.uB.value.lerpColors(a[1], b[1], k); un.uN.value = N; un.uT.value = t; grama.color.lerpColors(a[2], b[2], k); sol.color.lerpColors(a[3], b[3], k); sol.intensity = mistura(CEU[i][5], CEU[i + 1][5], k); amb.intensity = mistura(CEU[i][6], CEU[i + 1][6], k); cena.environmentIntensity = mistura(0.62, 0.42, N);
    sol.position.set(mistura(-9, -16, seg(t, B.tarde, T('tem'), 0, 1, 'softInOut')), mistura(22, 13, seg(t, B.tarde, T('tem'), 0, 1, 'softInOut')), 17); sol.target.position.set(0, 0, 4);
    const L = seg(t, T('vivo') - 0.2, T('vivo') + 0.4); lamp.forEach((p, j) => { p.visible = L > 0.001; p.intensity = 32 * L * (1 + 0.05 * sin(t * 9 + j)); }); bn.lerpColors(frio, quente, L); (bl.material as THREE.MeshBasicMaterial).color.copy(bn); loja.luzes(t, t > T('ideal') ? 1 : 0); nuvem.color.lerpColors(new THREE.Color('#ffffff'), new THREE.Color('#8D86D8'), N); nuvens.forEach((n, j) => { n.position.x = ((((j * 7.7 + t * 0.35) % 46) + 46) % 46) - 23; });
    const sus = tranco(t, B.cai, 1, 20); verdes.forEach((o, j) => { const s = exp(-max(0, t - B.cai - j * 0.02) * 5) * sin(max(0, t - B.cai) * 26); o.scale.set(1 - 0.12 * s, 1 + 0.18 * s, 1 - 0.12 * s); o.rotation.z = 0.02 * sin(t * 1.7 + j); }); loja.grupo.scale.y = 1 + 0.03 * sus;
    // logo da loja: pulsa quando é citado
    const lp = 1 + 0.16 * (exp(-max(0, t - T('ideal')) * 5) * (t > T('ideal') ? 1 : 0) + exp(-max(0, t - T('ideal2')) * 5) * (t > T('ideal2') ? 1 : 0)); loja.logo.scale.setScalar(lp);

    // câmera
    const c = cam7.map((f) => f(t)), sh = tranco(t, B.cai, 0.4) + tranco(t, T('quarta'), 0.12) + tranco(t, T('chegou'), 0.12) + tranco(t, T('dez'), 0.18) + tranco(t, B.abre, 0.26) + tranco(t, T('cinquenta'), 0.12) + tranco(t, T('trinta'), 0.12) + tranco(t, T('dezoito'), 0.14) + tranco(t, B.churras, 0.2) + tranco(t, B.pipoca, 0.2) + tranco(t, T('festa'), 0.16) + tranco(t, B.fim + 0.15, 0.2);
    cam.position.set(c[0], c[1] + sh, c[2]); cam.up.set(sin((cam7[0](t + 0.08) - cam7[0](t - 0.08)) * -0.022), 1, 0); cam.lookAt(c[3], c[4] + sh * 0.6, c[5]); cam.fov = c[6]; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    falas.atualizar(t, c[0], c[2]); conf.forEach((x) => x.atualizar(t)); fogos.forEach((x) => x.atualizar(t));

    // presente
    queda(pres.grupo, t, B.cai, 0, 4.4, 1, 15); if (t > B.cai + 0.5) { const an = t > T('e1') && t < B.abre ? seg(t, T('e1') + 0.4, B.abre, 0.25, 1, 'gentleIn') : 0, q = abs(sin(t * 9)); pres.grupo.rotation.z = an * 0.05 * sin(t * 31); pres.grupo.position.y = an * 0.32 * q * (sin(t * 4.5) > 0 ? 1 : 0.2); pres.grupo.scale.set(1 + an * 0.04 * (1 - q), 1 - an * 0.06 * (1 - q), 1 + an * 0.04 * (1 - q)); }
    pres.abrir(t, B.abre); some(pres.grupo, t, B.abre + 1.0); pres.grupo.visible &&= t < 20; const pv = t > B.abre && t < B.moto - 0.4; palco.visible = aro.visible = pv;
    // moto: salta da caixa, gira e pousa; no final passa pilotada pelos dois do logo
    const mg = moto.grupo; mg.visible = pv || t >= B.moto; moto.luz.color.set(t > T('novinha') || t > B.moto ? '#ffffff' : '#C9D3E4'); mg.scale.setScalar(1.18); moto.corpo.rotation.set(0, 0, 0); moto.corpo.position.set(0, 0, 0);
    if (pv) { const u = t - B.abre, d = 0.78, kk = min(1, u / d), po = u - d, e = po > 0 ? exp(-po * 7) * cos(po * 24) : 0; mg.position.set(0, 0.3 + 4 * 3.0 * kk * (1 - kk) - (po > 0 ? 0.0 : 0), 4.4); mg.rotation.y = -0.55 + (1 - seg(kk, 0, 1, 0, 1, 'glide')) * -PI * 2 + seg(t, T('novinha'), T('ainda') + 0.6, 0, -0.25, 'softInOut'); moto.corpo.scale.set(1 + 0.05 * e, 1 - 0.12 * e, 1 + 0.05 * e); moto.corpo.rotation.z = (1 - kk) * 0.35; moto.rodas.forEach((q) => { q.rotation.z = -t * 9 * (1 - seg(t, B.abre, B.abre + 1.6)); }); }
    else if (t >= B.moto) { const s = anda(t); rota.getPointAt(min(1, s), v); rota.getTangentAt(min(0.999, s), w); const v1 = (anda(t + 0.03) - anda(t - 0.03)) / 0.06, v2 = (anda(t + 0.13) - anda(t + 0.07)) / 0.06; let y = atan2(-w.z, w.x); const f = seg(t, B.freia - 0.28, B.freia + 0.3, 0, 1, 'softInOut'); const alvo = -0.62 + (y > 1 ? 2 * PI : 0); y = mistura(y, alvo, f); mg.position.copy(v); mg.rotation.y = y; moto.corpo.scale.set(1, 1, 1); const po = max(0, t - B.freia); moto.corpo.rotation.set(0, 0, (v1 - v2) * -0.045 * (1 - f) - 0.05 * exp(-po * 6) * cos(po * 18) * (t > B.freia ? 1 : 0)); moto.corpo.position.y = 0.02 * abs(sin(t * 33)) * min(1, v1 * 2); moto.rodas.forEach((q) => { q.rotation.z = (-s * 26) / moto.raio; }); }

    // compras e cupons
    queda(sac, t, B.sacola + 0.15, X1 - 2.1, 5.2); if (t > B.cupom - 0.4 && t < T('dia30')) { const h = sin(max(0, min(1, (t - B.cupom + 0.25) / 0.3)) * PI); sac.scale.set(1 + 0.12 * h, 1 - 0.2 * h, 1 + 0.12 * h); sac.rotation.z = 0.03 * sin(t * 12) * (t > T('quanto') ? 1 : 0); }
    cx.forEach((q, j) => { q.position.y = 2.7 + 0.12 * j + 0.1 * abs(sin(t * 5 + j)); }); queda(globo.grupo, t, T('tempo') + 0.12, X1 + 1.7, 4.4); globo.atualizar(t, max(0, t - T('mais')) * 2.4); const lado = t > B.sacola - 0.3 && t < B.churras + 9; sac.visible &&= lado; globo.grupo.visible &&= lado;
    { const u = t - B.cupom, s = seg(t, B.cupom, B.cupom + 0.4, 0, 1, 'popOver') * seg(t, T('quanto') + 0.05, T('quanto') + 0.3, 1, 0, 'accelExit'); cup.visible = u > 0 && s > 0.01; const q = seg(t, B.cupom, B.cupom + 0.45); cup.position.set(X1 - 2 + 1.6 * q, 2.6 + 1.0 * q, mistura(5.6, 8.6, q)); cup.rotation.set(0, (1 - q) * 5 + 0.14 * sin(t * 3), -0.07); cup.scale.setScalar(max(0.01, 0.72 * s)); }

    // live
    queda(cel, t, B.celular + 0.1, X2 - 1.35, 3.6); cel.position.y += ch / 2 + 0.35; cel.rotation.y = 0.16 + 0.05 * sin(t * 1.4); const lv = t < T('chame') + 1 && t > B.celular - 0.4; cel.visible &&= t > B.celular - 0.3 && t < B.moto; selo.scale.setScalar(1 + 0.05 * sin(t * 10)); const kl = seg(t, T('locutor') - 0.05, T('locutor') + 0.35, 0, 1, 'popOver'); leg.visible = kl > 0.01; leg.scale.setScalar(max(0.01, kl));
    cor.forEach((q, j) => { const per = 1.5, u = (((t - B.celular) * 0.9 + ale(j, 3) * per) % per) / per; q.position.set(cw / 2 - 0.5 - ale(j, 4) * 0.9 + 0.2 * sin(t * 4 + j), -ch / 2 + 1.5 + u * 6.0, 0.35 + u * 0.7); q.scale.setScalar((0.2 + ale(j) * 0.12) * min(1, u * 6) * (1 - u ** 4)); q.rotation.z = 0.3 * sin(t * 5 + j); q.visible = t > B.celular + 0.3; });
    queda(tab, t, B.celular + 0.02, PL[0], PL[1]); queda(loc.grupo, t, B.celular + 0.16, PL[0], PL[1], loc.alt); loc.grupo.position.y += 0.4; loc.grupo.rotation.set(0, 0.12, 0.05 * sin(t * 7)); loc.cab.rotation.set(-0.12 + 0.08 * sin(t * 15), 0, 0.1 * sin(t * 6)); loc.bracos[0].rotation.set(-1.75, 0, 0.5); loc.bracos[1].rotation.set(0, 0, 2.2 + 0.4 * sin(t * 8)); mic.position.set(-0.17, 1.2, 0.52); mic.rotation.x = 0.35; const tv = t > B.celular - 0.3 && t < B.moto; tab.visible &&= tv; loc.grupo.visible &&= tv;

    // comida e gente
    queda(chu.grupo, t, B.churras, -3.9, 6.6, 1.1); chu.atualizar(t); queda(pip.grupo, t, B.pipoca, 3.9, 6.6); pip.atualizar(t, B.pipoca); 
    pess.forEach(({b: q, x, z, at}, j) => { const s = x < 0 ? -1 : 1, u = min(1, max(0, (t - at) / 0.75)), h3 = u * 3; q.grupo.visible = t > at && (t < B.moto - 0.05 || z < 8.1 || abs(x) > 10.8); q.grupo.position.set(mistura(s * 17, x, u), abs(sin(h3 * PI)) * 1.0 * (u < 1 ? 1 : 0), z); q.grupo.rotation.y = mistura(-s * 1.3, x * -0.05, seg(u, 0.7, 1)); danca(q, t, ale(j, 2) * 0.5, u); });
    // os dois do logo: abraço no telhado, depois na moto
    const ab = t > B.abraco - 0.3 && t < B.moto, mt = t >= B.moto; [azul, verm].forEach((q, j) => {
      const s = j ? 1 : -1, g = q.grupo; g.visible = ab || mt; g.rotation.set(0, 0, 0); g.scale.setScalar(q.alt); q.cab.rotation.set(0, 0, 0);
      if (ab) { queda(g, t, B.abraco + j * 0.09, s * 0.95, 0.4, q.alt, 6); g.position.y += 6.78; const e = seg(t, B.abraco + 0.3, B.abraco + 0.7, 0, 1, 'popOver'); g.rotation.z = -s * 0.13 * e + 0.04 * sin(t * 6); q.cab.rotation.z = -s * 0.16 * e; q.bracos[j].rotation.set(0, 0, s * (0.5 + 1.8 * e + 0.2 * sin(t * 9))); q.bracos[1 - j].rotation.set(-0.5 * e, 0, -s * 1.35 * e); }
      if (mt) { const e = 1.18, p = j ? moto.garupa : moto.assento; g.scale.setScalar(0.98 * e); v.set(p[0], p[1] - 0.12 + 0.03 * abs(sin(t * 21 + j)), 0); moto.corpo.localToWorld(v); mg.updateMatrixWorld(true); v.set(p[0], p[1] - 0.12 + 0.03 * abs(sin(t * 21 + j)), 0).applyMatrix4(moto.corpo.matrixWorld); g.position.copy(v); g.quaternion.setFromRotationMatrix(moto.corpo.matrixWorld.clone().scale(new THREE.Vector3(1 / e, 1 / e, 1 / e))).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(j ? -0.05 : 0.1, PI / 2, 0, 'YXZ'))); const ac = seg(t, B.freia, B.freia + 0.4, 0, 1, 'popOver'); if (j) { q.bracos.forEach((z, n) => { const l = n ? 1 : -1; z.rotation.set(mistura(-0.9, 0, ac), 0, l * mistura(0.2, 2.4 + 0.3 * sin(t * 9 + n), ac)); }); } else q.bracos.forEach((z, n) => { const l = n ? 1 : -1; z.rotation.set(-1.35, 0, l * 0.32); }); q.cab.rotation.y = seg(t, B.freia - 0.1, B.freia + 0.3, 0, -0.75, 'softLand'); q.cab.rotation.z = 0.08 * sin(t * 7 + j); }
    });
    amor.visible = ab && t > B.abraco + 0.35; amor.position.set(0, 9.0 + 0.1 * sin(t * 5), 0.7); amor.scale.setScalar(0.5 * seg(t, B.abraco + 0.35, B.abraco + 0.75, 0, 1, 'popOver') * (1 + 0.07 * sin(t * 10))); amor.rotation.y = 0.35 * sin(t * 2.4);
    const kr = seg(t, B.fim + 0.5, B.fim + 0.9, 0, 1, 'popOver'); regra.visible = kr > 0.01; regra.scale.setScalar(max(0.01, kr)); regra.position.set(0, 8.0, 0.9);

    if (lv && cel.visible) { cel.visible = false; falas.grupo.visible = false; camL.position.set(PL[0] + 0.5, 2.6, PL[1] + 7.2); camL.lookAt(PL[0], 1.75, PL[1]); r.setRenderTarget(alvoRT); r.render(cena, camL); r.setRenderTarget(null); cel.visible = true; falas.grupo.visible = true; }
    r.render(cena, cam);
  };
  return {atualizar, destruir: () => { alvoRT.dispose(); r.dispose(); }};
};
