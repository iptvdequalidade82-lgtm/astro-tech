import React from 'react';
import {AbsoluteFill, Easing, Img, staticFile, useCurrentFrame} from 'remotion';
import {C} from './config';
import {EASE, clamp01, lerp, prog} from './lib/motion';
import {css} from './texto';

const GRAV = Easing.bezier(0.5, 0, 0.95, 0.6);
const SOBE = Easing.bezier(0.6, 0, 0.2, 1);
export const DESCE = 13;
export const SUBIDA = 24;

/** Quanto a porta já desceu (0 = recolhida, 1 = no chão). `desce` = quadro em que a barra bate no chão. */
export const posPorta = (f: number, bate: number, abre: number, topo = 0) => {
  if (f < abre) {
    const p = prog(f, bate - DESCE, bate, GRAV);
    const t = f - bate;
    const quique = t > 0 && t < 26 ? Math.abs(Math.sin(t * 0.36)) * 0.022 * Math.exp(-t / 7) : 0;
    return lerp(topo, 1, p) - quique;
  }
  return 1 - prog(f, abre, abre + SUBIDA, SOBE);
};

/** Porta de aço de enrolar em tela cheia; children = letreiro pintado (fica sob o relevo das lâminas). */
export const Porta: React.FC<{pos: number; vel?: number; children?: React.ReactNode}> = ({pos, vel = 0, children}) => {
  if (pos <= 0.001) return null;
  const y = (pos - 1) * 2000;
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', left: 0, right: 0, top: pos * 2000 - 80, height: 190, background: 'linear-gradient(180deg, rgba(30,0,4,0.65), rgba(30,0,4,0))', opacity: pos < 0.99 ? 1 : 0}} />
      <div style={{position: 'absolute', left: -50, top: -80, width: 1180, height: 2000, transform: `translateY(${y}px)`, filter: vel > 0.5 ? `blur(${Math.min(7, vel)}px)` : undefined}}>
        <div style={{position: 'absolute', inset: 0, background: `linear-gradient(180deg, ${C.red} 0%, #EA151E 45%, ${C.red} 100%)`}} />
        <div style={{position: 'absolute', left: 50, top: 80, width: 1080, height: 1920}}>{children}</div>
        <Img src={staticFile('img/porta-relevo.png')} style={{position: 'absolute', inset: 0, width: 1180, height: 2000}} />
        <Img src={staticFile('img/porta-barra.png')} style={{position: 'absolute', left: 0, bottom: 0, width: 1180, height: 92}} />
      </div>
    </AbsoluteFill>
  );
};

/** Poeira e faíscas claras no ponto em que a porta bate no chão. */
export const Poeira: React.FC<{a: number}> = ({a}) => {
  const f = useCurrentFrame();
  const t = f - a;
  if (t < 0 || t > 40) return null;
  const k = 1 - Math.exp(-t / 9);
  return (
    <AbsoluteFill style={{opacity: 0.75 * (1 - clamp01(t / 40))}}>
      {[...Array(14)].map((_, i) => {
        const lado = i % 2 ? 1 : -1;
        const x = 540 + lado * (60 + i * 38) + lado * k * 120;
        const r = 70 + (i % 5) * 26 + k * 110;
        return <div key={i} style={{position: 'absolute', left: x - r, top: 1890 - r - k * (60 + (i % 4) * 55), width: r * 2, height: r * 2, borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,236,214,0.5), rgba(255,236,214,0) 68%)'}} />;
      })}
    </AbsoluteFill>
  );
};

/** Palavra pintada na porta (tinta: sem sombra solta, acompanha as lâminas). */
export const Tinta: React.FC<{txt: string; y: number; size: number; cor?: string; a?: number; rot?: number}> = ({txt, y, size, cor = C.white, a, rot = -5}) => {
  const f = useCurrentFrame();
  const p = a === undefined ? 1 : prog(f, a, a + 8, EASE.snap);
  if (a !== undefined && f < a) return null;
  return (
    <div style={{...css('m900i'), position: 'absolute', left: -200, width: 1480, top: y - size * 0.6, textAlign: 'center', fontSize: size, lineHeight: `${size * 1.2}px`, letterSpacing: '-0.045em', color: cor, whiteSpace: 'nowrap', transform: `rotate(${rot}deg) scale(${lerp(1.7, 1, p)})`, opacity: Math.min(1, p * 2), textShadow: `0 ${size * 0.045}px 0 ${C.redDeep}`}}>{txt}</div>
  );
};
