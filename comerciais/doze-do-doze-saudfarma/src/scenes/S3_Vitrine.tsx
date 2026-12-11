import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, N0, PERFUME, PRODUTOS, s, SANS, W} from '../config';
import {EASE, lerp, pop, prog, settle} from '../lib/motion';
import {Card, Txt, WineBg} from '../components/Kit';

/**
 * CENA 3 — "um único dia de ofertas na perfumaria. Tá de olho naquele perfume ou ainda falta escolher um presente?"
 * Leque de fotos reais da loja. No "Tá de olho" o foco corre para o perfume (os outros desfocam).
 * No "ou ainda falta escolher um presente" uma fita de cetim embrulha a foto e o laço fecha no "presente".
 */

const CW = 400;
const CH = 533;
const PIVOT = {x: 540, y: 2270};
const R = 1100;
// ordem no leque: perfume no centro
const LEQUE = [PRODUTOS[0], PRODUTOS[1], PRODUTOS[2], PERFUME, PRODUTOS[3], PRODUTOS[4], PRODUTOS[5]];
const CENTRO = 3;

const SATIN_V = 'linear-gradient(90deg, #6E0718 0%, #C8102E 22%, #F0566C 46%, #D81B3A 58%, #8E0B20 100%)';
const SATIN_H = 'linear-gradient(180deg, #6E0718 0%, #C8102E 22%, #F0566C 46%, #D81B3A 58%, #8E0B20 100%)';

const Laco: React.FC<{k: number}> = ({k}) => (
  <svg width="420" height="300" viewBox="-210 -150 420 300" style={{overflow: 'visible'}}>
    <defs>
      <linearGradient id="lA" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#F0566C" />
        <stop offset="0.45" stopColor="#C8102E" />
        <stop offset="1" stopColor="#6E0718" />
      </linearGradient>
      <linearGradient id="lB" x1="1" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#F0566C" />
        <stop offset="0.45" stopColor="#C8102E" />
        <stop offset="1" stopColor="#6E0718" />
      </linearGradient>
    </defs>
    {/* pontas */}
    <g style={{transform: `scale(${k})`, transformOrigin: '0px 0px'}}>
      <path d="M-14 10 L-90 140 L-60 128 L-44 150 L6 18 Z" fill="#9E0C25" />
      <path d="M14 10 L92 136 L62 126 L48 150 L-6 18 Z" fill="#B30F2B" />
      {/* alças */}
      <path d="M-8 -4 C-60 -110 -200 -120 -190 -30 C-182 40 -80 30 -8 6 Z" fill="url(#lA)" />
      <path d="M8 -4 C60 -110 200 -120 190 -30 C182 40 80 30 8 6 Z" fill="url(#lB)" />
      {/* dobra interna das alças */}
      <path d="M-20 -2 C-70 -60 -150 -70 -160 -34" stroke="#6E0718" strokeWidth="6" fill="none" opacity="0.45" strokeLinecap="round" />
      <path d="M20 -2 C70 -60 150 -70 160 -34" stroke="#6E0718" strokeWidth="6" fill="none" opacity="0.45" strokeLinecap="round" />
      {/* nó */}
      <rect x="-30" y="-34" width="60" height="62" rx="20" fill="#B30F2B" />
      <rect x="-22" y="-28" width="20" height="50" rx="10" fill="#F0566C" opacity="0.55" />
    </g>
  </svg>
);

export const S3_Vitrine: React.FC<{f: number}> = ({f}) => {
  const tU = W('unico');
  const tTa = W('Ta');
  const tPerf = W('perfume');
  const tOu = s(N0 + 10.0);
  const tEsc = s(N0 + 10.76);
  const tPres = W('presente');

  const focus = prog(f, tTa - 6, tTa + 26, EASE.inOut); // rack focus para o perfume
  const wrapV = prog(f, tOu + 4, tOu + 26, EASE.inOut);
  const wrapH = prog(f, tOu + 16, tOu + 40, EASE.inOut);
  const bow = f >= tPres - 6 ? pop(f, tPres - 6, {damping: 9, stiffness: 230}) : 0;
  const lift = f >= tPres - 6 ? Math.sin(Math.min(1, (f - tPres + 6) / 14) * Math.PI) * 18 : 0;

  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <WineBg f={f} />

      {/* leque de fotos */}
      {LEQUE.map((src, i) => {
        const a = (i - CENTRO) * 7;
        const ar = (a * Math.PI) / 180;
        const st = settle(f, tU + 8 + Math.abs(i - CENTRO) * 5, 140);
        const fx = PIVOT.x + R * Math.sin(ar);
        const fy = PIVOT.y - R * Math.cos(ar);
        const drift = Math.sin((f + i * 40) / 70) * 6;
        let x = fx;
        let y = lerp(fy + 1100, fy, st) + drift;
        let rot = lerp(a * 0.2, a, st);
        let sc = 1;
        let blur = 0;
        let op = 1;
        let z = 10 - Math.abs(i - CENTRO);
        if (i === CENTRO) {
          x = lerp(fx, 540, focus);
          y = lerp(y, 1170, focus) - lift;
          rot = lerp(rot, -2, focus);
          sc = lerp(1, 1.45, focus);
          z = 50;
        } else {
          const away = Math.sign(i - CENTRO);
          x = lerp(fx, fx + away * 260, focus);
          y = lerp(y, fy + 120, focus);
          rot = lerp(rot, a * 1.6, focus);
          sc = lerp(1, 0.9, focus);
          blur = focus * 14;
          op = lerp(1, 0.55, focus);
        }
        return (
          <div key={src} style={{position: 'absolute', left: x - CW / 2, top: y - CH / 2, width: CW, height: CH, transform: `rotate(${rot}deg) scale(${sc})`, zIndex: z, opacity: op}}>
            <Card src={src} w={CW} h={CH} style={{left: 0, top: 0}} blur={blur} />
            {i === CENTRO && (
              <div style={{position: 'absolute', inset: 0, borderRadius: 30, overflow: 'hidden'}}>
                {/* fita vertical */}
                <div style={{position: 'absolute', left: CW * 0.62 - 22, top: 0, width: 44, height: CH * wrapV, background: SATIN_V, boxShadow: '0 0 10px rgba(0,0,0,0.35)'}} />
                {/* fita horizontal */}
                <div style={{position: 'absolute', left: 0, top: CH * 0.3 - 22, width: CW * wrapH, height: 44, background: SATIN_H, boxShadow: '0 0 10px rgba(0,0,0,0.35)'}} />
              </div>
            )}
            {i === CENTRO && bow > 0 && (
              <div style={{position: 'absolute', left: CW * 0.62 - 210 * 0.55, top: CH * 0.3 - 150 * 0.55, width: 420 * 0.55, height: 300 * 0.55}}>
                <div style={{transform: 'scale(0.55)', transformOrigin: '0 0', filter: 'drop-shadow(0 8px 10px rgba(0,0,0,0.4))'}}>
                  <Laco k={bow} />
                </div>
              </div>
            )}
          </div>
        );
      })}

      {/* textos */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 230}}>
        <Txt f={f} at={tU - 4} out={tTa - 24} size={118} weight={900}>
          Um único dia
        </Txt>
        <div style={{height: 14}} />
        <Txt f={f} at={W('ofertas') - 6} out={tTa - 22} size={118} weight={900}>
          de ofertas
        </Txt>
        <div style={{height: 14}} />
        <Txt f={f} at={W('perfumaria') - 6} out={tTa - 20} size={118} italic weight={700} color={C.goldLight}>
          na perfumaria
        </Txt>
      </div>

      <div style={{position: 'absolute', left: 0, right: 0, top: 250}}>
        <Txt f={f} at={tTa - 4} out={tOu - 20} size={62} font="sans" weight={700} track={0.22} color={C.gold}>
          TÁ DE OLHO
        </Txt>
        <div style={{height: 20}} />
        <Txt f={f} at={tPerf - 8} out={tOu - 18} size={112} italic weight={800}>
          naquele perfume?
        </Txt>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 250}}>
        <Txt f={f} at={tOu - 2} size={62} font="sans" weight={700} track={0.22} color={C.gold}>
          OU AINDA FALTA
        </Txt>
        <div style={{height: 20}} />
        <Txt f={f} at={tEsc - 8} size={104} italic weight={800}>
          escolher um presente?
        </Txt>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 10, fontFamily: SANS}} />
    </AbsoluteFill>
  );
};
