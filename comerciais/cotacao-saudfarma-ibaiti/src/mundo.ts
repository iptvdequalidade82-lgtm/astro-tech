import * as THREE from 'three';
import {RGBELoader} from 'three/examples/jsm/loaders/RGBELoader.js';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {staticFile} from 'remotion';
import {C, HEIGHT, P, T, WIDTH} from './config';
import {CAP, GLIFOS} from './glifos';
import {CRUZ, branco, criarLogo, cruz, formas, ouro} from './logo3d';
import {CX, cartaoTotal, conversa, etiqueta, frente, lista, nota, receita, topo} from './telas';
import {chaves, mix, queda, seg, treme} from './tempo';

export type Ativos = {hdr: THREE.DataTexture; tex: Record<'couro' | 'couroN' | 'couroR' | 'cap' | 'capN' | 'mad', THREE.Texture>; logo: HTMLImageElement};
export const carregar = async (): Promise<Ativos> => {
  await Promise.all([700, 800, 900].map((w) => document.fonts.load(`${w} 40px Figtree`)));
  const l = new THREE.TextureLoader(), q = async (f: string, cor: boolean) => { const t = await l.loadAsync(staticFile('tex/' + f)); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; if (cor) t.colorSpace = THREE.SRGBColorSpace; return t; };
  const logo = new Image(); logo.src = staticFile('img/logo-print.png'); await logo.decode();
  const [hdr, couro, couroN, couroR, cap, capN, mad] = await Promise.all([new RGBELoader().loadAsync(staticFile('tex/estudio.hdr')), q('couro_albedo.jpg', true), q('couro_nor_gl.jpg', false), q('couro_rough.jpg', false), q('capacho_diff_1k.jpg', true), q('capacho_nor_gl_1k.jpg', false), q('madeira.jpg', true)]);
  return {hdr, logo, tex: {couro, couroN, couroR, cap, capN, mad}};
};
const std = (cor: string, r = 0.4, m = 0) => new THREE.MeshStandardMaterial({color: cor, roughness: r, metalness: m});
const malha = (g: THREE.BufferGeometry, m: THREE.Material | THREE.Material[], x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o; };
const rbox = (w: number, h: number, d: number, r: number, m: THREE.Material) => malha(new RoundedBoxGeometry(w, h, d, 5, r), m);
const rret = (w: number, h: number, r: number) => { const s = new THREE.Shape(), x = -w / 2, y = -h / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0, false); s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2, false); s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI, false); s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false); return s; };
/** Placa arredondada com textura na frente. */
const placa = (w: number, h: number, d: number, r: number, map: THREE.Texture, lado: string, brilho = 0) => { const g = new THREE.ExtrudeGeometry(rret(w, h, r), {depth: d, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelOffset: -0.03, bevelSegments: 3, curveSegments: 16}); g.translate(0, 0, -d); const p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5); const f = new THREE.MeshStandardMaterial({map, roughness: 0.45}); if (brilho) { f.emissive.set('#fff'); f.emissiveMap = map; f.emissiveIntensity = brilho; f.color.set('#555'); } return malha(g, [f, std(lado, 0.4)]); };
const ale = (i: number, k = 0) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };

export const criarMundo = (canvas: HTMLCanvasElement, A: Ativos) => {
  const r = new THREE.WebGLRenderer({canvas, antialias: true, preserveDrawingBuffer: true}); r.setSize(WIDTH, HEIGHT, false); r.toneMapping = THREE.NeutralToneMapping; r.toneMappingExposure = 1.14; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.localClippingEnabled = true;
  const cena = new THREE.Scene(), cam = new THREE.PerspectiveCamera(35, WIDTH / HEIGHT, 0.1, 120);
  const pm = new THREE.PMREMGenerator(r); A.hdr.mapping = THREE.EquirectangularReflectionMapping; cena.environment = pm.fromEquirectangular(A.hdr).texture; cena.environmentIntensity = 0.62;
  const sol = new THREE.DirectionalLight('#FFF4E4', 2.3), hemi = new THREE.HemisphereLight('#fff', '#ffd8c8', 0.5); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); Object.assign(sol.shadow.camera, {left: -7, right: 7, top: 9, bottom: -7, near: 1, far: 50}); sol.shadow.bias = -0.0004; sol.shadow.normalBias = 0.03; sol.shadow.radius = 7; cena.add(sol, sol.target, hemi);
  // fundo em degradê radial + piso que se funde nele
  const un = {a: {value: new THREE.Color()}, b: {value: new THREE.Color()}, c: {value: new THREE.Vector2(0.5, 0.55)}};
  const glsl = 'uniform vec3 a,b;uniform vec2 c;vec3 fundo(vec2 q){float d=length((q-c)*vec2(.72,1.));return mix(a,b,smoothstep(.02,.68,d));}';
  const ceu = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({uniforms: un, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,1.,1.);}', fragmentShader: `varying vec2 v;${glsl}void main(){vec3 k=fundo(v);k+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9,78.2)))*43758.5)-.5)/200.;gl_FragColor=vec4(k,1.);\n#include <colorspace_fragment>\n}`})); ceu.frustumCulled = false; ceu.renderOrder = -9; cena.add(ceu);
  const somb = malha(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial({opacity: 0.34, color: '#1c0002'})); somb.rotation.x = -Math.PI / 2; cena.add(somb);
  // mancha de contato
  const gc = document.createElement('canvas'); gc.width = gc.height = 256; { const g = gc.getContext('2d')!, d = g.createRadialGradient(128, 128, 0, 128, 128, 128); d.addColorStop(0, 'rgba(0,0,0,.75)'); d.addColorStop(0.45, 'rgba(0,0,0,.4)'); d.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = d; g.fillRect(0, 0, 256, 256); }
  const tc = new THREE.CanvasTexture(gc), contato = (w: number, d: number, op = 0.55) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({map: tc, transparent: true, opacity: op, depthWrite: false, color: '#200002'})); o.rotation.x = -Math.PI / 2; o.position.y = 0.01; return o; };

  const fr = CX.map((_, i) => frente(i)), tp = CX.map((_, i) => topo(i));
  const caixa = (i: number) => { const c = CX[i], b = std('#F7F7F5', 0.42), l = std(c.cor, 0.42), m = (t: THREE.Texture) => new THREE.MeshPhysicalMaterial({map: t, roughness: 0.4, clearcoat: 0.35, clearcoatRoughness: 0.3}); const o = new THREE.Group(); o.add(malha(new THREE.BoxGeometry(c.w, c.h, c.d), [b, l, m(tp[i]), b, m(fr[i]), b])); return o; };

  /* ---------- 1. a pilha em cima da carteira ---------- */
  const g1 = new THREE.Group(); cena.add(g1);
  const mc = new THREE.MeshPhysicalMaterial({map: A.tex.couro, normalMap: A.tex.couroN, roughnessMap: A.tex.couroR, roughness: 0.75, clearcoat: 0.25, clearcoatRoughness: 0.45, color: '#C98B62'}); [A.tex.couro, A.tex.couroN, A.tex.couroR].forEach((t) => t.repeat.set(0.8, 0.8));
  const cart = new THREE.Group(), abaT = new THREE.Group(), abaB = rbox(4.5, 0.26, 3.2, 0.12, mc); g1.add(cart, contato(7, 5.4, 0.8)); cart.add(abaB, abaT); abaT.add(rbox(4.5, 0.26, 3.2, 0.12, mc));
  const linha = std('#F0D3A6', 0.8); const pesp = (al: THREE.Object3D, y: number) => { const n = 34, im = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.014, 0.075, 3, 6), linha, n), o = new THREE.Object3D(); for (let i = 0; i < n; i++) { o.position.set(-2.1 + i * 4.2 / (n - 1), y, 1.605); o.rotation.set(0, 0, Math.PI / 2); o.updateMatrix(); im.setMatrixAt(i, o.matrix); } al.add(im); }; pesp(abaT, 0.045); pesp(abaB, -0.045);
  const lomb = malha(new THREE.CylinderGeometry(1, 1, 3.18, 28, 1, false, Math.PI, Math.PI), mc); lomb.rotation.x = Math.PI / 2; cart.add(lomb);
  const tn = nota(), notas = Array.from({length: 7}, (_, i) => { const o = malha(new THREE.BoxGeometry(3.7 - ale(i) * 0.3, 0.05, 2.9), [std('#DDEBD3', 0.8), std('#DDEBD3', 0.8), new THREE.MeshStandardMaterial({map: tn, roughness: 0.8}), std('#DDEBD3', 0.8), std(i % 2 ? '#CFE3C4' : '#E4EEDC', 0.8), std('#DDEBD3', 0.8)]); o.position.set(0.12 + ale(i, 2) * 0.2, 0, 0.2 + ale(i, 3) * 0.35); o.rotation.y = (ale(i, 4) - 0.5) * 0.07; cart.add(o); return o; });
  const cxs = CX.map((_, i) => { const o = caixa(i); g1.add(o); return o; });
  const DX = [-0.08, 0.14, -0.12, 0.1], RY = [0.1, -0.16, 0.13, -0.1], BATE = [0.3, P.receita + 0.52, P.tres + 0.12, P.quatro + 0.1], TB = P.total + 0.14;
  const total = new THREE.Group(), mO = [new THREE.MeshPhysicalMaterial({color: '#FFC533', roughness: 0.26, metalness: 0.4, clearcoat: 0.9, clearcoatRoughness: 0.12, emissive: '#C98200', emissiveIntensity: 0.32}), new THREE.MeshStandardMaterial({color: '#D08A12', roughness: 0.35, metalness: 0.45, emissive: '#6B3A00', emissiveIntensity: 0.3})], lt: THREE.Mesh[] = []; { let x = 0; const e = 1.02 / CAP; for (const c of 'TOTAL') { const q = GLIFOS[c], g = new THREE.ExtrudeGeometry(formas(q.d.replace(/([HV])(-?[\d.]+)/g, '$1$2')), {depth: 0.7 / e, bevelEnabled: true, bevelThickness: 14, bevelSize: 14, bevelOffset: -8, bevelSegments: 4, curveSegments: 14}); g.translate(0, 0, -0.35 / e); g.scale(e, e, e); const m = malha(g, mO, x * e); total.add(m); lt.push(m); x += q.a - 12; } total.children.forEach((o) => { o.position.x -= (x * e) / 2 - 0.02; }); } g1.add(total);
  const mais = [0, 1, 2].map(() => { const o = cruz(branco()); o.geometry.translate(-CRUZ.x, -CRUZ.y, 0); const g = new THREE.Group(); g.add(o); cena.add(g); return g; });
  const voa = Array.from({length: 5}, (_, i) => { const o = malha(new THREE.PlaneGeometry(1.9, 0.85, 12, 1), new THREE.MeshStandardMaterial({map: tn, side: THREE.DoubleSide, roughness: 0.8})); g1.add(o); return o; });
  /** Altura da carteira: cada caixa esmaga um pouco, o TOTAL esmaga de vez. */
  const altC = (t: number) => { let h = 1.75; const d = [0.16, 0.2, 0.22, 0.27, 0.42]; [...BATE, TB].forEach((b, i) => { h -= d[i] * seg(t, b, b + 0.12) - 0.07 * treme(t, b, 30, 11) * (t > b + 0.05 ? 1 : 0); }); return h - 0.05 * seg(t, P.bolso, P.bolso + 0.1) + 0.05 * treme(t, P.bolso + 0.02, 30, 9); };

  /* ---------- 2. logo ---------- */
  const lg = criarLogo(); lg.g.scale.setScalar(4.75); cena.add(lg.g); const YL = 19;

  /* ---------- 3. casa: celular, lista, conferência, entrega ---------- */
  const g3 = new THREE.Group(); cena.add(g3);
  const par = document.createElement('canvas'); par.width = 540; par.height = 960; { const g = par.getContext('2d')!; const d = g.createLinearGradient(0, 0, 540, 960); d.addColorStop(0, '#FBEBD6'); d.addColorStop(1, '#EFD2B2'); g.fillStyle = d; g.fillRect(0, 0, 540, 960); g.filter = 'blur(9px)'; g.fillStyle = 'rgba(255,250,232,.95)'; g.save(); g.transform(1, 0.22, -0.28, 1, 200, 200); for (const x of [0, 118]) for (const y of [0, 172]) g.fillRect(x, y, 104, 156); g.restore(); }
  const tpar = new THREE.CanvasTexture(par); tpar.colorSpace = THREE.SRGBColorSpace; const parede = new THREE.Mesh(new THREE.PlaneGeometry(14, 24.9), new THREE.MeshBasicMaterial({map: tpar, toneMapped: false})); parede.position.set(0, 7, -5); g3.add(parede);
  const rodape = rbox(16, 0.7, 0.25, 0.05, std('#FFFDF8', 0.5)); rodape.position.set(0, 0.35, -4.9); g3.add(rodape);
  A.tex.mad.repeat.set(3, 3); const chao = malha(new THREE.PlaneGeometry(22, 22), new THREE.MeshStandardMaterial({map: A.tex.mad, roughness: 0.42, color: '#F3D9BC'})); chao.rotation.x = -Math.PI / 2; g3.add(chao);
  const cel = new THREE.Group(), corpo = rbox(3.5, 7.1, 0.34, 0.16, std('#17181C', 0.25, 0.6)); corpo.geometry = (() => { const g = new THREE.ExtrudeGeometry(rret(3.5, 7.1, 0.52), {depth: 0.24, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 5, curveSegments: 18}); g.translate(0, 0, -0.24); return g; })();
  const telas = [0, 1, 2].map((e) => conversa(e, A.logo)), gt = new THREE.ShapeGeometry(rret(3.36, 6.94, 0.46), 18); { const p = gt.attributes.position, u = gt.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / 3.36 + 0.5, p.getY(i) / 6.94 + 0.5); }
  const mt = new THREE.MeshBasicMaterial({map: telas[0], toneMapped: false}), visor = new THREE.Mesh(gt, mt); visor.position.z = 0.07; const ilha = new THREE.Mesh(new THREE.ShapeGeometry(rret(0.95, 0.24, 0.12), 12), new THREE.MeshBasicMaterial({color: '#0B0B0D'})); ilha.position.set(0, 3.27, 0.075); cel.add(corpo, visor, ilha); g3.add(cel); const csc = contato(6, 3); g3.add(csc);
  // telhado que transforma o celular em casa
  const tel = new THREE.Group(), mt1 = std('#C4060A', 0.42), mt2 = std('#A30408', 0.5); const inc = 0.62, La = 3.1; for (const s of [-1, 1]) { const ag = new THREE.Group(); const b = rbox(La, 0.16, 2.2, 0.05, mt2); b.position.x = s * La / 2; ag.add(b); for (let i = 0; i < 6; i++) for (let j = 0; j < 5; j++) { const q = rbox(0.6, 0.1, 0.46, 0.05, mt1); q.position.set(s * (0.28 + i * 0.52), 0.13, -0.92 + j * 0.46 + (i % 2) * 0.05); q.rotation.z = s * 0.1; ag.add(q); } ag.rotation.z = -s * inc; tel.add(ag); }
  { const t = new THREE.Shape(); t.moveTo(-2.15, -1.55); t.lineTo(2.15, -1.55); t.lineTo(0, -0.02); const o = malha(new THREE.ExtrudeGeometry(t, {depth: 0.7, bevelEnabled: false}), std('#FFF9EF', 0.6), 0, 0, -0.35); tel.add(o); const ch = rbox(0.62, 1.5, 0.62, 0.04, std('#FFF3E2', 0.6)); ch.position.set(1.5, -0.1, -0.3); const cp = rbox(0.8, 0.18, 0.8, 0.05, mt1); cp.position.set(1.5, 0.7, -0.3); tel.add(ch, cp); const c = cruz(std('#C4060A', 0.35)); c.geometry.translate(-CRUZ.x, -CRUZ.y, 0); c.scale.setScalar(2.1); c.position.set(0, -0.95, 0.36); tel.add(c); } g3.add(tel);
  const cTot = placa(3.0, 1.3, 0.14, 0.24, cartaoTotal(), '#8E0508'); g3.add(cTot);
  const cLis = placa(3.6, 3.36, 0.16, 0.24, lista(), '#A8DC9F'); g3.add(cLis);
  const cx3 = CX.map((_, i) => { const o = caixa(i); g3.add(o); return o; });
  const mv = std('#1FAF54', 0.3), disco = cx3.map(() => { const g = new THREE.Group(), d = malha(new THREE.CylinderGeometry(0.52, 0.52, 0.16, 40), mv); d.rotation.x = Math.PI / 2; const v = new THREE.Shape(); v.moveTo(-0.27, 0.01); v.lineTo(-0.17, 0.11); v.lineTo(-0.07, 0.01); v.lineTo(0.18, 0.25); v.lineTo(0.28, 0.15); v.lineTo(-0.07, -0.2); const k = malha(new THREE.ExtrudeGeometry(v, {depth: 0.07, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02}), std('#fff', 0.35), 0, 0, 0.08); g.add(d, k); g3.add(g); return g; });
  const tet = etiqueta(), etq = cx3.map(() => { const g = new THREE.Group(), s = new THREE.Shape(); s.moveTo(-0.9, 0); s.lineTo(-0.5, 0.49); s.lineTo(0.82, 0.49); s.quadraticCurveTo(0.9, 0.49, 0.9, 0.41); s.lineTo(0.9, -0.41); s.quadraticCurveTo(0.9, -0.49, 0.82, -0.49); s.lineTo(-0.5, -0.49); const f = new THREE.Path(); f.absarc(-0.58, 0, 0.09, 0, 7, true); s.holes.push(f); const ge = new THREE.ExtrudeGeometry(s, {depth: 0.09, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015}); const p = ge.attributes.position, u = ge.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / 1.8 + 0.5, p.getY(i) / 0.98 + 0.5); g.add(malha(ge, [new THREE.MeshStandardMaterial({map: tet, roughness: 0.4}), std('#D99A10', 0.4)])); g3.add(g); return g; });
  // sacola kraft
  const sac = new THREE.Group(), kr = new THREE.MeshStandardMaterial({color: '#C99763', roughness: 0.85, normalMap: A.tex.capN, normalScale: new THREE.Vector2(0.12, 0.12), side: THREE.DoubleSide}), SW = 3.5, SH = 3.9, SD = 1.7; for (const [w, x, z, ry] of [[SW, 0, SD / 2, 0], [SW, 0, -SD / 2, 0], [SD, SW / 2, 0, Math.PI / 2], [SD, -SW / 2, 0, Math.PI / 2]] as const) { const p = malha(new THREE.BoxGeometry(w, SH, 0.04), kr, x, SH / 2, z); p.rotation.y = ry; sac.add(p); }
  { const f = malha(new THREE.BoxGeometry(SW, 0.04, SD), kr, 0, 0.02, 0); sac.add(f); for (const z of [SD / 2 + 0.03, -SD / 2]) { const a = malha(new THREE.TorusGeometry(0.72, 0.055, 12, 40, Math.PI), std('#A8743F', 0.9), 0, SH - 0.05, z); a.scale.y = 1.05; sac.add(a); } }
  const selo = new THREE.Group(); { const d = malha(new THREE.CylinderGeometry(1.28, 1.28, 0.03, 64), std('#B9060A', 0.45)); d.rotation.x = Math.PI / 2; const a = malha(new THREE.TorusGeometry(1.22, 0.028, 10, 64), ouro(), 0, 0, 0.02); const l = criarLogo(); l.g.scale.set(1.95, 1.95, 0.5); l.g.position.set(0, 0, 0.02); l.atualizar(99, {a: 0, b: 0, c: 0, d: 0, f: 0}); l.g.traverse((o) => { const m = (o as THREE.Mesh).material as THREE.Material; if (m) m.clippingPlanes = null; }); selo.add(d, a, l.g); selo.position.set(0, SH * 0.47, SD / 2 + 0.04); sac.add(selo); } g3.add(sac);
  // porta e capacho
  const porta = new THREE.Group(); { const mp = std('#FFF8EC', 0.42), mb = std('#E3BC8C', 0.5); const f = rbox(5.0, 10.4, 0.3, 0.05, mb); f.position.set(0, 5.2, -0.1); const p = rbox(4.3, 9.9, 0.3, 0.05, mp); p.position.set(0, 4.95, 0.06); porta.add(f, p); for (const [y, h] of [[2.4, 3.4], [7.0, 4.2]]) for (const x of [-1, 1]) { const q = rbox(1.55, h, 0.14, 0.06, mp); q.position.set(x * 0.98, y, 0.2); porta.add(q); } const mac = malha(new THREE.SphereGeometry(0.2, 24, 18), ouro(), 1.85, 4.55, 0.42); porta.add(mac); porta.position.set(0, 0, -4.4); } g3.add(porta);
  A.tex.cap.repeat.set(1.2, 0.8); const capa = rbox(5.6, 0.16, 2.9, 0.07, new THREE.MeshStandardMaterial({map: A.tex.cap, normalMap: A.tex.capN, roughness: 1, color: '#B9875A'})); capa.position.set(0, 0.08, 0.2); g3.add(capa);

  /* ---------- 4. a receita na mira ---------- */
  const g4 = new THREE.Group(); cena.add(g4);
  const PW = 4.7, PH = 6.38, gp = new THREE.PlaneGeometry(PW, PH, 24, 32), base = (gp.attributes.position.array as Float32Array).slice(), folha = malha(gp, new THREE.MeshStandardMaterial({map: receita(), roughness: 0.75, side: THREE.DoubleSide})); g4.add(folha);
  const mira = new THREE.Group(); { const s = rret(5.25, 8.6, 0.62), f = rret(4.95, 8.3, 0.5); s.holes.push(f); const o = malha(new THREE.ExtrudeGeometry(s, {depth: 0.3, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 4, curveSegments: 18}), std('#15161A', 0.22, 0.7)); mira.add(o); const cb = new THREE.MeshBasicMaterial({color: '#FFD25A', toneMapped: false}); for (const x of [-1, 1]) for (const y of [-1, 1]) { const h = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.09, 0.03), cb), v = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.7, 0.03), cb); h.position.set(x * 1.93, y * 3.05 + 0.1, 0.3); v.position.set(x * 2.235, y * 2.745 + 0.1, 0.3); mira.add(h, v); } const bt = new THREE.Mesh(new THREE.RingGeometry(0.44, 0.52, 48), new THREE.MeshBasicMaterial({color: '#fff', toneMapped: false})), bi = new THREE.Mesh(new THREE.CircleGeometry(0.37, 48), new THREE.MeshBasicMaterial({color: '#fff', toneMapped: false})); bt.position.set(0, -3.45, 0.2); bi.position.set(0, -3.45, 0.2); bi.name = 'botao'; mira.add(bt, bi); mira.traverse((o) => { o.castShadow = false; }); g4.add(mira); }
  const botao = mira.getObjectByName('botao')!;

  /* ---------- 5. assinatura ---------- */
  const lf = criarLogo(); lf.g.scale.setScalar(4.75); cena.add(lf.g); const cx5 = CX.map((_, i) => { const o = caixa(i); cena.add(o); return o; });

  const v = new THREE.Vector3(), v2 = new THREE.Vector3(), cor = (a: string, b: string, k: number, o: THREE.Color) => o.set(a).lerp(v3.set(b), k), v3 = new THREE.Color();
  const cameraEm = (x: number, y: number, z: number, ox: number, oy: number, oz: number, rola = 0) => { cam.position.set(x, y, z); cam.up.set(Math.sin(rola), Math.cos(rola), 0); cam.lookAt(ox, oy, oz); };

  const atualizar = (t: number) => {
    const s1 = t < T.casa, s3 = t >= T.casa && t < T.receita + 0.24, s4 = t >= T.receita - 0.02 && t < T.fim, s5 = t >= T.fim;
    g1.visible = s1 && t < T.logo + 0.9; lg.g.visible = s1 && t > T.logo; g3.visible = s3; g4.visible = s4; lf.g.visible = s5; cx5.forEach((o) => { o.visible = s5; }); if (!s1) mais.forEach((m) => { m.visible = false; }); somb.visible = g1.visible || s5;
    cor(C.vivo, C.vivo, 0, un.a.value); un.a.value.set('#D40A0E'); un.b.value.set('#5E0004'); un.c.value.set(0.5, 0.52);
    let solX = 5, solY = 12, solZ = 9, ay = 3;

    if (s1) {
      const h = altC(t), hv = h - 0.52; abaB.position.y = 0.13; abaT.position.y = h - 0.13; abaT.rotation.z = 0.05 * (1 - seg(t, BATE[0], TB)) + 0.012 * treme(t, TB); lomb.position.set(-2.2, h / 2, 0); lomb.scale.set(0.34, 1, h / 2 - 0.02);
      notas.forEach((n, i) => { n.position.y = 0.26 + hv * (i + 0.5) / 7; n.scale.y = Math.max(0.5, hv / 0.6); });
      let y = h; cxs.forEach((o, i) => { const c = CX[i], k = queda(t, BATE[i], 0.42), im = treme(t, BATE[i], 24, 9), sq = 1 - 0.1 * (t > BATE[i] ? Math.abs(im) * (im > 0 ? 1 : -0.4) : 0); const alvo = y + c.h / 2; o.visible = t > BATE[i] - 0.42; o.position.set(DX[i], mix(alvo + (i ? 6.2 : 2.6), alvo, k) - (1 - sq) * c.h / 2, 0.05); o.scale.set(1 + (1 - sq) * 0.4, sq, 1 + (1 - sq) * 0.4); const bal = [...BATE.slice(i + 1), TB, P.bolso].reduce((a, b, j) => a + treme(t, b, 22 + i * 3, 8) * 0.022 * (i % 2 ? 1 : -1), 0); o.rotation.set((1 - k) * 0.5 * (i % 2 ? 1 : -1), RY[i] + (1 - k) * (i ? 1.6 : 0.35), (1 - k) * (i ? 0.7 : 0.3) * (i % 2 ? -1 : 1) + bal); if (t > BATE[i] - 0.42) y += c.h; });
      const kt = queda(t, TB, 0.42); total.visible = t > TB - 0.42; const it = treme(t, TB, 26, 9); total.position.set(0, mix(y + 7, y, kt), 0.35); total.rotation.set((1 - kt) * -0.8, 0, 0.012 * treme(t, P.bolso, 24, 8)); total.scale.set(1 + 0.05 * it, 1 - 0.1 * Math.max(0, it), 1);
      lt.forEach((m, i) => { m.position.y = 0.16 * Math.max(0, treme(t, TB + 0.07 + i * 0.03, 17, 6)); });
      // cédulas espirram com o peso
      voa.forEach((n, i) => { const a = P.bolso - 0.08 + i * 0.025, u = t - a, sx = [-1, 1, -0.6, 0.7, 0.15][i]; n.visible = u > 0 && u < 1.5; n.position.set(sx * (1.2 + u * 3.0), 0.9 + u * (4.6 - i * 0.4) - 4.4 * u * u, 1.7 + u * 1.7); n.rotation.set(-0.7 + u * (3 + i), sx * u * 2.2, sx * u * 3); });
      // sinais de mais
      const yj = [0, 1, 2].map((i) => { let q = altC(t); for (let j = 0; j <= i; j++) q += CX[j].h; return q; });
      mais.forEach((m, i) => { const k = seg(t, BATE[i + 1] + 0.02, BATE[i + 1] + 0.36, 0, 1, 'popOver'); m.visible = t > BATE[i + 1] + 0.02 && t < T.logo + 0.9; const lado = i % 2 ? 1 : -1; m.position.set(lado * 2.02, yj[i], 1.25); m.rotation.set(0, lado * -0.25 + (1 - k) * 3, 0.04 * Math.sin(t * 3 + i)); m.scale.setScalar(k * 2.7);
        if (i === 1) { const u = seg(t, T.logo, T.logo + 0.62, 0, 1, 'softInOut'); v.set(CRUZ.x * 4.75, YL + CRUZ.y * 4.75, 0); m.position.lerp(v, u); m.position.x *= 1 - 0.75 * Math.sin(u * Math.PI); m.position.z += Math.sin(u * Math.PI) * 2; m.scale.setScalar(mix(2.7 * k, 4.75, u)); m.rotation.y = mix(m.rotation.y, Math.PI * 4 + 0.15, u); m.rotation.z *= 1 - u; m.visible = m.visible && t < T.logo + 0.62; } });
      if (lg.g.visible) { lg.g.position.set(0, YL, 0); lg.g.rotation.set(-0.05 + 0.03 * Math.sin(t * 1.3), chaves(t, [[T.logo, 0.16], [P.voce, -0.14, 'softInOut']]), 0); lg.g.updateMatrixWorld(true); lg.atualizar(t, {a: P.saud - 0.1, b: P.prime - 0.05, c: P.farmacia - 0.05, d: P.rodrigo - 0.02, f: P.prime - 0.32}); lg.cz.visible = t >= T.logo + 0.62; }
      const imp = [...BATE, TB, P.bolso].reduce((a, b, i) => a + treme(t, b, 34, 10) * [0.05, 0.05, 0.06, 0.08, 0.17, 0.1][i], 0), sobe = seg(t, T.logo - 0.02, T.logo + 0.72, 0, 1, 'softInOut');
      const dz = chaves(t, [[0, 12.6], [P.quatro, 14.8], [P.medic + 0.3, 16.0], [TB, 17.6], [P.que, 18], [P.bolso, 15.4], [T.logo, 15]]), cy = chaves(t, [[0, 2.75], [P.tres, 3.1], [P.quatro + 0.2, 3.7], [TB, 4.3], [P.que, 4.25], [P.bolso, 3.6], [T.logo, 3.5]]), gx = chaves(t, [[0, -1.6], [P.medic, 1.0], [P.bolso, -1.2], [T.logo, -0.9]]);
      const fim = seg(t, P.voce - 0.42, P.voce + 0.02, 0, 1, 'crashOut'), zL = mix(16.2 - 0.5 * seg(t, T.logo + 0.7, P.voce, 0, 1, 'cruise'), 1.0, fim), xA = CRUZ.x * 4.75 * fim, yA = YL + mix(-0.5, (CRUZ.y - 0.135) * 4.75, fim);
      cameraEm(mix(gx, xA, sobe), mix(cy + 1.0, yA, sobe) + imp, mix(dz, zL, sobe), mix(0, xA, sobe), mix(cy, yA, sobe) + imp, 0, imp * 0.12);
      ay = cam.position.y - 2; solY = ay + 11;
    }
    if (s3) {
      un.a.value.set('#FBEBD6'); un.b.value.set('#EFD2B2');
      const u = t - T.casa, roda = 0.05 * Math.sin(u * 1.4), entra = seg(t, T.casa - 0.05, T.casa + 0.6, 0, 1, 'popOver');
      const vai = seg(t, P.a2 - 0.12, P.equipe + 0.4, 0, 1, 'softInOut'), some = seg(t, P.equipe + 0.2, P.verifica + 0.4, 0, 1, 'accelExit');
      cel.position.set(0, 3.62 - 0.6 * (1 - entra) + 0.25 * vai, mix(0, -3.2, vai)); cel.rotation.set(-0.03, mix(0.28, -0.1, seg(t, T.casa, P.mande, 0, 1, 'cruise')) * (1 - vai) + roda, 0); cel.position.x = some * -9; csc.position.set(cel.position.x, 0.012, cel.position.z); cel.visible = csc.visible = some < 1;
      mt.map = telas[t < P.whats + 0.48 ? 0 : t < P.equipe ? 1 : 2]; mt.color.setScalar(1);
      // telhado cai no "sair de casa" e salta no "mande"
      const TT = P.casa - 0.02, kq = queda(t, TT, 0.42), sai = seg(t, P.mande - 0.34, P.mande + 0.0, 0, 1, 'accelExit'), it = treme(t, TT, 24, 9); tel.visible = t > TT - 0.42 && sai < 1; tel.position.set(0, mix(17, 8.55, kq) + 0.1 * it + sai * 9, 0.05); tel.rotation.set(0, cel.rotation.y * kq + sai * 1.2, (1 - kq) * 0.25 + 0.03 * it + sai * 0.4); tel.scale.set(1, 1 - 0.08 * it, 1); if (t > TT) cel.scale.set(1 + 0.03 * it, 1 - 0.03 * it, 1); else cel.scale.setScalar(1);
      // total da compra salta da tela
      const kc = seg(t, P.esse - 0.05, P.esse + 0.4, 0, 1, 'popOver'), sc = seg(t, P.mande - 0.1, P.mande + 0.2, 0, 1, 'accelExit'); cTot.visible = kc > 0 && sc < 1; cTot.position.set(0, 3.5 + 0.06 * Math.sin(t * 2.6), mix(0.1, 1.5, kc)); cTot.rotation.set(0, cel.rotation.y * 0.5 - 0.06, 0); cTot.scale.setScalar(Math.max(0.001, kc * (1 - sc)) * 1.05);
      // lista: nasce no campo de mensagem, mostra e volta para a conversa
      const kl = seg(t, P.sua - 0.05, P.sua + 0.42, 0, 1, 'popOver'), vl = seg(t, P.whats + 0.12, P.whats + 0.5, 0, 1, 'softInOut'); cLis.visible = kl > 0 && vl < 1; cLis.position.set(mix(0, 0.42, vl), mix(mix(1.0, 3.75, kl), 4.4, vl), mix(mix(0.1, 2.0, kl), 0.12, vl)); cLis.rotation.set((1 - kl) * -0.7, mix(-0.08 + cel.rotation.y * 0.5, cel.rotation.y, vl), 0.03 * Math.sin(t * 2.2) * (1 - vl)); cLis.scale.setScalar(Math.max(0.001, kl) * mix(1.0, 0.64, vl));
      // caixas em coluna, com conferência e preço
      const cai = P.combina + 0.2, jt = seg(t, P.e2 - 0.02, P.combina + 0.16, 0, 1, 'softInOut'); cx3.forEach((o, i) => { const a = P.a2 - 0.02 + i * 0.09, k = seg(t, a, a + 0.55, 0, 1, 'whip'), py = 6.25 - i * 1.46, kk = queda(t, cai + 0.34 + (3 - i) * 0.07, 0.34), fx = mix(-1.08, 0, jt), fy = mix(py, 7.0 - i * 0.78, jt); o.visible = k > 0 && kk < 1; o.scale.setScalar(mix(0.2, 0.74, k) * (1 - 0.26 * jt)); o.position.set(mix(0, fx, k), mix(4.6, fy, k) + Math.sin(k * Math.PI) * 0.8 - kk * (fy - 0.9) + 0.05 * Math.sin(t * 2.4 + i) * (1 - jt), mix(mix(-3, 1.2, k), 0.6, jt)); o.rotation.set(0.1, (1 - k) * 6 + (0.13 * Math.sin(t * 1.7 + i) + 0.12) * (1 - jt) + 0.3 * jt, 0);
        const td = P.que2 + i * 0.16, kd = seg(t, td, td + 0.3, 0, 1, 'popOver'), te = P.passa + 0.02 + i * 0.1, gira = seg(t, te, te + 0.34, 0, 1, 'softInOut'), sm = seg(t, P.e2 + 0.04, P.e2 + 0.26, 0, 1, 'accelExit'); disco[i].visible = kd > 0 && gira < 0.5; etq[i].visible = gira >= 0.5 && sm < 1; for (const g of [disco[i], etq[i]]) g.position.set(1.42, py + 0.05 * Math.sin(t * 2.4 + i), 1.75); disco[i].scale.setScalar(Math.max(0.001, kd)); disco[i].rotation.set(0, gira * Math.PI, (1 - kd) * -2); etq[i].scale.setScalar(Math.max(0.001, 1 - sm) * (0.98 + 0.12 * Math.max(0, treme(t, te + 0.2, 18, 7)))); etq[i].rotation.set(0, (gira - 1) * Math.PI, 0.14 * treme(t, te + 0.2, 13, 4)); });
      // sacola sobe, recebe as caixas, pula para o capacho
      const ks = seg(t, P.e2 + 0.1, P.e2 + 0.55, 0, 1, 'popOver'), TS = P.voce2 - 0.04, pulo = Math.max(0, Math.min(1, (t - TS + 0.42) / 0.42)), is = treme(t, TS, 22, 8), rec = [0, 1, 2, 3].reduce((a, i) => a + 0.5 * treme(t, cai + 0.36 + i * 0.07, 26, 11), 0); sac.visible = ks > 0; sac.position.set(0, mix(-6, 0.05, ks) + 4 * 1.7 * pulo * (1 - pulo) + 0.12 * pulo, 0.6); sac.rotation.set(0, mix(0.5, -0.16, seg(t, TS - 0.42, TS + 0.1, 0, 1, 'softInOut')), 0); const q = 0.1 * Math.max(-0.3, is) + 0.05 * rec; sac.scale.set(1 + q * 0.5, 1 - q, 1 + q * 0.5);
      const kp = seg(t, P.a3, P.a3 + 0.5, 0, 1, 'whip'); porta.visible = kp > 0; porta.position.y = mix(-11, 0, kp); capa.visible = kp > 0; capa.position.z = mix(9, 0.55, kp); chao.position.y = 0; parede.position.x = 0.5 * Math.sin(u * 0.3);
      const im = 0.09 * treme(t, TT, 32, 10) + 0.1 * treme(t, TS, 32, 10); const d = chaves(t, [[T.casa, 13.5], [P.esse, 16.6], [P.casa, 20.4], [P.mande + 0.3, 16.0], [P.a2, 15.6], [P.disp, 16.8], [P.precos, 16.2], [P.entrega, 17.4], [T.receita, 14.6]]), y = chaves(t, [[T.casa, 4.4], [P.valor, 4.95], [P.casa, 6.75], [P.mande + 0.35, 4.9], [P.disp, 5.1], [P.e2, 5.0], [P.entrega, 4.4], [T.receita, 3.5]]), x = chaves(t, [[T.casa, 1.8], [P.casa, -1.0], [P.lista, 0.8], [P.precos, -0.7], [T.receita, 0.9]]);
      cameraEm(x, y + 0.9 + im, d, 0, y + im, 0); solX = 6; solY = 14; solZ = 10; ay = 4;
    }
    if (s4) {
      // a folha sobe tapando a tela e assenta na mira
      const k = seg(t, T.receita - 0.02, T.receita + 0.24, 0, 1, 'softInOut'), b = seg(t, T.receita + 0.3, P.maos + 0.2, 0, 1, 'softInOut'), Y = 40; if (s3) g4.position.set(0, 0, 0);
      const wz = s3 ? cam.position.z - 5.6 : 0; const yf = s3 ? cam.position.y : Y;
      if (!s3) { const ey = chaves(t, [[T.receita + 0.24, 0], [P.receita2, 0.95], [P.mande2, 0.95], [P.mande2 + 0.3, 0.75]]), d = chaves(t, [[T.receita + 0.24, 5.6], [P.receita2 + 0.02, 14.9, 'whip'], [P.maos, 15.3], [P.mande2 + 0.3, 18.8], [T.foto, 18.3]]); cameraEm(0.35 * Math.sin((t - P.foto) * 1.1), Y + 0.2 + ey, d, 0, Y + ey, 0); }
      folha.position.set(0, mix(yf - 8.2, yf, k) - 0.35 * b, wz); folha.rotation.set(0.05 * (1 - k) - 0.06 + 0.04 * Math.sin(t * 2.1), 0.14 * Math.sin(t * 1.5 + 1) * b, 0.05 * Math.sin(t * 1.9) * b - 0.02);
      const p = gp.attributes.position, cu = 0.5 + 0.14 * Math.sin(t * 2.6); for (let i = 0; i < p.count; i++) { const x = base[i * 3] / PW, y = base[i * 3 + 1] / PH; p.setZ(i, cu * (x * x * 1.5) + 0.12 * Math.sin(y * 4 + t * 3) - 0.25); } p.needsUpdate = true; gp.computeVertexNormals();
      const km = seg(t, P.mande2 - 0.12, P.mande2 + 0.36, 0, 1, 'whip'); mira.visible = km > 0; mira.position.set(mix(6.5, 0, km), Y - 0.35 + 0.0, 2.1); mira.rotation.set(0, (1 - km) * -0.9, (1 - km) * -0.35 + 0.012 * Math.sin(t * 2.4)); botao.scale.setScalar(1 - 0.22 * seg(t, T.foto - 0.12, T.foto - 0.04) + 0.22 * seg(t, T.foto - 0.02, T.foto + 0.06));
      if (!s3) { ay = Y; solX = 3.5; solY = Y + 9; solZ = 12; }
    }
    if (s5) {
      const Y = 0, u = t - T.fim, yl = 6.9; lf.g.position.set(0, yl, 0); lf.g.rotation.set(-0.04, 0.16 * Math.cos(u * 0.9) * (1 - 0.4 * seg(t, T.fim, 24.9, 0, 1, 'cruise')), 0); lf.g.updateMatrixWorld(true); lf.atualizar(t, {a: T.fim - 0.1, b: T.fim + 0.12, c: T.fim + 0.18, d: T.fim + 0.24, f: P.peca + 0.12}); const kz = seg(t, T.fim, T.fim + 0.5, 0, 1, 'popOver'); lf.cz.rotation.y = (1 - kz) * 5; lf.cz.scale.multiplyScalar(0.4 + 0.6 * kz);
      cx5.forEach((o, i) => { const a = P.sua2 - 0.1 + i * 0.09, k = seg(t, a, a + 0.42, 0, 1, 'popOver'), im = 0, x = [-1.55, 1.5, -1.4, 1.55][i]; o.visible = t > a - 0.1; o.scale.set(0.8 + 0.03 * im, 0.8 - 0.05 * im, 0.8); const yb = i < 2 ? CX[i].h * 0.4 : CX[i - 2].h * 0.8 + CX[i].h * 0.4; o.position.set(x, mix(-3.2, yb, k), i < 2 ? 0.4 : 0.3); o.rotation.set((1 - k) * 0.6, [0.12, -0.14, -0.1, 0.1][i] + (1 - k) * 1.2, 0); });
      cameraEm(0.35 * Math.sin(u * 0.8), 5.2, 18.6 - 0.35 * seg(t, T.fim, 24.9, 0, 1, 'cruise') - 0.6 * (1 - seg(t, T.fim, T.fim + 0.5)), 0, 5.0, 0); un.c.value.set(0.5, 0.62); ay = 4;
    }
    sol.position.set(cam.position.x * 0.2 + solX, solY, solZ); sol.target.position.set(0, ay, 0); sol.target.updateMatrixWorld();
    cena.environmentIntensity = s3 ? 0.5 : 0.62; hemi.intensity = s3 ? 0.65 : 0.45;
    cam.updateMatrixWorld(); void v2; r.render(cena, cam);
  };
  return {atualizar, destruir: () => r.dispose()};
};
