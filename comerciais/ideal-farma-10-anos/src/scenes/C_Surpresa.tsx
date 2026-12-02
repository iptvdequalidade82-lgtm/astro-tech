import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {COLORS, CUES, FONT, s} from '../config';
import {EASE, lerp, pop, prog, settle} from '../lib/motion';

/**
 * CENA 05 — "preparamos uma surpresa incrível!"
 * O ponto de luz da linha do tempo se abre em círculo azul-profundo. A moto volta
 * num enquadramento novo: plano de detalhe do painel frontal e do farol, com a
 * câmera descendo devagar (travelling vertical) e uma luz atravessando a carroceria.
 * Sem vídeo e sem o letreiro gerado pela IA. Tipografia em camadas, com antecipação.
 */
const DOT = {x: 153, y: 1270};
const MOTO = {w: 861, h: 1267};

export const C_Surpresa: React.FC = () => {
  const f = useCurrentFrame();
  const S = s(CUES.surpresa);
  const E = s(CUES.participar);
  const I = s(CUES.surpresaIncrivel);
  const open = prog(f, S - 2, S + 26, EASE.inOut);
  const r = lerp(0, 2300, open);
  const kick = prog(f, S + 20, S + 46, EASE.snap);
  const l1 = prog(f, I - 40, I - 12, EASE.snap);
  const antic = prog(f, I - 8, I, EASE.inOut);
  const big = pop(f, I, {damping: 11, stiffness: 170});
  const flash = prog(f, E - 24, E, EASE.in);

  // plano de detalhe: moto grande, câmera desce do guidão até o farol
  const mw = 1900;
  const mh = (mw * MOTO.h) / MOTO.w;
  const travel = prog(f, S, E, EASE.soft);
  const mx = 540 - mw * 0.64;
  const my = lerp(-mh * 0.05, -mh * 0.2, travel) + 200;
  const light = lerp(-30, 130, prog(f, S + 20, S + 110, EASE.inOut));
  const settleIn = settle(f, S, 70);

  return (
    <AbsoluteFill style={{clipPath: `circle(${r}px at ${DOT.x}px ${DOT.y}px)`, background: COLORS.navyDeep}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 1920, background: 'linear-gradient(90deg, rgba(0,96,160,0) 0%, rgba(0,96,160,0.4) 60%, rgba(0,96,160,0) 100%)'}} />
      <div style={{position: 'absolute', left: mx, top: my + lerp(120, 0, settleIn), width: mw, height: mh}}>
        <Img src={staticFile('flow/moto-recorte.png')} style={{width: '100%', height: '100%'}} />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            WebkitMaskImage: `url(${staticFile('flow/moto-recorte.png')})`,
            WebkitMaskSize: '100% 100%',
            background: `linear-gradient(115deg, rgba(190,225,255,0) ${light - 10}%, rgba(190,225,255,0.5) ${light}%, rgba(190,225,255,0) ${light + 10}%)`,
            mixBlendMode: 'screen',
          }}
        />
      </div>
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,20,63,0.85) 0%, rgba(0,20,63,0) 28%, rgba(0,20,63,0) 58%, rgba(0,20,63,0.92) 82%)'}} />

      <div style={{position: 'absolute', top: 290, left: 0, right: 0, textAlign: 'center', overflow: 'hidden', height: 70}}>
        <div style={{fontFamily: FONT, fontWeight: 700, fontSize: 46, letterSpacing: 10, color: '#BFE3FF', transform: `translateY(${(1 - kick) * 135}%)`}}>PARA CELEBRAR</div>
      </div>
      <div style={{position: 'absolute', top: 1180, left: 0, right: 0, textAlign: 'center', overflow: 'hidden', height: 150}}>
        <div style={{fontFamily: FONT, fontWeight: 800, fontSize: 122, lineHeight: '150px', letterSpacing: -5, color: '#FFFFFF', transform: `translateY(${(1 - l1) * 135}%)`}}>UMA SURPRESA</div>
      </div>
      {f >= I - 8 && (
        <div style={{position: 'absolute', top: 1320, left: 0, right: 0, textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 186, lineHeight: 1, letterSpacing: -9, color: '#FFFFFF', transform: `scale(${(1 - antic * 0.06) * (0.7 + 0.3 * big)})`, opacity: Math.min(1, big * 1.6)}}>
          INCRÍVEL<span style={{color: COLORS.red}}>!</span>
        </div>
      )}
      <AbsoluteFill style={{background: '#FFFFFF', opacity: flash}} />
    </AbsoluteFill>
  );
};
