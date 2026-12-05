import React from 'react';
import {C, FONT} from '../config';
import {clamp01, EASE, lerp, pop, prog} from '../lib/motion';

/**
 * Tipografia volumétrica: cada letra é uma pilha de fatias em translateZ (extrusão real),
 * com contorno grosso, face com gradiente e brilho. Como as fatias estão em 3D de verdade
 * (preserve-3d), girar o grupo mostra a lateral das letras com paralaxe.
 */
export type Face = 'white' | 'yellow' | 'red';
const FACES: Record<Face, {fill: string; side: string; deep: string; line: string}> = {
  white: {fill: 'linear-gradient(180deg,#FFFFFF 0%,#FFFFFF 48%,#FFE8D2 100%)', side: '#8E0A14', deep: '#3E0208', line: C.maroon},
  yellow: {fill: 'linear-gradient(180deg,#FFF7A8 0%,#FFE03A 42%,#FFB800 100%)', side: '#8E0A14', deep: '#3E0208', line: C.maroon},
  red: {fill: 'linear-gradient(180deg,#FF4A4A 0%,#E0101A 55%,#B00812 100%)', side: '#5A0710', deep: '#2A0104', line: '#FFFFFF'},
};

export const Type3D: React.FC<{
  text: string;
  size: number;
  face?: Face;
  f: number;
  start: number;
  stagger?: number;
  depth?: number;
  rx?: number;
  ry?: number;
  rz?: number;
  letterSpacing?: number;
  exit?: number; // frame de saída (letras sobem e somem)
  style?: React.CSSProperties;
  weight?: number;
}> = ({text, size, face = 'white', f, start, stagger = 2.2, depth, rx = 0, ry = 0, rz = 0, letterSpacing = 0, exit, style, weight = 800}) => {
  const P = FACES[face];
  const D = depth ?? size * 0.13;
  const N = 10;
  const line = Math.max(4, size * 0.075);
  const chars = Array.from(text);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, display: 'flex', justifyContent: 'center', perspective: 1400, ...style}}>
      <div style={{display: 'flex', transformStyle: 'preserve-3d', transform: `rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg)`}}>
        {chars.map((ch, i) => {
          const st = start + i * stagger;
          const p = pop(f, st, {damping: 11, stiffness: 190, mass: 0.8});
          const a = prog(f, st, st + 8);
          const ex = exit !== undefined ? prog(f, exit + i * 1.2, exit + 16 + i * 1.2, EASE.in) : 0;
          if (f < st - 1) return <span key={i} style={{fontFamily: FONT.display, fontWeight: weight, fontSize: size, lineHeight: 1, letterSpacing, opacity: 0, padding: `0 ${line * 0.45}px`}}>{ch === ' ' ? ' ' : ch}</span>;
          const tf = `translate3d(0, ${lerp(size * 0.55, 0, clamp01(p)) - ex * size * 2.2}px, ${lerp(-420, 0, clamp01(p))}px) rotateX(${(1 - p) * -95 + ex * 40}deg) scale(${0.4 + 0.6 * p})`;
          const base: React.CSSProperties = {fontFamily: FONT.display, fontWeight: weight, fontSize: size, lineHeight: 1, letterSpacing, whiteSpace: 'pre'};
          const glyph = ch === ' ' ? ' ' : ch;
          return (
            <span key={i} style={{position: 'relative', display: 'inline-block', transformStyle: 'preserve-3d', transform: tf, opacity: a * (1 - ex), padding: `0 ${line * 0.45}px`}}>
              {/* sombra projetada */}
              <span style={{...base, position: 'absolute', inset: 0, padding: 'inherit', color: 'rgba(40,0,4,0.55)', WebkitTextStroke: `${line * 2}px rgba(40,0,4,0.55)`, transform: `translate3d(${size * 0.05}px, ${size * 0.1}px, ${-D - 2}px)`, filter: `blur(${size * 0.05}px)`}}>{glyph}</span>
              {/* fatias da extrusão */}
              {Array.from({length: N}).map((_, k) => {
                const z = -D * ((k + 1) / N);
                const col = k > N * 0.6 ? P.deep : P.side;
                return (
                  <span key={k} style={{...base, position: 'absolute', inset: 0, padding: 'inherit', color: col, WebkitTextStroke: `${line * 2}px ${col}`, transform: `translateZ(${z}px)`}}>
                    {glyph}
                  </span>
                );
              })}
              {/* contorno */}
              <span style={{...base, position: 'absolute', inset: 0, padding: 'inherit', color: P.line, WebkitTextStroke: `${line * 2}px ${P.line}`}}>{glyph}</span>
              {/* face */}
              <span style={{...base, position: 'relative', display: 'inline-block', backgroundImage: P.fill, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent', transform: 'translateZ(0.5px)'}}>{glyph}</span>
              {/* brilho especular */}
              <span style={{...base, position: 'absolute', inset: 0, padding: 'inherit', backgroundImage: 'linear-gradient(180deg, rgba(255,255,255,0.75) 0%, rgba(255,255,255,0) 38%)', WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent', transform: 'translateZ(1px)', mixBlendMode: 'screen'}}>{glyph}</span>
            </span>
          );
        })}
      </div>
    </div>
  );
};
