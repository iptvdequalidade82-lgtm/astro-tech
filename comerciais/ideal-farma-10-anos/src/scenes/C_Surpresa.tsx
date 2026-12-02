import React from 'react';
import {AbsoluteFill, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {COLORS, CUES, FONT, s} from '../config';
import {EASE, lerp, pop, prog, settle} from '../lib/motion';

/**
 * CENA 05 — "preparamos uma surpresa incrível!"
 * O ponto de luz da linha do tempo se abre em círculo e vira o farol da moto (vídeo Flow,
 * macro: o LED acende). Nova perspectiva da moto, diferente da revelação da cena 02.
 * Tipografia em camadas: PARA CELEBRAR (pequeno) → UMA SURPRESA → INCRÍVEL! (monumental),
 * que entra com antecipação (recua antes de avançar). Fecha com o farol estourando em branco.
 */
const DOT = {x: 153, y: 1270};

export const C_Surpresa: React.FC = () => {
  const f = useCurrentFrame();
  const S = s(CUES.surpresa);
  const E = s(CUES.participar);
  const open = prog(f, S - 2, S + 26, EASE.inOut);
  const r = lerp(0, 2300, open);
  const kick = prog(f, S + 24, S + 50, EASE.snap);
  const l1 = prog(f, s(CUES.surpresaIncrivel) - 40, s(CUES.surpresaIncrivel) - 12, EASE.snap);
  // antecipação: "INCRÍVEL!" recua 6% e então avança com mola
  const antic = prog(f, s(CUES.surpresaIncrivel) - 8, s(CUES.surpresaIncrivel), EASE.inOut);
  const big = pop(f, s(CUES.surpresaIncrivel), {damping: 11, stiffness: 170});
  const flash = prog(f, E - 24, E, EASE.in);
  const push = 1 + prog(f, S, E, (x) => x) * 0.08;

  return (
    <AbsoluteFill style={{clipPath: `circle(${r}px at ${DOT.x}px ${DOT.y}px)`, background: COLORS.navyDeep}}>
      <AbsoluteFill style={{transform: `scale(${push})`}}>
        <Sequence from={S - 4}>
          <OffthreadVideo src={staticFile('flow/moto-farol.mp4')} startFrom={s(0.9)} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
        </Sequence>
      </AbsoluteFill>
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,20,63,0.75) 0%, rgba(0,20,63,0.15) 40%, rgba(0,20,63,0.1) 62%, rgba(0,20,63,0.7) 100%)'}} />

      <div style={{position: 'absolute', top: 300, left: 0, right: 0, textAlign: 'center', overflow: 'hidden', height: 70}}>
        <div style={{fontFamily: FONT, fontWeight: 700, fontSize: 46, letterSpacing: 8, color: '#BFE3FF', transform: `translateY(${(1 - kick) * 100}%)`}}>PARA CELEBRAR</div>
      </div>
      <div style={{position: 'absolute', top: 1260, left: 0, right: 0, textAlign: 'center', overflow: 'hidden', height: 150}}>
        <div style={{fontFamily: FONT, fontWeight: 800, fontSize: 130, lineHeight: '150px', letterSpacing: -5, color: '#FFFFFF', transform: `translateY(${(1 - l1) * 100}%)`}}>UMA SURPRESA</div>
      </div>
      {f >= s(CUES.surpresaIncrivel) - 8 && (
        <div
          style={{
            position: 'absolute',
            top: 1400,
            left: 0,
            right: 0,
            textAlign: 'center',
            fontFamily: FONT,
            fontWeight: 800,
            fontSize: 190,
            lineHeight: 1,
            letterSpacing: -8,
            color: COLORS.white,
            transform: `scale(${(1 - antic * 0.06) * (0.7 + 0.3 * big)})`,
            opacity: Math.min(1, big * 1.6),
          }}
        >
          INCRÍVEL<span style={{color: COLORS.red}}>!</span>
        </div>
      )}
      <AbsoluteFill style={{background: '#FFFFFF', opacity: flash}} />
    </AbsoluteFill>
  );
};
