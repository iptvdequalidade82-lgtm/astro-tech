import * as THREE from 'three';
import {HEIGHT, T, WIDTH} from '../config';
import {mistura, seg} from '../lib/tempo';
import {COR, CROMO, ale, caixa, emite, laca, malha, mat, sombra, trilho} from './base';
import {criarFalas} from './falas';
import {criarGrama, criarMicrofone, plantar, cil, criarCaixaSom, criarTelao, criarConfete, criarCoracao, criarFogo, criarGlobo, criarLoja, criarMoto, criarPipoca, criarPresente, placaTex, tubo} from './pecas';
import {criarMotoFoto} from './motofoto';
import {criarPos} from './pos';
import {REF, texSup, vestir} from './superficies';
import type {Texturas} from './texturas';

const {PI, sin, cos, abs, max, min, exp, atan2} = Math;
/** Batidas que mandam no movimento (s). Usadas também no mapa de som (scripts/som.py). */
export const B = {cai: 0.4, abre: T('moto') - 0.14, sacola: T('ainda') + 0.1, cupom: T('cupom') - 0.05, tarde: T('dia30'), celular: T('ao') - 0.02, som: T('fabiano') + 0.02, pipoca: T('pipoca') - 0.02, chega: T('chame') + 0.1, abraco: T('ideal2') + 0.3, moto: T('e3') + 0.1, freia: T('rodas') + 0.12, fim: T('fim') + 0.3};

/** Céu por horário: [t, topo, base, chão, luz do sol, força do sol, luz ambiente]. */
const CEU: [number, string, string, string, string, number, number][] = [
  [0, '#1D9BE8', '#BFEBFF', '#8ED16B', '#fff1d6', 3.3, 0.7], [B.tarde - 0.1, '#1D9BE8', '#BFEBFF', '#8ED16B', '#fff1d6', 3.3, 0.7],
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
  [20.25, -7.0, 2.6, 18.6, -8.1, 4.9, 3, 52], [21.4, -6.4, 2.8, 18.6, -8.1, 5.0, 3, 52], [21.95, -7.6, 2.6, 19.2, -8.1, 6.0, 3, 52], [23.1, -9.4, 2.9, 18.9, -8.1, 6.0, 3, 52], [23.55, -2.4, 2.4, 18.4, -1.6, 4.8, 5, 53], [24.05, 2.8, 2.6, 18.0, 3.6, 4.5, 6, 52],
  [24.6, 3.9, 3.0, 18.6, 3.0, 4.8, 5, 52], [25.3, 1.5, 4.6, 22.6, 0, 5.4, 1, 52], [26.6, -3.8, 7.0, 23.6, 0, 5.2, 1, 52], [28.4, 3.2, 5.6, 22.4, 0, 5.5, 1, 52],
  [29.2, 1.8, 5.0, 17.6, 0, 7.4, 0, 53], [31.9, -1.4, 5.6, 18.2, 0, 7.7, 0, 52], [32.6, 3.4, 2.2, 20.4, 2.0, 5.2, 3, 55], [33.6, -1.6, 2.0, 21.0, -0.6, 5.2, 3, 54], [34.6, 0.4, 3.2, 21.6, 0, 5.5, 2, 53], [35.6, 0, 4.6, 24.6, 0, 5.6, 1, 50], [38, 0, 4.8, 23.9, 0, 5.6, 1, 50],
];
const cam7 = [1, 2, 3, 4, 5, 6, 7].map((i) => trilho(CAM.map((k) => [k[0], k[i]])));

export const criarMundo = (canvas: HTMLCanvasElement, tex: Texturas) => {
  const r = new THREE.WebGLRenderer({canvas, antialias: false, preserveDrawingBuffer: true}); r.setSize(WIDTH, HEIGHT, false); r.toneMapping = THREE.NoToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap;
  const cena = new THREE.Scene(), cam = new THREE.PerspectiveCamera(50, WIDTH / HEIGHT, 0.3, 160);
  // luz de ambiente: rua real em HDR, de dia e ao anoitecer; a passagem é misturada e guardada em 12 passos
  const pm = new THREE.PMREMGenerator(r), amb12 = new Map<number, THREE.Texture>();
  const ambiente = (k: number) => { const q = Math.round(k * 12); if (!amb12.has(q)) { const a = tex.luzDia, b = tex.luzNoite, f = q / 12, n = a.w * a.h, d = new Uint16Array(n * 4), H = THREE.DataUtils.toHalfFloat; for (let i = 0; i < n; i++) { for (let c = 0; c < 3; c++) d[i * 4 + c] = H(a.d[i * 4 + c] * (1 - f) * 2.1 + b.d[i * 4 + c] * f * [0.62, 0.6, 0.95][c]); d[i * 4 + 3] = 15360; } const t = new THREE.DataTexture(d, a.w, a.h, THREE.RGBAFormat, THREE.HalfFloatType); t.mapping = THREE.EquirectangularReflectionMapping; t.minFilter = t.magFilter = THREE.LinearFilter; t.flipY = true; t.needsUpdate = true; amb12.set(q, pm.fromEquirectangular(t).texture); t.dispose(); } return amb12.get(q)!; };
  const amb = new THREE.HemisphereLight('#ffffff', '#cfe6ff', 1), sol = new THREE.DirectionalLight('#fff', 2.2); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); Object.assign(sol.shadow.camera, {left: -17, right: 17, top: 17, bottom: -14, near: 1, far: 70}); sol.shadow.bias = -0.0006; sol.shadow.normalBias = 0.035; sol.shadow.radius = 4;
  const pos = criarPos(r); const vazio = new THREE.DataTexture(new Uint8Array([20, 24, 34, 255]), 1, 1); vazio.needsUpdate = true; cena.fog = new THREE.Fog('#BFEBFF', 30, 95);
  const lamp = [-6.5, 6.5].map((x) => { const p = new THREE.PointLight('#FFB45C', 0, 26, 1.4); p.position.set(x, 6.6, 9.5); cena.add(p); return p; }); cena.add(amb, sol, sol.target);

  // céu
  const un = {uA: {value: new THREE.Color()}, uB: {value: new THREE.Color()}, uN: {value: 0}, uT: {value: 0}, uQ: {value: 0}, uInv: {value: new THREE.Matrix4()}, tRu: {value: texSup('reboco')}, uSolD: {value: new THREE.Vector3()}, uSolC: {value: new THREE.Color()}};
  Object.assign(un, {tDia: {value: tex.ceuDia}, tTar: {value: tex.ceuTarde}});
  const ceu = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({uniforms: un, depthWrite: false, depthTest: false, vertexShader: 'varying vec2 v;void main(){v=position.xy;gl_Position=vec4(position.xy,1.,1.);}', fragmentShader: `varying vec2 v;uniform mat4 uInv;uniform sampler2D tDia,tTar;uniform vec3 uA,uB;uniform float uN,uT,uQ;float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
    void main(){vec4 a=uInv*vec4(v,-1.,1.),b=uInv*vec4(v,1.,1.);vec3 d=normalize(b.xyz/b.w-a.xyz/a.w);d.y=abs(d.y);
      vec2 u=vec2(atan(d.x,-d.z)/3.4907+.5+uT*.0009,(asin(d.y)*57.2958+10.)/90.);vec3 dia=texture2D(tDia,u).rgb*vec3(.7,1.1,1.34)*1.12,tar=texture2D(tTar,u-vec2(uT*.0005,0.)).rgb;
      tar=pow(tar,vec3(1.25,1.45,1.3))*mix(vec3(2.05,1.12,.62),vec3(1.5,.80,.92),smoothstep(.1,.5,u.y))*1.25;vec3 noi=tar*vec3(.10,.10,.30)+mix(uB*.42,uA*.8,smoothstep(.0,.5,d.y));
      vec2 g=d.xy/abs(d.z)*46.;vec2 i=floor(g);vec2 f=fract(g)-.5;float s=h(i),nu=dot(tar,vec3(.33));noi+=step(.78,s)*smoothstep(.055,.0,length(f-(vec2(h(i+3.),h(i+7.))-.5)*.7))*(.6+2.6*h(i+1.))*(.6+.4*sin(uT*3.+s*40.))*smoothstep(.05,.35,d.y)*(1.-smoothstep(.25,.7,nu));
      gl_FragColor=vec4(mix(mix(dia,tar,uQ),noi,uN),1.);}`})); ceu.frustumCulled = false; ceu.renderOrder = -10; cena.add(ceu);

  // maquete: placa de grama, calçada, rua
  const grama = vestir(new THREE.MeshStandardMaterial({roughness: 0.95}), 'grama'), mq = new THREE.Group(); cena.add(mq);
  const pisoC = vestir(new THREE.MeshStandardMaterial({color: '#C3C6CC', roughness: 0.68}), 'calcada', 1), pisoA = vestir(new THREE.MeshStandardMaterial({color: '#4A4E58', roughness: 0.8}), 'asfalto', 1), guia = mat('#DADCE0', 0.8, 0, 'reboco'), faixa = mat('#F4F2EA', 0.7, 0, 'reboco');
  mq.add(caixa(110, 1.4, 60, 0.3, grama, 0, -0.78, -14), caixa(110, 1.4, 12, 0.3, grama, 0, -0.78, 20), caixa(110, 0.16, 7.4, 0.05, pisoC, 0, -0.04, 3.7), caixa(110, 0.1, 6.4, 0.04, pisoA, 0, -0.05, 10.7), caixa(110, 0.22, 0.26, 0.05, guia, 0, -0.02, 7.45), caixa(110, 0.22, 0.26, 0.05, guia, 0, -0.02, 13.95));
  for (let i = 0; i < 29; i++) mq.add(caixa(1.4, 0.03, 0.2, 0.01, faixa, -36.4 + i * 2.6, 0.0, 11.2)); mq.traverse((o) => { o.receiveShadow = true; });
  const lam = criarGrama(26000, (i) => { let x = (ale(i) - 0.5) * 56; if (i % 9 === 0) return [x, 14.2 + ale(i, 1) * 1.6]; if (abs(x) < 6) x += x < 0 ? -7 : 7; return [x, -0.15 - ale(i, 1) ** 1.4 * 15]; }); cena.add(lam.grupo);
  // morros ao fundo
  [[-34, -44, 26, 7], [6, -52, 34, 9], [40, -46, 24, 8], [-6, -46, 20, 5]].forEach(([x, z, w, h]) => { const m = malha(new THREE.SphereGeometry(1, 40, 20), mat('#3F7A46', 0.95, 0, 'grama', 8), x, -0.6, z); m.scale.set(w, h, 9); cena.add(m); });
  const loja = criarLoja(tex); cena.add(loja.grupo);
  // vizinhança em miniatura
  const verdes = plantar(tex.modelos.arvore, [[-8.6, -1.6, 1.7], [7.4, -2.2, 1.5], [-13.6, -2, 2.1], [13.0, -1.6, 1.9], [-12.4, -9, 2.6], [12.6, -9.6, 2.7], [-19, -6, 2.3], [19.5, -7, 2.5], [-25, -5, 2.4], [26, -6, 2.4], [3.4, -13, 2.8], [-4.6, -14, 3]], -0.1);
  const arb = plantar(tex.modelos.arbusto, Array.from({length: 34}, (_, i) => { const s = i % 2 ? 1 : -1; return [s * (6.6 + (i >> 1) * 0.95 + 0.4 * ale(i, 1)), -0.7 - 0.5 * ale(i, 2), 0.55 + 0.35 * ale(i, 3)]; }), -0.12);
  const post = plantar(tex.modelos.poste, [[-11.8, 0.7, 1.45, 0], [12.4, 0.7, 1.45, 0], [-21, 0.7, 1.45, 0], [22, 0.7, 1.45, 0]], 0); const bulbo = post.mats[2], vidroP = post.mats[1]; [bulbo, vidroP].forEach((m) => m.emissive.set('#FFB45A')); vidroP.transparent = true; vidroP.opacity = 0.45; vidroP.depthWrite = false; cena.add(verdes.grupo, arb.grupo, post.grupo);
  const jan = new THREE.MeshStandardMaterial({color: '#38536B', roughness: 0.06, metalness: 0.7, emissive: '#FFB65C', emissiveIntensity: 0});
  const casa = (x: number, z: number, w: number, h: number, c: string, tl: string) => { const g = new THREE.Group(); g.add(caixa(w, h, 4, 0.1, mat(c, 0.85, 0, 'reboco'), 0, h / 2, 0)); const p = new THREE.Shape(); p.moveTo(-w / 2 - 0.3, 0); p.lineTo(w / 2 + 0.3, 0); p.lineTo(0, w * 0.36); const te = malha(new THREE.ExtrudeGeometry(p, {depth: 4.4, bevelEnabled: false}), mat(tl, 0.75, 0, 'telha'), 0, h, -2.2); g.add(te); for (const s of [-1, 1]) g.add(caixa(w * 0.22, h * 0.3, 0.12, 0.03, jan, s * w * 0.25, h * 0.6, 2.0)); g.add(caixa(w * 0.2, h * 0.42, 0.12, 0.03, mat(tl, 0.4), 0, h * 0.21, 2.0)); sombra(g); g.position.set(x, 0, z); cena.add(g); };
  casa(-9.4, -4.6, 4.4, 3.4, '#FFD98A', '#D9532C'); casa(9.6, -4.8, 4.6, 3.8, '#FFB9A3', '#3C78B5'); casa(-14.2, -5.2, 3.6, 3, '#BDE6D0', '#C24A3A'); casa(14.4, -5.4, 3.8, 3.2, '#D9CCF5', '#C24A3A');

  // varal de luzes
  const varais: [number[], number[]][] = [[[-5.6, 6.9, 0.3], [-13.6, 6.4, 1.6]], [[5.6, 6.9, 0.3], [13.6, 6.4, 1.6]], [[-5.6, 6.9, 0.3], [-16.2, 7.6, -2.4]], [[5.6, 6.9, 0.3], [16.2, 7.6, -2.4]]]; const nL = 19, bl = new THREE.InstancedMesh(new THREE.SphereGeometry(0.13, 10, 8), new THREE.MeshBasicMaterial({color: '#fff'}), nL * varais.length); bl.frustumCulled = false; cena.add(bl); const oo = new THREE.Object3D();
  varais.forEach(([a, b], v) => { let ant = a; for (let i = 0; i < nL; i++) { const k = (i + 0.5) / nL, p = [mistura(a[0], b[0], k), mistura(a[1], b[1], k) - 1.3 * 4 * k * (1 - k), mistura(a[2], b[2], k)]; cena.add(tubo(ant, p, 0.018, mat('#20242E', 0.6))); ant = p; oo.position.set(p[0], p[1] - 0.12, p[2]); oo.updateMatrix(); bl.setMatrixAt(v * nL + i, oo.matrix); } cena.add(tubo(ant, b, 0.018, mat('#20242E', 0.6))); if (abs(b[0])) { const q = tubo([b[0], 0, b[2]], b, 0.07, mat('#20242E', 0.5)); q.castShadow = true; cena.add(q); } });

  // bandeirinhas instanciadas nos dois varais da frente
  const nB = 26, fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.Float32BufferAttribute([-0.17, 0, 0, 0.17, 0, 0, 0.17, -0.42, 0, 0, -0.3, 0, -0.17, -0.42, 0], 3)); fg.setIndex([0, 4, 3, 0, 3, 1, 1, 3, 2]); fg.computeVertexNormals();
  const band = new THREE.InstancedMesh(fg, new THREE.MeshStandardMaterial({side: THREE.DoubleSide, roughness: 0.75}), nB * 2), cB = ['#E5141B', '#FFFFFF', '#0A86CE', '#FFC21A'].map((c) => new THREE.Color(c)); band.frustumCulled = false; band.castShadow = true; cena.add(band); for (let i = 0; i < nB * 2; i++) band.setColorAt(i, cB[i % 4]);
  const bandeiras = (t: number) => { for (let v = 0; v < 2; v++) for (let i = 0; i < nB; i++) { const k = (i + 0.5) / nB, a = [v ? 5.6 : -5.6, 6.2, 0.4], b = [v ? 13.6 : -13.6, 5.6, 1.7]; oo.position.set(mistura(a[0], b[0], k), mistura(a[1], b[1], k) - 4.4 * k * (1 - k), mistura(a[2], b[2], k)); oo.rotation.set(0.35 * sin(t * 3.1 + i * 0.6) + 0.15 * sin(t * 7 + i), 0.2 * sin(t * 2 + i), 0); oo.scale.setScalar(1); oo.updateMatrix(); band.setMatrixAt(v * nB + i, oo.matrix); } band.instanceMatrix.needsUpdate = true; };

  // presente, moto
  const pres = criarPresente(), palcoM = vestir(new THREE.MeshStandardMaterial({color: '#F3F5F9', roughness: 0.14}), 'plastico', 2), palco = cil(2.3, 2.45, 0.3, palcoM, 0, 0.15, 4.4, 60); const aro = cil(2.42, 2.52, 0.14, laca(COR.red), 0, 0.07, 4.4, 60); sombra(palco); sombra(aro); pres.grupo.position.set(0, 0, 4.4); const moto = criarMoto(), mf = criarMotoFoto(tex); cena.add(mf.grupo, pres.grupo, palco, aro, moto.grupo);
  const rota = new THREE.CatmullRomCurve3([[11.5, 9.0], [8, 8.9], [3, 8.6], [-0.9, 8.4], [-2.1, 8.9], [-1.6, 9.7], [-0.1, 9.5]].map(([x, z]) => new THREE.Vector3(x, 0, z)), false, 'centripetal'); const anda = trilho([[B.moto, 0], [B.moto + 0.9, 0.42], [B.freia - 0.5, 0.78], [B.freia, 0.97], [B.freia + 0.35, 1], [40, 1]]);

  // sacola + globo
  const X1 = 9.0, sac = new THREE.Group(), corpoS = caixa(2.4, 2.7, 1.2, 0.06, mat('#fff', 0.7, 0, 'papel'), 0, 1.35, 0), ft = placaTex(tex.sacola, 2.3, 2.6, false); ft.position.set(0, 1.35, 0.62); sac.add(corpoS, ft); for (const z of [-0.4, 0.4]) { const a = malha(new THREE.TorusGeometry(0.5, 0.055, 10, 24, PI), mat(COR.azul, 0.6, 0, 'tecido', 3), 0, 2.65, z); sac.add(a); }
  const cx = [['#0A86CE', -0.65, 0.7, 0.75], ['#E5141B', 0.05, 0.95, 0.6], ['#FFC21A', 0.7, 0.6, 0.55]].map(([c, x, h, w]) => caixa(w as number, h as number, 0.5, 0.06, mat(c as string, 0.35), x as number, 2.7 + (h as number) / 2 - 0.25, 0)); cx.forEach((c) => sac.add(c)); sombra(sac); ft.castShadow = false; sac.position.set(X1 - 2.1, 0.05, 5.2); cena.add(sac);
  const nC = 220, tc = (i: number) => (i === 0 ? B.cupom : i < 6 ? B.cupom + 0.25 + i * 0.09 : T('quanto') + 0.1 + (i - 6) * 0.0115); const globo = criarGlobo(tex, nC, tc, [-3.4, 3.2, 1]); globo.grupo.position.set(X1 + 1.7, 0, 4.4); cena.add(globo.grupo);
  // cupom herói
  const cup = new THREE.Group(); const cf = placaTex(tex.cupom, 4.6, 2.3, false); cf.position.z = 0.05; const cb = caixa(4.72, 2.42, 0.08, 0.03, mat(COR.navy, 0.4)); cup.add(cb, cf); cb.castShadow = true; cena.add(cup);

  // celular ao vivo + locutor
  const X2 = -8.3, alvoRT = new THREE.WebGLRenderTarget(540, 990, {type: THREE.HalfFloatType, samples: 4}), camL = new THREE.PerspectiveCamera(36, 540 / 990, 0.3, 90); const cel = new THREE.Group(); const cw = 3.75, ch = cw * 990 / 540;
  cel.add(caixa(cw + 0.4, ch + 0.5, 0.36, 0.17, mat('#14161D', 0.2, 0.4)), caixa(cw + 0.5, ch + 0.6, 0.22, 0.1, CROMO(), 0, 0, -0.05)); const tela = malha(new THREE.PlaneGeometry(cw, ch), new THREE.MeshBasicMaterial({map: alvoRT.texture}), 0, 0, 0.19); const selo = placaTex(tex.selo, 1.9, 0.516), leg = placaTex(tex.legenda, 3.3, 1.467); selo.position.set(-0.75, ch / 2 - 0.55, 0.24); leg.position.set(0, -ch / 2 + 1.05, 0.24); sombra(cel); cel.add(tela, selo, leg); cena.add(cel);
  const cor = Array.from({length: 14}, (_, i) => { const c = criarCoracao(0.2 + ale(i) * 0.12, mat([COR.red, '#FF5A7A', COR.yellow][i % 3], 0.25)); c.castShadow = false; cel.add(c); return c; });
  const loc = criarMicrofone(), tab = new THREE.Group(); tab.add(cil(1.3, 1.36, 0.4, laca('#0B2E78', 0.4, 0.2), 0, 0.2, 0, 60), cil(1.37, 1.37, 0.05, emite('#FFC46A', 2.2), 0, 0.33, 0, 60)); sombra(tab); const PL = [X2 + 2.05, 5.2]; tab.position.set(PL[0], 0, PL[1]); cena.add(tab, loc.grupo);

  // palco da live e pipoca
  const cs = [criarCaixaSom(), criarCaixaSom()], telao = criarTelao(), pip = criarPipoca(tex); cs.forEach((q) => cena.add(q.grupo)); cena.add(telao.grupo, pip.grupo);
  // público: silhuetas de uma foto real, em planos perto da câmera, pulando no compasso
  const mg0 = new THREE.PlaneGeometry(4.7, 5.4 * 1620 / 2052).translate(0, 5.4 * 1620 / 2052 / 2, 0), pub = Array.from({length: 9}, (_, i) => { const m = malha(mg0, new THREE.MeshBasicMaterial({map: tex.multidao, color: new THREE.Color(0.55, 0.5, 0.8), transparent: true, alphaTest: 0.25, side: THREE.DoubleSide, fog: false})); m.scale.x = i % 2 ? -1 : 1; m.renderOrder = 4; cena.add(m); return m; });
  const amor = criarCoracao(1, laca('#E0101A', 0.3, 0.1)); cena.add(amor);
  const regra = placaTex(tex.regra, 9.4, 1.939); cena.add(regra);

  const conf = [criarConfete(B.cai, 0, 0.2, 4.4, 60, 0.7), criarConfete(B.abre + 0.08, 0, 1.5, 4.4, 170, 1.1), criarConfete(T('festa'), -5, 1, 7, 110, 1.1), criarConfete(T('festa') + 0.05, 5, 1, 7, 110, 1.1), criarConfete(B.fim + 0.12, -4, 7, 1, 120, 1), criarConfete(B.fim + 0.16, 4, 7, 1, 120, 1)]; conf.forEach((c) => cena.add(c.grupo));
  const fogos = [[T('festa') + 0.1, -5.5, 14, -6, '#FFC21A'], [T('festa') + 0.45, 5.6, 15, -6, '#FF5A5F'], [T('voce2') + 0.1, 4.8, 13.6, -4, '#7FD1FF'], [B.freia, -5.4, 14.5, -5, '#FF5A5F'], [B.freia + 0.4, 5.2, 13.6, -5, '#FFC21A'], [B.fim + 0.5, -4.8, 15, -5, '#7FD1FF'], [B.fim + 0.95, 5.4, 14.6, -5, '#FF5A5F'], [B.fim + 1.5, -5.6, 13.8, -5, '#FFC21A']].map((a) => criarFogo(a[0] as number, a[1] as number, a[2] as number, a[3] as number, a[4] as string)); fogos.forEach((f) => cena.add(f.grupo));
  const falas = criarFalas(); cena.add(falas.grupo);

  const v = new THREE.Vector3(), w = new THREE.Vector3(), bn = new THREE.Color(), quente = new THREE.Color('#FFE08A'), frio = new THREE.Color('#E9EEF5');
  const tranco = (t: number, a: number, k: number, f = 44) => (t < a ? 0 : k * exp(-(t - a) * 8) * sin((t - a) * f));
  /** Queda com amassada: devolve altura e escalas. */
  const queda = (o: THREE.Object3D, t: number, a: number, x: number, z: number, e = 1, h = 13) => { const q = 0.26, u = t - a; o.visible = u > -q; const k = min(1, max(0, (u + q) / q)), s = u > 0 ? exp(-u * 8) * cos(u * 25) : 0; o.position.set(x, h * (1 - k * k), z); o.scale.set(e * (1 + 0.16 * s), e * (1 - 0.26 * s), e * (1 + 0.16 * s)); };
  const some = (o: THREE.Object3D, t: number, a: number, e = 1) => { const k = seg(t, a, a + 0.22, 1, 0, 'accelExit'); if (k <= 0.01) o.visible = false; else if (k < 1) o.scale.setScalar(e * k); };

  const L0 = (t: number) => seg(t, T('vivo') - 0.2, T('vivo') + 0.4);
  const camE = new THREE.PerspectiveCamera(); let ultimo = {giro: -57, ch: 0.3};
  const pvAnt = new THREE.Matrix4(), PANC: [number, number][] = [[B.cai, 0.42], [T('quarta'), 0.14], [T('chegou'), 0.14], [T('dez'), 0.2], [B.abre, 0.3], [T('cinquenta'), 0.14], [T('trinta'), 0.14], [T('dezoito'), 0.16], [B.som, 0.16], [T('sobrenome') + 0.06, 0.2], [B.pipoca, 0.22], [T('festa'), 0.18], [B.fim + 0.15, 0.22]];
  /** Câmera no tempo t: trilho, mão leve, tranco nas pancadas, soco de lente e inclinação nas curvas. */
  const mira = (t: number) => {
    const c = cam7.map((f) => f(t)); let sh = 0, soco = 0; PANC.forEach(([a, k]) => { sh += tranco(t, a, k); if (t > a) soco += k * exp(-(t - a) * 6.5); });
    const mx = 0.075 * sin(t * 1.31) + 0.035 * sin(t * 2.9 + 1), my = 0.055 * sin(t * 1.73 + 2) + 0.025 * sin(t * 3.7);
    cam.position.set(c[0] + mx, max(0.7, c[1] + sh + my), c[2]); cam.up.set(sin((cam7[0](t + 0.1) - cam7[0](t - 0.1)) * -0.034) + 0.004 * sin(t * 1.1), 1, 0); cam.lookAt(c[3] + mx * 0.3, c[4] + sh * 0.6, c[5]); cam.fov = c[6] - 5 * soco; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); return c;
  };
  const atualizar = (t: number) => {
    let i = 0; while (i < CEU.length - 2 && t > CEU[i + 1][0]) i++; const k = seg(t, CEU[i][0], CEU[i + 1][0], 0, 1, 'softInOut'), a = cc[i], b = cc[i + 1], N = seg(t, T('ao'), T('venha'), 0, 1, 'cruise');
    un.uA.value.lerpColors(a[0], b[0], k); un.uB.value.lerpColors(a[1], b[1], k); un.uN.value = N; un.uT.value = t; un.uQ.value = seg(t, B.tarde, T('vivo')); (cena.fog as THREE.Fog).color.copy(un.uB.value).multiplyScalar(0.92); lam.atualizar(t); bandeiras(t); jan.emissiveIntensity = 2.2 * N; grama.color.lerpColors(a[2], b[2], k); sol.color.lerpColors(a[3], b[3], k); sol.intensity = mistura(CEU[i][5], CEU[i + 1][5], k); amb.intensity = mistura(CEU[i][6], CEU[i + 1][6], k); cena.environment = ambiente(seg(t, B.tarde, T('tem'), 0, 1, 'softInOut')); cena.environmentIntensity = mistura(0.72, 0.75, N); bulbo.emissiveIntensity = 14 * L0(t); vidroP.emissiveIntensity = 1.6 * L0(t);
    sol.position.set(mistura(-9, -16, seg(t, B.tarde, T('tem'), 0, 1, 'softInOut')), mistura(22, 13, seg(t, B.tarde, T('tem'), 0, 1, 'softInOut')), 17); sol.target.position.set(0, 0, 4); un.uSolD.value.copy(sol.position).normalize(); un.uSolC.value.copy(sol.color);
    const L = seg(t, T('vivo') - 0.2, T('vivo') + 0.4); lamp.forEach((p, j) => { p.visible = L > 0.001; p.intensity = 46 * L * (1 + 0.05 * sin(t * 9 + j)); }); bn.lerpColors(frio, quente, L); (bl.material as THREE.MeshBasicMaterial).color.copy(bn).multiplyScalar(1 + 2.6 * L); loja.luzes(t, t > T('ideal') ? 1 : 0, N);
    const sus = tranco(t, B.cai, 1, 20); loja.grupo.scale.y = 1 + 0.03 * sus;
    // logo da loja: pulsa quando é citado
    const lp = 1 + 0.16 * (exp(-max(0, t - T('ideal')) * 5) * (t > T('ideal') ? 1 : 0) + exp(-max(0, t - T('ideal2')) * 5) * (t > T('ideal2') ? 1 : 0)); loja.logo.scale.setScalar(lp);

    // câmera
    const c = mira(t - 1 / 60); pvAnt.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); mira(t);
    falas.atualizar(t, c[0], c[2], N); conf.forEach((x) => x.atualizar(t)); fogos.forEach((x) => x.atualizar(t));

    // presente
    queda(pres.grupo, t, B.cai, 0, 4.4, 1, 15); if (t > B.cai + 0.5) { const an = t > T('e1') && t < B.abre ? seg(t, T('e1') + 0.4, B.abre, 0.25, 1, 'gentleIn') : 0, q = abs(sin(t * 9)); pres.grupo.rotation.z = an * 0.05 * sin(t * 31); pres.grupo.position.y = an * 0.32 * q * (sin(t * 4.5) > 0 ? 1 : 0.2); pres.grupo.scale.set(1 + an * 0.04 * (1 - q), 1 - an * 0.06 * (1 - q), 1 + an * 0.04 * (1 - q)); }
    pres.abrir(t, B.abre); some(pres.grupo, t, B.abre + 1.0); pres.grupo.visible &&= t < 20; const pv = t > B.abre && t < B.moto - 0.4; palco.visible = aro.visible = pv; palcoM.color.set('#F3F5F9').multiplyScalar(1 - 0.62 * seg(t, B.tarde, T('tem')));
    // moto: salta da caixa, gira e pousa; no final passa pilotada pelos dois do logo
    const mg = moto.grupo; mg.visible = pv || t >= B.moto; moto.luz.color.set(t > T('novinha') || t > B.moto ? '#ffffff' : '#C9D3E4'); const em = pv ? 1.55 : 1.42; mg.scale.setScalar(em); moto.corpo.rotation.set(0, 0, 0); moto.corpo.position.set(0, 0, 0);
    let giro = -57;
    if (pv) { const u = t - B.abre, d = 0.78, kk = min(1, u / d), po = u - d, e = po > 0 ? exp(-po * 7) * cos(po * 24) : 0; mg.position.set(0, 0.3 + 4 * 3.0 * kk * (1 - kk) - (po > 0 ? 0.0 : 0), 4.4); const az = atan2(cam.position.x - mg.position.x, cam.position.z - mg.position.z); giro = -56 - 360 * (1 - seg(kk, 0, 1, 0, 1, 'glide')) + mistura(9, -9, seg(t, B.abre + d, T('ainda') + 0.6, 0, 1, 'softInOut')); mg.rotation.y = giro * PI / 180 + az; moto.corpo.scale.set(1 + 0.05 * e, 1 - 0.12 * e, 1 + 0.05 * e); moto.corpo.rotation.z = (1 - kk) * 0.35; moto.rodas.forEach((q) => { q.rotation.z = -t * 9 * (1 - seg(t, B.abre, B.abre + 1.6)); }); }
    else if (t >= B.moto) { const s = anda(t); rota.getPointAt(min(1, s), v); rota.getTangentAt(min(0.999, s), w); const v1 = (anda(t + 0.03) - anda(t - 0.03)) / 0.06, v2 = (anda(t + 0.13) - anda(t + 0.07)) / 0.06; let y = atan2(-w.z, w.x); const f = seg(t, B.freia - 0.28, B.freia + 0.3, 0, 1, 'softInOut'); const az = atan2(cam.position.x - v.x, cam.position.z - v.z); if (y < 1) y += 2 * PI; giro = mistura(min(y * 180 / PI, 303), 360 - 57 + 8 * exp(-max(0, t - B.freia) * 1.2), f); mg.position.copy(v); mg.rotation.y = giro * PI / 180 + az; moto.corpo.scale.set(1, 1, 1); const po = max(0, t - B.freia); moto.corpo.rotation.set(0, 0, (v1 - v2) * -0.045 * (1 - f) - 0.05 * exp(-po * 6) * cos(po * 18) * (t > B.freia ? 1 : 0)); moto.corpo.position.y = 0.02 * abs(sin(t * 33)) * min(1, v1 * 2); moto.rodas.forEach((q) => { q.rotation.z = (-s * 26) / moto.raio; }); }

    const gV = giro; ultimo = {giro: gV, ch: pv ? 0.3 : 0.02};

    // compras e cupons
    queda(sac, t, B.sacola + 0.15, X1 - 2.1, 5.2); if (t > B.cupom - 0.4 && t < T('dia30')) { const h = sin(max(0, min(1, (t - B.cupom + 0.25) / 0.3)) * PI); sac.scale.set(1 + 0.12 * h, 1 - 0.2 * h, 1 + 0.12 * h); sac.rotation.z = 0.03 * sin(t * 12) * (t > T('quanto') ? 1 : 0); }
    cx.forEach((q, j) => { q.position.y = 2.7 + 0.12 * j + 0.1 * abs(sin(t * 5 + j)); }); queda(globo.grupo, t, T('tempo') + 0.12, X1 + 1.7, 4.4); globo.atualizar(t, max(0, t - T('mais')) * 2.4); const lado = t > B.sacola - 0.3 && t < 32.3; sac.visible &&= lado; globo.grupo.visible &&= lado;
    { const u = t - B.cupom, s = seg(t, B.cupom, B.cupom + 0.4, 0, 1, 'popOver') * seg(t, T('quanto') + 0.05, T('quanto') + 0.3, 1, 0, 'accelExit'); cup.visible = u > 0 && s > 0.01; const q = seg(t, B.cupom, B.cupom + 0.45); cup.position.set(X1 - 2 + 1.6 * q, 2.6 + 1.0 * q, mistura(5.6, 8.6, q)); cup.rotation.set(0, (1 - q) * 5 + 0.14 * sin(t * 3), -0.07); cup.scale.setScalar(max(0.01, 0.72 * s)); }

    // live
    queda(cel, t, B.celular + 0.1, X2 - 1.35, 3.6); cel.position.y += ch / 2 + 0.35; cel.rotation.y = 0.16 + 0.05 * sin(t * 1.4); const lv = t < T('chame') + 1 && t > B.celular - 0.4; cel.visible &&= t > B.celular - 0.3 && t < B.moto; selo.scale.setScalar(1 + 0.05 * sin(t * 10)); const kl = seg(t, T('sobrenome') + 0.3, T('sobrenome') + 0.65, 0, 1, 'popOver'); leg.visible = kl > 0.01; leg.scale.setScalar(max(0.01, kl));
    cor.forEach((q, j) => { const per = 1.5, u = (((t - B.celular) * 0.9 + ale(j, 3) * per) % per) / per; q.position.set(cw / 2 - 0.5 - ale(j, 4) * 0.9 + 0.2 * sin(t * 4 + j), -ch / 2 + 1.5 + u * 6.0, 0.35 + u * 0.7); q.scale.setScalar((0.2 + ale(j) * 0.12) * min(1, u * 6) * (1 - u ** 4)); q.rotation.z = 0.3 * sin(t * 5 + j); q.visible = t > B.celular + 0.3; });
    queda(telao.grupo, t, B.celular + 0.2, PL[0] + 0.1, PL[1] - 1.9); telao.atualizar(t); queda(tab, t, B.celular + 0.02, PL[0], PL[1]); queda(loc.grupo, t, B.celular + 0.16, PL[0], PL[1], 1.12); loc.grupo.position.y += 0.4; loc.cab.rotation.set(0.12 + 0.03 * sin(t * 2.3), 0.35 * sin(t * 1.1), 0.05 * sin(t * 1.7)); loc.anel.color.set('#FF2A1E').multiplyScalar(3 + 2.5 * abs(sin(t * 12) * sin(t * 5.3))); const tv = t > B.celular - 0.3 && t < B.moto; tab.visible &&= tv; telao.grupo.visible &&= tv; loc.grupo.visible &&= tv;

    // comida e gente
    queda(cs[0].grupo, t, B.celular + 0.3, -3.55, 4.6); queda(cs[1].grupo, t, B.pipoca + 0.24, 6.3, 3.4); cs.forEach((q) => q.atualizar(t, L0(t))); cs[0].grupo.rotation.y = 0.12; cs[1].grupo.rotation.y = -0.2; queda(pip.grupo, t, B.pipoca, 3.9, 6.6); pip.atualizar(t, B.pipoca); 
    { const ch = seg(t, B.chega, B.chega + 1.0, 0, 1, 'softLand'), baixa = 1.75 * seg(t, B.moto - 0.9, B.moto - 0.1, 0, 1, 'softInOut') - 1.0 * seg(t, B.freia - 0.3, B.freia + 0.4, 0, 1, 'softInOut'), jub = seg(t, T('festa'), T('festa') + 0.5) + seg(t, B.fim, B.fim + 0.5); pub.forEach((m, j) => { const f = j % 3; m.visible = ch > 0.001; m.position.set((j - 4) * 3.3 + 0.8 * ale(j, 2), -1.45 - 3 * (1 - ch) - baixa + 0.1 * f + abs(sin(t * 6.07 + f * 1.1)) * (0.1 + 0.07 * jub), 14.4 + f * 0.5); m.rotation.z = 0.02 * sin(t * 3.03 + j); }); }
    // coração do logo pulsando no telhado
    const ab = t > B.abraco - 0.3 && t < B.moto;
    amor.visible = ab && t > B.abraco + 0.35; amor.position.set(0, 7.75 + 0.08 * sin(t * 5), 0.7); amor.scale.setScalar(0.95 * seg(t, B.abraco + 0.35, B.abraco + 0.75, 0, 1, 'popOver') * (1 + 0.07 * sin(t * 10))); amor.rotation.y = 0.35 * sin(t * 2.4);
    const kr = seg(t, B.fim + 0.5, B.fim + 0.9, 0, 1, 'popOver'); regra.visible = kr > 0.01; regra.scale.setScalar(max(0.01, kr)); regra.position.set(0, 8.0, 0.9);

    mf.grupo.visible = false; if (lv && cel.visible) { REF.uRef.value = vazio; REF.uMolhado.value = 0; REF.uAlto.value = 0; un.uInv.value.copy(new THREE.Matrix4()); cel.visible = false; falas.grupo.visible = false; camL.position.set(PL[0] + 0.5, 2.6, PL[1] + 7.2); camL.lookAt(PL[0], 1.75, PL[1]); camL.updateMatrixWorld(); un.uInv.value.multiplyMatrices(camL.projectionMatrix, camL.matrixWorldInverse).invert(); r.setRenderTarget(alvoRT); r.render(cena, camL); r.setRenderTarget(null); cel.visible = true; falas.grupo.visible = true; }
    // luzes com volume: dentro da caixa, dois canhões atrás da loja e o farol
    const S = pos.spots, abr = seg(t, B.abre - 0.02, B.abre + 0.12) * seg(t, B.abre + 0.35, B.abre + 1.0, 1, 0, 'softInOut'); S.pos[0].set(0, -1.6, 4.4); S.dir[0].set(0, 1, 0); S.ab[0].set(0.86, 0.97); S.cor[0].set(0.10, 0.075, 0.03).multiplyScalar(abr);
    [-1, 1].forEach((s, j) => { S.pos[1 + j].set(s * 5.2, 6.4, -4); S.dir[1 + j].set(s * (0.28 + 0.4 * sin(t * 0.9 + j * 1.3)), 1, 0.1 + 0.18 * sin(t * 0.7 + j)).normalize(); S.ab[1 + j].set(0.989, 0.9985); S.cor[1 + j].set(j ? 0.5 : 0.2, 0.36, j ? 0.24 : 0.75).multiplyScalar(0.75 * seg(t, T('tem') - 0.3, T('frente') + 0.4)); });
    { const on = t >= B.moto ? 1 : 0; v.set(1.25, 1.2, 0); moto.corpo.updateMatrixWorld(true); v.applyMatrix4(moto.corpo.matrixWorld); S.pos[3].copy(v); w.set(1, -0.12, 0).transformDirection(moto.corpo.matrixWorld); S.dir[3].copy(w); S.ab[3].set(0.93, 0.99); S.cor[3].set(0.85, 0.8, 0.68).multiplyScalar(0.13 * on); }
    pos.uV.uT.value = t; pos.uV.tRu.value = texSup('reboco'); pos.uV.uSol.value.copy(sol.color).multiplyScalar(mistura(0.0032, 0.0045, seg(t, B.tarde, T('vivo'))) * (1 - 0.6 * N));
    pos.uF.uT.value = t; pos.uF.uN.value = N; pos.uF.uExp.value = mistura(0.98, 1.14, N); pos.uF.uBr.value = mistura(0.05, 0.11, N);
    // reflexo planar: a cena vista por baixo do piso; no close da moto o plano sobe para o palco
    const alto = (t > B.abre && t < T('ainda') + 0.25) || (t > T('dia30') && t < T('vivo')) ? 1 : 0, py = alto ? 0.3 : 0.02; REF.uAlto.value = alto; REF.uMolhado.value = 0.12 + 0.88 * seg(t, T('vivo'), T('pipoca'), 0, 1, 'softInOut');
    camE.copy(cam); camE.position.set(cam.position.x, 2 * py - cam.position.y, cam.position.z); cam.getWorldDirection(w); v.copy(camE.position).add(w.set(w.x, -w.y, w.z)); camE.up.set(-cam.up.x, 1, 0); camE.lookAt(v); camE.updateMatrixWorld(); camE.updateProjectionMatrix();
    un.uInv.value.multiplyMatrices(camE.projectionMatrix, camE.matrixWorldInverse).invert(); REF.uRefM.value.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(camE.projectionMatrix).multiply(camE.matrixWorldInverse);
    const pv0 = palco.visible, av0 = aro.visible; mq.visible = false; lam.grupo.visible = false; if (alto) palco.visible = aro.visible = false; const pub0 = pub.map((m) => m.visible); pub.forEach((m) => { m.visible = false; }); mf.grupo.visible = false; REF.uRef.value = vazio; r.setRenderTarget(pos.cru); r.render(cena, camE); pos.limpaEspelho(); pub.forEach((m, j) => { m.visible = pub0[j]; }); mq.visible = lam.grupo.visible = true; palco.visible = pv0; aro.visible = av0;
    r.shadowMap.autoUpdate = false; un.uInv.value.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse).invert(); 
    // na imagem final entra a moto fotografada; a de malha fica só na sombra e no reflexo
    const vm = moto.grupo.visible; moto.grupo.visible = false; mf.grupo.visible = vm; REF.uRef.value = pos.espelho.texture;
    if (vm) { const g = moto.grupo, c0 = moto.corpo, kk = min(1, (t - B.abre) / 0.78), gira = pv ? 0.55 * (1 - kk) ** 0.8 * (kk < 1 ? 1 : 0) : 0.5 * exp(-(((t - B.freia) / 0.17) ** 2)); const U = mf.u, D = 1 - seg(t, B.tarde, T('tem')); U.uLuz.value.setRGB(mistura(0.24, 0.52, D), mistura(0.24, 0.5, D), mistura(0.3, 0.47, D)); U.uCeu.value.setRGB(mistura(0.24, 0.38, D), mistura(0.27, 0.46, D), mistura(0.5, 0.56, D)); U.uChao.value.setRGB(mistura(0.3, 0.16, D), mistura(0.22, 0.17, D), mistura(0.18, 0.18, D)); U.uEsq.value.setRGB(mistura(0.35, 1.5, D), mistura(0.55, 1.4, D), mistura(1.9, 1.2, D)); U.uDir.value.setRGB(mistura(1.5, 0.5, D), mistura(0.95, 0.65, D), mistura(0.55, 0.8, D));
      mf.atualizar(cam, g.position, {giro: ultimo.giro, alt: c0.position.y, ch: ultimo.ch, e: g.scale.x, sy: c0.scale.y, rz: c0.rotation.z * cos(ultimo.giro * PI / 180), borra: gira, roda: t >= B.moto && t < B.freia + 0.12, farol: t > T('novinha') || t > B.moto ? 5 : 1.4, sombra: mistura(0.92, 0.85, D)}); }
    r.setRenderTarget(pos.cena); r.render(cena, cam); r.shadowMap.autoUpdate = true;
    pos.aplicar(cam, pvAnt, sol, Math.hypot(c[0], c[2]));
  };
  return {atualizar, destruir: () => { alvoRT.dispose(); pos.destruir(); r.dispose(); }};
};
