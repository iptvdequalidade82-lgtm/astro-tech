import * as THREE from 'three';
import {COR, ale, caixa, cromo, face, foto, grupo, latao, malha, mat, placa, sombra, tela} from './base';
export type Tex = Record<'disco' | 'letras' | 'xampu' | 'dental' | 'hidratante' | 'curativo' | 'moto', THREE.Texture>;
const PI = Math.PI;
export const argola = (r = 0.95, f = 0.09, m: THREE.Material = cromo()) => malha(new THREE.TorusGeometry(r, f, 16, 64), m);

/** Chave de carro. Origem no topo da argola, pendurada para baixo (~6,3 u). */
export const chave = () => {
  const preto = mat('#0A0A0C', 0.34), borracha = mat('#141519', 0.7), g = grupo();
  const ar = argola(); ar.position.y = -0.95; ar.rotation.y = 0.5; g.add(ar);
  g.add(caixa(0.62, 0.62, 0.34, 0.16, cromo(), 0, -1.98, 0));
  const fob = grupo(placa(1.75, 2.55, 0.62, 0.62, preto, 0.16));
  fob.add(malha(new THREE.TorusGeometry(0.01, 0.01, 4, 4), preto));
  const icones = tela(256, 460, (c) => {
    c.fillStyle = '#17181C'; c.fillRect(0, 0, 256, 460); c.strokeStyle = c.fillStyle = '#F2F3F5'; c.lineWidth = 11; c.lineCap = c.lineJoin = 'round';
    c.strokeRect(92, 88, 72, 56); c.beginPath(); c.arc(128, 86, 26, PI, 0); c.stroke();
    c.strokeRect(92, 318, 72, 56); c.beginPath(); c.arc(104, 316, 26, PI, -0.35); c.stroke();
    c.fillStyle = '#6C7078'; c.fillRect(34, 226, 188, 4);
  });
  const bot = face(1.05, 1.85, 0.3, new THREE.MeshStandardMaterial({map: icones, roughness: 0.6})); bot.position.z = 0.325; fob.add(bot);
  fob.add(placa(1.2, 2.0, 0.36, 0.63, borracha, 0.03)); fob.position.y = -3.4; g.add(fob);
  g.add(caixa(0.72, 0.42, 0.46, 0.08, cromo(), 0, -4.78, 0));
  const s = new THREE.Shape(); s.moveTo(-0.27, 0); s.lineTo(0.27, 0);
  const d = [0.27, 0.14, 0.27, 0.27, 0.1, 0.2, 0.27, 0.27, 0.12, 0.27]; d.forEach((x, i) => s.lineTo(x, -0.25 - i * 0.185));
  s.lineTo(0.05, -2.28); s.lineTo(-0.14, -2.28); s.lineTo(-0.27, -2.08); s.closePath();
  const lam = new THREE.ExtrudeGeometry(s, {depth: 0.13, bevelEnabled: true, bevelThickness: 0.025, bevelSize: 0.02, bevelSegments: 2}); lam.translate(0, -4.85, -0.065);
  g.add(malha(lam, cromo())); g.add(caixa(0.09, 1.7, 0.2, 0.03, mat('#9BA1A9', 0.3, 1), -0.07, -5.85, 0));
  return sombra(g);
};

/** Logo redonda como medalha de chaveiro. Origem no topo da argola; centro do disco em y = -(R+1.55). */
export const MED_R = 3.05;
export const medalha = (tex: Tex) => {
  const g = grupo(), R = MED_R, cy = -(R + 1.55);
  const ar = argola(0.8, 0.1); ar.position.y = -0.8; ar.rotation.y = 0.6; g.add(ar);
  const alca = argola(0.34, 0.12); alca.position.y = cy + R + 0.22; g.add(alca);
  const corpo = malha(new THREE.CylinderGeometry(R + 0.14, R + 0.14, 0.46, 96), mat('#FFFFFF', 0.25)); corpo.rotation.x = PI / 2; corpo.position.y = cy; g.add(corpo);
  const borda = malha(new THREE.TorusGeometry(R + 0.1, 0.17, 20, 120), mat('#FFFFFF', 0.18)); borda.position.set(0, cy, 0.18); g.add(borda);
  for (const l of [1, -1]) {
    const f = malha(new THREE.CircleGeometry(R - 0.02, 96), new THREE.MeshPhysicalMaterial({map: tex.disco, color: '#E2DEDE', roughness: 0.34, clearcoat: 0.6, clearcoatRoughness: 0.12, envMapIntensity: 0.55})); f.position.set(0, cy, 0.245 * l); if (l < 0) f.rotation.y = PI; g.add(f);
  }
  return sombra(g);
};

export const suporte = () => {
  const madeira = tela(1024, 256, (c) => {
    c.fillStyle = '#C98B4E'; c.fillRect(0, 0, 1024, 256);
    for (let i = 0; i < 90; i++) { c.strokeStyle = `rgba(${ale(i) > 0.5 ? '110,62,24' : '235,180,120'},${0.08 + ale(i, 2) * 0.16})`; c.lineWidth = 1 + ale(i, 3) * 3; c.beginPath(); const y = ale(i, 1) * 256; c.moveTo(0, y); c.bezierCurveTo(340, y + 26 * (ale(i, 4) - 0.5), 680, y + 40 * (ale(i, 5) - 0.5), 1024, y + 10); c.stroke(); }
  });
  const g = grupo(caixa(9.6, 1.5, 0.6, 0.14, new THREE.MeshStandardMaterial({map: madeira, roughness: 0.55})));
  return g;
};
/** Gancho: origem no ponto onde a argola apoia. */
export const gancho = () => {
  const c = new THREE.CatmullRomCurve3([[0, 0.55, -0.95], [0, 0.5, -0.4], [0, 0.05, -0.12], [0, -0.1, 0.12], [0, 0.12, 0.38], [0, 0.45, 0.44]].map(([x, y, z]) => new THREE.Vector3(x, y, z)));
  const base = malha(new THREE.CylinderGeometry(0.42, 0.42, 0.14, 40), latao(), 0, 0.55, -0.92); base.rotation.x = PI / 2;
  return sombra(grupo(malha(new THREE.TubeGeometry(c, 40, 0.11, 14), latao()), malha(new THREE.SphereGeometry(0.17, 20, 14), latao(), 0, 0.47, 0.44), base));
};

const quebra = (c: CanvasRenderingContext2D, txt: string, max: number) => { const o: string[] = []; let l = ''; for (const p of txt.split(' ')) { if (l && c.measureText(l + ' ' + p).width > max) { o.push(l); l = p; } else l = l ? l + ' ' + p : p; } o.push(l); return o; };
export type Msg = {eu: boolean; txt: string; k: number; lista?: string[]; ok?: boolean};
const rr = (c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
const lapis = "700 54px Caveat";
/** Celular com a conversa desenhada em canvas. Tela 6,9 x 14,6. */
export const celular = (tex: Tex) => {
  const W = 6.9, H = 14.4, cw = 828, ch = 1728;
  const cv = document.createElement('canvas'); cv.width = cw; cv.height = ch; const c = cv.getContext('2d')!;
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const fr = face(W, H, 0.95, new THREE.MeshBasicMaterial({map: t, toneMapped: false})); fr.position.z = 0.37; fr.userData.semSombra = true;
  const g = grupo(placa(W + 0.5, H + 0.5, 1.15, 0.68, mat('#2A2B30', 0.28, 0.85), 0.16), fr);
  const vid = face(W + 0.24, H + 0.24, 1.05, mat('#050506', 0.2)); vid.position.z = 0.345; g.add(vid);
  for (const [y, h] of [[3.2, 1.5], [1.2, 1.5]]) g.add(caixa(0.12, h, 0.24, 0.05, mat('#2A2B30', 0.28, 0.85), -(W + 0.5) / 2 - 0.02, y, 0));
  g.add(caixa(0.12, 2.2, 0.24, 0.05, mat('#2A2B30', 0.28, 0.85), (W + 0.5) / 2 + 0.02, 2.2, 0)); sombra(g);
  let antes = '';
  const pinta = (msgs: Msg[], rola: number) => {
    const chave = JSON.stringify(msgs) + rola.toFixed(1); if (chave === antes) return; antes = chave;
    c.fillStyle = '#EFE7DD'; c.fillRect(0, 0, cw, ch);
    c.save(); c.globalAlpha = 0.5; c.strokeStyle = '#DDD2C3'; c.lineWidth = 4;
    for (let i = 0; i < 90; i++) { const x = (i % 7) * 128 + (Math.floor(i / 7) % 2) * 60, y = 240 + Math.floor(i / 7) * 118; c.beginPath(); if (i % 3 === 0) c.arc(x, y, 18, 0, 7); else if (i % 3 === 1) { c.moveTo(x - 16, y); c.lineTo(x + 16, y); c.moveTo(x, y - 16); c.lineTo(x, y + 16); } else c.roundRect(x - 16, y - 10, 32, 20, 10); c.stroke(); }
    c.restore();
    let y = 400 - rola;
    c.fillStyle = '#FBF3CF'; rr(c, 74, 246 - rola, cw - 148, 126, 22); c.fill(); c.fillStyle = '#5B5644'; c.font = '600 29px Montserrat'; c.textAlign = 'center';
    c.fillText('As mensagens são protegidas com a', cw / 2, 298 - rola); c.fillText('criptografia de ponta a ponta.', cw / 2, 340 - rola); c.textAlign = 'left';
    for (const m of msgs) {
      if (m.k <= 0) continue;
      const f = 50, lh = 62, pad = 34; c.font = `600 ${f}px Montserrat`;
      const ls = m.lista ? m.lista : quebra(c, m.txt, 540), wt = m.lista ? 500 : Math.max(...ls.map((l) => c.measureText(l).width));
      const w = Math.max(wt + pad * 2, 250), h = m.lista ? 86 + ls.length * 74 + 40 : ls.length * lh + 74;
      const x = m.eu ? cw - 36 - w : 36, e = Math.max(0.01, m.k);
      c.save(); c.translate(m.eu ? cw - 36 : 36, y + h); c.scale(e, e); c.translate(-(m.eu ? cw - 36 : 36), -(y + h));
      c.shadowColor = 'rgba(0,0,0,.18)'; c.shadowBlur = 8; c.shadowOffsetY = 3; c.fillStyle = m.eu ? '#D9FDD3' : '#FFFFFF'; rr(c, x, y, w, h, 30); c.fill();
      c.beginPath(); if (m.eu) { c.moveTo(x + w - 34, y); c.lineTo(x + w + 18, y); c.lineTo(x + w - 2, y + 34); } else { c.moveTo(x + 34, y); c.lineTo(x - 18, y); c.lineTo(x + 2, y + 34); } c.fill(); c.shadowColor = 'transparent';
      c.fillStyle = '#111B21'; c.textBaseline = 'alphabetic';
      if (m.lista) { c.font = `800 46px Montserrat`; c.fillText('Minha lista', x + pad, y + 66); c.font = lapis.replace('54', '62'); ls.forEach((l, i) => { c.strokeStyle = '#1FA855'; c.lineWidth = 5; c.strokeRect(x + pad, y + 100 + i * 74, 34, 34); c.fillText(l, x + pad + 58, y + 134 + i * 74); }); }
      else ls.forEach((l, i) => c.fillText(l, x + pad, y + 60 + i * lh));
      if (m.eu) { c.strokeStyle = '#34B7F1'; c.lineWidth = 5; c.lineCap = c.lineJoin = 'round'; for (const d of [0, 16]) { c.beginPath(); c.moveTo(x + w - 76 + d, y + h - 28); c.lineTo(x + w - 65 + d, y + h - 17); c.lineTo(x + w - 44 + d, y + h - 40); c.stroke(); } }
      c.restore(); y += (h + 26) * Math.min(1, e);
    }
    c.fillStyle = '#F7F5F2'; c.fillRect(0, 0, cw, 218); c.fillStyle = '#D8D4CE'; c.fillRect(0, 216, cw, 2);
    c.fillStyle = '#111'; c.font = '700 34px Montserrat'; c.fillText('10:24', 66, 62); rr(c, cw / 2 - 118, 24, 236, 60, 30); c.fill(); rr(c, cw - 118, 36, 56, 28, 8); c.fill(); rr(c, cw - 58, 44, 6, 12, 3); c.fill();
    for (let i = 0; i < 4; i++) c.fillRect(cw - 186 + i * 12, 58 - i * 6, 8, 8 + i * 6);
    c.strokeStyle = '#111'; c.lineWidth = 8; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(56, 128); c.lineTo(34, 152); c.lineTo(56, 176); c.stroke();
    c.save(); c.beginPath(); c.arc(130, 152, 46, 0, 7); c.clip(); c.drawImage(tex.disco.image as HTMLImageElement, 84, 106, 92, 92); c.restore();
    c.font = '700 42px Montserrat'; c.fillStyle = '#111B21'; c.fillText('Ultra Popular', 196, 148); c.font = '600 30px Montserrat'; c.fillStyle = '#667781'; c.fillText('Salinas', 196, 188);
    c.strokeStyle = '#111B21'; c.lineWidth = 6; rr(c, cw - 206, 134, 52, 38, 10); c.stroke(); c.beginPath(); c.moveTo(cw - 150, 148); c.lineTo(cw - 132, 138); c.lineTo(cw - 132, 168); c.lineTo(cw - 150, 158); c.stroke();
    c.beginPath(); c.moveTo(cw - 88, 134); c.quadraticCurveTo(cw - 86, 170, cw - 50, 174); c.stroke();
    c.fillStyle = '#F7F5F2'; c.fillRect(0, ch - 150, cw, 150); c.fillStyle = '#FFF'; rr(c, 90, ch - 128, cw - 220, 84, 42); c.fill();
    c.fillStyle = '#8696A0'; c.font = '600 38px Montserrat'; c.fillText('Mensagem', 130, ch - 73); c.strokeStyle = '#111B21'; c.lineWidth = 7; c.beginPath(); c.moveTo(28, ch - 86); c.lineTo(66, ch - 86); c.moveTo(47, ch - 105); c.lineTo(47, ch - 67); c.stroke();
    c.fillStyle = COR.green; c.beginPath(); c.arc(cw - 68, ch - 86, 44, 0, 7); c.fill(); c.fillStyle = '#fff'; rr(c, cw - 79, ch - 112, 22, 36, 11); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 5; c.beginPath(); c.arc(cw - 68, ch - 92, 20, 0.2, PI - 0.2); c.moveTo(cw - 68, ch - 72); c.lineTo(cw - 68, ch - 62); c.stroke();
    t.needsUpdate = true;
  };
  return {g, pinta};
};

const ZAP = 'M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 0 0 4.74 1.21c5.46 0 9.91-4.45 9.91-9.92A9.86 9.86 0 0 0 12.04 2m.01 1.67a8.2 8.2 0 0 1 5.83 2.42 8.2 8.2 0 0 1 2.41 5.83c0 4.54-3.7 8.23-8.24 8.23-1.48 0-2.93-.39-4.19-1.15l-.3-.17-3.12.82.83-3.04-.2-.32a8.2 8.2 0 0 1-1.26-4.38c.01-4.54 3.7-8.24 8.24-8.24M8.53 7.33c-.16 0-.43.06-.66.31-.22.25-.87.86-.87 2.07 0 1.22.89 2.39 1 2.56.14.17 1.76 2.67 4.25 3.73.59.27 1.05.42 1.41.53.59.19 1.13.16 1.56.1.48-.07 1.46-.6 1.67-1.18s.21-1.07.15-1.18c-.07-.1-.23-.16-.48-.27-.25-.14-1.47-.74-1.69-.82-.23-.08-.37-.12-.56.12-.16.25-.64.81-.78.97-.15.17-.29.19-.53.07-.26-.13-1.06-.39-2-1.23-.74-.66-1.23-1.47-1.38-1.72-.12-.24-.01-.39.11-.5.11-.11.27-.29.37-.44.13-.14.17-.25.25-.41.08-.17.04-.31-.02-.43-.06-.11-.56-1.35-.77-1.84-.2-.48-.4-.42-.56-.43-.14 0-.3-.01-.47-.01';
export const pintaZap = (c: CanvasRenderingContext2D, x: number, y: number, s: number, cor = '#fff') => { c.save(); c.translate(x, y); c.scale(s / 24, s / 24); c.fillStyle = cor; c.fill(new Path2D(ZAP)); c.restore(); };
export const seloZap = () => {
  const t = tela(512, 512, (c) => { c.fillStyle = '#25C15F'; c.fillRect(0, 0, 512, 512); pintaZap(c, 76, 76, 360); });
  const f = face(2.3, 2.3, 0.62, new THREE.MeshBasicMaterial({map: t, toneMapped: false})); f.position.z = 0.29;
  return sombra(grupo(placa(2.5, 2.5, 0.7, 0.55, mat('#1AA04C', 0.3), 0.12), f));
};
/** Etiqueta de preço com furo e barbante. Origem no furo. */
export const etiqueta = (w: number, h: number, pinta: (c: CanvasRenderingContext2D, W: number, H: number) => void, cor: string = COR.yellow, fio = 1.6) => {
  const s = new THREE.Shape(), q = Math.min(w, h) * 0.24; const x = w / 2, top = 0.42, b = top - h, r = 0.18;
  s.moveTo(-x + q, top); s.lineTo(x - q, top); s.lineTo(x, top - q); s.lineTo(x, b + r); s.quadraticCurveTo(x, b, x - r, b); s.lineTo(-x + r, b); s.quadraticCurveTo(-x, b, -x, b + r); s.lineTo(-x, top - q); s.closePath();
  const f = new THREE.Path(); f.absarc(0, 0, 0.17, 0, PI * 2, true); s.holes.push(f);
  const geo = new THREE.ExtrudeGeometry(s, {depth: 0.12, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 2}); geo.translate(0, 0, -0.06);
  const H = Math.round((512 * h) / w), tx = tela(1024, H * 2, (c) => { c.scale(2, 2); pinta(c, 512, H); });
  const pl = malha(new THREE.PlaneGeometry(w * 0.98, h * 0.98), new THREE.MeshBasicMaterial({map: tx, transparent: true, toneMapped: false}), 0, top - h / 2, 0.1); pl.userData.semSombra = true;
  const g = grupo(malha(geo, mat(cor, 0.5)), pl, malha(new THREE.TorusGeometry(0.19, 0.055, 10, 30), latao(), 0, 0, 0.07));
  if (fio) { const c = new THREE.CatmullRomCurve3([[0, 0, 0.12], [-0.16, fio * 0.5, 0.1], [0, fio, 0], [0.16, fio * 0.5, -0.1], [0, 0, -0.12]].map(([a, d, e]) => new THREE.Vector3(a, d, e))); g.add(malha(new THREE.TubeGeometry(c, 30, 0.035, 6), mat('#F6EFE0', 0.8))); }
  return sombra(g);
};
export const papelLista = (itens: string[]) => {
  const t = tela(900, 1160, (c) => {
    c.fillStyle = '#FFFDF6'; c.fillRect(0, 0, 900, 1160); c.fillStyle = '#C9DFF2'; for (let y = 300; y < 1120; y += 125) c.fillRect(0, y, 900, 4); c.fillStyle = '#F0A5A5'; c.fillRect(110, 0, 4, 1160);
    c.fillStyle = COR.red; c.font = '900 italic 92px Montserrat'; c.fillText('Minha lista', 150, 170);
    c.fillStyle = '#1D2C55'; c.font = '700 118px Caveat'; itens.forEach((l, i) => c.fillText(l, 150, 392 + i * 187));
  });
  const g = new THREE.PlaneGeometry(6.6, 8.5, 16, 20), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, 0.22 * Math.sin(p.getX(i) * 0.7 + p.getY(i) * 0.35)); g.computeVertexNormals();
  const cl = grupo(caixa(2.4, 0.5, 0.36, 0.12, mat(COR.red, 0.3), 0, 4.25, 0.1));
  return sombra(grupo(malha(g, new THREE.MeshStandardMaterial({map: t, roughness: 0.85, side: THREE.DoubleSide})), cl));
};
export const visto = () => {
  const s = new THREE.Shape(); ([[-0.62, 0.02], [-0.36, 0.28], [-0.12, 0.04], [0.42, 0.58], [0.68, 0.32], [-0.12, -0.48]] as const).forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
  const g = new THREE.ExtrudeGeometry(s, {depth: 0.12, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 2});
  const d = malha(new THREE.CylinderGeometry(1, 1, 0.3, 48), mat(COR.green, 0.35)); d.rotation.x = PI / 2;
  return sombra(grupo(d, malha(g, mat('#FFFFFF', 0.4), 0, -0.05, 0.14)));
};
export const botao = () => {
  const t = tela(1400, 340, (c) => { c.fillStyle = '#1FA855'; c.fillRect(0, 0, 1400, 340); c.fillStyle = '#fff'; c.font = '800 112px Montserrat'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('Confirmar pedido', 700, 178); });
  const f = face(8.9, 2.16, 1.05, new THREE.MeshBasicMaterial({map: t, toneMapped: false})); f.position.z = 0.51;
  const tampa = grupo(placa(9.1, 2.36, 1.15, 1, mat('#189247', 0.32), 0.16), f);
  const base = placa(9.8, 3, 1.45, 0.6, mat('#FFFFFF', 0.4), 0.14); base.position.z = -0.55; sombra(tampa); sombra(base);
  return {g: grupo(tampa, base), tampa};
};
export const pino = () => {
  const forma = (R: number, y0: number, furo: number) => { const s = new THREE.Shape(), cy = 3.7, a = 0.42; s.moveTo(0, y0); s.quadraticCurveTo(R * 0.62, 1.35, R * Math.cos(a), cy - R * Math.sin(a)); s.absarc(0, cy, R, -a, PI + a, false); s.quadraticCurveTo(-R * 0.62, 1.35, 0.001, y0); const f = new THREE.Path(); f.absarc(0, cy, furo, 0, PI * 2, true); s.holes.push(f); return s; };
  const ex = (s: THREE.Shape, d: number) => { const g = new THREE.ExtrudeGeometry(s, {depth: d, bevelEnabled: true, bevelThickness: 0.1, bevelSize: 0.08, bevelSegments: 4, curveSegments: 32}); g.translate(0, 0, -d / 2); return g; };
  const bola = malha(new THREE.CylinderGeometry(0.78, 0.78, 0.5, 48), mat('#FFFFFF', 0.4), 0, 3.7, 0); bola.rotation.x = PI / 2;
  return sombra(grupo(malha(ex(forma(1.75, 0, 0.75), 0.7), mat(COR.yellow, 0.3)), malha(ex(forma(2, -0.3, 0.9), 0.3), mat('#FFFFFF', 0.4), 0, 0, -0.25), bola));
};
export const sacola = (tex: Tex) => {
  const p = mat('#FBF7F0', 0.8), g = grupo(); const c = new THREE.BoxGeometry(4.2, 5, 1.9, 1, 1, 1); c.translate(0, 2.5, 0);
  const a = c.attributes.position; for (let i = 0; i < a.count; i++) if (a.getY(i) > 4) a.setZ(i, a.getZ(i) * 0.72); c.computeVertexNormals(); g.add(malha(c, p));
  const lg = malha(new THREE.CircleGeometry(1.55, 64), new THREE.MeshStandardMaterial({map: tex.disco, roughness: 0.6}), 0, 2.45, 0.85); lg.rotation.x = -0.053; g.add(lg);
  for (const z of [0.55, -0.55]) { const h = malha(new THREE.TorusGeometry(0.75, 0.07, 10, 40, PI), mat(COR.red, 0.6), 0, 5, z); h.scale.y = 1.5; g.add(h); }
  return sombra(g);
};
export const porta = () => {
  const br = mat('#FFF6E6', 0.45), g = grupo(), W = 7.4, H = 12.6;
  g.add(caixa(0.8, H + 0.8, 0.9, 0.08, mat('#FFFFFF', 0.4), -W / 2 - 0.4, H / 2 + 0.4, 0), caixa(0.8, H + 0.8, 0.9, 0.08, mat('#FFFFFF', 0.4), W / 2 + 0.4, H / 2 + 0.4, 0), caixa(W + 2.2, 0.9, 1.05, 0.08, mat('#FFFFFF', 0.4), 0, H + 0.5, 0));
  const folha = new THREE.Group(); folha.position.set(-W / 2, 0, 0); const f = grupo(caixa(W, H, 0.4, 0.05, mat(COR.yellow, 0.42), W / 2, H / 2, 0));
  for (const x of [W * 0.28, W * 0.72]) for (const [y, h] of [[3.1, 4], [8.9, 5.6]]) { f.add(caixa(W * 0.34, h, 0.14, 0.06, mat('#F0A800', 0.45), x, y, 0.2)); f.add(caixa(W * 0.26, h - 0.6, 0.18, 0.08, mat(COR.yellow, 0.42), x, y, 0.24)); }
  f.add(malha(new THREE.SphereGeometry(0.36, 28, 20), cromo(), W - 0.7, 5.9, 0.62), malha(new THREE.CylinderGeometry(0.14, 0.14, 0.5, 20).rotateX(PI / 2), cromo(), W - 0.7, 5.9, 0.4)); folha.add(f); g.add(folha);
  const ceu = tela(64, 512, (c) => { const d = c.createLinearGradient(0, 0, 0, 512); d.addColorStop(0, '#58BDF5'); d.addColorStop(0.62, '#D5F1FF'); d.addColorStop(0.7, '#FFF7DC'); d.addColorStop(0.72, '#A6D65F'); d.addColorStop(1, '#6DB33A'); c.fillStyle = d; c.fillRect(0, 0, 64, 512); });
  const v = malha(new THREE.PlaneGeometry(W + 6, H + 3), new THREE.MeshBasicMaterial({map: ceu, toneMapped: false}), 0, H / 2, -4); v.userData.semSombra = true; g.add(v);
  sombra(g); return {g, folha, W, H, br};
};
export const produto = (tex: Tex, n: 'xampu' | 'dental' | 'hidratante' | 'curativo', alt: number) => { const o = foto(tex[n], alt); o.castShadow = true; return o; };
