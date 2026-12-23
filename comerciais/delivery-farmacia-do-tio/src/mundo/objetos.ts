import * as THREE from 'three';
import {mistura, seg} from '../lib/tempo';
import {M} from '../tempos';
import {A} from './ancoras';
import {anguloDaCamera} from './camera';
import {arco, balao, fase, I, sacola, voaBalao} from './coreografia';
import {TINTA} from './materiais';
import {acaso, criarBalao, criarBolinhas, criarSacola, PRODUTOS, V} from './pecas-objetos';
import {criarPersonagem} from './personagem';
import type {Modulo} from './tipos';

/** Onde cada produto descansa dentro da sacola (local da sacola) e com que giro. Os últimos ficam para fora da boca. */
const REPOUSO: [THREE.Vector3, THREE.Euler, number][] = [
  [V(-0.42, 0.62, -0.12), new THREE.Euler(0, 0.1, 0.05), 0.72],   // xampu
  [V(0.3, 0.4, 0.05), new THREE.Euler(0.4, 0.2, 0.5), 0.66],      // sabonete
  [V(0.12, 0.86, -0.12), new THREE.Euler(-0.1, 0.05, -0.08), 0.8],// fralda
  [V(0.5, 1.3, 0.1), new THREE.Euler(0, -0.1, -0.2), 0.8],        // escova
  [V(-0.45, 1.36, 0.05), new THREE.Euler(0, 0.15, 0.2), 0.78],    // protetor
  [V(0.03, 1.42, 0.12), new THREE.Euler(0, -0.05, -0.04), 0.78],  // hidratante
];

export const criarObjetos = (): Modulo => {
  const grupo = new THREE.Group();
  const pers = criarPersonagem(); grupo.add(pers.grupo);
  const sac = criarSacola(); sac.matrixAutoUpdate = false; grupo.add(sac);
  const prod = PRODUTOS.map((f) => {const p = f(); grupo.add(p); return p;});
  const zap = criarBalao(); grupo.add(zap);
  const N = 46, rastro = criarBolinhas(N, TINTA.whatsapp); grupo.add(rastro.m);
  const faisca = criarBolinhas(26, TINTA.branco); grupo.add(faisca.m);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), q2 = new THREE.Quaternion();

  return {grupo, atualizar(t) {
    pers.atualizar(t);
    const s = sacola(t);
    sac.matrix.copy(s.matriz); sac.matrixWorldNeedsUpdate = true; sac.visible = s.escala.x > 0.003;

    prod.forEach((p, i) => {
      const t1 = I.produtoEntra[i], t0 = t1 - I.voo, [pos, rot, esc] = REPOUSO[i];
      p.visible = t > t0 && sac.visible;
      if (!p.visible) return;
      if (t >= t1) { // vive no quadro da sacola
        const cede = seg(t, t1, t1 + 0.3, 0.12, 0, 'popOver');
        m4.compose(pos.clone().add(V(0, cede, 0)), q.setFromEuler(rot), V(esc, esc, esc)).premultiply(s.matriz);
        m4.decompose(p.position, p.quaternion, p.scale);
        return;
      }
      const k = fase(t, t0, t1);
      const fim = pos.clone().add(V(0, 0.12, 0)).applyMatrix4(s.matriz);
      const de = V(A.farmaciaPorta.x + 0.1, 0.9, A.farmaciaPorta.z - 0.7);
      p.position.copy(arco(de, fim, 2.8 + 0.25 * acaso(i, 2), k));
      p.position.z += (1.25 + 0.35 * acaso(i, 7)) * Math.sin(k * Math.PI); // contorna a marquise
      // cambalhota completa que termina na pose de repouso
      q.setFromEuler(rot).premultiply(s.q);
      q2.setFromAxisAngle(V(0.25, 0.25 * (i % 2 ? 1 : -1), -1).normalize(), (1 - seg(k, 0, 1, 0, 1, 'glide')) * Math.PI * 2);
      p.quaternion.copy(q).premultiply(q2);
      const e = seg(k, 0, 0.3, 0.55, 1.12) * mistura(1, esc / 1.12, seg(k, 0.55, 1, 0, 1, 'softInOut'));
      const vel = Math.abs(k - 0.45) * 0.16; // estica na subida e na queda
      p.scale.set(e * (1 - vel * 0.5), e * (1 + vel), e * (1 - vel * 0.5));
    });

    const b = balao(t);
    zap.visible = t > I.balaoNasce && b.esc > 0.01;
    if (zap.visible) {
      zap.position.copy(b.p);
      const pressa = fase(t, voaBalao[0], voaBalao[0] + 0.2) * (1 - fase(t, voaBalao[1] - 0.1, voaBalao[1] + 0.1));
      zap.rotation.set(-0.1 * pressa, anguloDaCamera(t), b.roll, 'YXZ');
      const xy = b.esc / Math.sqrt(b.amassa);
      zap.scale.set(xy, xy, b.esc * b.amassa);
    }
    rastro.por((i) => {
      if (i < 34) { // rastro na estrada
        const tn = mistura(voaBalao[0] + 0.03, voaBalao[1] - 0.02, i / 33), k = (t - tn) / 0.4;
        if (k <= 0.05 || k >= 1) return null;
        const p = balao(tn).p; p.add(V((acaso(i) - 0.5) * 0.9, (acaso(i, 1) - 0.5) * 0.9 - 0.5 * k, (acaso(i, 2) - 0.5) * 0.9));
        return {p, r: (0.12 + 0.17 * acaso(i, 3)) * seg(k, 0.05, 1, 1, 0, 'softInOut')};
      }
      const a = ((i - 34) / 12) * Math.PI * 2, k = (t - M.balaoChega) / 0.45; // estouro na batida
      if (k <= 0 || k >= 1) return null;
      const d = seg(k, 0, 1, 0.5, 2.3, 'whip'), c = balao(M.balaoChega).p;
      return {p: V(c.x + Math.cos(a) * d, c.y + Math.sin(a) * d - 0.5 * k * k, c.z + 0.35), r: 0.15 * seg(k, 0.1, 1, 1, 0, 'softInOut')};
    });
    // poeirinha branca nas batidas: sacola no baú, campainha, capacho, pulo
    faisca.por((i) => {
      const [em, c, alt] = i < 6 ? [I.produtoEntra[i], null, 0] as const : i < 16 ? [M.campainha, V(A.campainha.x, A.campainha.y, A.campainha.z + 0.2), 1] as const : [I.cai1, V(24.95, 0.1, -1.5), 0] as const;
      if (!c) return null;
      const k = (t - em) / 0.4; if (k <= 0 || k >= 1) return null;
      const a = (i / 10) * Math.PI * 2, d = seg(k, 0, 1, 0.35, 1.15, 'whip');
      return {p: alt ? V(c.x + Math.cos(a) * d, c.y + Math.sin(a) * d, c.z + 0.1) : V(c.x + Math.cos(a) * d, c.y + 0.1 * k, c.z + Math.sin(a) * d), r: 0.09 * seg(k, 0.1, 1, 1, 0, 'softInOut')};
    });
  }};
};
