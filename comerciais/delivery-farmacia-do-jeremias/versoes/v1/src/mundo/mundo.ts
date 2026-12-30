import * as THREE from 'three';
import {HEIGHT, WIDTH} from '../config';
import {mistura as mx, seg} from '../lib/tempo';
import {fala, M} from '../tempos';
import {adesivo} from './materiais';
import {criarCasa, criarFarmacia, criarLetreiro, criarRua} from './cenario';
import {CEL, COLO, criarConjunto} from './sofa';
import {criarTela} from './celular';
import {criarMoto} from './moto';
import {V} from './pecas-objetos';
import {CASA_Z, chao, curva, mola, motoZ, naJanela, sofaZ, vooMoto, vooSofa} from './percurso';

const guia = curva([[0, 7.6], [0.5, 19], [1.0, 17.6], [M.bate, 12], [2.0, 7.6], [2.45, 8.6], [3.2, 7.2], [3.8, 7.6], [4.35, 5.9], [4.8, 5.5], [5.15, 6.6], [5.9, 12], [6.35, 10.4], [6.7, 9.4], [7.6, 8.7]]);
const altura = curva([[0, 2.2], [0.5, 3.0], [M.bate, 2.0], [2.3, 1.15], [2.9, 1.5], [3.7, 2.3], [4.4, 2.7], [5.3, 3.4], [6.4, 3.0], [7.6, 2.9]]);
/** Câmera: função pura de t. Quatro cortes, todos na batida da fala. */
const enquadrar = (cam: THREE.PerspectiveCamera, t: number) => {
  let p: THREE.Vector3, a: THREE.Vector3, fov = 46; const tr = (k: number) => 0.035 * Math.sin(t * 2.1 + k) + 0.02 * Math.sin(t * 5.3 + k * 2);
  if (t < M.corteCelular) {
    const z = sofaZ(t), zc = z + guia(t), voa = t > 2 && t < 3.2 ? vooSofa.y(t) : chao(z);
    p = V(mx(-0.5, 1.4, seg(t, 1.4, 3.6, 0, 1, 'softInOut')) * seg(t, 4.9, 6.2, 1, -0.25, 'softInOut'), altura(t) + chao(zc), zc); a = V(0, 1.85 + 0.7 * voa + 0.45 * seg(t, 3.8, 4.2, 0, 1, 'softInOut') + 0.35 * seg(t, 5.9, 6.6, 0, 1, 'softInOut'), z + 0.2);
    fov = mx(56, 46, seg(t, 3.9, 4.4)) + 14 * naJanela(t, 4.95, 6.35, 0.3, 0.3) + 5 * naJanela(t, 1.5, 3.7, 0.3, 0.3); const k = mola(t, vooSofa.cai, 0.4) * 0.22 + mola(t, M.pousa, 0.45) * 0.2 + mola(t, M.bate, 0.35) * 0.2; p.y += k; a.y += k * 0.6;
  } else if (t < M.corteFarmacia) {
    const u = seg(t, M.corteCelular, M.corteFarmacia, 0, 1, 'cruise'), e = seg(t, M.envia - 0.2, M.envia + 0.3, 0, 1, 'softInOut'); p = V(0.16 - 0.1 * u, 2.95, CASA_Z - 0.12 + 0.07 * u + 0.12 * e); a = CEL.p.clone().add(V(0, 0.13 - 0.02 * e, 0)); fov = 48;
  } else if (t < M.corteMoto) {
    const u = seg(t, M.corteFarmacia, M.corteMoto, 0, 1, 'cruise'), go = seg(t, M.arranca, M.corteMoto, 0, 1, 'accelExit'); p = V(-2.2 + 0.6 * u, 1.5, 93.7 - 0.4 * u - 2.4 * go); a = V(0.12, 2.75 - 0.4 * go, 103); fov = 62;
  } else if (t < M.corteSala) {
    const z = motoZ(t), d = curva([[M.corteMoto, 7.5], [12.8, 5.2], [13.3, 6.2], [13.8, 5.4], [M.corteSala, 5.2]])(t), zc = z - d; p = V(-0.6 + 1.0 * seg(t, 12.4, 14.1, 0, 1, 'cruise'), 1.25 + chao(zc) + 0.3 * naJanela(t, 13.1, 13.8), zc); a = V(1.15, 1.75 + 1.1 * vooMoto.y(t), z); fov = 58; const k = mola(t, vooMoto.cai, 0.35) * 0.18; p.y += k;
  } else if (t < M.corteFinal) {
    const u = seg(t, M.corteSala, M.corteFinal, 0, 1, 'cruise'), k = seg(t, 14.95, 15.5, 0, 1, 'softInOut'), c = seg(t, fala('Precisou') - 0.2, fala('Precisou') + 0.3, 0, 1, 'softInOut');
    p = V(0.35, 2.7, 12.4).lerp(V(-1.2, 2.55, 4.6), k).lerp(V(0.1, 2.5, 3.1), c); p.z -= 0.35 * u; a = V(1.0, 2.35, 0).lerp(COLO.clone().add(V(0.05, 0.75, 0)), k).lerp(V(0.2, 2.42, CASA_Z), c); fov = mx(50, 44, k); p.y += 0.1 * mola(t, M.pega, 0.35);
  } else {const e = seg(t, M.corteFinal, 18.5, 0, 1, 'softLand'), u = seg(t, M.corteFinal, 23.4, 0, 1, 'cruise'); p = V(0.95, 3.4, mx(12.5, 17.3, e) - 0.55 * u); a = V(0.95, mx(2.9, 3.15, e), -2.6); fov = 40; p.y += 0.12 * mola(t, M.logo, 0.4);}
  p.x += tr(0); p.y += tr(2) * 0.6; cam.position.copy(p); cam.fov = fov; cam.updateProjectionMatrix(); cam.lookAt(a); return a;
};
/** Quantas fotos por quadro: borrão de movimento só onde a cena corre. */
const amostras = (t: number) => ((t > 4.95 && t < 6.42) ? 6 : (t > 0.05 && t < 0.5) || (t > 1.3 && t < 4.1) || (t > M.arranca && t < 14.3) ? 4 : 1);

export const criarMundo = (canvas: HTMLCanvasElement, img: {logo: HTMLImageElement; selo: HTMLImageElement}) => {
  const gl = document.createElement('canvas'), r = new THREE.WebGLRenderer({canvas: gl, antialias: true, preserveDrawingBuffer: true}), x = canvas.getContext('2d')!;
  r.setPixelRatio(1); r.setSize(WIDTH, HEIGHT, false); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.toneMapping = THREE.NeutralToneMapping; r.toneMappingExposure = 1.06;
  const cena = new THREE.Scene(), cam = new THREE.PerspectiveCamera(46, WIDTH / HEIGHT, 0.1, 500);
  // céu de fim de tarde; o mesmo céu ilumina a cena
  const ceu = (n: number) => {const m = new THREE.Mesh(new THREE.SphereGeometry(300, 32, 24), new THREE.ShaderMaterial({side: THREE.BackSide, depthWrite: false, fog: false, uniforms: {g: {value: n}}, vertexShader: 'varying vec3 d; void main(){d=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec3 d; uniform float g; void main(){float h=normalize(d).y; vec3 c=mix(vec3(1.,.80,.56),vec3(.62,.80,.96),smoothstep(-.02,.26,h)); c=mix(c,vec3(.27,.52,.88),smoothstep(.2,.8,h)); c=mix(c,vec3(.55,.60,.36),smoothstep(0.,-.12,h)*g); float s=max(0.,dot(normalize(d),normalize(vec3(-.62,.62,.6)))); c+=g*vec3(5.,4.,2.8)*pow(s,60.); gl_FragColor=vec4(pow(c,vec3(mix(1.,1.6,g))),1.); if(g<.5) gl_FragColor=linearToOutputTexel(vec4(pow(c,vec3(2.2)),1.)); }`})); return m;};
  const amb = new THREE.Scene(); amb.add(ceu(1)); cena.environment = new THREE.PMREMGenerator(r).fromScene(amb, 0.02).texture; cena.environmentIntensity = 1.0; cena.add(ceu(0)); cena.fog = new THREE.Fog('#F3DDBE', 70, 320);
  cena.add(new THREE.HemisphereLight('#DDE9FF', '#D8C39A', 1.25)); const sol = new THREE.DirectionalLight('#FFE3B5', 3.0); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); sol.shadow.radius = 4; sol.shadow.bias = -0.0004; sol.shadow.normalBias = 0.035; cena.add(sol, sol.target);
  const logo = adesivo(img.logo, 0.25), selo = adesivo(img.selo, 0.1);
  const casa = criarCasa(), letreiro = criarLetreiro(), conj = criarConjunto(), tela = criarTela(img.selo), moto = criarMoto(selo); (conj.tela.material as THREE.MeshBasicMaterial).map = tela.tex;
  const rua = criarRua(), farm = criarFarmacia(logo, selo, img.logo.width / img.logo.height); cena.add(rua, farm, casa.g, letreiro.g, conj.grupo, moto.grupo);
  const foto = (t: number) => {
    casa.atualizar(t); letreiro.atualizar(t); conj.atualizar(t); moto.atualizar(t); if ((t > 6.9 && t < 11.2) || (t > 16 && t < 17.6)) tela.atualizar(t);
    const a = enquadrar(cam, t), raio = t > M.corteFinal ? 11 : t > M.corteCelular && t < M.corteFarmacia ? 4 : t > M.corteSala ? 7 : 12; farm.visible = t < 6 || (t > M.corteCelular && t < M.corteSala);
    sol.target.position.copy(a); sol.position.copy(a).add(V(-0.62, 0.95, t > M.corteFarmacia && t < M.corteSala ? -0.75 : 0.75).multiplyScalar(60)); const s = sol.shadow.camera; s.left = s.bottom = -raio; s.right = s.top = raio; s.near = 1; s.far = 160; s.updateProjectionMatrix(); r.render(cena, cam);
  };
  return {atualizar(t: number, rapido = false) {
    const n = rapido ? 1 : amostras(t); for (let i = 0; i < n; i++) {foto(t + (n > 1 ? (i / n - 0.5) * 0.02 : 0)); x.globalAlpha = 1 / (i + 1); x.drawImage(gl, 0, 0);} x.globalAlpha = 1;
  }, destruir: () => r.dispose()};
};
