import * as THREE from 'three';
import {compor} from '../marca/tipo';
import {mistura, seg} from '../lib/tempo';
import {M, PALAVRAS} from '../tempos';
import {mat, TINTA} from './materiais';
import type {Modulo} from './tipos';

/** Path de glifo (só M, L, Q, Z) → formas do three, já em unidades do mundo e com y para cima. */
const formas = (d: string, e: number, dx: number) => {
  const sp = new THREE.ShapePath();
  for (const [, c, r] of d.matchAll(/([MLQZ])([^MLQZ]*)/g)) {
    const n = r.trim().split(/[ ,]+/).map(Number);
    const X = (v: number) => (v - dx) * e, Y = (v: number) => -v * e;
    if (c === 'M') sp.moveTo(X(n[0]), Y(n[1]));
    else if (c === 'L') sp.lineTo(X(n[0]), Y(n[1]));
    else if (c === 'Q') sp.quadraticCurveTo(X(n[0]), Y(n[1]), X(n[2]), Y(n[3]));
  }
  return sp.toShapes(false);
};

const ini = (p: string) => PALAVRAS.find((w) => w[0] === p)![1];
const LINHAS = [
  {texto: 'WENCESLAU', quando: ini('Wenceslau'), passo: 0.042, larg: 24.6, z: -3.2, fundura: 1.1, y: 0.7},
  {texto: 'BRAZ!', quando: ini('Braz!'), passo: 0.026, larg: 17.6, z: 4.6, fundura: 1.5, y: 0},
];

/** WENCESLAU / BRAZ! gigantes, fincadas no centro da cidade. Cada letra brota na sua palavra e afunda no mergulho. */
export const criarLetreiro = (): Modulo => {
  const grupo = new THREE.Group();
  const letras: {o: THREE.Group; t0: number; sai: number; alt: number; i: number; y: number}[] = [];
  LINHAS.forEach((l, li) => {
    const track = 22;
    const tam = (1000 * l.larg) / compor(l.texto, 900, 1000, track).largura;
    const linha = compor(l.texto, 900, tam, track);
    linha.letras.forEach((g, i) => {
      const meio = (g.bb[0] + g.bb[2]) / 2;
      const b = 0.13;
      const geo = new THREE.ExtrudeGeometry(formas(g.d, linha.escala, meio), {depth: l.fundura, bevelEnabled: true, bevelThickness: b, bevelSize: 0.1, bevelOffset: -0.06, bevelSegments: 3, curveSegments: 10});
      const m = new THREE.Mesh(geo, [mat(TINTA.azul, 0.5), mat(TINTA.branco, 0.6)]);
      m.castShadow = true; m.receiveShadow = true;
      m.position.z = -l.fundura / 2;
      const o = new THREE.Group();
      o.add(m);
      o.position.set(-l.larg / 2 + (g.x + meio) * linha.escala, 0, l.z);
      grupo.add(o);
      letras.push({o, t0: l.quando - 0.07 + i * l.passo, sai: M.mergulhoFarmacia + 0.05 + (li ? 0 : 0.03) + Math.abs(i - (linha.letras.length - 1) / 2) * 0.012, alt: linha.versal, i: i + li * 4, y: l.y});
    });
  });
  return {
    grupo,
    atualizar(t) {
      grupo.visible = t > ini('Wenceslau') - 0.08 && t < 2.42;
      if (!grupo.visible) return;
      for (const {o, t0, sai, alt, i, y} of letras) {
        const e = seg(t, t0, t0 + 0.4, 0, 1, 'popOver');
        const s = seg(t, sai, sai + 0.25, 0, 1, 'accelExit');
        o.visible = e > 0.001 && s < 1;
        if (!o.visible) continue;
        // sobe do chão comprida e fina, assenta no tamanho; na saída afunda inteira
        const estica = 1 + 0.35 * Math.sin(Math.PI * Math.min(1, e)) * (e < 1 ? 1 : 0);
        o.scale.set(mistura(0.7, 1, Math.min(1.06, e)), Math.max(0.02, e * estica), mistura(0.7, 1, Math.min(1, e)));
        o.position.y = y * Math.min(1, e) + 0.12 * Math.sin(t * 5.2 - i * 0.55) * Math.min(1, e) - (alt * 1.35 + y) * s;
        o.rotation.set(-0.42, 0.05 * Math.sin(t * 3.1 + i), seg(t, t0, t0 + 0.4, i % 2 ? 0.28 : -0.28, 0, 'popOver'));
      }
    },
  };
};
