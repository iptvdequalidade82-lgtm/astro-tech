import React from 'react';
import {C, FONT, INFO, TYPE} from '../config';
import {prog} from '../lib/motion';

/** Faixa discreta "Imagens meramente ilustrativas." — dentro da área segura do Reels.
 *  med: acrescenta acima a advertência obrigatória de medicamento (legível, em destaque). */
export const Aviso: React.FC<{f: number; start: number; end?: number; top?: number; med?: boolean}> = ({f, start, end = 1e9, top = 1626, med}) => {
  const a = prog(f, start, start + 12) * (1 - prog(f, end - 10, end));
  if (a <= 0) return null;
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: med ? top - 108 : top, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, opacity: a}}>
      {med && (
        <div style={{padding: '12px 26px 11px', borderRadius: 16, background: 'rgba(52,0,6,0.82)', color: '#FFFFFF', fontFamily: FONT.round, fontWeight: 800, fontSize: 30, lineHeight: 1.25, letterSpacing: 0.3, textAlign: 'center'}}>
          {INFO.advertencia.split(', ').map((l, i, arr) => (<div key={i}>{l}{i < arr.length - 1 ? ',' : ''}</div>))}
        </div>
      )}
      <div style={{padding: '8px 20px 7px', borderRadius: 14, background: 'rgba(52,0,6,0.5)', color: '#FFFFFF', fontFamily: FONT.round, fontWeight: 600, fontSize: 23, letterSpacing: 0.2}}>{INFO.ilustrativas}</div>
    </div>
  );
};

/** Fundo amarelo de estúdio (mesmo desenho do RedStage). */
export const YellowStage: React.FC<{cx?: number; cy?: number}> = ({cx = 540, cy = 860}) => (
  <div style={{position: 'absolute', inset: 0, overflow: 'hidden'}}>
    <div style={{position: 'absolute', inset: 0, background: `radial-gradient(circle at ${cx}px ${cy}px, ${C.yellowHot} 0%, ${C.yellow} 38%, #F6BE12 78%, ${C.yellowDeep} 100%)`}} />
    <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 60%, rgba(120,50,0,0.22) 100%)'}} />
  </div>
);

export const PinIcon: React.FC<{w: number; fill: string; dot: string}> = ({w, fill, dot}) => (
  <svg width={w} height={w * 1.25} viewBox="0 0 24 30">
    <path d="M12 0C5.4 0 0 5.2 0 11.7 0 20.4 12 30 12 30s12-9.6 12-18.3C24 5.2 18.6 0 12 0z" fill={fill} stroke={C.maroon} strokeWidth={1.6} />
    <circle cx="12" cy="11.5" r="4.6" fill={dot} />
  </svg>
);

export const WhatsIcon: React.FC<{size: number}> = ({size}) => (
  <svg width={size} height={size} viewBox="0 0 48 48">
    <path d="M24 2.5C12.1 2.5 2.5 12 2.5 23.6c0 4 1.1 7.7 3.1 10.9L3 45.5l11.4-3c3 1.6 6.3 2.4 9.6 2.4 11.9 0 21.5-9.5 21.5-21.2S35.9 2.5 24 2.5z" fill="#25B04A" />
    <path d="M17.5 13.5c.6-.6 1.6-.6 2.1.1l2.6 3.4c.4.6.4 1.4-.1 1.9l-1.7 1.8c1.2 2.6 3.2 4.6 5.8 5.8l1.8-1.7c.5-.5 1.3-.5 1.9-.1l3.4 2.6c.7.5.7 1.5.1 2.1l-1.9 1.9c-1.2 1.2-3 1.6-4.6 1C20.6 30.3 17.7 27.4 15.6 21.3c-.6-1.6-.2-3.4 1-4.6z" fill="#fff" />
  </svg>
);

/**
 * Fita de "ATENÇÃO" (faixa de sinalização): listras amarelo/bordô nas bordas e texto correndo.
 * Atravessa a tela em diagonal; `enter` 0→1 a faz deslizar para dentro.
 */
export const Fita: React.FC<{f: number; top: number; rot: number; dir: 1 | -1; enter: number; speed?: number}> = ({f, top, rot, dir, enter, speed = 3.2}) => {
  const H = 96;
  const shift = ((f * speed * dir) % 560) - 560;
  const words = Array.from({length: 12});
  return (
    <div style={{position: 'absolute', left: -300, width: 1680, top, height: H, transform: `rotate(${rot}deg) translateX(${(1 - enter) * 1700 * -dir}px)`, boxShadow: '0 14px 30px rgba(40,0,4,0.45)'}}>
      <div style={{position: 'absolute', inset: 0, background: C.yellow, overflow: 'hidden'}}>
        <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 14, background: `repeating-linear-gradient(135deg, ${C.maroon} 0 18px, ${C.yellow} 18px 36px)`}} />
        <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 14, background: `repeating-linear-gradient(135deg, ${C.maroon} 0 18px, ${C.yellow} 18px 36px)`}} />
        <div style={{position: 'absolute', top: 14, bottom: 14, left: shift, display: 'flex', alignItems: 'center', gap: 34, whiteSpace: 'nowrap'}}>
          {words.map((_, i) => (
            <span key={i} style={{...TYPE.head, fontSize: 58, lineHeight: 1, color: C.red, letterSpacing: 2, display: 'inline-flex', alignItems: 'center', gap: 34}}>
              ATENÇÃO
              <span style={{width: 14, height: 14, borderRadius: 7, background: C.red, display: 'inline-block'}} />
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};
