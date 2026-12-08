import React from 'react';
import {C, shadowFor, TYPE} from '../config';
import {EASE, prog} from '../lib/motion';

/**
 * Título de varejo: Archivo condensada black, caixa-alta, revelada por máscara palavra a palavra
 * (sobe de dentro da linha). Volume só com sombra dura curta — limpo, sem contorno de desenho animado.
 * (Mantém o nome/props antigos; rx/ry/depth são ignorados.)
 */
export type Face = 'white' | 'yellow' | 'red';
const COLOR: Record<Face, string> = {white: '#FFFFFF', yellow: C.yellow, red: C.red};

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
  exit?: number;
  style?: React.CSSProperties;
  weight?: number;
  /** cor da sombra dura (padrão: bordô; texto vermelho sobre amarelo pede bordô também) */
  shadow?: string;
}> = ({text, size, face = 'white', f, start, stagger = 2.2, letterSpacing, exit, style, weight = 900, shadow}) => {
  const words = text.split(' ');
  const gap = stagger * 2.2;
  return (
    <div style={{position: 'absolute', left: 0, right: 0, display: 'flex', justifyContent: 'center', ...style}}>
      <div style={{display: 'flex', gap: size * 0.2, padding: `${size * 0.06}px ${size * 0.1}px ${size * 0.2}px`, overflow: 'hidden'}}>
        {words.map((w, i) => {
          const st = start + i * gap;
          const p = prog(f, st, st + 15, EASE.out);
          const ex = exit !== undefined ? prog(f, exit + i * 2, exit + 12 + i * 2, EASE.in) : 0;
          return (
            <span
              key={i}
              style={{
                ...TYPE.head,
                fontWeight: weight,
                display: 'inline-block',
                fontSize: size,
                lineHeight: 0.95,
                letterSpacing: letterSpacing ?? size * 0.005,
                color: COLOR[face],
                whiteSpace: 'pre',
                textShadow: shadowFor(size, shadow ?? (face === 'red' ? '#FFFFFF' : '#7A0510')),
                // desloca o bastante para que acentos e sombra fiquem fora da máscara,
                // e some de vez antes de entrar / depois de sair (sem "listrinha" na borda da máscara)
                transform: `translateY(${(1 - p) * 170 - ex * 170}%)`,
                visibility: p <= 0.001 || ex >= 0.999 ? 'hidden' : 'visible',
              }}
            >
              {w}
            </span>
          );
        })}
      </div>
    </div>
  );
};
