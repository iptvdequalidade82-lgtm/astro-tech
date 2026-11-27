import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {COLORS, FONT_DISPLAY} from '../config';
import {EASE, lerp, pop, prog, settle} from '../lib/motion';

/**
 * CENA 05 — Confirmação.
 * O pino do mapa (visto de cima) vira o ponto verde; o miolo branco
 * se estica e desenha o check; o ponto sobe e abre espaço para a frase.
 * Fecha com um card verde que sobe e vira o fundo da assinatura.
 */
const PIN_D = 600; // diâmetro do pino visto de cima no último frame da cena 4

export const S5Confirm: React.FC = () => {
  const f = useCurrentFrame();

  const reveal = prog(f, 2, 30, EASE.inOut);
  const dotP = settle(f, 4, 140);
  const dotPop = pop(f, 18, {damping: 10, stiffness: 160});
  const d = lerp(PIN_D, 300, dotP) * (0.92 + 0.08 * dotPop);
  const inner = 1 - prog(f, 10, 26, EASE.in);
  const check = prog(f, 28, 50, EASE.out);
  const lift = prog(f, 62, 96, EASE.inOut);
  const cy = lerp(960, 700, lift);

  const ripples = [30, 42, 54];

  const words = [
    {t: 'Seu cuidado,', at: 88, c: COLORS.greenInk},
    {t: 'onde você', at: 100, c: COLORS.greenInk},
    {t: 'estiver.', at: 110, c: COLORS.green},
  ];

  const card = prog(f, 160, 184, EASE.inOut);
  const cardR = lerp(90, 0, prog(f, 172, 186));

  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      {/* fundo claro abre em círculo a partir do pino */}
      <AbsoluteFill
        style={{
          background: 'radial-gradient(ellipse 80% 60% at 50% 45%, #FFFFFF 0%, #F1F5F1 65%, #E2EAE3 100%)',
          clipPath: `circle(${lerp(PIN_D / 2, 1400, reveal)}px at 540px 960px)`,
        }}
      />

      {ripples.map((r, i) => {
        const p = prog(f, r, r + 46, EASE.out);
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: 540 - 150,
              top: cy - 150,
              width: 300,
              height: 300,
              borderRadius: '50%',
              border: `${lerp(14, 2, p)}px solid ${COLORS.green}`,
              transform: `scale(${lerp(1, 2.4 + i * 0.3, p)})`,
              opacity: (f >= r ? 1 : 0) * (1 - p) * 0.5,
            }}
          />
        );
      })}

      {/* ponto verde → check */}
      <div
        style={{
          position: 'absolute',
          left: 540 - d / 2,
          top: cy - d / 2,
          width: d,
          height: d,
          borderRadius: '50%',
          background: `radial-gradient(circle at 35% 30%, #2BC46A, #12B04F 55%, ${COLORS.green})`,
          boxShadow: `0 ${30 * dotP}px ${60 * dotP}px rgba(0,110,45,0.35)`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <div
          style={{
            position: 'absolute',
            width: d * 0.4 * inner,
            height: d * 0.4 * inner,
            borderRadius: '50%',
            background: '#fff',
          }}
        />
        <svg width={d * 0.56} height={d * 0.56} viewBox="0 0 100 100">
          <path
            d="M24 52 L43 70 L77 33"
            stroke="#fff"
            strokeWidth={10}
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
            pathLength={1}
            strokeDasharray={1}
            strokeDashoffset={1 - check}
          />
        </svg>
      </div>

      {/* frase */}
      <div style={{position: 'absolute', top: 930, left: 0, right: 0, textAlign: 'center'}}>
        {words.map((w, i) => {
          const p = prog(f, w.at, w.at + 28, EASE.snap);
          return (
            <div key={i} style={{overflow: 'hidden', height: 122}}>
              <div
                style={{
                  fontFamily: FONT_DISPLAY,
                  fontWeight: 900,
                  fontSize: 108,
                  letterSpacing: -4,
                  lineHeight: '122px',
                  color: w.c,
                  transform: `translateY(${(1 - p) * 105}%)`,
                }}
              >
                {w.t}
              </div>
            </div>
          );
        })}
      </div>

      {/* card verde sobe → fundo da assinatura */}
      <div
        style={{
          position: 'absolute',
          left: lerp(60, 0, card),
          right: lerp(60, 0, card),
          top: lerp(1980, 0, card),
          bottom: 0,
          borderTopLeftRadius: cardR,
          borderTopRightRadius: cardR,
          background: `radial-gradient(ellipse 90% 60% at 50% 40%, #0B9A4A 0%, ${COLORS.green} 45%, ${COLORS.greenDeep} 100%)`,
          boxShadow: '0 -30px 60px rgba(0,60,25,0.25)',
        }}
      />
    </AbsoluteFill>
  );
};
