import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {ASSETS, COLORS, FONT_DISPLAY} from '../config';
import {EASE, lerp, pop, prog, settle} from '../lib/motion';
import {AVATAR, SCREEN, SCREEN_BOX} from '../lib/geom';

/**
 * CENA 01 — "Precisou? Mult Farma."
 * Estúdio claro. Uma cápsula vermelha e branca (as cores da marca) atravessa o
 * espaço girando e para no centro; "Precisou?" se monta acima. A cápsula se abre
 * com mola, as metades voam para fora e do meio nasce o verde que toma a tela.
 * O logo entra com spring e o verde encolhe até virar a tela do celular.
 */

// cápsula (render do Flow, recortada em duas metades no mesmo quadro 439×491)
const CAP = {w: 439, h: 491, k: 1.38};
const AX = {x: 0.635, y: -0.773}; // eixo branco → vermelho
const CX = 540;
const CY = 1080;

const Half: React.FC<{src: string; off: number; rot: number; scale: number; opacity: number; dir: 1 | -1; blur: number}> = ({
  src,
  off,
  rot,
  scale,
  opacity,
  dir,
  blur,
}) => (
  <div
    style={{
      position: 'absolute',
      left: -(CAP.w * CAP.k) / 2,
      top: -(CAP.h * CAP.k) / 2,
      width: CAP.w * CAP.k,
      height: CAP.h * CAP.k,
      transform: `translate(${AX.x * off * dir}px, ${AX.y * off * dir}px) rotate(${rot}deg) scale(${scale})`,
      opacity,
      filter: blur > 0.3 ? `blur(${blur}px)` : undefined,
    }}
  >
    <Img src={staticFile(src)} style={{width: '100%', height: '100%'}} />
  </div>
);

export const S1Hook: React.FC = () => {
  const f = useCurrentFrame();

  // --- cápsula: voo de entrada ---
  const fly = settle(f, 0, 58);
  const spinP = pop(f, 0, {damping: 16, stiffness: 70});
  const capX = lerp(CX + 700, CX, fly);
  const capY = lerp(CY - 900, CY, fly) + Math.sin(f / 22) * 8 * fly;
  const capRot = lerp(-220, 0, spinP) + Math.sin(f / 30) * 3;
  const capScale = lerp(0.25, 1, fly);
  const capTiltY = lerp(60, 0, fly) + Math.sin(f / 26) * 6;

  // antecipação (encolhe um pouco) → abre
  const antic = prog(f, 78, 92, EASE.inOut) * (1 - prog(f, 92, 98));
  const open = settle(f, 92, 150);
  const fling = prog(f, 104, 132, EASE.in);
  const halfOff = -12 + open * 120 + fling * 900;
  const halfScale = 1 + fling * 0.9;
  const halfOpacity = 1 - prog(f, 120, 134);

  // --- verde que nasce do miolo da cápsula ---
  const glow = prog(f, 92, 104, EASE.out);
  const burst = prog(f, 96, 126, EASE.inOut);
  const radius = burst * 2400;

  // --- tipografia ---
  const WORD = 'Precisou';
  const qPop = pop(f, 50, {damping: 11, stiffness: 190});
  const textOut = prog(f, 98, 122, EASE.inOut);

  // --- morph verde → tela do celular ---
  const m = prog(f, 166, 198, EASE.inOut);
  const inset = {
    top: lerp(0, SCREEN_BOX.top, m),
    left: lerp(0, SCREEN_BOX.left, m),
    right: lerp(0, 1080 - SCREEN_BOX.right, m),
    bottom: lerp(0, 1920 - SCREEN_BOX.bottom, m),
  };
  const rad = lerp(0, SCREEN.r, m);

  // --- logo ---
  const lp = pop(f, 123, {damping: 12, stiffness: 160});
  const logoW = 860;
  const travel = prog(f, 164, 196, EASE.inOut);
  const lx = lerp(540, AVATAR.x, travel);
  const ly = lerp(960, AVATAR.y, travel);
  const lscale = lerp(1, AVATAR.d / 260, travel) * (0.55 + 0.45 * lp) * (1 + 0.035 * prog(f, 123, 164, EASE.soft));
  const lopacity = Math.min(1, lp * 1.4) * (1 - prog(f, 184, 198, EASE.in));
  const rayP = prog(f, 124, 156, EASE.out);
  const rays = Array.from({length: 10}, (_, i) => i);

  const push = 1 + (f / 200) * 0.04;

  return (
    <AbsoluteFill style={{background: COLORS.paper, overflow: 'hidden'}}>
      {/* estúdio: luz principal + chão */}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 75% 50% at 50% 50%, #FFFFFF 0%, #EEF3EF 55%, #DCE6DE 100%)'}} />
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 1380,
          bottom: 0,
          background: 'linear-gradient(180deg, rgba(200,214,204,0) 0%, rgba(190,206,195,0.55) 100%)',
        }}
      />

      <AbsoluteFill style={{transform: `scale(${push})`}}>
        {/* palavra */}
        <div
          style={{
            position: 'absolute',
            top: 300,
            width: '100%',
            display: 'flex',
            justifyContent: 'center',
            fontFamily: FONT_DISPLAY,
            fontWeight: 900,
            fontSize: 170,
            letterSpacing: -6,
            color: COLORS.greenInk,
            lineHeight: 1,
            opacity: 1 - textOut,
            filter: textOut > 0.02 ? `blur(${textOut * 12}px)` : undefined,
            transform: `scale(${lerp(1, 0.9, textOut)})`,
          }}
        >
          {WORD.split('').map((ch, i) => {
            const st = 14 + i * 3;
            const p = prog(f, st, st + 32, EASE.snap);
            return (
              <span key={i} style={{display: 'inline-block', overflow: 'hidden', padding: '0 1px 14px'}}>
                <span style={{display: 'inline-block', transform: `translateY(${(1 - p) * 120}%) rotate(${(1 - p) * 8}deg)`}}>{ch}</span>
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

        {/* sombra da cápsula no chão */}
        <div
          style={{
            position: 'absolute',
            left: CX - 260,
            top: 1440,
            width: 520,
            height: 70,
            borderRadius: '50%',
            background: 'radial-gradient(ellipse at center, rgba(10,46,26,0.35), rgba(10,46,26,0) 70%)',
            filter: 'blur(12px)',
            opacity: fly * (1 - open) * (1 + Math.sin(f / 22) * 0.08),
            transform: `scaleX(${0.7 + 0.3 * fly})`,
          }}
        />

        {/* cápsula */}
        <div
          style={{
            position: 'absolute',
            left: capX,
            top: capY,
            transform: `perspective(1400px) rotateY(${capTiltY}deg) rotate(${capRot}deg) scale(${capScale * (1 - antic * 0.06)})`,
            filter: 'drop-shadow(0 40px 40px rgba(0,40,15,0.25))',
          }}
        >
          {/* brilho verde saindo do miolo */}
          <div
            style={{
              position: 'absolute',
              left: -260,
              top: -260,
              width: 520,
              height: 520,
              borderRadius: '50%',
              background: 'radial-gradient(circle, rgba(60,230,130,0.95) 0%, rgba(0,160,70,0.6) 35%, rgba(0,132,61,0) 70%)',
              transform: `scale(${glow * (1 + open * 0.6)})`,
              opacity: glow,
            }}
          />
          <Half src="flow/capsula-branca.png" off={halfOff} rot={-open * 14 - fling * 30} scale={halfScale} opacity={f >= 100 ? 0 : halfOpacity} dir={-1} blur={fling * 10} />
          <Half src="flow/capsula-vermelha.png" off={halfOff} rot={open * 14 + fling * 30} scale={halfScale} opacity={f >= 100 ? 0 : halfOpacity} dir={1} blur={fling * 10} />
        </div>
      </AbsoluteFill>

      {/* verde que nasce do miolo e vira a tela do celular */}
      {burst > 0 && (
        <AbsoluteFill
          style={{
            clipPath:
              m > 0
                ? `inset(${inset.top}px ${inset.right}px ${inset.bottom}px ${inset.left}px round ${rad}px)`
                : `circle(${radius}px at ${CX}px ${CY}px)`,
            background: `radial-gradient(ellipse 80% 60% at 50% 45%, #0B9A4A 0%, ${COLORS.green} 45%, ${COLORS.greenDeep} 100%)`,
          }}
        >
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

      {/* metades da cápsula passam por cima do verde enquanto voam para fora */}
      {f >= 100 && halfOpacity > 0 && (
        <div style={{position: 'absolute', left: capX, top: capY, transform: `rotate(${capRot}deg) scale(${capScale})`}}>
          <Half src="flow/capsula-branca.png" off={halfOff} rot={-open * 14 - fling * 30} scale={halfScale} opacity={halfOpacity} dir={-1} blur={fling * 10} />
          <Half src="flow/capsula-vermelha.png" off={halfOff} rot={open * 14 + fling * 30} scale={halfScale} opacity={halfOpacity} dir={1} blur={fling * 10} />
        </div>
      )}

      {/* logo */}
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
            filter: 'drop-shadow(0 18px 30px rgba(0,40,15,0.35))',
          }}
        >
          <Img src={staticFile(ASSETS.logo)} style={{width: '100%', height: '100%', objectFit: 'contain'}} />
        </div>
      )}
    </AbsoluteFill>
  );
};
