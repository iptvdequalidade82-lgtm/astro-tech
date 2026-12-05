import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {s, T} from '../config';
import {clamp01, EASE, lerp, pop, prog, settle} from '../lib/motion';
import {Type3D} from '../components/Type3D';
import {Product, RedStage} from '../components/Decor';

/** CENA 02 — "Já podem preparar a lista de compras…" Bloco de anotações realista, escrita à mão e ✓ de caneta; fraldas caem ao lado. */
export const S2_Lista: React.FC<{a: number; b: number}> = ({a, b}) => {
  const f = useCurrentFrame();
  const inn = prog(f, a, a + 16);
  const card = settle(f, a + 2, 110);
  const out = prog(f, b - 18, b, EASE.in);
  const c1 = s(T.lista) + 6;
  const c2 = s(T.compras) + 4;
  const drop = pop(f, s(T.compras) - 10, {stiffness: 140, mass: 1});

  // bloco realista (foto gerada sem texto) — a escrita é nossa, em caneta azul, sobre as pautas reais da folha
  const PAD = {w: 600, h: (600 * 1013) / 748};
  const k = PAD.w / 748;
  const line = (n: number) => (202 + 49.6 * n) * k; // pautas medidas na imagem
  const MARGIN = 134 * k;
  const INK = '#1E3A8A';
  const PEN_RED = '#C8102E';
  const hand = (text: string, n: number, start: number, dur: number, size = 72) => {
    const p = prog(f, start, start + dur, (x) => x);
    return (
      <div style={{position: 'absolute', left: MARGIN + 14, top: line(n) - size * 0.8, fontFamily: 'Caveat', fontWeight: 700, fontSize: size, lineHeight: 1, color: INK, whiteSpace: 'nowrap', paddingBottom: size * 0.3, clipPath: `inset(-20% ${(1 - p) * 100}% -20% 0)`, opacity: 0.92}}>
        {text}
      </div>
    );
  };
  const tick = (n: number, start: number) => {
    const p = prog(f, start, start + 10, EASE.out);
    const L = 70;
    return (
      <svg width={70} height={70} viewBox="0 0 40 40" style={{position: 'absolute', left: MARGIN - 66, top: line(n) - 58, overflow: 'visible'}}>
        <path d="M5 22 C9 25 12 29 15 33 C20 22 27 12 37 5" fill="none" stroke={PEN_RED} strokeWidth={4.2} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={L} strokeDashoffset={L * (1 - p)} />
      </svg>
    );
  };

  return (
    <AbsoluteFill style={{opacity: inn, transform: `scale(${lerp(1.18, 1, inn)})`}}>
      <RedStage cy={900} glow={1.1} />
      <AbsoluteFill style={{transform: `translateX(${-out * 1080}px)`}}>
        <Type3D text="PREPARE A" size={128} face="white" f={f} start={a + 2} stagger={2} style={{top: 128}} rx={8} />
        <Type3D text="LISTINHA!" size={188} face="yellow" f={f} start={s(T.lista) - 8} stagger={2.4} style={{top: 268}} rx={8} />

        {/* bloco de anotações realista em perspectiva */}
        <div style={{position: 'absolute', left: 70, top: 610, width: PAD.w, height: PAD.h, perspective: 1500}}>
          <div style={{position: 'relative', width: '100%', height: '100%', transformStyle: 'preserve-3d', transform: `translateY(${(1 - card) * 900}px) rotateX(${lerp(62, 8, card)}deg) rotateY(${lerp(-30, 6, card)}deg) rotateZ(${lerp(-14, -4, card)}deg)`}}>
            <Img src={staticFile('flow/bloco-lista.png')} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', filter: 'drop-shadow(0 30px 34px rgba(40,0,4,0.5))'}} />
            {hand('Lista de compras', 1, a + 8, 26, 66)}
            {hand('Fraldas', 4, s(T.lista) - 14, 18)}
            {hand('Leite', 7, s(T.compras) - 14, 14)}
            {tick(4, c1)}
            {tick(7, c2)}
          </div>
        </div>

        {/* fraldas caem e assentam com mola */}
        <Product src="flow/produto-fralda.png" w={440} h={441} x={lerp(1400, 810, drop)} y={1560} rz={lerp(14, 5, drop)} sheen={prog(f, c2 + 10, c2 + 50)} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
