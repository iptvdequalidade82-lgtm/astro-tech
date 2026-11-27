import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {ASSETS, COLORS, FONT_DISPLAY, FONT_UI} from '../config';
import {EASE, lerp, pop, prog, settle} from '../lib/motion';

/**
 * CENA 06 — Assinatura Mult Farma.
 * Corte por continuidade: a câmera sai de dentro da marca impressa na sacola e
 * recua até a assinatura, sobre branco — a marca aparece com suas cores originais,
 * sem placa. Uma faixa verde sobe por baixo como base da composição e recebe o CTA,
 * que entra grande e "pulsa" uma vez como um toque.
 */
const MARK_Y = 700;

export const S6Logo: React.FC = () => {
  const f = useCurrentFrame();

  // recuo de câmera: grande → posição final (continuidade com o zoom da cena 5)
  const pull = settle(f, 0, 70);
  const s = lerp(3.2, 1, pull);
  const y = lerp(960, MARK_Y, pull);
  const shine = lerp(-30, 130, prog(f, 40, 76, EASE.inOut));

  const tag = prog(f, 34, 62, EASE.snap);
  const band = settle(f, 52, 110);
  const cta = pop(f, 74, {damping: 14, stiffness: 150});
  const press = f >= 150 && f < 166 ? Math.sin(((f - 150) / 16) * Math.PI) : 0;
  const ripple = prog(f, 156, 196, EASE.out);
  const handle = prog(f, 92, 118, EASE.snap);

  return (
    <AbsoluteFill style={{background: '#FFFFFF', overflow: 'hidden'}}>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 80% 45% at 50% 36%, #FFFFFF 0%, #F6F8F6 60%, #ECF1ED 100%)'}} />

      {/* assinatura: símbolo + marca, cores originais */}
      <div
        style={{
          position: 'absolute',
          left: 540 - 450,
          top: y - 130,
          width: 900,
          height: 260,
          transform: `scale(${s})`,
          transformOrigin: '50% 50%',
        }}
      >
        <Img src={staticFile(ASSETS.symbol)} style={{position: 'absolute', left: 0, top: 30, width: 180, height: 200, objectFit: 'contain'}} />
        <div style={{position: 'absolute', left: 200, top: 40, width: 700, height: 180}}>
          <Img src={staticFile(ASSETS.logo)} style={{width: '100%', height: '100%', objectFit: 'contain'}} />
          <div
            style={{
              position: 'absolute',
              inset: 0,
              WebkitMaskImage: `url(${staticFile(ASSETS.logo)})`,
              WebkitMaskSize: 'contain',
              WebkitMaskRepeat: 'no-repeat',
              WebkitMaskPosition: 'center',
              background: `linear-gradient(105deg, rgba(255,255,255,0) ${shine - 10}%, rgba(255,255,255,0.7) ${shine}%, rgba(255,255,255,0) ${shine + 10}%)`,
            }}
          />
        </div>
      </div>

      {/* frase da marca */}
      <div style={{position: 'absolute', top: MARK_Y + 170, left: 0, right: 0, textAlign: 'center', overflow: 'hidden', height: 84}}>
        <div style={{fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 58, letterSpacing: -1.5, lineHeight: '84px', color: COLORS.greenInk, transform: `translateY(${(1 - tag) * 100}%)`}}>
          Com você em todos os momentos.
        </div>
      </div>

      {/* faixa verde de base */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: lerp(1920, 1010, band),
          height: 1000,
          borderTopLeftRadius: lerp(400, 90, band),
          borderTopRightRadius: lerp(400, 90, band),
          background: `linear-gradient(180deg, #0C9A4C 0%, ${COLORS.green} 50%, #00753A 100%)`,
        }}
      />

      {/* CTA */}
      <div style={{position: 'absolute', top: 1110, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
        <div style={{position: 'relative'}}>
          <div
            style={{
              position: 'absolute',
              inset: 0,
              borderRadius: 90,
              border: '4px solid rgba(255,255,255,0.85)',
              transform: `scale(${1 + ripple * 0.15}, ${1 + ripple * 0.45})`,
              opacity: f >= 156 ? 1 - ripple : 0,
            }}
          />
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 28,
              height: 180,
              padding: '0 64px 0 34px',
              borderRadius: 90,
              background: '#FFFFFF',
              boxShadow: `0 ${12 - press * 6}px ${30 - press * 12}px rgba(0,30,12,0.22)`,
              transform: `translateY(${(1 - cta) * 120 + press * 6}px) scale(${(0.85 + 0.15 * cta) * (1 - press * 0.04)})`,
              opacity: Math.min(1, cta * 1.5),
            }}
          >
            <div style={{width: 108, height: 108, borderRadius: 54, background: `linear-gradient(145deg, #16B85C, ${COLORS.green})`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0}}>
              <svg width="58" height="58" viewBox="0 0 24 24">
                <path d="M12 3C7 3 3 6.6 3 11c0 2.2 1 4.2 2.7 5.6L5 21l4.3-2.3c.9.2 1.8.3 2.7.3 5 0 9-3.6 9-8s-4-8-9-8z" fill="#fff" />
              </svg>
            </div>
            <div style={{fontFamily: FONT_DISPLAY, fontWeight: 800, fontSize: 56, color: COLORS.greenInk, letterSpacing: -1.5, lineHeight: 1.05, whiteSpace: 'nowrap'}}>
              Faça seu pedido
              <br />
              <span style={{color: COLORS.green}}>pelo WhatsApp</span>
            </div>
          </div>
        </div>
      </div>

      {/* @ */}
      <div style={{position: 'absolute', top: 1340, left: 0, right: 0, textAlign: 'center', overflow: 'hidden', height: 72}}>
        <div style={{fontFamily: FONT_UI, fontWeight: 700, fontSize: 46, lineHeight: '72px', color: '#FFFFFF', transform: `translateY(${(1 - handle) * 100}%)`}}>
          @multfarma_jac
        </div>
      </div>
    </AbsoluteFill>
  );
};
