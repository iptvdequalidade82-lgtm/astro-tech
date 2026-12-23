import React from 'react';
import {Img, random, staticFile, useCurrentFrame} from 'remotion';
import {CENA, T} from '../config';
import {anim, EASE} from '../lib/motion';
import {Mundo} from '../Palco';

/** Último frame em movimento antes de tudo congelar, e o frame em que o congelamento estoura em "Calma!". */
export const CONGELA = CENA.c2 - 2;
export const GOLPE = CENA.c2 + 1;

/** Tempo do caos: anda normal e para no congelamento. */
export const noCaos = (f: number) => Math.min(f, CONGELA);

const NASCE = T('Está');
const PRODUTOS = [
  {src: 'clear-men', prop: 670 / 2066, h: 345, f: NASCE - 2},
  {src: 'nivea-facial', prop: 1108 / 1096, h: 285, f: T('precisando') + 3},
  {src: 'xo-baby', prop: 518 / 1352, h: 345, f: T('de') - 3},
  {src: 'listerine', prop: 910 / 2078, h: 350, f: T('produtos') + 1},
  {src: 'colgate', prop: 738 / 2054, h: 345, f: T('de', 2) - 5},
];
const CENTRO = {x: 540, y: 620};
const RAIO = {x: 440, y: 152};

/** Graus percorridos desde o primeiro produto: começa passeando e acelera até o caos. */
export const giro = (f: number) => {
  const t = Math.max(0, noCaos(f) - NASCE);
  const n = CONGELA - NASCE;
  return 2.6 * t + (n * 9.5 * Math.pow(t / n, 3.4)) / 3.4;
};
export const caos = (f: number) => EASE.gentleIn((noCaos(f) - NASCE) / (CONGELA - NASCE));

// Fase que congela com dois produtos ladeando a frente, sem nenhum cobrindo o rosto.
const FASE = 200 + (((126 - 200 - giro(CONGELA)) % 72) - 108) % 72 + 36;

/**
 * Produtos em elipse em volta dela. Desenhe a camada `atras` antes dela e a `frente` depois do sofá.
 * No estouro todos passam para a camada `voo`, que fica atrás de "Calma!".
 */
export const Orbita: React.FC<{camada: 'atras' | 'frente' | 'voo'}> = ({camada}) => {
  const f = useCurrentFrame();
  if (f < NASCE - 2 || f > GOLPE + 16) return null;
  const voo = Math.max(0, f - GOLPE + 1);
  const g = noCaos(f);
  const c = caos(f);
  const itens = PRODUTOS.map((p, i) => {
    const ang = ((giro(f) + FASE - i * 72) * Math.PI) / 180;
    const prof = Math.sin(ang); // 1 = na frente, -1 = atrás
    const nasce = anim(g, {from: 0, to: 1, start: p.f, frames: 14, ease: 'popOver'});
    const raio = anim(g, {from: 0.35, to: 1, start: p.f, frames: 14, ease: 'whip'});
    const solto = (random(`y${i}`) - 0.5) * 2;
    let x = CENTRO.x + Math.cos(ang) * RAIO.x * raio * (1 + c * 0.06);
    let y = CENTRO.y + prof * RAIO.y * raio + Math.cos(ang) * 34 + Math.sin(g * 0.13 + i * 2) * 12 + solto * c * 40;
    // Na frente dela ficam na altura do peito e um pouco menores, sem cobrir o rosto; de lado crescem.
    let esc = (0.86 + prof * 0.18 + 0.24 * Math.cos(ang) ** 2) * 0.92 * nasce;
    let rot = Math.cos(ang) * 11 + solto * 7 + Math.sin(g * 0.11 + i) * 4 + c * solto * 38;
    if (voo) {
      const dx = Math.cos(ang) || 1;
      x += Math.sign(dx) * (118 + Math.abs(dx) * 40) * voo;
      y += (-46 - 26 * random(`v${i}`)) * voo + 7.5 * voo * voo - (prof < 0 ? 75 * voo : 0); // os de trás saem por cima de "Calma!"
      rot += Math.sign(dx) * (13 + 9 * random(`r${i}`)) * voo;
      esc *= 1 + voo * 0.07;
    }
    return {...p, x, y, esc, rot, prof, visivel: g >= p.f, onde: voo > 0 ? 'voo' : prof >= 0 ? 'frente' : 'atras'};
  })
    .filter((p) => p.visivel && p.onde === camada)
    .sort((a, b) => a.prof - b.prof);
  return (
    <Mundo>
      {itens.map((p) => (
        <Img
          key={p.src}
          src={staticFile(`produtos/${p.src}.png`)}
          style={{
            position: 'absolute', left: p.x - (p.h * p.prop) / 2, top: p.y - p.h / 2, width: p.h * p.prop, height: p.h,
            transform: `rotate(${p.rot}deg) scale(${p.esc})`,
            filter: p.prof < -0.35 && !voo ? `brightness(${0.94 + p.prof * 0.14}) blur(${(-p.prof - 0.35) * 5}px)` : undefined,
          }}
        />
      ))}
    </Mundo>
  );
};
