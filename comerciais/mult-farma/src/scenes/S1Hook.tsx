import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {ASSETS, COLORS, FONT_DISPLAY} from '../config';
import {EASE, lerp, pop, prog, settle} from '../lib/motion';
import {AVATAR, SCREEN, SCREEN_BOX} from '../lib/geom';

/**
 * CENA 01 — "Precisou?" (tipografia cinética → marca → tela do celular)
 * 1) as letras de "Precisou" chegam desde o primeiro quadro, cada uma com
 *    trajetória e rotação próprias e assentamento com mola (follow-through);
 * 2) a palavra respira (antecipação) e o ponto do "?" se solta, cai com
 *    gravidade, achata no impacto e quica;
 * 3) o ponto se transforma na placa da marca (morph círculo → retângulo,
 *    vermelho → branco); a marca é revelada por máscara;
 * 4) a placa se expande até virar a tela do celular, ficando verde, enquanto
 *    o símbolo viaja até o lugar do avatar do WhatsApp (continuidade espacial).
 */
const WORD = 'Precisou';
const WORD_Y = 760;
const FS = 214;
const LETTER_FROM = [
  {x: -260, y: -420, r: -40},
  {x: 120, y: 520, r: 30},
  {x: -60, y: -500, r: 18},
  {x: 200, y: 460, r: -26},
  {x: -180, y: 380, r: 34},
  {x: 90, y: -460, r: -22},
  {x: 260, y: 400, r: 28},
  {x: -120, y: -380, r: -30},
];
const DOT0 = {x: 540 + 395, y: WORD_Y + 150}; // posição aproximada do ponto do "?"
const FLOOR = 1140;
const CARD = {w: 780, h: 300, r: 48};

export const S1Hook: React.FC = () => {
  const f = useCurrentFrame();

  // respiração/antecipação da palavra antes do ponto cair
  const breathe = prog(f, 54, 66, EASE.inOut) * (1 - prog(f, 66, 74, EASE.out));
  const wordExit = prog(f, 98, 124, EASE.in);

  // ponto do "?": solta, cai, quica
  const fall = prog(f, 70, 92, EASE.in);
  const bounce = pop(f, 92, {damping: 8, stiffness: 260});
  const squash = f >= 92 ? 1 + (1 - bounce) * 0.45 : 1;
  const dotX = lerp(DOT0.x, 540, prog(f, 70, 98, EASE.inOut));
  const dotY = f < 92 ? lerp(DOT0.y, FLOOR, fall) : FLOOR - Math.max(0, Math.sin(Math.min(1, (f - 92) / 16) * Math.PI)) * 70 * (1 - prog(f, 92, 108));

  // morph ponto → placa
  const grow = settle(f, 106, 150);
  const cw = lerp(46, CARD.w, grow);
  const ch = lerp(46, CARD.h, settle(f, 110, 140));
  const cr = lerp(23, CARD.r, grow);
  const toWhite = prog(f, 106, 122);
  const cardY = lerp(FLOOR, 960, settle(f, 118, 110));
  const wipe = prog(f, 128, 152, EASE.out);
  const symPop = pop(f, 124, {damping: 11, stiffness: 180});

  // placa → tela do celular
  const m = prog(f, 162, 198, EASE.inOut);
  const left = lerp(540 - cw / 2, SCREEN_BOX.left, m);
  const top = lerp(cardY - ch / 2, SCREEN_BOX.top, m);
  const width = lerp(cw, SCREEN.w, m);
  const height = lerp(ch, SCREEN.h, m);
  const radius = lerp(cr, SCREEN.r, m);
  const green = prog(f, 158, 180, EASE.inOut);
  const markOut = prog(f, 150, 162, EASE.in);
  // símbolo viaja até o avatar
  const travel = prog(f, 162, 196, EASE.inOut);
  const symX = lerp(540 - CARD.w / 2 + 40 + 75, AVATAR.x, travel);
  const symY = lerp(cardY, AVATAR.y, travel);
  const symS = lerp(1, 0.32, travel);

  const red = COLORS.red;
  const cardBg = f < 106 ? red : `rgb(${Math.round(lerp(227, 255, toWhite))},${Math.round(lerp(6, 255, toWhite))},${Math.round(lerp(19, 255, toWhite))})`;

  return (
    <AbsoluteFill style={{overflow: 'hidden', background: '#F6F8F6'}}>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 80% 55% at 50% 48%, #FFFFFF 0%, #F2F5F2 60%, #E4EBE5 100%)'}} />

      {/* palavra */}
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
          letterSpacing: -9,
          lineHeight: 1,
          color: COLORS.greenInk,
          transform: `scale(${1 + breathe * 0.025}, ${1 - breathe * 0.05})`,
          transformOrigin: '50% 100%',
        }}
      >
        {WORD.split('').map((ch, i) => {
          const st = i * 2 - 10; // já em movimento no primeiro quadro
          const p = settle(f, st, 150);
          const fr = LETTER_FROM[i];
          const ex = prog(f, 98 + i * 2, 120 + i * 2, EASE.in);
          return (
            <span
              key={i}
              style={{
                display: 'inline-block',
                transform: `translate(${fr.x * (1 - p)}px, ${fr.y * (1 - p) - ex * 700}px) rotate(${fr.r * (1 - p) + ex * -12}deg)`,
                opacity: Math.min(1, p * 2.2) * (1 - ex),
                filter: p < 0.85 || ex > 0.05 ? `blur(${(1 - p) * 10 + ex * 8}px)` : undefined,
              }}
            >
              {ch}
            </span>
          );
        })}
        {/* "?" — corpo fica, o ponto é um elemento separado que cai */}
        <span
          style={{
            display: 'inline-block',
            color: red,
            marginLeft: 6,
            transform: `scale(${pop(f, 10, {damping: 10, stiffness: 200})}) rotate(${(1 - pop(f, 10, {damping: 10, stiffness: 200})) * -40}deg) translateY(${wordExit * -700}px)`,
            transformOrigin: '50% 80%',
            opacity: 1 - wordExit,
            clipPath: f >= 70 ? 'inset(0 0 31% 0)' : undefined,
          }}
        >
          ?
        </span>
      </div>

      {/* sombra do ponto/placa no chão */}
      <div
        style={{
          position: 'absolute',
          left: 540 - 140,
          top: FLOOR + 30,
          width: 280,
          height: 30,
          borderRadius: '50%',
          background: 'radial-gradient(ellipse at center, rgba(10,46,26,0.28), rgba(10,46,26,0) 70%)',
          filter: 'blur(6px)',
          opacity: f >= 70 && f < 112 ? fall : 0,
        }}
      />

      {/* ponto → placa → tela */}
      {f >= 70 && (
        <div
          style={{
            position: 'absolute',
            left: f < 106 ? dotX - 23 * (2 - squash) : left,
            top: f < 106 ? dotY - 23 * squash * 2 + 23 : top,
            width: f < 106 ? 46 * (2 - squash) : width,
            height: f < 106 ? 46 * squash : height,
            borderRadius: f < 106 ? 23 : radius,
            background: green > 0 ? `linear-gradient(180deg, ${COLORS.waHeader}, ${COLORS.green})` : cardBg,
            boxShadow: f >= 106 ? `0 ${16 * (1 - m)}px ${40 * (1 - m)}px rgba(0,40,15,${0.16 * (1 - m)})` : undefined,
            overflow: 'hidden',
          }}
        >
          {green > 0 && green < 1 && <div style={{position: 'absolute', inset: 0, background: '#fff', opacity: 1 - green}} />}
          {/* marca */}
          {f >= 120 && (
            <div
              style={{
                position: 'absolute',
                left: 230,
                top: CARD.h / 2 - 72,
                width: 510,
                height: 144,
                clipPath: `inset(0 ${(1 - wipe) * 100}% 0 0)`,
                transform: `translateX(${(1 - wipe) * -24}px)`,
                opacity: 1 - markOut,
              }}
            >
              <Img src={staticFile(ASSETS.logo)} style={{width: '100%', height: '100%', objectFit: 'contain'}} />
            </div>
          )}
        </div>
      )}

      {/* símbolo (fora da placa para poder viajar até o avatar) */}
      {f >= 124 && (
        <div
          style={{
            position: 'absolute',
            left: symX - 75,
            top: symY - 85,
            width: 150,
            height: 170,
            transform: `scale(${symPop * symS}) rotate(${(1 - symPop) * -30}deg)`,
            opacity: 1 - prog(f, 192, 200),
          }}
        >
          {travel > 0 && (
            <div style={{position: 'absolute', inset: -40, borderRadius: '50%', background: '#fff', opacity: travel, transform: `scale(${travel})`}} />
          )}
          <Img src={staticFile(ASSETS.symbol)} style={{position: 'relative', width: '100%', height: '100%', objectFit: 'contain'}} />
        </div>
      )}
    </AbsoluteFill>
  );
};
