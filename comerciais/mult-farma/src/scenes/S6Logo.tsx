import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {ASSETS, COLORS, FONT_DISPLAY, FONT_UI} from '../config';
import {EASE, lerp, pop, prog} from '../lib/motion';

/**
 * CENA 06 — Assinatura.
 * Logo entra em um plano 3D que assenta com spring (tilt + blur → nítido),
 * anel de choque e cruzes reagem ao impacto, brilho atravessa o logo
 * (máscara do próprio logo), CTA e @ entram em sequência.
 */
const LOGO_W = 920;
const LOGO_H = LOGO_W * (450 / 1906);
const LOGO_Y = 800;

export const S6Logo: React.FC = () => {
  const f = useCurrentFrame();
  const hit = 27;
  const lp = pop(f, hit, {damping: 11, stiffness: 150});
  const blur = (1 - prog(f, hit, hit + 18)) * 22;
  const tilt = (1 - lp) * 38;
  const shine = prog(f, 56, 92, EASE.inOut);
  const shock = prog(f, hit + 2, hit + 44, EASE.out);
  const push = 1 + (f / 240) * 0.04;

  const cta = pop(f, 102, {damping: 14, stiffness: 160});
  const handle = prog(f, 118, 142, EASE.snap);

  const crosses = Array.from({length: 8}, (_, i) => i);

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(ellipse 90% 60% at 50% 40%, #0B9A4A 0%, ${COLORS.green} 45%, ${COLORS.greenDeep} 100%)`,
        overflow: 'hidden',
      }}
    >
      {/* feixe de luz de fundo que respira */}
      <AbsoluteFill
        style={{
          background: 'conic-gradient(from 200deg at 50% 42%, rgba(255,255,255,0) 0deg, rgba(255,255,255,0.10) 20deg, rgba(255,255,255,0) 40deg, rgba(255,255,255,0) 160deg, rgba(255,255,255,0.08) 185deg, rgba(255,255,255,0) 210deg)',
          transform: `rotate(${f * 0.08}deg) scale(1.6)`,
          opacity: prog(f, hit, hit + 30),
        }}
      />

      <AbsoluteFill style={{transform: `scale(${push})`}}>
        {/* anel de choque */}
        <div
          style={{
            position: 'absolute',
            left: 540 - 260,
            top: LOGO_Y - 260,
            width: 520,
            height: 520,
            borderRadius: '50%',
            border: `${lerp(36, 1, shock)}px solid rgba(255,255,255,${0.4 * (1 - shock)})`,
            transform: `scale(${lerp(0.4, 2.8, shock)})`,
            opacity: f > hit ? 1 : 0,
          }}
        />
        {crosses.map((i) => {
          const a = (i / crosses.length) * Math.PI * 2 + 0.4;
          const dist = lerp(120, 520 + (i % 3) * 60, shock);
          const sz = 30 - (i % 3) * 7;
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: 540 + Math.cos(a) * dist - sz / 2,
                top: LOGO_Y + Math.sin(a) * dist * 0.7 - sz / 2,
                width: sz,
                height: sz,
                background: i % 3 === 0 ? COLORS.red : '#fff',
                clipPath:
                  'polygon(35% 0,65% 0,65% 35%,100% 35%,100% 65%,65% 65%,65% 100%,35% 100%,35% 65%,0 65%,0 35%,35% 35%)',
                transform: `rotate(${shock * 180 + i * 20}deg) scale(${1 - shock * 0.6})`,
                opacity: f > hit ? 1 - prog(f, hit + 24, hit + 50) : 0,
              }}
            />
          );
        })}

        {/* logo em plano 3D */}
        <div style={{position: 'absolute', inset: 0, perspective: 1600}}>
          <div
            style={{
              position: 'absolute',
              left: 540 - LOGO_W / 2,
              top: LOGO_Y - LOGO_H / 2,
              width: LOGO_W,
              height: LOGO_H,
              transform: `rotateX(${tilt}deg) scale(${0.62 + 0.38 * lp})`,
              filter: `blur(${blur}px) drop-shadow(0 24px 40px rgba(0,35,14,0.45))`,
              opacity: Math.min(1, prog(f, hit - 2, hit + 8) * 1.2),
            }}
          >
            <Img src={staticFile(ASSETS.logo)} style={{width: '100%', height: '100%'}} />
            {/* brilho recortado pela forma do logo */}
            <div
              style={{
                position: 'absolute',
                inset: 0,
                WebkitMaskImage: `url(${staticFile(ASSETS.logo)})`,
                WebkitMaskSize: '100% 100%',
                background: `linear-gradient(105deg, rgba(255,255,255,0) ${lerp(-30, 110, shine) - 12}%, rgba(255,255,255,0.75) ${lerp(-30, 110, shine)}%, rgba(255,255,255,0) ${lerp(-30, 110, shine) + 12}%)`,
                mixBlendMode: 'screen',
              }}
            />
          </div>
        </div>

        {/* CTA */}
        <div
          style={{
            position: 'absolute',
            top: 1080,
            left: 0,
            right: 0,
            display: 'flex',
            justifyContent: 'center',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 20,
              background: '#fff',
              borderRadius: 60,
              padding: '26px 46px 26px 30px',
              transform: `translateY(${(1 - cta) * 80}px) scale(${0.8 + 0.2 * cta})`,
              opacity: Math.min(1, cta * 1.5),
              boxShadow: '0 20px 50px rgba(0,35,14,0.35)',
            }}
          >
            <div
              style={{
                width: 64,
                height: 64,
                borderRadius: 32,
                background: COLORS.green,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {/* balão de conversa */}
              <svg width="36" height="36" viewBox="0 0 24 24">
                <path
                  d="M12 3C7 3 3 6.6 3 11c0 2.2 1 4.2 2.7 5.6L5 21l4.3-2.3c.9.2 1.8.3 2.7.3 5 0 9-3.6 9-8s-4-8-9-8z"
                  fill="#fff"
                />
              </svg>
            </div>
            <div style={{fontFamily: FONT_DISPLAY, fontWeight: 800, fontSize: 40, color: COLORS.greenInk, letterSpacing: -0.5}}>
              Faça seu pedido pelo <span style={{color: COLORS.green}}>WhatsApp</span>
            </div>
          </div>
        </div>

        {/* @ */}
        <div style={{position: 'absolute', top: 1232, left: 0, right: 0, textAlign: 'center', overflow: 'hidden', height: 70}}>
          <div
            style={{
              fontFamily: FONT_UI,
              fontWeight: 600,
              fontSize: 40,
              color: '#fff',
              letterSpacing: 0.5,
              lineHeight: '70px',
              transform: `translateY(${(1 - handle) * 100}%)`,
            }}
          >
            @multfarma_jac
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
