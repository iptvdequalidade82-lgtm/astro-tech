import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {ASSETS, COLORS, FONT_DISPLAY} from '../config';
import {EASE, lerp, pop, prog, settle} from '../lib/motion';
import {AVATAR, SCREEN, SCREEN_BOX} from '../lib/geom';

/**
 * CENA 01 — "Precisou?" → símbolo → tela do celular. Fundo branco sólido.
 * 1) letras monumentais chegam desde o primeiro quadro, cada uma com trajetória própria;
 * 2) o ponto vermelho do "?" se solta, cai, quica e salta até virar a cabeça do
 *    símbolo da Mult Farma (vermelho → verde) — o símbolo se revela a partir dele;
 * 3) a marca desliza para fora de trás do símbolo (oclusão), sem placa;
 * 4) o verde da tela do celular nasce do símbolo e se expande até o formato do aparelho;
 *    a marca recolhe e o símbolo vira o avatar do WhatsApp.
 */
const WORD = 'Precisou';
const WORD_Y = 700;
const FS = 230;
const FROM = [
  {x: -260, y: -420, r: -40},
  {x: 120, y: 520, r: 30},
  {x: -60, y: -500, r: 18},
  {x: 200, y: 460, r: -26},
  {x: -180, y: 380, r: 34},
  {x: 90, y: -460, r: -22},
  {x: 260, y: 400, r: 28},
  {x: -120, y: -380, r: -30},
];
const DOT0 = {x: 540 + 415, y: WORD_Y + 165};
const FLOOR = 1150;
// lockup final: símbolo + marca, centrado
const SYM = {w: 230, h: 260};
const LOCK = {left: 540 - 400, cy: 990};
const HEAD = {x: LOCK.left + SYM.w * 0.343, y: LOCK.cy - SYM.h / 2 + SYM.h * 0.149, r: SYM.w * 0.166};
const SYM_C = {x: LOCK.left + SYM.w / 2, y: LOCK.cy};

export const S1Hook: React.FC = () => {
  const f = useCurrentFrame();

  const breathe = prog(f, 52, 64, EASE.inOut) * (1 - prog(f, 64, 72, EASE.out));
  const qPop = pop(f, 10, {damping: 10, stiffness: 200});

  // ponto: cai, quica, salta para a cabeça do símbolo
  const fall = prog(f, 68, 88, EASE.in);
  const b1 = f >= 88 ? Math.sin(Math.min(1, (f - 88) / 12) * Math.PI) * 60 : 0;
  const squash = f >= 88 && f < 94 ? 1 + (1 - (f - 88) / 6) * 0.45 : 1;
  const jump = prog(f, 100, 122, EASE.inOut);
  const arc = Math.sin(jump * Math.PI) * 260;
  const dx = f < 100 ? lerp(DOT0.x, 560, prog(f, 68, 98, EASE.inOut)) : lerp(560, HEAD.x, jump);
  const dy = f < 88 ? lerp(DOT0.y, FLOOR, fall) : f < 100 ? FLOOR - b1 : lerp(FLOOR, HEAD.y, jump) - arc;
  const dr = lerp(24, HEAD.r, jump);
  const dotCol = jump > 0 ? `rgb(${Math.round(lerp(227, 0, jump))},${Math.round(lerp(6, 132, jump))},${Math.round(lerp(19, 61, jump))})` : COLORS.red;

  // palavra sai quando o ponto salta
  const wordOut = (i: number) => prog(f, 96 + i * 2, 118 + i * 2, EASE.in);

  // símbolo se revela a partir da cabeça
  const reveal = prog(f, 120, 146, EASE.out);
  const markIn = prog(f, 132, 158, EASE.out);
  const markOut = prog(f, 158, 172, EASE.in);

  // verde nasce do símbolo → tela
  const g = prog(f, 160, 198, EASE.inOut);
  const gR = lerp(0, 1700, g);
  // símbolo → avatar
  const travel = prog(f, 166, 198, EASE.inOut);
  const sx = lerp(SYM_C.x, AVATAR.x, travel);
  const sy = lerp(SYM_C.y, AVATAR.y, travel);
  const ss = lerp(1, (AVATAR.d * 0.72) / SYM.h, travel);
  const disc = prog(f, 170, 196, EASE.out);

  return (
    <AbsoluteFill style={{overflow: 'hidden', background: '#FFFFFF'}}>
      {/* palavra monumental */}
      <div
        style={{
          position: 'absolute',
          top: WORD_Y,
          width: '100%',
          display: 'flex',
          justifyContent: 'center',
          fontFamily: FONT_DISPLAY,
          fontWeight: 800,
          fontSize: FS,
          letterSpacing: -10,
          lineHeight: 1,
          color: COLORS.greenInk,
          transform: `scale(${1 + breathe * 0.025}, ${1 - breathe * 0.05})`,
          transformOrigin: '50% 100%',
        }}
      >
        {WORD.split('').map((ch, i) => {
          const p = settle(f, i * 2 - 10, 150);
          const fr = FROM[i];
          const ex = wordOut(i);
          return (
            <span
              key={i}
              style={{
                display: 'inline-block',
                transform: `translate(${fr.x * (1 - p)}px, ${fr.y * (1 - p) - ex * 760}px) rotate(${fr.r * (1 - p) - ex * 10}deg)`,
                opacity: Math.min(1, p * 2.2) * (1 - ex),
                filter: p < 0.85 || ex > 0.05 ? `blur(${(1 - p) * 10 + ex * 8}px)` : undefined,
              }}
            >
              {ch}
            </span>
          );
        })}
        <span
          style={{
            display: 'inline-block',
            color: COLORS.red,
            marginLeft: 6,
            transform: `scale(${qPop}) rotate(${(1 - qPop) * -40}deg) translateY(${wordOut(8) * -760}px)`,
            transformOrigin: '50% 80%',
            opacity: 1 - wordOut(8),
            clipPath: f >= 68 ? 'inset(0 0 31% 0)' : undefined,
          }}
        >
          ?
        </span>
      </div>

      {/* verde da tela nascendo do símbolo (recortado no formato do aparelho) */}
      {g > 0 && (
        <div
          style={{
            position: 'absolute',
            left: SCREEN_BOX.left,
            top: SCREEN_BOX.top,
            width: SCREEN.w,
            height: SCREEN.h,
            borderRadius: SCREEN.r,
            background: COLORS.green,
            clipPath: `circle(${gR}px at ${SYM_C.x - SCREEN_BOX.left}px ${SYM_C.y - SCREEN_BOX.top}px)`,
          }}
        />
      )}

      {/* marca: desliza para fora de trás do símbolo */}
      {f >= 128 && (
        <div
          style={{
            position: 'absolute',
            left: LOCK.left + SYM.w - 10,
            top: LOCK.cy - 82,
            width: 570,
            height: 164,
            clipPath: `inset(0 0 0 0)`,
            overflow: 'hidden',
            opacity: 1 - markOut,
          }}
        >
          <div style={{width: '100%', height: '100%', transform: `translateX(${lerp(-560, 0, markIn) + markOut * -560}px)`}}>
            <Img src={staticFile(ASSETS.logo)} style={{width: '100%', height: '100%', objectFit: 'contain'}} />
          </div>
        </div>
      )}

      {/* símbolo: revelado em círculo a partir da cabeça; depois vira o avatar */}
      {f >= 118 && (
        <div
          style={{
            position: 'absolute',
            left: sx - SYM.w / 2,
            top: sy - SYM.h / 2,
            width: SYM.w,
            height: SYM.h,
            transform: `scale(${ss})`,
            opacity: 1 - prog(f, 196, 202),
          }}
        >
          <div style={{position: 'absolute', left: -SYM.w * 0.2, top: -SYM.h * 0.12, width: SYM.w * 1.4, height: SYM.w * 1.4, borderRadius: '50%', background: '#fff', transform: `scale(${disc})`}} />
          <div style={{position: 'absolute', inset: 0, clipPath: `circle(${reveal * 140}% at ${34.3}% ${14.9}%)`}}>
            <Img src={staticFile(ASSETS.symbol)} style={{width: '100%', height: '100%', objectFit: 'contain'}} />
          </div>
        </div>
      )}

      {/* ponto vermelho → cabeça verde */}
      {f >= 68 && f < 124 && (
        <div
          style={{
            position: 'absolute',
            left: dx - dr * (2 - squash),
            top: dy - dr * squash * 2 + dr,
            width: dr * 2 * (2 - squash),
            height: dr * 2 * squash,
            borderRadius: '50%',
            background: dotCol,
          }}
        />
      )}
      {/* sombra do ponto */}
      <div
        style={{
          position: 'absolute',
          left: 560 - 90,
          top: FLOOR + 30,
          width: 180,
          height: 24,
          borderRadius: '50%',
          background: 'radial-gradient(ellipse at center, rgba(10,46,26,0.25), rgba(10,46,26,0) 70%)',
          filter: 'blur(5px)',
          opacity: f >= 68 && f < 112 ? fall * (1 - jump) : 0,
        }}
      />
    </AbsoluteFill>
  );
};
