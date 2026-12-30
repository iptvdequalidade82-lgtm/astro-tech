import * as THREE from 'three';
import {P} from '../config';
import {seg} from '../lib/tempo';
import {ale, COR, malha, type Modulo, sombra, tela} from './base';
import {FLIP1, posPapel, RAIO} from './rota';
const W = 6.4, H = 8.8, NX = 34, NY = 46;
export const desenhoReceita = () => tela(768, 1056, (c) => {
  c.fillStyle = '#FFFFFF'; c.fillRect(0, 0, 768, 1056); c.fillStyle = COR.azul; c.fillRect(0, 0, 768, 26);
  c.font = '900 92px Mont'; c.textAlign = 'center'; c.fillStyle = COR.azulFundo; c.fillText('RECEITA', 384, 150);
  c.fillStyle = '#C9D8EE'; c.fillRect(70, 192, 628, 8);
  c.strokeStyle = '#23407C'; c.lineWidth = 11; c.lineCap = 'round'; c.lineJoin = 'round';
  // garrancho de médico: só rabisco, nenhum nome de remédio
  for (let l = 0; l < 4; l++) {
    const y = 300 + l * 138; c.fillStyle = COR.azul; c.font = '900 56px Mont'; c.textAlign = 'left'; c.fillText(`${l + 1}.`, 70, y + 18);
    c.beginPath(); c.moveTo(150, y); const n = 13 + Math.floor(ale(l, 3) * 8);
    for (let i = 1; i < n; i++) c.quadraticCurveTo(150 + (i - 0.5) * 26, y + (ale(i, l) - 0.5) * 92, 150 + i * 26, y + (ale(i, l + 9) - 0.5) * 22); c.stroke();
    c.fillStyle = '#D7E2F2'; c.fillRect(150, y + 46, 480 - l * 40, 9);
  }
  c.beginPath(); c.moveTo(430, 930); for (let i = 1; i < 9; i++) c.quadraticCurveTo(430 + i * 28 - 20, 930 - (i % 2 ? 90 : -30), 430 + i * 28, 925); c.stroke();
  c.fillStyle = '#9FB4D6'; c.fillRect(400, 965, 300, 6);
});
/** A receita: folha lisa que amassa, vira bolinha e desamassa na frente do celular. */
export const criarPapel = (tex: THREE.Texture): Modulo & {ks: (t: number) => number} => {
  const grupo = new THREE.Group(), g = new THREE.PlaneGeometry(W, H, NX, NY), pos = g.attributes.position as THREE.BufferAttribute, n = pos.count;
  const plano = new Float32Array(pos.array), bola = new Float32Array(n * 3), dobra = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const u = plano[i * 3] / (W / 2), v = plano[i * 3 + 1] / (H / 2), rho = Math.max(Math.abs(u), Math.abs(v)), az = Math.atan2(v, u), pol = rho * Math.PI * 0.96;
    const d = new THREE.Vector3(Math.sin(pol) * Math.cos(az), Math.sin(pol) * Math.sin(az), Math.cos(pol)); let f = 0;
    for (let k = 0; k < 7; k++) {const q = new THREE.Vector3(ale(k, 1) - 0.5, ale(k, 2) - 0.5, ale(k, 3) - 0.5).normalize(); f += Math.abs((((d.dot(q) * 1.7 + ale(k, 4)) % 1) + 1) % 1 - 0.5);}
    const r = RAIO * (0.74 + (f / 7) * 1.0);
    bola[i * 3] = d.x * r; bola[i * 3 + 1] = d.y * r; bola[i * 3 + 2] = d.z * r;
    let e = 0; for (let k = 0; k < 6; k++) {const a = ale(k, 7) * 6.28; e += Math.abs((((u * Math.cos(a) + v * Math.sin(a)) * 1.3 + ale(k, 8) + 9) % 1) - 0.5);} dobra[i] = e / 6 - 0.25;
  }
  const verso = new THREE.MeshStandardMaterial({color: '#F4F8FF', roughness: 0.85, flatShading: true, side: THREE.BackSide});
  const frente = new THREE.MeshStandardMaterial({map: tex, roughness: 0.8, flatShading: true, side: THREE.FrontSide, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: 0.22});
  const m1 = malha(g, frente), m2 = malha(g, verso); grupo.add(sombra(m1), sombra(m2)); m1.frustumCulled = m2.frustumCulled = false;
  const ABRE = P.mandar - 0.12;
  const ks = (t: number) => (t < 4 ? seg(t, P.receita + 0.02, P.receita + 0.5, 0, 1, 'softInOut') : 1 - seg(t, ABRE, ABRE + 0.42, 0, 1, 'whip'));
  return {grupo, ks, atualizar(t) {
    const FOTO = P.receita2; grupo.visible = t < FOTO + 0.36; if (!grupo.visible) return;
    const k = ks(t), am = 0.9 * Math.sin(Math.PI * k) + (t < 4 ? 0.1 * seg(t, P.caro, P.caro + 0.12) : 0.14), a = pos.array as Float32Array;
    const onda = t < 4 ? t * 2.4 : t * 3;
    for (let i = 0; i < n; i++) {const j = i * 3;
      a[j] = plano[j] + (bola[j] - plano[j]) * k; a[j + 1] = plano[j + 1] + (bola[j + 1] - plano[j + 1]) * k;
      a[j + 2] = (dobra[i] * am * 4 + 0.16 * Math.sin(plano[j + 1] * 0.6 + onda)) * (1 - k) + bola[j + 2] * k;}
    pos.needsUpdate = true; g.computeBoundingSphere();
    if (t < 2.52) {
      const q = seg(t, P.receita + 0.42, 2.52, 0, 1, 'gentleIn'), treme = seg(t, P.caro, P.caro + 0.3, 1, 0, 'whip') * (t > P.caro ? 1 : 0);
      grupo.position.set(0, 3 + (RAIO - 3) * q + seg(t, 0, 0.3, 0.8, 0), 2.9 + 1.7 * q); grupo.rotation.set(-0.86 - q * 2, 0, -0.05 + treme * Math.sin(t * 70) * 0.05 + k * 1.2); grupo.scale.setScalar(0.84 + 0.16 * k);
    } else if (t < ABRE) {
      const [x, y, z] = posPapel(t); grupo.position.set(x, y, z); grupo.scale.setScalar(1);
      grupo.rotation.set(-3 - (t - FLIP1) * 13, (t - FLIP1) * 5, 1.2);
    } else {
      const [x, y, z] = posPapel(t), u = seg(t, ABRE, P.mandar + 0.3, 0, 1), v = seg(t, FOTO, FOTO + 0.34, 0, 1, 'softInOut'), e = 1 + (0.52 - 1) * u;
      grupo.position.set(x + v * 5.35, y + Math.sin(t * 2.4) * 0.14 * u - v * 0.22, z - v * 0.75); grupo.scale.setScalar(e * (1 - v * 0.4));
      const giro = (1 - u) * 5; grupo.rotation.set(-0.78 - giro, giro * 0.6, 0.1 * (1 - v) + Math.sin(t * 1.9) * 0.03);
    }
  }};
};
