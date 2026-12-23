import React from 'react';
import {useCurrentFrame} from 'remotion';
import {anim, keys} from '../lib/motion';
import {COR, FONTE} from '../config';

/** `f` = frame em que a palavra é dita. */
export type Palavra = {t: string; f: number; cor?: string; escala?: number; /** frame em que a palavra, já na tela, dá um pulso */ pulsa?: number};

/** Texto da narração, uma lista de palavras por linha, cada uma entrando quando é dita. Coordenadas de tela. */
export const Frase: React.FC<{
  linhas: Palavra[][];
  y: number;
  tamanho?: number;
  cor?: string;
  /** frame em que a frase sai */
  sai?: number;
  x?: number;
  alinhar?: 'left' | 'center' | 'right';
}> = ({linhas, y, tamanho = 120, cor = COR.preto, sai, x = 70, alinhar = 'center'}) => {
  const f = useCurrentFrame();
  const s = sai === undefined ? 0 : anim(f, {from: 0, to: 1, start: sai - 6, frames: 6, ease: 'accelExit'});
  if (s >= 1) return null;
  return (
    <div style={{position: 'absolute', left: x, right: x, top: y - s * 60, opacity: 1 - s, fontSize: tamanho, fontFamily: FONTE, fontWeight: 900, letterSpacing: '-0.035em', lineHeight: 1.02}}>
      {linhas.map((l, i) => (
        <div key={i} style={{display: 'flex', justifyContent: alinhar === 'center' ? 'center' : alinhar === 'right' ? 'flex-end' : 'flex-start', alignItems: 'baseline', gap: tamanho * 0.23 * (l.reduce((s, p) => s + (p.escala ?? 1), 0) / l.length)}}>
          {l.map((p, j) => {
            // Palavra-chave (cor ou escala própria) cai de cima e carimba; as outras sobem para o lugar.
            const chave = p.cor !== undefined || (p.escala ?? 1) > 1.1;
            const de = p.f - (chave ? 2 : 3);
            const y = chave
              ? anim(f, {from: -0.12, to: 0, start: de, frames: 6, ease: 'glide'})
              : anim(f, {from: 0.38, to: 0, start: de, frames: 9});
            const escala = chave
              ? keys(f, [[de, 1.1], [de + 4, 0.97, 'whip'], [de + 11, 1, 'softLand']])
              : anim(f, {from: 0.86, to: 1, start: de, frames: 9});
            const giro = chave ? 0 : anim(f, {from: j % 2 ? -4 : 4, to: 0, start: de, frames: 9});
            return (
              <span
                key={j}
                style={{
                  display: 'inline-block', whiteSpace: 'pre', fontSize: tamanho * (p.escala ?? 1), color: p.cor ?? cor,
                  letterSpacing: (p.escala ?? 1) > 1.1 ? '-0.045em' : undefined,
                  opacity: f < de ? 0 : 1, transformOrigin: '50% 80%',
                  transform: `translateY(${y}em) rotate(${giro}deg) scale(${escala * (p.pulsa === undefined ? 1 : keys(f, [[p.pulsa - 2, 1], [p.pulsa + 1, 1.05, 'glide'], [p.pulsa + 9, 1, 'softLand']]))})`,
                }}
              >
                {p.t}
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
};
