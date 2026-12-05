import React from 'react';
import {C, FONT, INFO} from '../config';
import {clamp01, EASE, lerp, pop, prog} from '../lib/motion';

/** Frase obrigatória do Ministério da Saúde (NBCAL) — faixa fixa, legível, dentro da área segura. */
export const AvisoMS: React.FC<{f: number; start: number; top?: number}> = ({f, start, top = 1592}) => {
  const a = prog(f, start, start + 14);
  return (
    <div style={{position: 'absolute', left: 44, right: 44, top, opacity: a, transform: `translateY(${(1 - a) * 20}px)`, padding: '10px 22px 9px', borderRadius: 18, background: 'rgba(60,0,6,0.62)', border: '2px solid rgba(255,210,31,0.55)', color: '#FFFFFF', fontFamily: FONT.round, fontWeight: 600, fontSize: 25, lineHeight: 1.25, textAlign: 'center', letterSpacing: 0.1}}>
      {INFO.avisoMS}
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

/** Etiqueta promocional pendurada por cordão (sem preço: só "OFERTA"). Balança como pêndulo amortecido. */
export const HangTag: React.FC<{f: number; start: number; x: number; len: number; tone: 'yellow' | 'white'; tilt?: number; seed?: number}> = ({f, start, x, len, tone, tilt = 0, seed = 0}) => {
  const t = f - start;
  const drop = pop(f, start, {damping: 9, stiffness: 120, mass: 1});
  const swing = t < 0 ? 0 : 22 * Math.exp(-t / 50) * Math.sin(t / 9 + seed) + 3.5 * Math.sin(t / 31 + seed * 2) + tilt;
  const bg = tone === 'yellow' ? 'linear-gradient(180deg,#FFF07A,#FFD21F 50%,#FFB300)' : 'linear-gradient(180deg,#FFFFFF,#FFEFDF)';
  return (
    <div style={{position: 'absolute', left: x - 2, top: -20, width: 4, height: len, transformOrigin: '50% 0', opacity: clamp01(drop * 1.6), transform: `translateY(${(clamp01(drop) - 1) * 140}px) rotate(${swing}deg)`}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: 4, height: len, background: 'linear-gradient(90deg,#F6E7D0,#C8A77E)'}} />
      <div style={{position: 'absolute', left: -118, top: len - 8, width: 240, height: 150, perspective: 800}}>
        <div style={{width: '100%', height: '100%', transform: `rotateY(${Math.sin(t / 23 + seed) * 18}deg)`, position: 'relative'}}>
          <div style={{position: 'absolute', inset: 0, clipPath: 'polygon(22% 0,78% 0,100% 18%,100% 100%,0 100%,0 18%)', background: '#7A0510', transform: 'translate(6px, 9px)', opacity: 0.85}} />
          <div style={{position: 'absolute', inset: 0, clipPath: 'polygon(22% 0,78% 0,100% 18%,100% 100%,0 100%,0 18%)', background: C.maroon}} />
          <div style={{position: 'absolute', inset: 6, clipPath: 'polygon(21% 0,79% 0,100% 17%,100% 100%,0 100%,0 17%)', background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center', paddingTop: 30}}>
            <span style={{fontFamily: FONT.display, fontWeight: 900, fontStretch: '78%', fontSize: 66, color: C.red, letterSpacing: 1, lineHeight: 1}}>OFERTA</span>
          </div>
          <div style={{position: 'absolute', left: 104, top: 14, width: 30, height: 30, borderRadius: '50%', background: C.redNight, boxShadow: 'inset 0 3px 4px rgba(0,0,0,0.5)'}} />
        </div>
      </div>
    </div>
  );
};

/** Selo redondo "2 DIAS" com borda serrilhada girando. */
export const SealDias: React.FC<{f: number; start: number; size: number}> = ({f, start, size}) => {
  const p = pop(f, start, {damping: 9, stiffness: 180});
  const teeth = 28;
  const pts = Array.from({length: teeth * 2}, (_, i) => {
    const a = (i / (teeth * 2)) * Math.PI * 2;
    const r = i % 2 ? 46 : 50;
    return `${50 + r * Math.cos(a)}% ${50 + r * Math.sin(a)}%`;
  }).join(',');
  return (
    <div style={{width: size, height: size, position: 'relative', transform: `scale(${p}) rotate(${(1 - clamp01(p)) * -120 - 8}deg)`}}>
      <div style={{position: 'absolute', inset: 0, clipPath: `polygon(${pts})`, background: C.maroon, transform: `rotate(${f * 0.6}deg) translate(4px, 8px)`, opacity: 0.6}} />
      <div style={{position: 'absolute', inset: 0, clipPath: `polygon(${pts})`, background: 'linear-gradient(180deg,#FFF07A,#FFD21F 50%,#FFAE00)', transform: `rotate(${f * 0.6}deg)`}} />
      <div style={{position: 'absolute', inset: size * 0.1, borderRadius: '50%', border: `${size * 0.025}px dashed ${C.red}`}} />
      <div style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontFamily: FONT.display, fontWeight: 900, fontStretch: '78%', color: C.red, lineHeight: 0.82}}>
        <span style={{fontSize: size * 0.5, textShadow: `0 ${size * 0.02}px 0 ${C.maroon}`}}>2</span>
        <span style={{fontSize: size * 0.2, color: C.maroon}}>DIAS</span>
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

/** Calendário de mesa 3D: folhas viram (contando até o dia) e assentam no número. */
export const DeskCalendar: React.FC<{f: number; enter: number; flipFrom: number; land: number; target: number; w: number; h: number}> = ({f, enter, flipFrom, land, target, w, h}) => {
  const e = pop(f, enter, {damping: 14, stiffness: 120, mass: 1});
  const raw = prog(f, flipFrom, land, EASE.out) * (target - 1);
  const cur = Math.min(target, 1 + Math.floor(raw));
  const frac = raw - Math.floor(raw);
  const flipping = cur < target && f >= flipFrom;
  const bump = f >= land ? 1 + 0.07 * Math.sin(Math.min(1, (f - land) / 14) * Math.PI) : 1;
  const hd = h * 0.24;
  const num = (n: number) => String(n).padStart(2, '0');
  const page = (n: number, style: React.CSSProperties = {}) => (
    <div style={{position: 'absolute', left: 0, right: 0, top: hd, bottom: 0, background: 'linear-gradient(180deg,#FFFFFF 0%,#FFF6EA 100%)', borderBottomLeftRadius: 26, borderBottomRightRadius: 26, display: 'flex', alignItems: 'center', justifyContent: 'center', ...style}}>
      <span style={{fontFamily: FONT.display, fontWeight: 900, fontStretch: '80%', fontSize: h * 0.62, color: C.red, lineHeight: 1, marginTop: h * 0.04, letterSpacing: -2}}>{num(n)}</span>
    </div>
  );
  return (
    <div style={{width: w, height: h, perspective: 1600, transform: `translateY(${(1 - clamp01(e)) * 900}px) scale(${bump})`}}>
      <div style={{position: 'relative', width: w, height: h, transformStyle: 'preserve-3d', transform: `rotateX(${lerp(55, 6, clamp01(e))}deg)`, transformOrigin: '50% 100%'}}>
        {/* bloco de folhas (espessura) */}
        {[5, 4, 3, 2, 1].map((k) => (
          <div key={k} style={{position: 'absolute', left: k * 1.5, right: k * 1.5, top: hd, bottom: -k * 5, background: k % 2 ? '#EAD9C4' : '#F7EDE0', borderBottomLeftRadius: 26, borderBottomRightRadius: 26, boxShadow: k === 5 ? '0 30px 40px rgba(40,0,4,0.45)' : undefined}} />
        ))}
        {page(cur < target ? cur + 1 : target)}
        {flipping && (
          <div style={{position: 'absolute', inset: 0, transformOrigin: `50% ${hd}px`, transform: `rotateX(${frac * 115}deg)`, opacity: 1 - clamp01((frac - 0.75) * 4), backfaceVisibility: 'hidden'}}>
            {page(cur, {boxShadow: '0 -10px 20px rgba(0,0,0,0.15)', backfaceVisibility: 'hidden'})}
          </div>
        )}
        {/* sombra da folha virando */}
        {flipping && <div style={{position: 'absolute', left: 0, right: 0, top: hd, height: (h - hd) * (1 - frac), background: `linear-gradient(180deg, rgba(90,7,16,${0.25 * (1 - frac)}), rgba(90,7,16,0))`}} />}
        {/* cabeçalho */}
        <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: hd, borderTopLeftRadius: 26, borderTopRightRadius: 26, background: 'linear-gradient(180deg,#FF3B3F 0%,#E0101A 55%,#B00812 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: 'inset 0 -6px 0 rgba(90,7,16,0.35)'}}>
          <span style={{fontFamily: FONT.round, fontWeight: 800, fontSize: hd * 0.36, color: '#FFFFFF', letterSpacing: 4, marginTop: hd * 0.14}}>DEZEMBRO</span>
        </div>
        {/* argolas */}
        {[0.22, 0.4, 0.6, 0.78].map((x) => (
          <div key={x} style={{position: 'absolute', left: w * x - 11, top: -hd * 0.22, width: 22, height: hd * 0.5, borderRadius: 11, background: 'linear-gradient(90deg,#9C9C9C,#FFFFFF 45%,#8A8A8A)', boxShadow: '0 4px 4px rgba(0,0,0,0.4)'}} />
        ))}
      </div>
    </div>
  );
};
