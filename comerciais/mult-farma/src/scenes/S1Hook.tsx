import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {ASSETS, COLORS, FONT_DISPLAY} from '../config';
import {EASE, lerp, pop, prog, tw} from '../lib/motion';
import {AVATAR, SCREEN, SCREEN_BOX} from '../lib/geom';

/**
 * CENA 01 — "Precisou? Mult Farma."
 * Tipografia cinética em papel branco → o ponto do "?" explode em verde →
 * logo entra com spring → o verde encolhe e se torna a tela do celular.
 */
const WORD = 'Precisou';
const Q_X = 540 + 300; // posição aproximada do "?" (para a origem da explosão)
const Q_Y = 905;

export const S1Hook: React.FC = () => {
  const f = useCurrentFrame();

  // --- Tipografia ---
  const textOut = prog(f, 96, 124, EASE.inOut);
  const qPop = pop(f, 50, {damping: 11, stiffness: 190});

  // --- Explosão verde (círculo nasce do "?") ---
  const burst = prog(f, 92, 124, EASE.inOut);
  const radius = burst * 2400;

  // --- Morph verde → tela do celular ---
  const m = prog(f, 166, 198, EASE.inOut);
  const inset = {
    top: lerp(0, SCREEN_BOX.top, m),
    left: lerp(0, SCREEN_BOX.left, m),
    right: lerp(0, 1080 - SCREEN_BOX.right, m),
    bottom: lerp(0, 1920 - SCREEN_BOX.bottom, m),
  };
  const rad = lerp(0, SCREEN.r, m);

  // --- Logo ---
  const lp = pop(f, 123, {damping: 12, stiffness: 160});
  const logoW = 860;
  const travel = prog(f, 164, 196, EASE.inOut);
  const lx = lerp(540, AVATAR.x, travel);
  const ly = lerp(960, AVATAR.y, travel);
  const lscale = lerp(1, AVATAR.d / 260, travel) * (0.55 + 0.45 * lp) * (1 + 0.035 * prog(f, 123, 164, EASE.soft));
  const lopacity = Math.min(1, lp * 1.4) * (1 - prog(f, 184, 198, EASE.in));

  // Raios brancos que reagem ao impacto do logo
  const rays = Array.from({length: 10}, (_, i) => i);
  const rayP = prog(f, 124, 156, EASE.out);

  // Push de câmera contínuo (linear, único lugar permitido)
  const push = 1 + (f / 200) * 0.05;

  return (
    <AbsoluteFill style={{background: COLORS.paper, overflow: 'hidden'}}>
      {/* sombra suave de estúdio no papel */}
      <AbsoluteFill
        style={{
          background: 'radial-gradient(ellipse 70% 45% at 50% 48%, #FFFFFF 0%, #F1F4F0 60%, #E5EBE5 100%)',
        }}
      />

      {/* Palavra cinética */}
      <AbsoluteFill
        style={{
          transform: `scale(${push * lerp(1, 0.9, textOut)})`,
          opacity: 1 - textOut,
          filter: `blur(${textOut * 10}px)`,
        }}
      >
        <div
          style={{
            position: 'absolute',
            top: Q_Y - 110,
            width: '100%',
            display: 'flex',
            justifyContent: 'center',
            fontFamily: FONT_DISPLAY,
            fontWeight: 900,
            fontSize: 176,
            letterSpacing: -6,
            color: COLORS.greenInk,
            lineHeight: 1,
          }}
        >
          {WORD.split('').map((ch, i) => {
            const st = 2 + i * 3;
            const p = prog(f, st, st + 34, EASE.snap);
            return (
              <span key={i} style={{display: 'inline-block', overflow: 'hidden', padding: '0 1px 14px'}}>
                <span
                  style={{
                    display: 'inline-block',
                    transform: `translateY(${(1 - p) * 120}%) rotate(${(1 - p) * 8}deg)`,
                  }}
                >
                  {ch}
                </span>
              </span>
            );
          })}
          <span
            style={{
              display: 'inline-block',
              color: COLORS.red,
              transform: `scale(${qPop}) rotate(${(1 - qPop) * -24}deg)`,
              transformOrigin: '50% 85%',
              marginLeft: 6,
            }}
          >
            ?
          </span>
        </div>
        {/* traço que sublinha e "puxa" o olhar para o ? */}
        <div
          style={{
            position: 'absolute',
            top: Q_Y + 92,
            left: 540 - 330,
            height: 12,
            width: 660 * prog(f, 30, 70, EASE.out),
            borderRadius: 6,
            background: COLORS.green,
            transformOrigin: 'left',
            opacity: 1 - prog(f, 80, 96),
          }}
        />
      </AbsoluteFill>

      {/* Círculo verde → retângulo da tela */}
      {burst > 0 && (
        <AbsoluteFill
          style={{
            clipPath:
              m > 0
                ? `inset(${inset.top}px ${inset.right}px ${inset.bottom}px ${inset.left}px round ${rad}px)`
                : `circle(${radius}px at ${Q_X}px ${Q_Y}px)`,
            background: `radial-gradient(ellipse 80% 60% at 50% 45%, #0B9A4A 0%, ${COLORS.green} 45%, ${COLORS.greenDeep} 100%)`,
          }}
        >
          {/* anel de choque */}
          <div
            style={{
              position: 'absolute',
              left: 540 - 300,
              top: 960 - 300,
              width: 600,
              height: 600,
              borderRadius: '50%',
              border: `${lerp(40, 1, rayP)}px solid rgba(255,255,255,${0.35 * (1 - rayP)})`,
              transform: `scale(${lerp(0.5, 2.6, rayP)})`,
              opacity: f > 124 ? 1 : 0,
            }}
          />
          {rays.map((i) => {
            const a = (i / rays.length) * Math.PI * 2 + 0.3;
            const d0 = lerp(260, 470, rayP);
            const len = lerp(90, 10, rayP);
            return (
              <div
                key={i}
                style={{
                  position: 'absolute',
                  left: 540 + Math.cos(a) * d0 - 7,
                  top: 960 + Math.sin(a) * d0 * 0.75 - len / 2,
                  width: 14,
                  height: len,
                  borderRadius: 7,
                  background: i % 3 === 0 ? COLORS.red : '#fff',
                  transform: `rotate(${(a * 180) / Math.PI + 90}deg)`,
                  opacity: f > 124 ? 1 - rayP : 0,
                }}
              />
            );
          })}
        </AbsoluteFill>
      )}

      {/* Logo oficial (placeholder recortado — substituir pelo arquivo vetorial) */}
      {f >= 123 && (
        <div
          style={{
            position: 'absolute',
            left: lx - lerp(logoW / 2, logoW * 0.085, travel),
            top: ly - 110,
            width: logoW,
            height: 220,
            transform: `scale(${lscale})`,
            transformOrigin: `${lerp(logoW / 2, logoW * 0.085, travel)}px 110px`,
            opacity: lopacity,
            filter: `drop-shadow(0 18px 30px rgba(0,40,15,0.35))`,
          }}
        >
          <Img src={staticFile(ASSETS.logo)} style={{width: '100%', height: '100%', objectFit: 'contain'}} />
        </div>
      )}
    </AbsoluteFill>
  );
};
