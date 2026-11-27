import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {ASSETS, COLORS, FONT_DISPLAY, FONT_UI} from '../config';
import {EASE, lerp, pop, prog, settle} from '../lib/motion';

/**
 * CENA 05 — Entrega concluída.
 * 1) a cabeça do pino (vista de cima) se abre e vira o fundo verde;
 * 2) na porta, a sacola Mult Farma é entregue; a câmera avança e atravessa a sacola;
 * 3) do outro lado, a sacola pousa com peso (antecipação, achatamento, balanço que
 *    amortece) e o selo "Pedido entregue" nasce do próprio balanço;
 * 4) "Seu cuidado, onde você estiver." se monta acima;
 * 5) a câmera avança até a marca impressa na sacola — corte por continuidade para a assinatura.
 */
const PIN_D = 600;
const GREEN = `linear-gradient(180deg, #0C9A4C 0%, ${COLORS.green} 55%, #00753A 100%)`;
const BAG = {w: 470, h: 784, cy: 1030};
const LOGO_ON_BAG = {x: 540, y: BAG.cy - BAG.h / 2 + BAG.h * 0.6}; // centro da marca na face da sacola

export const S5Confirm: React.FC = () => {
  const f = useCurrentFrame();

  // 1) pino → fundo
  const ex = prog(f, 0, 22, EASE.inOut);
  const pinR = lerp(PIN_D / 2, 1500, ex);
  const dot = 1 - prog(f, 2, 14, EASE.in);

  // 3) sacola pousa
  const drop = prog(f, 56, 74, EASE.in);
  const land = pop(f, 74, {damping: 9, stiffness: 240});
  const sway = f >= 74 ? Math.sin((f - 74) / 6) * 5 * Math.exp(-(f - 74) / 22) : 0;
  const squash = f >= 74 ? 1 + (1 - land) * 0.08 : 1;
  const bagY = f < 74 ? lerp(-900, 0, drop) : 0;

  // selo
  const seal = pop(f, 86, {damping: 12, stiffness: 180});
  const check = prog(f, 96, 112, EASE.out);
  const ring = prog(f, 92, 132, EASE.out);

  // texto
  const l1 = prog(f, 104, 130, EASE.snap);
  const l2 = prog(f, 112, 138, EASE.snap);

  // 5) mergulho na marca da sacola
  const dolly = prog(f, 150, 192, EASE.in);
  const zoom = 1 + dolly * dolly * 9;
  const uiOut = prog(f, 148, 162, EASE.in);
  const toWhite = prog(f, 176, 194, EASE.inOut);

  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <AbsoluteFill style={{background: GREEN, clipPath: `circle(${pinR}px at 540px 960px)`}} />
      <div style={{position: 'absolute', left: 540 - 120 * dot, top: 960 - 120 * dot, width: 240 * dot, height: 240 * dot, borderRadius: '50%', background: '#fff'}} />

      {/* 2) entrega na porta */}
      {f >= 4 && f < 60 && (
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: -8,
            width: 1080,
            height: 1936,
            transformOrigin: '60% 64%',
            transform: `translateX(${lerp(60, 0, settle(f, 4, 90))}px) scale(${lerp(1.0, 1.12, prog(f, 4, 42, EASE.soft)) * (1 + prog(f, 40, 58, EASE.in) * 2.6)})`,
            opacity: Math.min(prog(f, 4, 14), 1 - prog(f, 48, 58)),
            filter: f > 42 ? `blur(${prog(f, 42, 58) * 14}px)` : undefined,
          }}
        >
          <Img src={staticFile('flow/entrega.png')} style={{width: '100%', height: '100%'}} />
          <div style={{position: 'absolute', left: (345 / 768) * 1080, width: (230 / 768) * 1080, top: (800 / 1376) * 1936, display: 'flex', flexDirection: 'column', alignItems: 'center', mixBlendMode: 'multiply'}}>
            <Img src={staticFile(ASSETS.symbol)} style={{width: 92, height: 104, objectFit: 'contain'}} />
            <Img src={staticFile(ASSETS.logo)} style={{width: '100%', height: 64, objectFit: 'contain', marginTop: 8}} />
          </div>
        </div>
      )}

      {/* 3–5) sacola + selo + texto, num grupo que a câmera atravessa */}
      {f >= 54 && (
        <AbsoluteFill style={{transform: `scale(${zoom})`, transformOrigin: `${LOGO_ON_BAG.x}px ${LOGO_ON_BAG.y}px`}}>
          {/* texto */}
          <div style={{position: 'absolute', top: 250, left: 0, right: 0, textAlign: 'center', opacity: 1 - uiOut, fontFamily: FONT_DISPLAY, fontWeight: 800, letterSpacing: -4, color: '#FFFFFF'}}>
            <div style={{overflow: 'hidden', height: 118}}>
              <div style={{fontSize: 104, lineHeight: '118px', transform: `translateY(${(1 - l1) * 100}%)`}}>Seu cuidado,</div>
            </div>
            <div style={{overflow: 'hidden', height: 118}}>
              <div style={{fontSize: 104, lineHeight: '118px', transform: `translateY(${(1 - l2) * 100}%)`}}>
                onde você estiver<span style={{color: COLORS.red}}>.</span>
              </div>
            </div>
          </div>

          {/* sombra de contato */}
          <div
            style={{
              position: 'absolute',
              left: 540 - 270,
              top: BAG.cy + BAG.h / 2 - 26,
              width: 540,
              height: 52,
              borderRadius: '50%',
              background: 'radial-gradient(ellipse at center, rgba(0,30,12,0.32), rgba(0,30,12,0) 70%)',
              filter: 'blur(8px)',
              opacity: f < 74 ? drop * 0.6 : 1,
              transform: `scaleX(${f < 74 ? 0.5 + drop * 0.5 : 1 + (1 - land) * 0.1})`,
            }}
          />
          {/* sacola */}
          <div
            style={{
              position: 'absolute',
              left: 540 - BAG.w / 2,
              top: BAG.cy - BAG.h / 2 + bagY,
              width: BAG.w,
              height: BAG.h,
              transformOrigin: '50% 100%',
              transform: `rotate(${sway}deg) scale(${2 - squash}, ${squash})`,
            }}
          >
            <Img src={staticFile('flow/sacola-frente.png')} style={{width: '100%', height: '100%'}} />
            <div style={{position: 'absolute', left: '14%', width: '72%', top: '47%', display: 'flex', flexDirection: 'column', alignItems: 'center', mixBlendMode: 'multiply'}}>
              <Img src={staticFile(ASSETS.symbol)} style={{width: 118, height: 134, objectFit: 'contain'}} />
              <Img src={staticFile(ASSETS.logo)} style={{width: '100%', height: 92, objectFit: 'contain', marginTop: 10}} />
            </div>
          </div>

          {/* selo "Pedido entregue" */}
          <div style={{position: 'absolute', top: BAG.cy - BAG.h / 2 - 110, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: 1 - uiOut}}>
            <div style={{position: 'relative'}}>
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  borderRadius: 60,
                  border: '3px solid rgba(255,255,255,0.85)',
                  transform: `scale(${1 + ring * 0.25}, ${1 + ring * 0.6})`,
                  opacity: f >= 92 ? 1 - ring : 0,
                }}
              />
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 18,
                  padding: '18px 36px 18px 18px',
                  borderRadius: 60,
                  background: '#FFFFFF',
                  boxShadow: '0 10px 26px rgba(0,30,12,0.18)',
                  transform: `translateY(${(1 - seal) * 60}px) scale(${0.6 + 0.4 * seal})`,
                  opacity: Math.min(1, seal * 1.5),
                }}
              >
                <div style={{width: 64, height: 64, borderRadius: 32, background: COLORS.green, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                  <svg width="36" height="36" viewBox="0 0 24 24">
                    <path d="M5 12.5l4.5 4.5L19 7.5" stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - check} />
                  </svg>
                </div>
                <div style={{fontFamily: FONT_UI, fontWeight: 700, fontSize: 40, color: COLORS.greenInk, letterSpacing: -0.5}}>Pedido entregue</div>
              </div>
            </div>
          </div>
        </AbsoluteFill>
      )}

      {/* do outro lado da marca: o branco da assinatura */}
      <AbsoluteFill style={{background: '#FFFFFF', opacity: toWhite}} />
    </AbsoluteFill>
  );
};
