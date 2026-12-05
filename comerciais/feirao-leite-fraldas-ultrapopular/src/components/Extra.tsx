import React from 'react';
import {Img, staticFile} from 'remotion';
import {C, FONT, INFO} from '../config';
import {clamp01, EASE, lerp, pop, prog} from '../lib/motion';

/** Frase obrigatória do Ministério da Saúde (NBCAL) + "imagens meramente ilustrativas" — faixa fixa, legível, dentro da área segura. */
export const AvisoMS: React.FC<{f: number; start: number; top?: number}> = ({f, start, top = 1592}) => {
  const a = prog(f, start, start + 14);
  return (
    <div style={{position: 'absolute', left: 44, right: 44, top, opacity: a, transform: `translateY(${(1 - a) * 20}px)`, padding: '10px 22px 9px', borderRadius: 18, background: 'rgba(52,0,6,0.55)', color: '#FFFFFF', fontFamily: FONT.round, fontWeight: 600, fontSize: 25, lineHeight: 1.25, textAlign: 'center', letterSpacing: 0.1}}>
      {INFO.avisoMS}
      <div style={{fontSize: 21, fontWeight: 600, opacity: 0.8, marginTop: 4}}>Imagens dos produtos meramente ilustrativas.</div>
    </div>
  );
};

/** Visto desenhado à mão (traço que se desenha). */
export const Check: React.FC<{f: number; start: number; size: number}> = ({f, start, size}) => {
  const p = prog(f, start, start + 12, EASE.out);
  const L = 60;
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" style={{overflow: 'visible'}}>
      <path d="M6 21 L16 31 L35 7" fill="none" stroke={C.red} strokeWidth={6.5} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={L} strokeDashoffset={L * (1 - p)} />
    </svg>
  );
};

/** Selo "2 DIAS": círculo chapado amarelo, entra com escala suave (sem girar). */
export const SealDias: React.FC<{f: number; start: number; size: number}> = ({f, start, size}) => {
  const p = pop(f, start, {stiffness: 160});
  return (
    <div style={{width: size, height: size, position: 'relative', opacity: clamp01(p * 2), transform: `scale(${lerp(0.6, 1, p)})`}}>
      <div style={{position: 'absolute', inset: 0, borderRadius: '50%', background: C.yellow, boxShadow: `0 ${size * 0.035}px 0 #7A0510, 0 ${size * 0.1}px ${size * 0.16}px rgba(50,0,6,0.35)`}} />
      <div style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontFamily: FONT.display, fontWeight: 900, fontStretch: '78%', color: C.red, lineHeight: 0.8}}>
        <span style={{fontSize: size * 0.52}}>2</span>
        <span style={{fontSize: size * 0.19, marginTop: size * 0.02, letterSpacing: size * 0.01}}>DIAS</span>
      </div>
    </div>
  );
};

/** Pódio amarelo (cilindro). */
export const Podium: React.FC<{cx: number; top: number; w: number; h: number; p: number}> = ({cx, top, w, h, p}) => {
  const eh = w * 0.2;
  return (
    <div style={{position: 'absolute', left: cx - w / 2, top, width: w, height: h + eh, transform: `translateY(${(1 - p) * 500}px) scaleX(${lerp(0.6, 1, p)})`, opacity: clamp01(p * 3)}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: eh / 2, height: h, background: 'linear-gradient(90deg,#C77700 0%,#FFC21A 22%,#FFE36B 42%,#FFC21A 62%,#B86200 100%)', borderBottomLeftRadius: '50% ' + eh / 2 + 'px', borderBottomRightRadius: '50% ' + eh / 2 + 'px'}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: eh / 2 + h * 0.18, height: h * 0.16, background: 'linear-gradient(90deg,#7A0510,#E0101A 30%,#FF4A4A 45%,#E0101A 60%,#7A0510)'}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: eh, borderRadius: '50%', background: 'radial-gradient(ellipse at 50% 40%, #FFF3A6 0%, #FFD84A 55%, #F0A300 100%)', boxShadow: 'inset 0 -6px 10px rgba(150,70,0,0.45)'}} />
    </div>
  );
};

/**
 * Calendário de mesa realista (foto gerada sem texto). "DEZEMBRO" e o número são impressos por nós (multiply sobre o papel);
 * as folhas viram contando até o dia usando a própria textura da folha.
 */
const CAL = {iw: 1206, ih: 967, headTop: 83, headBot: 162, pageL: 14, pageR: 1192, pageBot: 905};
export const DeskCalendar: React.FC<{f: number; enter: number; flipFrom: number; land: number; target: number; w: number}> = ({f, enter, flipFrom, land, target, w}) => {
  const k = w / CAL.iw;
  const h = CAL.ih * k;
  const e = pop(f, enter, {stiffness: 120, mass: 1});
  const raw = prog(f, flipFrom, land, EASE.out) * (target - 1);
  const cur = Math.min(target, 1 + Math.floor(raw));
  const frac = raw - Math.floor(raw);
  const flipping = cur < target && f >= flipFrom;
  const bump = f >= land ? 1 + 0.04 * Math.sin(Math.min(1, (f - land) / 14) * Math.PI) : 1;
  const src = staticFile('flow/calendario-mesa.png');
  const page = {left: CAL.pageL * k, top: CAL.headBot * k, width: (CAL.pageR - CAL.pageL) * k, height: (CAL.pageBot - CAL.headBot) * k};
  const num = (n: number) => String(n).padStart(2, '0');
  const printed = (n: number) => (
    <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', mixBlendMode: 'multiply'}}>
      <span style={{fontFamily: FONT.display, fontWeight: 900, fontStretch: '80%', fontSize: page.height * 0.86, color: '#D0101C', lineHeight: 1, letterSpacing: -2, marginTop: page.height * 0.04}}>{num(n)}</span>
    </div>
  );
  const pageTex: React.CSSProperties = {backgroundImage: `url(${src})`, backgroundSize: `${w}px ${h}px`, backgroundPosition: `${-page.left}px ${-page.top}px`};
  return (
    <div style={{width: w, height: h, perspective: 1600, transform: `translateY(${(1 - clamp01(e)) * 900}px) scale(${bump})`}}>
      <div style={{position: 'relative', width: w, height: h, transformStyle: 'preserve-3d', transform: `rotateX(${lerp(55, 4, clamp01(e))}deg)`, transformOrigin: '50% 100%'}}>
        <Img src={src} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', filter: 'drop-shadow(0 28px 30px rgba(40,0,4,0.5))'}} />
        {/* folha da frente (número impresso) */}
        <div style={{position: 'absolute', ...page}}>{printed(cur < target ? cur + 1 : target)}</div>
        {/* folha virando: mesma textura do papel, gira presa no topo */}
        {flipping && (
          <div style={{position: 'absolute', ...page, transformOrigin: '50% 0', transform: `rotateX(${frac * 115}deg)`, opacity: 1 - clamp01((frac - 0.75) * 4), backfaceVisibility: 'hidden', ...pageTex, boxShadow: '0 -8px 18px rgba(0,0,0,0.12)'}}>
            {printed(cur)}
          </div>
        )}
        {flipping && <div style={{position: 'absolute', left: page.left, width: page.width, top: page.top, height: page.height * (1 - frac), background: `linear-gradient(180deg, rgba(60,0,6,${0.22 * (1 - frac)}), rgba(60,0,6,0))`}} />}
        {/* "DEZEMBRO" impresso no cabeçalho vermelho */}
        <div style={{position: 'absolute', left: 0, right: 0, top: CAL.headTop * k + 10 * k, height: (CAL.headBot - CAL.headTop) * k, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
          <span style={{fontFamily: FONT.round, fontWeight: 800, fontSize: (CAL.headBot - CAL.headTop) * k * 0.58, color: '#FFFFFF', letterSpacing: 4, opacity: 0.95}}>DEZEMBRO</span>
        </div>
      </div>
    </div>
  );
};
