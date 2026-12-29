import * as THREE from 'three';
import {T} from '../config';
import {seg} from '../lib/tempo';
import {COR, ale, texto3D, type Texto} from './base';
import {vestir} from './superficies';

/** Fala em letras 3D. x,y,z = base central; at = instante em que chega; ate = instante em que sai. */
type Fala = {s: string; x?: number; y: number; z: number; larg?: number; cap?: number; est?: number; c: keyof typeof ESTILO; at: number; ate: number; modo?: 'cai' | 'salta' | 'frente' | 'vira'; passo?: number};
const ESTILO = {
  branco: ['#FFFFFF', '#BFD3EA', COR.navy], azul: [COR.azul, COR.azulEsc, '#FFFFFF'], verm: [COR.red, COR.redDeep, '#FFFFFF'], am: [COR.yellow, '#D9820A', COR.navy], amv: [COR.yellow, '#D9820A', COR.redDeep], bv: ['#FFFFFF', '#F3C9C9', COR.red],
} as const;
const X1 = 9.0, X2 = -8.3, XP = 3.7;
const F: Fala[] = [
  {s: 'É NESTA', y: 9.5, z: 3, cap: 1.05, c: 'branco', at: T('nesta'), ate: T('o1') - 0.05},
  {s: 'QUARTA-', y: 7.4, z: 3, larg: 7.0, est: 1.15, c: 'verm', at: T('quarta'), ate: T('o1') - 0.02, modo: 'cai'},
  {s: 'FEIRA!', y: 5.5, z: 3, larg: 6.2, est: 1.05, c: 'verm', at: T('feira'), ate: T('o1'), modo: 'cai'},
  {s: 'O GRANDE', y: 9.6, z: 3, larg: 6.4, c: 'branco', at: T('o1') + 0.1, ate: T('ideal') - 0.1},
  {s: 'DIA', y: 7.3, z: 3, cap: 1.9, c: 'verm', at: T('dia'), ate: T('ideal') - 0.06, modo: 'cai'},
  {s: 'CHEGOU!', y: 5.6, z: 3, larg: 6.9, c: 'verm', at: T('chegou'), ate: T('ideal') - 0.02, modo: 'cai'},
  {s: 'A IDEAL FARMA', y: 9.0, z: 0.4, larg: 7.6, c: 'branco', at: T('ideal') - 0.02, ate: T('dez') - 0.12, passo: 0.02},
  {s: 'COMEMORA', y: 7.2, z: 0.4, larg: 7.2, c: 'am', at: T('comemora'), ate: T('dez') - 0.1, modo: 'cai', passo: 0.02},
  // 10 anos no telhado
  {s: '10', y: 8.35, z: 0.2, cap: 3.5, c: 'verm', at: T('dez'), ate: T('e1') + 0.18, modo: 'cai'},
  {s: 'ANOS DE HISTÓRIA', y: 7.0, z: 0.5, larg: 8.2, est: 1.15, c: 'branco', at: T('anos'), ate: T('e1') + 0.2, passo: 0.02},
  {s: 'QUEM GANHA', y: 9.2, z: 3, larg: 7.0, c: 'branco', at: T('ganha') - 0.1, ate: T('vamos') - 0.05},
  {s: 'O PRESENTE', y: 7.8, z: 3, larg: 7.0, c: 'branco', at: T('presente') - 0.04, ate: T('vamos') - 0.02},
  {s: 'PODE SER', y: 6.4, z: 3, larg: 4.6, c: 'branco', at: T('pode'), ate: T('vamos')},
  {s: 'VOCÊ!', x: 0.42, y: 2.3, z: 7.8, larg: 3.4, est: 1.1, c: 'verm', at: T('voce'), ate: T('vamos') + 0.02, modo: 'frente'},
  {s: 'VAMOS SORTEAR', y: 7.6, z: 2, larg: 6.2, c: 'branco', at: T('vamos') + 0.12, ate: T('moto') + 0.0},
  {s: 'MOTO', x: 0.3, y: 9.1, z: 1.0, cap: 1.4, c: 'verm', at: T('moto') + 0.05, ate: T('ainda') - 0.08, modo: 'cai'},
  {s: 'ELÉTRICA', x: 0.3, y: 7.65, z: 1.0, larg: 5.8, c: 'verm', at: T('eletrica'), ate: T('ainda') - 0.04, modo: 'cai'},
  {s: 'NOVINHA!', y: 6.3, z: 1.0, larg: 6.2, c: 'am', at: T('novinha'), ate: T('ainda'), modo: 'salta'},
  // R$ 50 = 1 cupom
  {s: 'AINDA DÁ', x: X1, y: 8.6, z: 2.5, larg: 6.2, c: 'branco', at: T('ainda') + 0.1, ate: T('cada') - 0.02},
  {s: 'TEMPO!', x: X1, y: 6.7, z: 2.5, larg: 6.8, c: 'verm', at: T('tempo'), ate: T('cada'), modo: 'cai'},
  {s: 'A CADA', x: X1, y: 9.0, z: 2.5, cap: 0.85, c: 'branco', at: T('cada') + 0.08, ate: T('voceganha') + 0.02},
  {s: 'R$ 50', x: X1, y: 6.7, z: 2.5, larg: 7.0, est: 1.1, c: 'verm', at: T('cinquenta'), ate: T('voceganha') + 0.04, modo: 'cai'},
  {s: 'EM COMPRAS', x: X1, y: 5.5, z: 2.7, larg: 6.2, c: 'branco', at: T('compras') - 0.1, ate: T('voceganha') + 0.06},
  {s: 'VOCÊ GANHA', x: X1, y: 8.7, z: 2.5, larg: 6.8, c: 'branco', at: T('voceganha') + 0.12, ate: T('quanto') - 0.02},
  {s: '1 CUPOM!', x: X1, y: 6.7, z: 2.5, larg: 6.8, est: 1.1, c: 'verm', at: T('um'), ate: T('quanto'), modo: 'cai'},
  {s: 'QUANTO MAIS', x: X1, y: 7.51, z: 6.6, larg: 4.82, c: 'branco', at: T('quanto') + 0.08, ate: T('mais') - 0.02},
  {s: 'COMPRAR,', x: X1, y: 6.42, z: 6.6, larg: 4.53, c: 'branco', at: T('comprar'), ate: T('mais')},
  {s: 'MAIS', x: X1 + 0.5, y: 7.37, z: 6.6, cap: 1.09, c: 'verm', at: T('mais') + 0.06, ate: T('dia30') - 0.16, modo: 'cai'},
  {s: 'CHANCES', x: X1 + 0.5, y: 6.05, z: 6.6, larg: 4.96, c: 'verm', at: T('chances'), ate: T('dia30') - 0.13, modo: 'cai'},
  {s: 'DE GANHAR!', x: X1 + 0.5, y: 5.11, z: 6.6, larg: 4.53, c: 'branco', at: T('ganhar') - 0.05, ate: T('dia30') - 0.1},
  // 30/12 às 18h
  {s: 'DIA', y: 11.6, z: 0.4, cap: 0.95, c: 'branco', at: T('dia30') + 0.12, ate: T('as') + 0.06},
  {s: '30', y: 8.45, z: 0.4, cap: 2.8, c: 'am', at: T('trinta') + 0.05, ate: T('as') + 0.08, modo: 'cai'},
  {s: 'DE DEZEMBRO', y: 7.0, z: 0.6, larg: 8.4, c: 'branco', at: T('dezembro') - 0.05, ate: T('as') + 0.1, passo: 0.02},
  {s: 'ÀS', y: 11.6, z: 0.4, cap: 0.95, c: 'branco', at: T('as') + 0.14, ate: T('vivo') - 0.05},
  {s: '18H', y: 7.5, z: 0.4, larg: 7.6, est: 1.2, c: 'am', at: T('dezoito') + 0.05, ate: T('vivo'), modo: 'cai'},
  // live
  {s: 'AO VIVO!', x: X2, y: 8.3, z: 3, larg: 7.2, est: 1.1, c: 'bv', at: T('vivo') + 0.05, ate: T('fabiano') - 0.06, modo: 'cai'},
  {s: 'LOCUTOR', x: X2, y: 10.9, z: 4.4, larg: 4.2, c: 'branco', at: T('fabiano') - 0.04, ate: T('tem') + 0.1},
  {s: 'FABIANO', x: X2, y: 9.3, z: 4.4, larg: 6.0, est: 1.1, c: 'bv', at: T('fabiano') + 0.04, ate: T('tem') + 0.13, modo: 'cai', passo: 0.025},
  {s: 'CHURRASCO', x: X2, y: 7.75, z: 4.4, larg: 7.0, est: 1.15, c: 'am', at: T('sobrenome') + 0.04, ate: T('tem') + 0.16, modo: 'cai', passo: 0.025},
  // festa
  {s: 'E TEM MAIS:', x: XP - 0.35, y: 8.5, z: 5, larg: 5.2, c: 'branco', at: T('maisq') + 0.08, ate: T('frente') + 0.26},
  {s: 'PIPOCA!', x: XP - 0.35, y: 6.6, z: 5, larg: 5.3, est: 1.3, c: 'amv', at: T('pipoca'), ate: T('frente') + 0.3, modo: 'cai', passo: 0.02},
  {s: 'NA FRENTE', y: 9.2, z: 0.8, larg: 8.2, c: 'branco', at: T('frente') + 0.12, ate: T('chame')},
  {s: 'DA LOJA!', y: 7.1, z: 0.8, larg: 8.2, est: 1.1, c: 'am', at: T('loja') - 0.02, ate: T('chame') + 0.04, modo: 'cai'},
  {s: 'CHAME A', y: 9.4, z: 0.8, larg: 6.4, c: 'branco', at: T('chame') + 0.12, ate: T('convide')},
  {s: 'FAMÍLIA', y: 7.1, z: 0.8, larg: 8.6, est: 1.1, c: 'am', at: T('familia'), ate: T('convide') + 0.04, modo: 'cai'},
  {s: 'CONVIDE OS', y: 9.3, z: 0.8, larg: 8.0, c: 'branco', at: T('convide') + 0.12, ate: T('venha') - 0.06},
  {s: 'AMIGOS', y: 7.1, z: 0.8, larg: 8.4, est: 1.1, c: 'am', at: T('amigos'), ate: T('venha') - 0.02, modo: 'cai'},
  {s: 'VENHA PRA', y: 9.7, z: 0.8, larg: 8.0, c: 'branco', at: T('venha') + 0.02, ate: T('ideal2') + 0.05},
  {s: 'FESTA!', y: 7.1, z: 0.8, larg: 8.8, est: 1.2, c: 'am', at: T('festa'), ate: T('ideal2') + 0.08, modo: 'cai'},
  {s: '10 ANOS', y: 10.7, z: 0.6, larg: 7.4, est: 1.15, c: 'am', at: T('dez2'), ate: T('cuidando') - 0.03, modo: 'cai'},
  {s: 'DE HISTÓRIA', y: 9.4, z: 0.6, larg: 7.2, c: 'branco', at: T('dez2') + 0.7, ate: T('cuidando')},
  {s: 'CUIDANDO', y: 11.0, z: 0.6, larg: 7.4, est: 1.1, c: 'branco', at: T('cuidando') + 0.1, ate: T('e3') + 0.2},
  {s: 'DE VOCÊ!', y: 9.3, z: 0.6, larg: 7.4, est: 1.1, c: 'am', at: T('voce2') - 0.05, ate: T('e3') + 0.23, modo: 'cai'},
  {s: 'SUA SORTE', y: 9.6, z: 0.6, larg: 7.8, est: 1.1, c: 'branco', at: T('sorte') - 0.16, ate: T('fim') + 0.1},
  {s: 'SOBRE 2 RODAS!', y: 7.5, z: 0.6, larg: 9.4, est: 1.6, c: 'am', at: T('sobre'), ate: T('fim') + 0.14, modo: 'cai', passo: 0.03},
  // assinatura
  {s: 'SORTEIO', y: 13.45, z: 0.6, larg: 5.8, c: 'branco', at: T('fim') + 0.3, ate: 99},
  {s: '30/12', y: 10.6, z: 0.6, larg: 8.4, est: 1.1, c: 'am', at: T('fim') + 0.42, ate: 99, modo: 'cai'},
  {s: '18H, AO VIVO', y: 9.25, z: 0.6, larg: 8.8, est: 1.05, c: 'branco', at: T('fim') + 0.62, ate: 99, passo: 0.02},
];
/** Letras de acrílico: verniz por cima e luz própria, que sobe quando anoitece. */
const acr = new Map<string, THREE.MeshPhysicalMaterial>();
const acrilico = (cor: string, dia: number, noite: number) => { const k = cor + dia; if (!acr.has(k)) { const m = vestir(new THREE.MeshPhysicalMaterial({color: cor, roughness: 0.4, clearcoat: 1, clearcoatRoughness: 0.06, emissive: cor}), 'plastico'); m.userData = {dia, noite}; acr.set(k, m); } return acr.get(k)!; };
export const criarFalas = () => {
  const g = new THREE.Group();
  const l = F.filter((f) => f.at < 90).map((f) => {
    const [a, b, c] = ESTILO[f.c], cap = f.cap ?? 1.3;
    const tx: Texto = texto3D(f.s, {larg: f.larg, cap: f.larg ? undefined : cap, estica: f.est ?? 1, prof: 0.5, frente: acrilico(a, 0.1, f.c === 'branco' ? 0.42 : 0.3), lado: acrilico(b, 0.03, 0.2), contorno: acrilico(c, 0.04, f.c === 'bv' ? 1.1 : 0.1), track: 8});
    tx.grupo.position.set(f.x ?? 0, f.y, f.z); g.add(tx.grupo); return {f, tx};
  });
  return {grupo: g, atualizar(t: number, cx: number, cz: number, N = 0) {
    acr.forEach((m) => { m.emissiveIntensity = m.userData.dia + (m.userData.noite - m.userData.dia) * N; });
    l.forEach(({f, tx}) => {
      const G = tx.grupo; G.visible = t > f.at - 0.25 && t < f.ate + 0.2; if (!G.visible) return;
      G.rotation.y = Math.atan2(cx - G.position.x, cz - G.position.z) * 0.9; const sai = seg(t, f.ate - 0.02, f.ate + 0.18, 0, 1, 'accelExit');
      tx.letras.forEach((L) => {
        const o = L.o, at = f.at + L.i * (f.passo ?? 0.032); let y = 0, sx = 1, sy = 1, rz = 0, rx = 0, ry = 0, z = 0, k = 1;
        if (f.modo === 'cai') { const q = 0.24, a = at - q + 0.04, b = a + q; if (t < a) k = 0; else if (t < b) { const u = (t - a) / q; y = 8 * (1 - u * u * u); sx = 1 - 0.16 * u; sy = 1 + 0.34 * u; rz = (1 - u) * (ale(L.i, 3) - 0.5) * 1.6; rx = (1 - u) * -1.1; } else { const u = t - b, e = Math.exp(-u * 9) * Math.cos(u * 27); sx = 1 + 0.24 * e; sy = 1 - 0.38 * e; y = 0.34 * Math.abs(Math.sin(u * 13)) * Math.exp(-u * 9); rx = 0.22 * Math.exp(-u * 8) * Math.sin(u * 20); rz = (ale(L.i, 5) - 0.5) * 0.3 * Math.exp(-u * 7) * Math.sin(u * 24); } }
        else if (f.modo === 'frente') { const u = seg(t, at - 0.06, at + 0.3, 0, 1, 'popOver'); k = u; z = -5 * (1 - u); y = 1.5 * (1 - u); ry = (1 - u) * 2.2; }
        else { k = seg(t, at - 0.04, at + 0.32, 0, 1, 'popOver'); rz = (1 - k) * (L.i % 2 ? 0.5 : -0.5); y = -0.7 * (1 - k); ry = (1 - k) * -1.5; }
        const v = 0.03 * Math.sin(t * 3 + L.i * 0.7); k *= 1 - sai;
        o.visible = k > 0.01; o.position.set(L.x, y + v + sai * 0.8, z); o.scale.set(sx * k, sy * k, Math.max(0.01, k)); o.rotation.set(rx, ry + sai * 1.6 + 0.045 * Math.sin(t * 2.2 + L.i * 0.55), rz);
      });
    });
  }};
};
