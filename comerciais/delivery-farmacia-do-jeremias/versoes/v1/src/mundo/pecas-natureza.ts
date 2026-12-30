import {TINTA} from './materiais';
import {Massa} from './pecas-base';

/** Árvore de copa em bolas. */
export const arvore = (c1: string, c2: string, frutas?: string) => {
  const m = new Massa();
  m.cil(0.26, 0.17, 1.5, TINTA.terra, 0, 0, 0, {lados: 10}); m.cil(0.1, 0.07, 0.75, TINTA.terra, 0.12, 0.95, 0.05, {rz: -0.8, lados: 8, r: 0.03});
  m.bola(1.12, c1, 0, 2.25, 0, {det: 14}); m.bola(0.78, c2, 0.72, 1.85, 0.32, {det: 12}); m.bola(0.74, c1, -0.75, 1.9, 0.2, {det: 12}); m.bola(0.68, c2, 0.12, 2.98, 0.12, {det: 12}); m.bola(0.6, c1, -0.1, 1.85, -0.75, {det: 10});
  if (frutas) [[0.5, 2.6, 0.95], [-0.45, 2.3, 1.05], [0.95, 1.9, 0.98], [-0.95, 1.95, 0.85], [0.05, 3.15, 0.75], [0.15, 1.95, 1.12]].forEach(([x, y, z]) => m.bola(0.14, frutas, x, y, z, {det: 7}));
  return m.geo(0);
};
/** Goiabeira carregada: Carlópolis é a Capital Nacional da Goiaba. */
export const goiabeira = () => arvore('#6FA84A', '#86BC57', '#D8DE6A');
/** Araucária de brinquedo (símbolo do Paraná): pratos de copa no alto do tronco. */
export const araucaria = () => {
  const m = new Massa(), a = '#3F9A57', b = '#57B565';
  m.cil(0.26, 0.15, 4.3, TINTA.terra, 0, 0, 0, {lados: 10});
  m.cil(0.5, 1.15, 0.42, a, 0, 2.75, 0, {r: 0.18}); m.cil(0.75, 1.7, 0.5, b, 0, 3.45, 0, {r: 0.22}); m.cil(0.55, 1.2, 0.5, a, 0, 4.15, 0, {r: 0.22}); m.bola(0.45, b, 0, 4.75, 0, {det: 8});
  return m.geo(0);
};
export const cipreste = () => {
  const m = new Massa();
  m.cil(0.18, 0.15, 0.6, TINTA.terra, 0, 0, 0, {lados: 8});
  m.cil(0.95, 0.55, 1.1, '#4BA85B', 0, 0.45, 0, {r: 0.28}); m.cil(0.78, 0.38, 1.05, '#5DBA68', 0, 1.3, 0, {r: 0.24}); m.cil(0.56, 0.1, 1.05, '#74CB76', 0, 2.1, 0, {r: 0.09});
  return m.geo(0);
};
export const arbusto = (flor?: string) => {
  const m = new Massa();
  m.bola(0.62, TINTA.folha, 0, 0.38, 0, {det: 10}); m.bola(0.48, '#6CC46A', 0.55, 0.3, 0.12, {det: 9}); m.bola(0.45, '#6CC46A', -0.52, 0.28, 0.1, {det: 9});
  if (flor) [[0, 0.95, 0.2], [0.35, 0.72, 0.45], [-0.32, 0.7, 0.45], [0.7, 0.62, 0.35], [-0.68, 0.58, 0.32], [0.05, 0.5, 0.64]].forEach(([x, y, z]) => m.bola(0.13, flor, x, y, z, {det: 6}));
  return m.geo(0.5);
};
export const canteiro = (flor: string) => {
  const m = new Massa();
  m.caixa(1.9, 0.26, 0.8, TINTA.parede, 0, 0, 0, {r: 0.1}); m.caixa(1.66, 0.12, 0.56, TINTA.terra, 0, 0.18, 0, {r: 0.05});
  for (let i = 0; i < 6; i++) {
    const x = -0.68 + i * 0.27, z = i % 2 ? 0.12 : -0.12, h = 0.36 + (i % 3) * 0.08;
    m.cil(0.03, 0.03, h, TINTA.folha, x, 0.25, z, {lados: 6, r: 0.01}); m.bola(0.11, TINTA.folha, x + 0.06, 0.38, z, {det: 5});
    m.bola(0.15, i % 3 === 1 ? TINTA.branco : flor, x, 0.27 + h, z, {det: 7, esc: [1, 0.75, 1]}); m.bola(0.065, TINTA.laranja, x, 0.39 + h, z, {det: 5});
  }
  return m.geo(0);
};
export const poste = () => {
  const m = new Massa();
  m.cil(0.24, 0.18, 0.3, TINTA.azul, 0, 0, 0, {lados: 12}); m.cil(0.08, 0.07, 3, TINTA.azul, 0, 0.2, 0, {lados: 10, r: 0.03});
  m.cil(0.22, 0.26, 0.14, TINTA.azul, 0, 3.12, 0, {lados: 12, r: 0.05}); m.bola(0.32, '#FFF3B8', 0, 3.5, 0, {det: 10}); m.cil(0.24, 0.06, 0.2, TINTA.azul, 0, 3.74, 0, {lados: 12, r: 0.04});
  return m.geo(0);
};
export const banco = () => {
  const m = new Massa();
  for (const x of [-0.68, 0.68]) {m.caixa(0.16, 0.42, 0.56, TINTA.azul, x, 0, 0, {r: 0.06}); m.caixa(0.14, 0.55, 0.12, TINTA.azul, x, 0.42, -0.26, {rx: -0.15, r: 0.05});}
  for (const z of [-0.16, 0.04, 0.24]) m.caixa(1.8, 0.1, 0.17, TINTA.madeira, 0, 0.42, z, {r: 0.04});
  for (const y of [0.62, 0.84]) m.caixa(1.8, 0.16, 0.09, TINTA.madeira, 0, y, -0.24 - (y - 0.6) * 0.15, {rx: -0.15, r: 0.04});
  return m.geo(0);
};
export const cerca = () => {
  const m = new Massa();
  for (let i = 0; i < 5; i++) {const x = -0.8 + i * 0.4; m.caixa(0.24, 0.72, 0.12, TINTA.branco, x, 0, 0, {r: 0.05}); m.caixa(0.17, 0.17, 0.12, TINTA.branco, x, 0.61, 0, {rz: Math.PI / 4, r: 0.04});}
  for (const y of [0.2, 0.46]) m.caixa(2, 0.1, 0.08, TINTA.parede, 0, y, -0.07, {r: 0.03, s: 1});
  return m.geo(0.3);
};
export const correio = (cor: string) => {
  const m = new Massa();
  m.cil(0.09, 0.09, 1, TINTA.madeira, 0, 0, 0, {lados: 10});
  m.caixa(0.5, 0.28, 0.8, cor, 0, 0.95, 0, {r: 0.06}); m.cil(0.25, 0.25, 0.8, cor, 0, 1.2, -0.4, {rx: Math.PI / 2, r: 0.05});
  m.caixa(0.3, 0.05, 0.05, TINTA.branco, 0, 1.18, 0.41, {r: 0.02, s: 1});
  m.caixa(0.05, 0.42, 0.05, TINTA.coral, 0.29, 1.15, 0.1, {r: 0.02, s: 1}); m.caixa(0.05, 0.16, 0.26, TINTA.coral, 0.29, 1.45, 0.2, {r: 0.02, s: 1});
  return m.geo(0);
};
export const nuvem = () => {
  const m = new Massa(), c = '#F7F9FC';
  m.bola(1.5, c, 0, 0.5, 0, {det: 14}); m.bola(1.15, c, 1.55, 0.1, 0.15, {det: 12}); m.bola(1.05, c, -1.5, 0.05, 0.1, {det: 12}); m.bola(0.75, c, 2.5, -0.2, 0, {det: 10}); m.bola(0.7, c, -2.35, -0.2, 0, {det: 10}); m.bola(0.95, c, 0.7, 0.95, -0.2, {det: 10});
  return m.geo(0);
};
/** Tufo de grama: três folhinhas gordas. */
export const tufo = () => {
  const m = new Massa();
  for (const [x, a, h] of [[-0.14, 0.4, 0.34], [0, 0, 0.5], [0.14, -0.4, 0.36]]) m.cil(0.09, 0.03, h, '#8DBE2E', x, 0, 0, {rz: a, lados: 7, r: 0.02});
  return m.geo(0);
};
export const patinho = () => {
  const m = new Massa(), c = '#FFFDF2';
  m.bola(0.42, c, 0, 0.2, 0, {esc: [1.25, 0.8, 1], det: 9}); m.bola(0.26, c, 0.42, 0.72, 0, {det: 9}); m.cil(0.12, 0.1, 0.4, c, 0.36, 0.3, 0, {lados: 8}); m.bola(0.11, TINTA.laranja, 0.68, 0.68, 0, {esc: [1.4, 0.6, 1], det: 6}); m.bola(0.2, c, -0.52, 0.36, 0, {det: 6});
  for (const z of [-0.2, 0.2]) m.bola(0.045, '#222B45', 0.55, 0.8, z, {det: 5});
  return m.geo(0);
};
/** Carrinho gordinho; frente em +X, como a motinha. */
export const carrinho = (cor: string) => {
  const m = new Massa();
  m.caixa(2.5, 0.62, 1.3, cor, 0, 0.24, 0, {r: 0.24, s: 3}); m.caixa(1.4, 0.62, 1.12, TINTA.vidro, -0.12, 0.74, 0, {r: 0.22, s: 3}); m.caixa(1.12, 0.14, 1.06, cor, -0.12, 1.28, 0, {r: 0.06});
  m.caixa(0.12, 0.6, 1.16, cor, -0.12, 0.74, 0, {r: 0.05});
  for (const x of [-0.76, 0.76]) for (const l of [-1, 1]) {m.cil(0.3, 0.3, 0.24, '#26365E', x, 0.3, l * 0.6 - 0.12, {rx: Math.PI / 2, lados: 14}); m.cil(0.14, 0.14, 0.28, TINTA.cinza, x, 0.3, l * 0.6 - 0.14, {rx: Math.PI / 2, lados: 10, r: 0.03});}
  for (const l of [-1, 1]) {m.bola(0.13, '#FFF3B8', 1.22, 0.58, l * 0.4, {det: 7}); m.bola(0.09, TINTA.coral, -1.24, 0.6, l * 0.42, {det: 6});}
  m.caixa(0.16, 0.14, 1.2, TINTA.cinza, 1.22, 0.26, 0, {r: 0.05}); m.caixa(0.16, 0.14, 1.2, TINTA.cinza, -1.22, 0.26, 0, {r: 0.05});
  return m.geo(0.3);
};
