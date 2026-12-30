import * as THREE from 'three';
import {INSTAGRAM, MARCACAO, P, WHATSAPP} from '../config';
import {seg} from '../lib/tempo';
import {ale, caixa, COR, golpe, luz, malha, mat, type Modulo, palavra, sombra, tela} from './base';
import {BATE, BOTAO, BUMPERS, cam, DISCO, FLIP1, FLIP2, HITS, HOPS, ITENS_T, ITENS_X, posPapel, posSacola, posVerde, PULO, RAIO, SAIDA, TOQUE, VIRA} from './rota';
const ZAP = 'M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z';
const texZap = () => tela(512, 512, (c) => {c.fillStyle = COR.verdeVivo; c.fillRect(0, 0, 512, 512); c.translate(96, 96); c.scale(320 / 24, 320 / 24); c.fillStyle = '#fff'; c.fill(new Path2D(ZAP));});
const oculto = (o: THREE.Object3D, k: number) => {o.visible = k > 0.002; o.scale.setScalar(Math.max(k, 0.001));};
const ESC = (v: number) => Math.max(0.001, v);
export const formaCheck = () => {const s = new THREE.Shape(); ([[-0.95, 0.05], [-0.6, 0.42], [-0.22, 0.02], [0.66, 0.92], [1, 0.56], [-0.22, -0.7]] as const).forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); s.closePath(); return s;};
export const check = (e: number, cor = COR.branco) => {const g = new THREE.ExtrudeGeometry(formaCheck(), {depth: 0.3, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 2}); g.scale(e, e, e); return malha(g, new THREE.MeshStandardMaterial({color: cor, roughness: 0.3, emissive: cor, emissiveIntensity: 0.3}));};

/** Farmácias genéricas: pinos de fliperama. */
export const farmacias = (): Modulo => {
  const grupo = new THREE.Group();
  const lista = BUMPERS.map((b) => {
    const g = new THREE.Group(), topo = new THREE.Group(), m = new THREE.MeshStandardMaterial({color: b.cor, roughness: 0.28, emissive: b.cor, emissiveIntensity: 0.15});
    const tex = tela(512, 512, (c) => {
      c.fillStyle = b.cor; c.fillRect(0, 0, 512, 512); c.strokeStyle = '#fff'; c.lineWidth = 16; c.beginPath(); c.arc(256, 256, 218, 0, 7); c.stroke();
      c.fillStyle = '#fff'; c.beginPath(); c.roundRect(218, 98, 76, 196, 10); c.roundRect(158, 158, 196, 76, 10); c.fill();
      c.font = '900 66px Mont'; c.textAlign = 'center'; c.fillText('FARMÁCIA', 256, 372, 370);
    });
    g.add(malha(new THREE.CylinderGeometry(1.5, 1.75, 1.5, 40), mat(COR.gelo), 0, 0.75, 0));
    const anel = malha(new THREE.TorusGeometry(1.95, 0.24, 12, 48), mat(COR.branco, 0.5), 0, 0.85, 0); anel.rotation.x = Math.PI / 2; g.add(anel);
    const mt = new THREE.MeshBasicMaterial({map: tex}); const cg = new THREE.CylinderGeometry(2.35, 2.15, 0.6, 56); topo.add(malha(cg, m));
    const face = malha(new THREE.CircleGeometry(2.25, 56), mt, 0, 0.315, 0); face.rotation.x = -Math.PI / 2; topo.add(face);
    topo.position.y = 2.0; topo.rotation.x = 0.3; g.add(topo); g.position.set(b.c[0], 0, b.c[1]); grupo.add(sombra(g));
    // etiqueta "R$" que salta a cada batida
    const et = tela(320, 200, (c) => {c.fillStyle = '#fff'; c.beginPath(); c.roundRect(0, 0, 320, 200, 36); c.fill(); c.fillStyle = COR.vermelho; c.font = '900 118px Mont'; c.textAlign = 'center'; c.fillText('R$?', 160, 142);});
    const tags = b.hits.map((t0) => {const o = new THREE.Group(); o.add(caixa(2.5, 1.56, 0.2, 0.1, mat(COR.vermelho))); o.add(malha(new THREE.PlaneGeometry(2.24, 1.36), new THREE.MeshBasicMaterial({map: et, transparent: true}), 0, 0, 0.12)); grupo.add(o); return {o, t0};});
    return {b, topo, m, anel, tags};
  });
  return {grupo, atualizar(t) {
    grupo.visible = t < 6.2;
    lista.forEach(({b, topo, m, anel, tags}, n) => {
      let k = 0; b.hits.forEach((h) => {k = Math.max(k, golpe(t, h, 0.32));});
      topo.position.y = 2.0 - k * 0.5; topo.scale.setScalar(1 + k * 0.1); anel.scale.setScalar(1 + k * 0.22); m.emissiveIntensity = 0.15 + k * 1.3;
      tags.forEach(({o, t0}) => {const u = seg(t, t0, t0 + 0.28, 0, 1, 'popOver') * seg(t, t0 + 0.5, t0 + 0.72, 1, 0, 'accelExit'); oculto(o, t < t0 ? 0 : u); o.position.set(b.c[0] * 0.86, 2.9 + seg(t, t0, t0 + 0.7, 0, 1.7, 'whip'), b.c[1]); o.rotation.set(-0.75, 0, (n % 2 ? -1 : 1) * 0.16);});
    });
  }};
};
/** Dupla de palhetas. */
const palhetas = (z: number, bate: number): Modulo => {
  const grupo = new THREE.Group(); const ps = [-1, 1].map((l) => {
    const g = new THREE.Group(), s = new THREE.Shape(); s.absarc(0, 0, 0.62, Math.PI / 2, Math.PI * 1.5, false); s.absarc(3.1, 0, 0.32, -Math.PI / 2, Math.PI / 2, false); s.closePath();
    const e = new THREE.ExtrudeGeometry(s, {depth: 0.6, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.08, bevelSegments: 3}); e.rotateX(-Math.PI / 2);
    g.add(malha(e, mat(COR.amarelo), 0, 0.35, 0)); g.add(malha(new THREE.CylinderGeometry(0.3, 0.3, 0.25, 24), mat(COR.branco), 0, 1.1, 0));
    g.position.set(l * 4.3, 0, z); if (l > 0) g.scale.x = -1; grupo.add(sombra(g)); return {g, l};
  });
  return {grupo, atualizar(t) {
    const k = seg(t, bate - 0.05, bate + 0.03, 0, 1, 'whip') * seg(t, bate + 0.12, bate + 0.34, 1, 0, 'softInOut');
    ps.forEach(({g, l}) => {g.rotation.y = l * (0.42 - k * 0.95);});
  }};
};
/** Disco oficial da logo. */
export const discoLogo = (logo: THREE.Texture, r: number) => {
  const g = new THREE.Group(); const c = new THREE.CylinderGeometry(r, r * 0.97, 0.9, 96); c.rotateX(Math.PI / 2);
  g.add(malha(c, mat('#1F5CB4', 0.25), 0, 0, -0.46)); g.add(malha(new THREE.CircleGeometry(r, 96), new THREE.MeshBasicMaterial({map: logo, transparent: true}), 0, 0, 0.012));
  const aro = malha(new THREE.TorusGeometry(r, 0.16, 16, 96), new THREE.MeshStandardMaterial({color: '#fff', roughness: 0.2, emissive: '#fff', emissiveIntensity: 0.3}), 0, 0, -0.04); g.add(aro); return {g: sombra(g, false), aro};
};
const otifarma = (logo: THREE.Texture): Modulo => {
  const grupo = new THREE.Group(), {g, aro} = discoLogo(logo, 4.2); g.position.set(...DISCO); grupo.add(g);
  grupo.add(sombra(malha(new THREE.CylinderGeometry(1.6, 2.2, 1.2, 48), mat(COR.branco), 0, 0.4, DISCO[2] - 0.8)));
  const lamp = new THREE.InstancedMesh(new THREE.SphereGeometry(0.24, 14, 10), new THREE.MeshBasicMaterial(), 28), M = new THREE.Matrix4(), C = new THREE.Color(); lamp.frustumCulled = false; grupo.add(lamp);
  for (let i = 0; i < 28; i++) {const a = (i / 28) * Math.PI * 2; lamp.setMatrixAt(i, M.makeTranslation(Math.cos(a) * 5.1, 0.25, DISCO[2] + Math.sin(a) * 4.9));}
  return {grupo, atualizar(t) {
    const q = [TOQUE, TOQUE + 0.42, TOQUE + 0.76].map((h, i) => golpe(t, h, 0.36) * [1, 0.5, 0.3][i]).reduce((a, b) => a + b, 0), on = seg(t, TOQUE, TOQUE + 0.1);
    g.rotation.x = -(Math.PI / 2 - 0.436) - q * 0.1; g.position.y = DISCO[1] - q * 0.7; g.scale.setScalar(1 + q * 0.07);
    (aro.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.2 + on * 0.6;
    for (let i = 0; i < 28; i++) lamp.setColorAt(i, C.set(on && (i + Math.floor(t * 12)) % 4 < 2 ? COR.amarelo : '#8FC4FF')); lamp.instanceColor!.needsUpdate = true;
  }};
};
/** Celular gigante: lista, foto, WhatsApp. */
const celular = (logo: THREE.Texture, receita: THREE.Texture): Modulo => {
  const grupo = new THREE.Group(), f = new THREE.Group(); grupo.add(f); f.position.set(1.75, 3.7, -73.4); f.rotation.x = -0.78;
  f.add(caixa(5, 9.8, 0.55, 0.26, mat('#101B33', 0.2, 0.3)));
  const W = 4.6, H = 9.35, S = 160;
  const fundo = tela(W * S, H * S, (c) => {
    const w = W * S, h = H * S; c.beginPath(); c.roundRect(0, 0, w, h, 60); c.clip(); c.fillStyle = '#EFE7DC'; c.fillRect(0, 0, w, h); c.fillStyle = '#075E54'; c.fillRect(0, 0, w, 190);
    c.fillStyle = 'rgba(120,100,70,.09)'; for (let i = 0; i < 70; i++) {c.beginPath(); c.arc(ale(i) * w, 190 + ale(i, 2) * h, 8 + ale(i, 3) * 16, 0, 7); c.fill();}
    c.drawImage(logo.image as CanvasImageSource, 34, 38, 122, 122); c.fillStyle = '#fff'; c.font = '800 46px Mont'; c.fillText('Farmácia Otifarma', 176, 94, 520); c.font = '800 32px Mont'; c.fillStyle = '#BFE9DF'; c.fillText('Arapoti', 176, 142);
    c.fillStyle = '#fff'; c.beginPath(); c.roundRect(28, h - 130, w - 190, 96, 48); c.fill(); c.fillStyle = '#00A884'; c.beginPath(); c.arc(w - 82, h - 82, 52, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(w - 102, h - 106); c.lineTo(w - 54, h - 82); c.lineTo(w - 102, h - 58); c.fill();
  });
  f.add(malha(new THREE.PlaneGeometry(W, H), new THREE.MeshBasicMaterial({map: fundo, transparent: true}), 0, 0, 0.29));
  const tique = (c: CanvasRenderingContext2D, x: number, y: number) => {c.strokeStyle = '#34B7F1'; c.lineWidth = 7; c.lineCap = 'round'; c.lineJoin = 'round'; for (const d of [0, 22]) {c.beginPath(); c.moveTo(x + d, y); c.lineTo(x + d + 11, y + 12); c.lineTo(x + d + 34, y - 16); c.stroke();}};
  const balao = (w: number, h: number, y: number, des: (c: CanvasRenderingContext2D) => void) => {
    const g = new THREE.Group(); g.add(malha(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({transparent: true, map: tela(w * 200, h * 200, (c) => {c.fillStyle = '#D9FDD3'; c.beginPath(); c.roundRect(0, 0, w * 200, h * 200, 34); c.fill(); des(c);})})));
    g.position.set(2.15 - w / 2, y, 0.4); f.add(g); return g;
  };
  const b1 = balao(3.5, 1.75, 2.35, (c) => {c.fillStyle = '#10233F'; c.font = '900 62px Mont'; c.fillText('Minha lista', 34, 82); for (let i = 0; i < 3; i++) {c.fillStyle = COR.verde; c.beginPath(); c.roundRect(36, 120 + i * 66, 42, 42, 10); c.fill(); c.fillStyle = '#9CC7A0'; c.beginPath(); c.roundRect(98, 132 + i * 66, 420 - i * 70, 20, 10); c.fill();} tique(c, 610, 312);});
  const b2 = balao(2.15, 3.1, -0.45, (c) => {c.drawImage(receita.image as CanvasImageSource, 16, 16, 398, 540); tique(c, 350, 590);});
  const flash = malha(new THREE.PlaneGeometry(W, H), new THREE.MeshBasicMaterial({color: '#fff', transparent: true, opacity: 0, depthWrite: false}), 0, 0, 0.62); f.add(flash);
  const zap = new THREE.Group(); const cz = new THREE.CylinderGeometry(1.35, 1.35, 0.5, 56); cz.rotateX(Math.PI / 2); zap.add(malha(cz, mat('#12A150', 0.25))); zap.add(malha(new THREE.CircleGeometry(1.3, 56), new THREE.MeshBasicMaterial({map: texZap()}), 0, 0, 0.26)); const zr = malha(new THREE.TorusGeometry(1.35, 0.13, 12, 56), mat(COR.branco), 0, 0, 0.2); zap.add(zr); zap.position.set(-2.7, 0.6, 1.3); f.add(zap);
  sombra(f, false); grupo.traverse((o) => {if ((o as THREE.Mesh).material instanceof THREE.MeshBasicMaterial) o.castShadow = false;});
  return {grupo, atualizar(t) {
    grupo.visible = t > 7.12 && t < 12.2; const e = seg(t, 7.35, 7.8, 0, 1);
    f.position.y = 3.7 - (1 - e) * 3; f.rotation.x = -0.78 - (1 - e) * 0.7; f.rotation.z = Math.sin(t * 1.4) * 0.02 - golpe(t, P.receita2 + 0.3, 0.3) * 0.03;
    const p = (a: number) => seg(t, a, a + 0.28, 0, 1, 'popOver');
    oculto(b1, p(P.lista)); oculto(b2, t > P.receita2 + 0.32 ? 1 + golpe(t, P.receita2 + 0.32, 0.25) * 0.12 : 0);
    const fl = golpe(t, P.foto + 0.02, 0.34); (flash.material as THREE.MeshBasicMaterial).opacity = fl * 0.95; flash.visible = fl > 0.01;
    oculto(zap, seg(t, P.whats - 0.03, P.whats + 0.3, 0, 1, 'popOver') * (1 + golpe(t, SAIDA, 0.3) * 0.25)); zap.rotation.y = seg(t, P.whats, P.whats + 0.5, -2.4, 0); zap.rotation.z = Math.sin(t * 5) * 0.05;
  }};
};
/** Itens conferidos: caixas e frascos genéricos, sem marca. */
const itens = (): Modulo => {
  const grupo = new THREE.Group(), cores = [COR.azul, COR.verde, COR.laranja, COR.rosa];
  const L = ITENS_X.map((x, i) => {
    const g = new THREE.Group(), c = cores[i]; g.position.set(x, 0, -97.6); g.add(malha(new THREE.CylinderGeometry(1.2, 1.32, 0.4, 40), mat(COR.branco), 0, 0.2, 0));
    const o = new THREE.Group(); o.position.y = 0.42; g.add(o);
    if (i % 2 === 0) {o.add(caixa(1.75, 2.5, 0.95, 0.1, mat(COR.branco), 0, 1.25, 0)); o.add(caixa(1.79, 0.75, 0.99, 0.08, mat(c), 0, 0.72, 0)); o.add(caixa(0.7, 0.2, 0.06, 0.03, mat(c), 0, 1.95, 0.48)); o.add(caixa(0.2, 0.7, 0.06, 0.03, mat(c), 0, 1.95, 0.48));}
    else {o.add(malha(new THREE.CylinderGeometry(0.82, 0.82, 1.9, 40), mat(c), 0, 0.95, 0)); o.add(malha(new THREE.CylinderGeometry(0.835, 0.835, 0.9, 40), mat(COR.branco), 0, 0.9, 0)); o.add(malha(new THREE.CylinderGeometry(0.62, 0.62, 0.62, 28), mat(COR.branco), 0, 2.2, 0));}
    const s = new THREE.Group(), d = new THREE.CylinderGeometry(0.98, 0.98, 0.32, 48); d.rotateX(Math.PI / 2); s.add(malha(d, mat(COR.verde))); const k = check(0.56); k.position.set(0, -0.05, 0.12); s.add(k); s.position.set(0, 4.35, 0.2); s.rotation.x = -0.7; g.add(s);
    grupo.add(sombra(g)); return {g, o, s};
  });
  return {grupo, atualizar(t) {
    grupo.visible = t > 9.8 && t < 14;
    L.forEach(({g, o, s}, i) => {const h = ITENS_T[i], k = golpe(t, h, 0.3); o.rotation.y = 0.25 * Math.sin(t * 1.5 + i) + seg(t, h, h + 0.6, 0, Math.PI * 2); g.scale.set(1 + k * 0.12, 1 - k * 0.18, 1 + k * 0.12); oculto(s, seg(t, h + 0.02, h + 0.32, 0, 1, 'popOver')); s.rotation.y = seg(t, h, h + 0.5, -2.2, 0);});
  }};
};
/** Placar da compra: os algarismos giram e param em "conferido" (nenhum preço inventado). */
const placar = (): Modulo => {
  const grupo = new THREE.Group(), g = new THREE.Group(); grupo.add(g); g.position.set(0, 3.5, -120); g.rotation.x = -0.6;
  g.add(caixa(11, 5.2, 1, 0.45, mat(COR.branco))); g.add(caixa(10.4, 4.6, 0.3, 0.12, luz('#0C2C6E'), 0, 0, 0.45));
  g.add(malha(new THREE.PlaneGeometry(9.6, 1.15), new THREE.MeshBasicMaterial({transparent: true, map: tela(1200, 144, (c) => {c.font = '900 104px Mont'; c.textAlign = 'center'; c.fillStyle = '#fff'; c.fillText('SUA COMPRA', 600, 110);})}), 0, 1.45, 0.63));
  const atlas = tela(200, 3000, (c) => {c.fillStyle = '#fff'; c.fillRect(0, 0, 200, 3000); c.fillStyle = COR.azulFundo; c.font = '900 210px Mont'; c.textAlign = 'center'; for (let i = 0; i < 10; i++) c.fillText(String(i), 100, 300 * i + 226);});
  const cif = malha(new THREE.PlaneGeometry(2.3, 2.5), new THREE.MeshBasicMaterial({transparent: true, map: tela(276, 300, (c) => {c.font = '900 190px Mont'; c.textAlign = 'center'; c.fillStyle = COR.amarelo; c.fillText('R$', 138, 218);})}), -3.85, -0.6, 0.63); g.add(cif);
  const R = [0, 1, 2, 3].map((i) => {
    const m = atlas.clone(); m.wrapT = THREE.RepeatWrapping; m.repeat.set(1, 0.1); m.needsUpdate = true; const x = -1.75 + i * 1.95; const v = new THREE.Group(); v.position.set(x, -0.6, 0.6); g.add(v);
    v.add(malha(new THREE.PlaneGeometry(1.75, 2.62), new THREE.MeshBasicMaterial({map: m}), 0, 0, 0.03));
    const verde = new THREE.Group(); verde.add(caixa(1.78, 2.66, 0.2, 0.08, mat(COR.verde), 0, 0, 0)); const k = check(0.66); k.position.set(0, -0.06, 0.05); verde.add(k); v.add(verde); return {m, verde, para: P.compra - 0.28 + i * 0.12};
  });
  sombra(g, false);
  return {grupo, atualizar(t) {
    grupo.visible = t > 11.2 && t < 15.4; const q = golpe(t, BATE, 0.3) + golpe(t, P.compra, 0.25) * 0.6; g.position.y = 3.5 - q * 0.35; g.rotation.x = -0.6 - q * 0.06;
    R.forEach(({m, verde, para}, i) => {const s = Math.max(0, t - BATE); m.offset.y = (0.9 - ((s * (1.1 + i * 0.23) + i * 0.3 + (t < BATE ? 0 : 0)) % 1) + 1) % 1; const k = seg(t, para, para + 0.22, 0, 1, 'popOver'); verde.visible = t > para; verde.rotation.x = (1 - k) * -1.5; verde.position.z = 0.12;});
  }};
};
/** Botão gigante de confirmar. */
const botao = (): Modulo => {
  const grupo = new THREE.Group(); grupo.position.set(0, 0, -136);
  grupo.add(malha(new THREE.CylinderGeometry(3.7, 4.1, 0.9, 72), mat(COR.branco), 0, 0.45, 0)); const m = new THREE.MeshStandardMaterial({color: COR.verde, roughness: 0.22, emissive: '#1FD07A', emissiveIntensity: 0.05});
  const b = new THREE.Group(); const g = new THREE.CylinderGeometry(2.95, 3.05, 1.5, 72); b.add(malha(g, m)); const k = check(1.75); k.rotation.x = -Math.PI / 2; k.position.set(0, 0.72, 0.2); b.add(k); grupo.add(b); sombra(grupo);
  return {grupo, atualizar(t) {grupo.visible = t > 13.4 && t < 18.4; const d = seg(t, BOTAO - 0.02, BOTAO + 0.06, 0, 1, 'whip') * seg(t, VIRA - 0.2, VIRA, 1, 0.35, 'softInOut'); b.position.y = 1.35 - d * 0.72 + golpe(t, VIRA, 0.2) * 0.3; m.emissiveIntensity = 0.05 + seg(t, BOTAO, BOTAO + 0.05) * 0.45; k.scale.setScalar(1 + golpe(t, BOTAO, 0.4) * 0.3);}};
};
/** Sacola da entrega. */
const sacola = (logo: THREE.Texture): Modulo => {
  const g = new THREE.Group(), c = new THREE.Group(); g.add(c); c.add(caixa(2.9, 3.0, 1.7, 0.16, mat(COR.branco, 0.55), 0, 1.5, 0)); c.add(caixa(2.94, 0.5, 1.74, 0.1, mat(COR.verde, 0.5), 0, 0.3, 0));
  const l = malha(new THREE.CircleGeometry(1.08, 64), new THREE.MeshBasicMaterial({map: logo, transparent: true}), 0, 1.72, 0.87); c.add(l);
  for (const z of [-0.5, 0.5]) c.add(malha(new THREE.TorusGeometry(0.62, 0.1, 10, 32, Math.PI), mat(COR.verde), 0, 2.98, z)); sombra(g, false);
  return {grupo: g, atualizar(t) {
    g.visible = t > VIRA - 0.02 && t < 18.85; if (!g.visible) return; const [x, y, z] = posSacola(t); g.position.set(x, y, z);
    let q = golpe(t, VIRA + 0.2, 0.25) * 0.4; HOPS.forEach((h) => {q += golpe(t, h, 0.2);}); const e = ESC(seg(t, VIRA - 0.02, VIRA + 0.26, 0, 1, 'popOver')); c.scale.set(e * (1 + q * 0.14), e * (1 - q * 0.2), e * (1 + q * 0.14));
    g.rotation.set(-0.22, seg(t, P.combina, P.casa, 0, Math.PI * 2, 'softInOut'), Math.sin(t * 9) * 0.05 * (1 - seg(t, P.casa, P.casa + 0.3)));
  }};
};
/** Casa do cliente. */
const casa = (): Modulo => {
  const g = new THREE.Group(); g.position.set(0, 0, -163); const par = mat('#FFF6E4', 0.7), tel = mat(COR.vermelho, 0.5);
  g.add(caixa(8.4, 4.4, 5, 0.15, par, 0, 2.2, 0)); const s = new THREE.Shape(); s.moveTo(-4.9, 0); s.lineTo(0, 3.1); s.lineTo(4.9, 0); s.closePath(); const tg = new THREE.ExtrudeGeometry(s, {depth: 5.6, bevelEnabled: true, bevelSize: 0.15, bevelThickness: 0.15, bevelSegments: 2}); g.add(malha(tg, tel, 0, 4.4, -2.8)); const s3 = new THREE.Shape(); s3.moveTo(-3.9, 0); s3.lineTo(0, 2.45); s3.lineTo(3.9, 0); s3.closePath(); g.add(malha(new THREE.ShapeGeometry(s3), par, 0, 4.55, 2.98));
  g.add(caixa(0.9, 2.2, 0.9, 0.08, mat(COR.branco), 2.6, 6.6, -0.4)); g.add(caixa(2.9, 3.7, 0.3, 0.08, mat(COR.branco), 0, 1.85, 2.5)); const dentro = luz('#FFD873'); g.add(malha(new THREE.PlaneGeometry(2.3, 3.3), dentro, 0, 1.7, 2.68));
  const dob = new THREE.Group(); dob.position.set(-1.15, 0, 2.72); dob.add(caixa(2.3, 3.3, 0.18, 0.06, mat(COR.azul), 1.15, 1.7, 0)); dob.add(malha(new THREE.SphereGeometry(0.14, 14, 10), mat(COR.amarelo), 1.95, 1.6, 0.18)); g.add(dob);
  const jan = new THREE.MeshBasicMaterial({color: '#7FB7E8'}); for (const x of [-2.85, 2.85]) {g.add(caixa(1.8, 1.9, 0.25, 0.08, mat(COR.branco), x, 2.4, 2.5)); g.add(malha(new THREE.PlaneGeometry(1.4, 1.5), jan, x, 2.4, 2.64)); g.add(caixa(0.12, 1.5, 0.08, 0.03, mat(COR.branco), x, 2.4, 2.68)); g.add(caixa(2.0, 0.5, 0.6, 0.12, mat(COR.verde), x, 1.2, 2.8));}
  const jr = malha(new THREE.CircleGeometry(0.62, 32), jan, 0, 5.4, 3.02); g.add(jr); g.add(caixa(3.4, 0.35, 2.4, 0.12, mat(COR.branco), 0, 0.17, 4.4));
  for (const [x, z, e] of [[-5.4, 1.6, 1.1], [5.4, 1.8, 1], [5.2, -1, 1.3]] as const) {g.add(malha(new THREE.CylinderGeometry(0.2, 0.25, 1.4 * e, 12), mat('#9A6B3F'), x, 0.7 * e, z)); g.add(malha(new THREE.IcosahedronGeometry(1.25 * e, 2), mat(COR.verde, 0.7), x, 2.1 * e, z));}
  sombra(g); const A = new THREE.Color('#7FB7E8'), B = new THREE.Color('#FFD873');
  return {grupo: g, atualizar(t) {g.visible = t > 15.4 && t < 19.2; g.position.y = -12 * seg(t, 18.68, 19.02, 0, 1, 'gentleIn'); const k = seg(t, P.casa - 0.24, P.casa + 0.08, 0, 1); dob.rotation.y = -k * 1.9; jan.color.copy(A).lerp(B, seg(t, P.entrega, P.entrega + 0.25)); g.scale.y = 1 + golpe(t, P.casa, 0.3) * 0.05;}};
};
/** Painel luminoso da máquina: assinatura. */
const painel = (logo: THREE.Texture): Modulo => {
  const g = new THREE.Group(); g.position.set(0, 0, -186); g.add(caixa(14.6, 22.6, 1.6, 0.5, mat(COR.branco), 0, 11.5, -0.9));
  const fundo = tela(1024, 1600, (c) => {c.translate(512, 610); for (let i = 0; i < 32; i++) {c.fillStyle = i % 2 ? '#2B7CE2' : '#3C8FF0'; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 1700, (i / 32) * Math.PI * 2, ((i + 1) / 32) * Math.PI * 2); c.fill();} const r = c.createRadialGradient(0, 0, 200, 0, 0, 1150); r.addColorStop(0, 'rgba(255,255,255,.3)'); r.addColorStop(0.45, 'rgba(255,255,255,0)'); r.addColorStop(1, 'rgba(6,30,90,.6)'); c.fillStyle = r; c.fillRect(-600, -700, 1300, 1800);});
  g.add(malha(new THREE.PlaneGeometry(13.4, 21.4), new THREE.MeshBasicMaterial({map: fundo}), 0, 11.5, -0.06));
  const {g: d, aro} = discoLogo(logo, 4.0); d.position.set(0, 14.6, 0.95); g.add(d);
  g.add(caixa(12.2, 3.3, 0.7, 0.3, mat(COR.branco), 0, 8.0, 0.25)); g.add(caixa(11.8, 2.9, 0.3, 0.12, mat('#06142F', 0.4), 0, 8.0, 0.52));
  // visor de LED de verdade: o texto é amostrado numa grade de pontos
  const num = WHATSAPP ?? MARCACAO, CW = 1660, CH = 300;
  const visor = [...Array(num.length + 1).keys()].map((n) => n); const texs = new Map<number, THREE.CanvasTexture>();
  const quadro = (n: number) => {if (!texs.has(n)) texs.set(n, tela(CW, CH, (c) => {c.font = '900 196px Mont'; const w = c.measureText(num).width, e = Math.min(1, (CW - 40) / w); c.save(); c.translate((CW - w * e) / 2, 0); c.scale(e, 1); c.fillStyle = '#FFE14A'; c.shadowColor = '#FFB400'; c.shadowBlur = 22; c.fillText(num.slice(0, n), 0, 220); c.restore(); c.globalCompositeOperation = 'destination-out'; c.fillStyle = 'rgba(0,0,0,.34)'; for (let i = 0; i < CW; i += 10) c.fillRect(i, 0, 2, CH); for (let j = 0; j < CH; j += 10) c.fillRect(0, j, CW, 2);})); return texs.get(n)!;};
  void visor; const mv = new THREE.MeshBasicMaterial({transparent: true}); mv.map = quadro(0); g.add(malha(new THREE.PlaneGeometry(9.6, 9.6 * CH / CW), mv, 1.05, 8.0, 0.72));
  const zap = malha(new THREE.CircleGeometry(0.98, 48), new THREE.MeshBasicMaterial({map: texZap()}), -4.85, 8.0, 0.74); g.add(zap);
  const arr = malha(new THREE.PlaneGeometry(13.2, 1.8), new THREE.MeshBasicMaterial({transparent: true, map: tela(1540, 210, (c) => {c.textAlign = 'center'; c.fillStyle = '#fff'; c.font = '900 92px Mont'; c.fillText(INSTAGRAM, 770, 92); c.font = '800 66px Mont'; c.fillStyle = '#DDEBFF'; c.fillText('Arapoti, Paraná', 770, 180);})}), 0, 5.0, 0.1); g.add(arr);
  const N = 72, lamp = new THREE.InstancedMesh(new THREE.SphereGeometry(0.21, 14, 10), new THREE.MeshBasicMaterial(), N), M = new THREE.Matrix4(), C = new THREE.Color(); lamp.frustumCulled = false; g.add(lamp);
  const X = 7.0, Y0 = 0.6, Y1 = 22.4, per = 2 * (2 * X + (Y1 - Y0)); for (let i = 0; i < N; i++) {let s = (i / N) * per, x, y; if (s < 2 * X) {x = -X + s; y = Y1;} else if ((s -= 2 * X) < Y1 - Y0) {x = X; y = Y1 - s;} else if ((s -= Y1 - Y0) < 2 * X) {x = X - s; y = Y0;} else {x = -X; y = Y0 + s - 2 * X;} lamp.setMatrixAt(i, M.makeTranslation(x, y, 0));}
  sombra(g, false);
  return {grupo: g, atualizar(t) {
    g.visible = t > 16.8; if (!g.visible) return; const e = seg(t, P.oti2 - 0.06, P.oti2 + 0.3, 0, 1, 'popOver'); oculto(d, e); d.rotation.y = seg(t, P.oti2 - 0.06, P.oti2 + 0.55, -0.3, 0) + Math.sin((t - P.oti2) * 1.3) * 0.07; d.position.y = 14.6 + Math.sin(t * 1.8) * 0.07;
    (aro.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.55;
    const n = Math.round(seg(t, P.numero - 0.05, P.tela + 0.06, 0, num.length, 'cruise')); mv.map = quadro(n); oculto(zap, seg(t, P.pelo2, P.pelo2 + 0.3, 0, 1, 'popOver') * (1 + 0.06 * Math.max(0, Math.sin(t * 7)) * (t > P.tela ? 1 : 0)));
    arr.position.y = 5.0 - (1 - seg(t, P.aparece, P.aparece + 0.4)) * 1.2; (arr.material as THREE.MeshBasicMaterial).opacity = seg(t, P.aparece, P.aparece + 0.25, 0, 1, 'softInOut');
    const f = Math.floor(t * 10); for (let i = 0; i < N; i++) lamp.setColorAt(i, C.set((i + f) % 4 < 2 ? COR.amarelo : '#FFFFFF')); lamp.instanceColor!.needsUpdate = true;
  }};
};
/** Bola verde: a mensagem enviada. */
const bolaVerde = (): Modulo => {
  const g = new THREE.Group(), b = new THREE.Group(); g.add(b); b.add(malha(new THREE.SphereGeometry(RAIO, 48, 32), mat(COR.verdeVivo, 0.14)));
  const tx = tela(256, 256, (c) => {c.translate(28, 28); c.scale(200 / 24, 200 / 24); c.fillStyle = '#fff'; c.fill(new Path2D(ZAP));}); const mt = new THREE.MeshBasicMaterial({map: tx, transparent: true});
  for (const a of [0, Math.PI]) {const cg = new THREE.SphereGeometry(RAIO * 1.012, 24, 24, Math.PI / 2 - 0.72, 1.44, Math.PI / 2 - 0.72, 1.44); const m = malha(cg, mt); m.rotation.y = a; b.add(m);} sombra(g, false);
  return {grupo: g, atualizar(t) {g.visible = t > SAIDA - 0.02 && t < VIRA + 0.04; if (!g.visible) return; const [x, y, z] = posVerde(t); g.position.set(x, y, z); const ap = seg(t, SAIDA, SAIDA + 0.16, 0.2, 1) * seg(t, VIRA - 0.06, VIRA + 0.04, 1, 0.01, 'accelExit'); g.scale.setScalar(ap); b.rotation.set(-t * 7, 0, Math.sin(t * 3) * 0.3); if (t > BOTAO && t < VIRA) b.rotation.set(-0.8, Math.PI, 0);}};
};
/** Etiqueta "caro" que bate na folha no gancho. */
const etiqueta = (): Modulo => {
  const g = new THREE.Group(), s = new THREE.Shape(); s.moveTo(-1.9, -1.15); s.lineTo(1.5, -1.15); s.lineTo(2.5, 0); s.lineTo(1.5, 1.15); s.lineTo(-1.9, 1.15); s.closePath(); const h = new THREE.Path(); h.absarc(1.62, 0, 0.24, 0, Math.PI * 2, true); s.holes.push(h);
  g.add(malha(new THREE.ExtrudeGeometry(s, {depth: 0.25, bevelEnabled: true, bevelSize: 0.1, bevelThickness: 0.08, bevelSegments: 3}), mat(COR.vermelho, 0.3))); g.add(malha(new THREE.PlaneGeometry(3.1, 1.9), new THREE.MeshBasicMaterial({transparent: true, map: tela(496, 304, (c) => {c.font = '900 190px Mont'; c.textAlign = 'center'; c.fillStyle = '#fff'; c.fillText('R$!', 248, 220);})}), -0.25, 0, 0.35)); sombra(g, false);
  return {grupo: g, atualizar(t) {g.visible = t > P.caro - 0.12 && t < 2.7; const k = seg(t, P.caro - 0.12, P.caro + 0.02, 0, 1, 'accelExit'), c = seg(t, P.receita + 0.02, P.receita + 0.55, 0, 1, 'gentleIn'); g.position.set(1.1 + c * 7, 3.1 + (1 - k) * 7 + Math.sin(c * Math.PI) * 3, 4.6 + (1 - k) * 4); g.scale.setScalar((2.4 - 1.4 * k) * (1 + golpe(t, P.caro + 0.02, 0.3) * 0.12)); g.rotation.set(-0.86, 0, 0.2 + Math.sin(t * 5) * 0.03 - c * 4);}};
};
export const TEXTOS = (): Modulo[] => {
  const {amarelo: am, branco: br} = COR, y2 = 2.55; const duas = (z: number, a: string, ta: number, b: string, tb: number, sai: number, ca = br, cb = am, cap = 2.05, sobe = 0) => [palavra(a, {cap, cor: ca, z, y: y2 + (cap - 2.05) + sobe, entra: ta, sai}), palavra(b, {cap, cor: cb, z, y: 0.1 + sobe, entra: tb, sai: sai + 0.03})];
  return [
    palavra('ACHOU', {cap: 2.0, cor: br, z: -8.2, y: 2.85, entra: -0.4, sai: 2.45, passo: 0.012}), palavra('CARO?', {cap: 2.2, cor: am, z: -8.2, entra: P.caro, sai: 2.5, passo: 0.012}),
    palavra('DE FARMÁCIA', {cap: 1.7, larg: 9.6, cor: br, z: -6, y: 5.2, segue: cam.z, entra: P.de1 - 0.02, sai: P.faca}), palavra('EM FARMÁCIA', {cap: 1.7, larg: 9.6, cor: am, z: -6, y: 3.2, segue: cam.z, entra: P.farmacia2 - 0.06, sai: P.faca + 0.02}),
    ...duas(-64.5, 'FAÇA UMA', P.cotacao - 0.12, 'COTAÇÃO', P.cotacao + 0.12, 7.05), palavra('DE ARAPOTI', {cap: 1.1, larg: 7.6, cor: br, casca: COR.verde, z: -47.9, entra: P.arapoti - 0.12, sai: 7.45}),
    ...duas(-88, 'MANDE', P.mandar - 0.1, 'SUA LISTA', P.lista - 0.1, P.foto - 0.4, br, am, 1.9, 0.3), ...duas(-88, 'OU FOTO', P.foto - 0.08, 'DA RECEITA', P.receita2 - 0.08, P.whats - 0.34, br, am, 1.9, 0.3), palavra('WHATSAPP', {cap: 2.2, cor: br, casca: '#0B7A3B', z: -88, y: 1.2, entra: P.whats - 0.02, sai: 10.95}),
    ...duas(-107, 'CONFERE', P.confere - 0.1, 'OS ITENS', P.itens - 0.1, P.informa - 0.1), ...duas(-128, 'INFORMA', P.informa + 0.12, 'QUANTO FICA', P.quanto, P.compra + 0.2, br, am, 1.9, 1.5),
    ...duas(-145, 'GOSTOU', P.gostou, 'DO VALOR?', P.valor2 - 0.1, P.voce - 0.06), ...duas(-145, 'CONFIRMA', P.confirma - 0.06, 'O PEDIDO', P.pedido - 0.08, P.combina - 0.05),
    palavra('ENTREGA', {cap: 1.25, larg: 7.6, cor: br, z: -150, y: 1.85, entra: P.entrega - 0.05, sai: 18.42}), palavra('EM CASA', {cap: 1.25, larg: 7.6, cor: am, z: -150, entra: P.casa - 0.12, sai: 18.42}),
    palavra('CHAME A', {cap: 1.45, cor: am, z: -185.6, y: 19.35, tomba: 0, entra: P.chame, larg: 9.5}),
  ];
};
export const PECAS = (logo: THREE.Texture, receita: THREE.Texture): Modulo[] => [farmacias(), palhetas(6.0, FLIP1), palhetas(-36.2, FLIP2), otifarma(logo), celular(logo, receita), itens(), placar(), botao(), sacola(logo), casa(), painel(logo), bolaVerde(), etiqueta(), ...TEXTOS()];
export {HITS, posPapel, PULO};
