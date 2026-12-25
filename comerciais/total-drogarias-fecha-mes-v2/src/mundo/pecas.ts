import * as THREE from 'three';
import {mistura, seg} from '../lib/tempo';
import {COR, CROMO, ale, caixa, cartao, luzPura, malha, mat, matFoto, sombra, type Modulo} from './base';
import {PROD, type Nome, type Texturas} from './texturas';

export const NOMES = Object.keys(PROD) as Nome[];
export const produto = (tex: Texturas, n: Nome, k = 1) => { const [r, h] = PROD[n]; return cartao(tex.prod[n], r * h * k, h * k); };

/** Cápsula do logo: metade azul, metade branca, deitada em x, com olhos de piloto opcionais. */
export const capsula = (r: number, comp: number) => {
  const g = new THREE.Group();
  const meio = comp / 2 - r;
  const lado = (cor: string, s: number) => {
    const p: THREE.Vector2[] = [new THREE.Vector2(s > 0 ? r : r * 1.035, 0)];
    for (let i = 0; i <= 12; i++) { const a = (i / 12) * Math.PI / 2; p.push(new THREE.Vector2(Math.max(0.0001, (s > 0 ? r : r * 1.035) * Math.cos(a)), meio + r * Math.sin(a))); }
    const m = malha(new THREE.LatheGeometry(p, 28), mat(cor, 0.12)); m.rotation.z = s > 0 ? -Math.PI / 2 : Math.PI / 2; return m;
  };
  g.add(lado('#1E90D2', -1), lado('#F4F6FA', 1));
  return sombra(g);
};

/** Carrinho de compras cromado, frente em -z. */
export const criarCarrinho = (marca: THREE.Texture) => {
  const g = new THREE.Group(), cr = CROMO(), verm = mat(COR.red, 0.25);
  const tubo = (a: number[], b: number[], r: number, m: THREE.Material = cr) => {
    const A = new THREE.Vector3(...(a as [number, number, number])), Bv = new THREE.Vector3(...(b as [number, number, number]));
    const o = malha(new THREE.CylinderGeometry(r, r, A.distanceTo(Bv), 7), m);
    o.position.copy(A).add(Bv).multiplyScalar(0.5); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), Bv.clone().sub(A).normalize()); g.add(o); return o;
  };
  const yb = 0.72, yt = 1.5, fb = [0.52, -0.82], ft = [0.68, -1.02], tb = [0.6, 0.72], tt = [0.74, 0.86]; // [meia largura, z]
  for (const s of [-1, 1]) {
    tubo([s * ft[0], yt, ft[1]], [s * tt[0], yt, tt[1]], 0.045, verm); tubo([s * fb[0], yb, fb[1]], [s * tb[0], yb, tb[1]], 0.035);
    for (let i = 0; i <= 8; i++) { const k = i / 8; tubo([s * mistura(fb[0], tb[0], k), yb, mistura(fb[1], tb[1], k)], [s * mistura(ft[0], tt[0], k), yt, mistura(ft[1], tt[1], k)], 0.018); }
    for (const k of [0.33, 0.66]) tubo([s * mistura(fb[0], ft[0], k), mistura(yb, yt, k), mistura(fb[1], ft[1], k)], [s * mistura(tb[0], tt[0], k), mistura(yb, yt, k), mistura(tb[1], tt[1], k)], 0.018);
    tubo([s * 0.5, 0.24, -0.72], [s * 0.6, 0.3, 0.7], 0.035); tubo([s * 0.6, 0.3, 0.7], [s * 0.74, yt + 0.2, 1.0], 0.04);
  }
  for (const [w0, z0, w1, z1] of [[fb[0], fb[1], ft[0], ft[1]], [tb[0], tb[1], tt[0], tt[1]]]) {
    tubo([-w1, yt, z1], [w1, yt, z1], 0.045, verm); tubo([-w0, yb, z0], [w0, yb, z0], 0.035);
    for (let i = 1; i < 7; i++) { const k = i / 7 * 2 - 1; tubo([w0 * k, yb, z0], [w1 * k, yt, z1], 0.018); }
    for (const k of [0.33, 0.66]) tubo([-mistura(w0, w1, k), mistura(yb, yt, k), mistura(z0, z1, k)], [mistura(w0, w1, k), mistura(yb, yt, k), mistura(z0, z1, k)], 0.018);
  }
  for (let i = 0; i < 6; i++) tubo([-0.5 + i * 0.2, yb, fb[1]], [-0.56 + i * 0.224, yb, tb[1]], 0.018);
  tubo([-0.78, yt + 0.2, 1.0], [0.78, yt + 0.2, 1.0], 0.075, verm);
  // placa com a marca oficial, virada para o público
  g.add(caixa(1.5, 0.42, 0.05, 0.02, mat(COR.white, 0.3), 0, 1.2, 0.94), caixa(1.44, 0.36, 0.06, 0.02, verm, 0, 1.2, 0.945));
  const rodas = [[-0.5, -0.7], [0.5, -0.7], [-0.6, 0.68], [0.6, 0.68]].map(([x, z]) => {
    const r = new THREE.Group(); r.position.set(x, 0.15, z);
    const p = malha(new THREE.CylinderGeometry(0.15, 0.15, 0.09, 18), mat('#1B1D22', 0.5)); p.rotation.z = Math.PI / 2;
    const c = malha(new THREE.BoxGeometry(0.1, 0.2, 0.05), mat(COR.cyan, 0.3)); r.add(p, c); g.add(r); return r;
  });
  sombra(g); g.add(malha(new THREE.PlaneGeometry(1.3, 1.3 * 346 / 2280), new THREE.MeshBasicMaterial({map: marca, transparent: true, depthWrite: false}), 0, 1.19, 0.985));
  return {grupo: g, rodas};
};

/** Boneco de posto: tubo de ar com braços que chicoteiam. base em y=0. */
export const criarBoneco = (cor: string, corBraco: string, fase: number, alt = 6): Modulo => {
  const g = new THREE.Group(), N = 22, R = 14;
  const tubo = (n: number, m: THREE.Material) => {
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array((n + 1) * (R + 1) * 3), 3)); geo.setAttribute('normal', new THREE.BufferAttribute(new Float32Array((n + 1) * (R + 1) * 3), 3));
    const ix: number[] = []; for (let i = 0; i < n; i++) for (let j = 0; j < R; j++) { const a = i * (R + 1) + j, b = a + R + 1; ix.push(a, a + 1, b, b, a + 1, b + 1); }
    geo.setIndex(ix); const me = new THREE.Mesh(geo, m); me.frustumCulled = false; me.castShadow = true; g.add(me); return geo;
  };
  const corpo = tubo(N, mat(cor, 0.45)), bracos = [tubo(9, mat(corBraco, 0.45)), tubo(9, mat(corBraco, 0.45))];
  (corpo.index as THREE.BufferAttribute).needsUpdate = true;
  const base = malha(new THREE.CylinderGeometry(0.62, 0.75, 0.5, 20), mat('#22252B', 0.4), 0, 0.25, 0); base.castShadow = true;
  const rosto = new THREE.Group();
  for (const s of [-1, 1]) { rosto.add(malha(new THREE.SphereGeometry(0.17, 14, 12), mat('#fff', 0.2), s * 0.2, 0.22, 0.4), malha(new THREE.SphereGeometry(0.085, 10, 8), mat('#111', 0.2), s * 0.2, 0.22, 0.54)); }
  const boca = malha(new THREE.TorusGeometry(0.22, 0.055, 8, 16, Math.PI), mat('#fff', 0.3), 0, 0.0, 0.47); boca.rotation.z = Math.PI; rosto.add(boca);
  for (let i = 0; i < 6; i++) { const f = malha(new THREE.ConeGeometry(0.075, 0.6, 6), mat(i % 2 ? COR.yellow : corBraco, 0.5), Math.cos(i * 1.047) * 0.24, 0.85, Math.sin(i * 1.047) * 0.24); f.rotation.set(Math.sin(i * 1.047) * 0.5, 0, -Math.cos(i * 1.047) * 0.5); rosto.add(f); }
  g.add(base, rosto);
  const eixo = new THREE.Vector3(), u = new THREE.Vector3(), w = new THREE.Vector3(), q = new THREE.Vector3();
  const preenche = (geo: THREE.BufferGeometry, pts: THREE.Vector3[], raio: (k: number) => number) => {
    const P = geo.getAttribute('position') as THREE.BufferAttribute, M = geo.getAttribute('normal') as THREE.BufferAttribute, n = pts.length - 1;
    for (let i = 0; i <= n; i++) {
      eixo.copy(pts[Math.min(n, i + 1)]).sub(pts[Math.max(0, i - 1)]).normalize();
      u.set(0, 0, 1).cross(eixo).normalize(); w.crossVectors(eixo, u);
      const r = raio(i / n);
      for (let j = 0; j <= R; j++) { const a = -(j / R) * Math.PI * 2; q.copy(u).multiplyScalar(Math.cos(a)).addScaledVector(w, Math.sin(a)); M.setXYZ(i * (R + 1) + j, q.x, q.y, q.z); P.setXYZ(i * (R + 1) + j, pts[i].x + q.x * r, pts[i].y + q.y * r, pts[i].z + q.z * r); }
    }
    P.needsUpdate = M.needsUpdate = true;
  };
  return {
    grupo: g,
    atualizar(t) {
      const h = t * 7.4 + fase * 3, cheio = 0.86 + 0.14 * Math.sin(h * 0.5);
      const pts: THREE.Vector3[] = []; let x = 0, y = 0.45, z = 0;
      for (let i = 0; i <= N; i++) {
        pts.push(new THREE.Vector3(x, y, z)); const k = i / N;
        const a = (0.95 * Math.sin(h - k * 4.2) + 0.45 * Math.sin(h * 1.7 - k * 6)) * k * 0.95, b = 0.35 * Math.sin(h * 0.8 - k * 3) * k;
        const l = (alt / N) * cheio; x += Math.sin(a) * l; y += Math.cos(a) * l; z += Math.sin(b) * l;
      }
      preenche(corpo, pts, (k) => 0.46 * (1 - 0.1 * k) * (k > 0.96 ? 0.82 : 1) * (1 + 0.05 * Math.sin(h * 2 - k * 9)));
      const om = pts[Math.round(N * 0.66)];
      bracos.forEach((b, s) => {
        const L = s ? 1 : -1, bp: THREE.Vector3[] = []; let bx = om.x + L * 0.3, by = om.y, bz = om.z;
        for (let i = 0; i <= 9; i++) { bp.push(new THREE.Vector3(bx, by, bz)); const a = 0.55 + 1.05 * Math.sin(h * 1.25 + s * 1.7 - i * 0.42); bx += L * Math.cos(a) * 0.26; by += Math.sin(a) * 0.26; bz += 0.05 * Math.sin(h + i); }
        preenche(b, bp, (k) => 0.17 * (1 - 0.35 * k) + 0.02);
      });
      const topo = pts[N], ant = pts[N - 2]; rosto.position.copy(topo).lerp(ant, 1.6); rosto.rotation.set(0, 0, -Math.atan2(topo.x - ant.x, topo.y - ant.y));
    },
  };
};

/** Estrela de oferta em volume. */
export const estrela = (r: number, prof: number, frente: THREE.Material, lado: THREE.Material, pontas = 16) => {
  const s = new THREE.Shape();
  for (let i = 0; i < pontas * 2; i++) { const a = (i / (pontas * 2)) * Math.PI * 2, k = i % 2 ? r * 0.82 : r; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * k, Math.sin(a) * k); }
  const o = malha(new THREE.ExtrudeGeometry(s, {depth: prof, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.06, bevelSegments: 2}), [frente, lado]);
  o.castShadow = o.receiveShadow = true; return o;
};

/** Placa suspensa de corredor, com correntes. y = centro. */
export const placa = (w: number, h: number, cor: THREE.Material, borda: THREE.Material) => {
  const g = new THREE.Group();
  g.add(caixa(w + 0.3, h + 0.3, 0.26, 0.12, borda), caixa(w, h, 0.36, 0.12, cor));
  for (const s of [-1, 1]) g.add(malha(new THREE.CylinderGeometry(0.035, 0.035, 9, 6), CROMO(), s * w * 0.36, h / 2 + 4.6, 0));
  // lâmpadas de letreiro em volta
  const n = Math.round(w / 0.55), l: THREE.Mesh[] = []; const lg = new THREE.SphereGeometry(0.085, 10, 8);
  for (let i = 0; i <= n; i++) for (const s of [-1, 1]) { const m = malha(lg, luzPura('#fff'), -w / 2 + (i * w) / n, s * (h / 2 + 0.07), 0.17); g.add(m); l.push(m); }
  sombra(g); l.forEach((m) => { m.castShadow = false; });
  return {g, pisca: (t: number) => l.forEach((m, i) => (m.material as THREE.MeshBasicMaterial).color.set(((i >> 1) + Math.floor(t * 9)) % 3 ? '#FFF3B8' : '#FFB000'))};
};

/** Gôndolas dos dois lados, cheias de produto real, de d0 a d1. */
export const criarGondolas = (tex: Texturas, d0: number, d1: number): THREE.Group => {
  const g = new THREE.Group(), L = d1 - d0, X = 4.5;
  const alt = [0.35, 1.6, 2.85, 4.1];
  for (const s of [-1, 1]) {
    g.add(caixa(0.3, 5.7, L, 0.05, mat('#F7F3F2', 0.5), s * (X + 0.62), 2.85, -(d0 + d1) / 2));
    g.add(caixa(1.3, 0.5, L, 0.05, mat(COR.red, 0.3), s * X, 5.75, -(d0 + d1) / 2));
    alt.forEach((y, i) => { g.add(caixa(1.15, 0.1, L, 0.03, mat('#fff', 0.35), s * X, y - 0.05, -(d0 + d1) / 2)); g.add(caixa(0.06, 0.24, L, 0.02, mat(i % 2 ? COR.yellow : COR.red, 0.3), s * (X - 0.6), y - 0.08, -(d0 + d1) / 2)); });
  }
  g.children.forEach((c) => { c.receiveShadow = true; });
  const por: Record<string, THREE.Matrix4[]> = {}; const m = new THREE.Matrix4(), e = new THREE.Euler(), q = new THREE.Quaternion();
  for (const s of [-1, 1]) alt.forEach((y, li) => {
    let d = d0 + 0.3, b = 0;
    while (d < d1 - 0.4) {
      const n = NOMES[Math.floor(ale(b * 7 + li * 31 + (s > 0 ? 500 : 0)) * NOMES.length)], [r, h] = PROD[n], k = 1.14, w = r * h * k;
      for (let j = 0; j < 3 && d < d1 - 0.4; j++) { q.setFromEuler(e.set(0, s > 0 ? -0.95 : 0.95, 0)); m.compose(new THREE.Vector3(s * (X - 0.2), y, -(d + w / 2)), q, new THREE.Vector3(1, 1, 1)); (por[n] ??= []).push(m.clone()); d += w * 0.86 + 0.07; }
      d += 0.1; b++;
    }
  });
  for (const n of Object.keys(por) as Nome[]) {
    const [r, h] = PROD[n]; const geo = new THREE.PlaneGeometry(r * h * 1.14, h * 1.14); geo.translate(0, h * 0.57, 0);
    const im = new THREE.InstancedMesh(geo, matFoto(tex.prod[n]), por[n].length); por[n].forEach((x, i) => im.setMatrixAt(i, x)); im.frustumCulled = false; g.add(im);
  }
  return g;
};

/** Papel picado 3D disparado de um ponto. */
export const criarConfete = (at: number, x: number, y: number, z: number, n = 90, forca = 1): Modulo => {
  const im = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.2, 0.12), new THREE.MeshStandardMaterial({side: THREE.DoubleSide, roughness: 0.4}), n);
  const cs = [COR.yellow, COR.white, COR.cyan, COR.red].map((c) => new THREE.Color(c)); for (let i = 0; i < n; i++) im.setColorAt(i, cs[i % 4]);
  im.frustumCulled = false; const o = new THREE.Object3D();
  return {grupo: im, atualizar(t) {
    const u = t - at; im.visible = u > 0 && u < 2.4; if (!im.visible) return;
    for (let i = 0; i < n; i++) {
      const a = ale(i) * Math.PI * 2, v = (4 + ale(i, 1) * 9) * forca, k = (1 - Math.exp(-u * 2.6)) / 2.6;
      o.position.set(x + Math.cos(a) * v * k * 0.8, Math.max(0.03, y + (5 + ale(i, 2) * 9) * k * forca - 2.6 * u * u), z + (ale(i, 3) - 0.3) * v * k * 1.5);
      o.rotation.set(u * (4 + ale(i, 4) * 8), i, u * 5 * (ale(i, 5) - 0.5)); if (o.position.y <= 0.031) o.rotation.set(-Math.PI / 2, 0, i);
      o.scale.setScalar(seg(u, 0, 0.08) * seg(u, 2, 2.4, 1, 0)); o.updateMatrix(); im.setMatrixAt(i, o.matrix);
    }
    im.instanceMatrix.needsUpdate = true;
  }};
};
