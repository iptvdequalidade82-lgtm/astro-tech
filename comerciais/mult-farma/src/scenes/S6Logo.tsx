import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {ASSETS, COLORS, FONT_DISPLAY, FONT_UI} from '../config';
import {EASE, lerp, pop, prog, settle} from '../lib/motion';

/**
 * CENA 06 — Assinatura Mult Farma (minimalista).
 * Uma linha branca nasce do centro, se abre em placa (morph linha → card),
 * o símbolo entra com mola e a marca é revelada por máscara da esquerda para
 * a direita. Depois: assinatura em texto, CTA em botão grande com "toque"
 * (o botão afunda e solta uma onda), e o @ fecha.
 */
const CARD_W = 900;
const CARD_H = 290;
const CARD_Y = 640;
const BG = `radial-gradient(ellipse 90% 60% at 50% 38%, #14A856 0%, ${COLORS.green} 46%, ${COLORS.greenDeep} 100%)`;

export const S6Logo: React.FC = () => {
  const f = useCurrentFrame();

  // morph linha → placa
  const lineW = settle(f, 6, 160);
  const open = settle(f, 22, 140);
  const w = lerp(8, CARD_W, lineW);
  const h = lerp(8, CARD_H, open);
  const r = lerp(4, 46, open);

  const sym = pop(f, 34, {damping: 11, stiffness: 170});
  const wipe = prog(f, 40, 70, EASE.out);
  const shine = lerp(-30, 130, prog(f, 78, 112, EASE.inOut));

  const tag = prog(f, 70, 98, EASE.snap);
  const cta = settle(f, 104, 150);
  const press = f >= 160 && f < 176 ? Math.sin(((f - 160) / 16) * Math.PI) : 0;
  const ripple = prog(f, 166, 206, EASE.out);
  const handle = prog(f, 124, 150, EASE.snap);
  const push = 1 + (f / 240) * 0.025;

  return (
    <AbsoluteFill style={{background: BG, overflow: 'hidden'}}>
      {/* luz de estúdio que respira, sem elementos decorativos */}
      <div
        style={{
          position: 'absolute',
          left: 540 - 700,
          top: CARD_Y - 700,
          width: 1400,
          height: 1400,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(255,255,255,0.16) 0%, rgba(255,255,255,0) 60%)',
          transform: `scale(${0.9 + 0.1 * Math.sin(f / 60)})`,
          opacity: open,
        }}
      />

      <AbsoluteFill style={{transform: `scale(${push})`}}>
        {/* placa */}
        <div
          style={{
            position: 'absolute',
            left: 540 - w / 2,
            top: CARD_Y - h / 2,
            width: w,
            height: h,
            borderRadius: r,
            background: 'linear-gradient(180deg, #FFFFFF 0%, #F2F6F3 100%)',
            boxShadow: `0 ${12 * open}px ${32 * open}px rgba(0,30,12,0.18)`,
            overflow: 'hidden',
          }}
        >
          {/* símbolo */}
          <div
            style={{
              position: 'absolute',
              left: 50 - (CARD_W - w) / 2,
              top: CARD_H / 2 - 95 - (CARD_H - h) / 2,
              width: 170,
              height: 190,
              transform: `scale(${sym}) rotate(${(1 - sym) * -30}deg)`,
              opacity: Math.min(1, sym * 1.5),
            }}
          >
            <Img src={staticFile(ASSETS.symbol)} style={{width: '100%', height: '100%', objectFit: 'contain'}} />
          </div>
          {/* marca revelada por máscara */}
          <div
            style={{
              position: 'absolute',
              left: 240 - (CARD_W - w) / 2,
              top: CARD_H / 2 - 85 - (CARD_H - h) / 2,
              width: 620,
              height: 170,
              clipPath: `inset(0 ${(1 - wipe) * 100}% 0 0)`,
              transform: `translateX(${(1 - wipe) * -30}px)`,
            }}
          >
            <Img src={staticFile(ASSETS.logo)} style={{width: '100%', height: '100%', objectFit: 'contain'}} />
          </div>
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: `linear-gradient(105deg, rgba(255,255,255,0) ${shine - 12}%, rgba(255,255,255,0.75) ${shine}%, rgba(255,255,255,0) ${shine + 12}%)`,
            }}
          />
        </div>

        {/* assinatura */}
        <div style={{position: 'absolute', top: CARD_Y + 200, left: 0, right: 0, textAlign: 'center', overflow: 'hidden', height: 80}}>
          <div
            style={{
              fontFamily: FONT_DISPLAY,
              fontWeight: 600,
              fontSize: 54,
              letterSpacing: -1,
              lineHeight: '80px',
              color: '#FFFFFF',
              transform: `translateY(${(1 - tag) * 100}%)`,
            }}
          >
            Com você em todos os momentos.
          </div>
        </div>

        {/* CTA */}
        <div style={{position: 'absolute', top: 1040, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
          <div style={{position: 'relative'}}>
            <div
              style={{
                position: 'absolute',
                inset: 0,
                borderRadius: 80,
                border: '4px solid rgba(255,255,255,0.8)',
                transform: `scale(${1 + ripple * 0.18}, ${1 + ripple * 0.5})`,
                opacity: f >= 166 ? 1 - ripple : 0,
              }}
            />
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 26,
                height: 168,
                padding: '0 64px 0 32px',
                borderRadius: 80,
                background: '#FFFFFF',
                boxShadow: `0 ${10 - press * 6}px ${28 - press * 14}px rgba(0,30,12,0.22)`,
                transform: `translateY(${(1 - cta) * 140 + press * 6}px) scale(${(0.9 + 0.1 * cta) * (1 - press * 0.04)})`,
                opacity: Math.min(1, cta * 1.4),
              }}
            >
              <div
                style={{
                  width: 96,
                  height: 96,
                  borderRadius: 48,
                  background: `linear-gradient(145deg, #16B85C, ${COLORS.green})`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <svg width="52" height="52" viewBox="0 0 24 24">
                  <path d="M12 3C7 3 3 6.6 3 11c0 2.2 1 4.2 2.7 5.6L5 21l4.3-2.3c.9.2 1.8.3 2.7.3 5 0 9-3.6 9-8s-4-8-9-8z" fill="#fff" />
                </svg>
              </div>
              <div style={{fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 52, color: COLORS.greenInk, letterSpacing: -1, whiteSpace: 'nowrap', lineHeight: 1.1}}>
                Faça seu pedido
                <br />
                <span style={{color: COLORS.green}}>pelo WhatsApp</span>
              </div>
            </div>
          </div>
        </div>

        {/* @ */}
        <div style={{position: 'absolute', top: 1230, left: 0, right: 0, textAlign: 'center', overflow: 'hidden', height: 64}}>
          <div style={{fontFamily: FONT_UI, fontWeight: 600, fontSize: 40, lineHeight: '64px', color: 'rgba(255,255,255,0.92)', transform: `translateY(${(1 - handle) * 100}%)`}}>
            @multfarma_jac
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
