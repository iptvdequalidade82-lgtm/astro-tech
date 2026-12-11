import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, FONT_UI, W, WHATSAPP} from '../config';
import {EASE, pop, prog} from '../lib/motion';
import {Line, Mascote, WaIcon} from '../components/Kit';
import {Simbolo} from '../brand/Logo';

/**
 * CENA 5 — "Peça agora e conte com a entrega mais rápida da cidade."
 * Cortina laranja desce em diagonal. "PEÇA AGORA" bate grande; o botão do WhatsApp nasce
 * com o número; o mascote faz joinha. Em "entrega" a frase troca para a promessa, com
 * "MAIS RÁPIDA" num tarja verde que se estica por trás da palavra.
 */

export const WaPill: React.FC<{f: number; at: number; scale?: number}> = ({f, at, scale = 1}) => {
  const p = pop(f, at, {damping: 12, stiffness: 180});
  const pulse = f > at + 40 ? 1 + Math.max(0, Math.sin((f - at - 40) / 9)) * 0.025 : 1;
  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 22,
        padding: '22px 44px 22px 24px',
        borderRadius: 999,
        background: C.white,
        boxShadow: '0 24px 50px rgba(60,20,0,0.25)',
        transform: `scale(${Math.max(0, p) * pulse * scale})`,
        transformOrigin: '50% 50%',
      }}
    >
      <div style={{width: 92, height: 92, borderRadius: 46, background: '#25D366', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
        <WaIcon size={60} />
      </div>
      <div style={{fontFamily: FONT_UI, fontWeight: 700, fontSize: 60, letterSpacing: -1, color: C.ink, fontVariantNumeric: 'tabular-nums'}}>
        {WHATSAPP ?? '(00) 00000-0000'}
      </div>
    </div>
  );
};

export const S5_Peca: React.FC<{f: number}> = ({f}) => {
  const t0 = W('Peca');
  const tE = W('entrega');
  const tR = W('rapida');
  const tC = W('cidade');
  const cov = prog(f, t0 - 22, t0 - 4, EASE.inOut);
  const swap = tE - 10;
  const bar = prog(f, tR - 6, tR + 10, EASE.snap);

  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      {/* cortina diagonal: verde-escuro na frente, laranja logo atrás */}
      <div style={{position: 'absolute', left: -400, top: -400, width: 2000, height: 3000, background: C.orangeDeep, transform: `rotate(-12deg) translateY(${(1 - prog(f, t0 - 26, t0 - 8, EASE.inOut)) * -3200}px)`}} />
      <div style={{position: 'absolute', left: -400, top: -400, width: 2000, height: 3000, background: C.orange, transform: `rotate(-12deg) translateY(${(1 - cov) * -3200}px)`}}>
        <div style={{position: 'absolute', left: 1100, top: 900, opacity: 0.18}}>
          <Simbolo size={900} color={C.white} rot={f * 0.2} />
        </div>
      </div>

      {/* PEÇA AGORA */}
      <div style={{position: 'absolute', left: 80, top: 250}}>
        <Line f={f} at={t0 - 4} out={swap} size={190} align="left" stretch={120}>
          PEÇA
        </Line>
        <Line f={f} at={W('agora') - 4} out={swap + 2} size={190} align="left" stretch={120}>
          AGORA
        </Line>
      </div>

      {/* A ENTREGA MAIS RÁPIDA DA CIDADE */}
      <div style={{position: 'absolute', left: 80, top: 230}}>
        <Line f={f} at={tE - 4} size={104} align="left" stretch={112}>
          A ENTREGA
        </Line>
        <div style={{position: 'relative', display: 'inline-block', marginTop: 10}}>
          <div style={{position: 'absolute', inset: '-4px -26px -8px -22px', background: C.teal, borderRadius: 12, transform: `scaleX(${bar}) skewX(-10deg)`, transformOrigin: '0 50%'}} />
          <Line f={f} at={W('mais') - 4} size={124} align="left" stretch={108} style={{position: 'relative'}}>
            MAIS RÁPIDA
          </Line>
        </div>
        <Line f={f} at={tC - 6} size={104} align="left" stretch={112} style={{marginTop: 10}}>
          DA CIDADE.
        </Line>
      </div>

      {/* WhatsApp */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 820, display: 'flex', justifyContent: 'center'}}>
        <WaPill f={f} at={W('agora') + 14} />
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 960, textAlign: 'center', fontFamily: FONT_UI, fontWeight: 600, fontSize: 36, color: C.white, opacity: prog(f, W('agora') + 26, W('agora') + 40)}}>
        Peça pelo WhatsApp
      </div>

      <Mascote name="ele-joinha" f={f} at={W('agora') + 4} x={760} y={1930} h={1060} from="right" />
      <Mascote name="ela-joinha" f={f} at={tC - 2} x={330} y={1930} h={980} from="left" />
    </AbsoluteFill>
  );
};
