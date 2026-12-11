import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {C, N0, PERFUME, PRODUTOS, s, W} from '../config';
import {EASE, lerp, pop, prog} from '../lib/motion';
import {Easing} from 'remotion';
import {CalPage, PAGE, Rings, WineBg} from '../components/Kit';
import {FlipText} from '../components/Kit2';

/**
 * CENA 3 (v2) — "um único dia de ofertas na perfumaria. Tá de olho naquele perfume ou ainda falta escolher
 * um presente? Então já marca na agenda: dia doze de dezembro"
 * Fotos reais num tambor 3D que gira como roleta e trava no perfume exatamente no "perfume".
 * A foto sai do tambor, ganha fita e laço no "presente". No "Então" ela vira como folha de calendário:
 * o verso é a folha do dia 12. A caneta circula o 12; no "passe" a tinta vermelha se espalha e toma a tela.
 */
const N = 7;
const STEP = 360 / N;
const CW = 500;
const CH = 667;
const R = CH / 2 / Math.tan(Math.PI / N);
const DY = 1230;
const LEQUE = [PRODUTOS[0], PRODUTOS[1], PRODUTOS[2], PERFUME, PRODUTOS[3], PRODUTOS[4], PRODUTOS[5]];
const HERO = 3;

const X4 = (1080 - PAGE.w) / 2;
const Y4 = 640;

const SATIN_V = 'linear-gradient(90deg, #6E0718 0%, #C8102E 22%, #F0566C 46%, #D81B3A 58%, #8E0B20 100%)';
const SATIN_H = 'linear-gradient(180deg, #6E0718 0%, #C8102E 22%, #F0566C 46%, #D81B3A 58%, #8E0B20 100%)';

const Laco: React.FC<{k: number; wob: number}> = ({k, wob}) => (
  <svg width="420" height="300" viewBox="-210 -150 420 300" style={{overflow: 'visible'}}>
    <defs>
      <linearGradient id="lA" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#F0566C" />
        <stop offset="0.45" stopColor="#C8102E" />
        <stop offset="1" stopColor="#6E0718" />
      </linearGradient>
      <linearGradient id="lB" x1="1" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#F0566C" />
        <stop offset="0.45" stopColor="#C8102E" />
        <stop offset="1" stopColor="#6E0718" />
      </linearGradient>
    </defs>
    <g transform={`scale(${k})`}>
      <path d="M-14 10 L-90 140 L-60 128 L-44 150 L6 18 Z" fill="#9E0C25" transform={`rotate(${wob * 6})`} />
      <path d="M14 10 L92 136 L62 126 L48 150 L-6 18 Z" fill="#B30F2B" transform={`rotate(${-wob * 6})`} />
      <g transform={`rotate(${-wob * 9}) scale(${1 + wob * 0.06})`}>
        <path d="M-8 -4 C-60 -110 -200 -120 -190 -30 C-182 40 -80 30 -8 6 Z" fill="url(#lA)" />
        <path d="M-20 -2 C-70 -60 -150 -70 -160 -34" stroke="#6E0718" strokeWidth="6" fill="none" opacity="0.45" strokeLinecap="round" />
      </g>
      <g transform={`rotate(${wob * 9}) scale(${1 - wob * 0.06})`}>
        <path d="M8 -4 C60 -110 200 -120 190 -30 C182 40 80 30 8 6 Z" fill="url(#lB)" />
        <path d="M20 -2 C70 -60 150 -70 160 -34" stroke="#6E0718" strokeWidth="6" fill="none" opacity="0.45" strokeLinecap="round" />
      </g>
      <rect x="-30" y="-34" width="60" height="62" rx="20" fill="#B30F2B" />
      <rect x="-22" y="-28" width="20" height="50" rx="10" fill="#F0566C" opacity="0.55" />
    </g>
  </svg>
);

const Foto: React.FC<{src: string; blur?: number}> = ({src, blur = 0}) => (
  <div style={{position: 'absolute', inset: 0, borderRadius: 28, overflow: 'hidden', border: `5px solid ${C.cream}`, boxSizing: 'border-box', background: '#222'}}>
    <Img src={staticFile(`img/${src}`)} style={{width: '100%', height: '100%', objectFit: 'cover', filter: blur > 0.3 ? `blur(${blur}px)` : undefined}} />
  </div>
);

// círculo de caneta
const CIRC = (() => {
  const pts: [number, number][] = [];
  for (let i = 0; i <= 80; i++) {
    const t = (i / 80) * Math.PI * 2.2 - 1.95;
    const r = 1 + 0.035 * Math.sin(t * 3.1) + (i / 80) * 0.07;
    pts.push([350 + Math.cos(t) * 300 * r, 300 + Math.sin(t) * 248 * r]);
  }
  return pts;
})();
const CIRC_D = CIRC.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ');
const CIRC_LEN = CIRC.reduce((acc, p, i) => (i ? acc + Math.hypot(p[0] - CIRC[i - 1][0], p[1] - CIRC[i - 1][1]) : 0), 0);

export const S3_Vitrine: React.FC<{f: number}> = ({f}) => {
  const tU = W('unico');
  const tTa = W('Ta');
  const tPerf = W('perfume');
  const tOu = s(N0 + 10.0);
  const tEsc = s(N0 + 10.76);
  const tPres = W('presente');
  const tE = W('Entao');
  const tM = W('marca');
  const tA = W('agenda');
  const tD = W('doze3');
  const tDez = W('dezembro');
  const tPasse = W('passe');

  // ---- tambor ----
  const enter = prog(f, tU - 14, tU + 14, EASE.out);
  const spinK = prog(f, tU - 14, tPerf + 2, Easing.bezier(0.42, 0, 0.12, 1));
  const phiEnd = HERO * STEP + 360 * 3;
  const after = f - (tPerf + 2);
  const over = after > 0 ? 7 * Math.sin(after / 4.2) * Math.exp(-after / 9) : 0;
  const phi = phiEnd * spinK + over;
  const heroOn = f >= tPerf + 18;

  // ---- herói ----
  const pull = prog(f, tPerf + 18, tPerf + 44, EASE.inOut);
  const fk = prog(f, tE, tE + 26, EASE.inOut); // vira folha
  const sway = Math.sin((f - tPerf) / 38) * 9 * pull * (1 - fk);
  const wrapV = prog(f, tOu + 4, tOu + 26, EASE.inOut);
  const wrapH = prog(f, tOu + 18, tOu + 42, EASE.inOut);
  const bow = f >= tPres - 6 ? pop(f, tPres - 6, {damping: 8, stiffness: 220}) : 0;
  const wob = f >= tPres - 6 ? Math.sin((f - tPres + 6) / 3.2) * Math.exp(-(f - tPres + 6) / 14) : 0;
  const hw = lerp(CW, PAGE.w, fk);
  const hh = lerp(CH, PAGE.h, fk);
  const hcy = lerp(DY, Y4 + PAGE.h / 2, fk);
  const hz = lerp(140 * pull, 0, fk);
  const drumOut = Math.max(pull * 0.55, fk);

  // ---- agenda ----
  const flat = f >= tE + 26;
  const rings = f >= tE + 22 ? pop(f, tE + 22, {damping: 12, stiffness: 260}) : 0;
  const draw = prog(f, tM - 4, tM + 24, Easing.bezier(0.4, 0, 0.3, 1));
  const nib = CIRC[Math.min(80, Math.floor(draw * 80))];
  const push = prog(f, tD - 12, tPasse - 6, EASE.soft);
  const bleed = prog(f, tPasse - 16, tPasse + 6, Easing.bezier(0.6, 0, 0.9, 0.6));
  const cx = 540;
  const cy = Y4 + 205 + 300;

  return (
    <AbsoluteFill style={{overflow: 'hidden', background: C.wine}}>
      <WineBg f={f} />

      <div style={{position: 'absolute', inset: 0, transformOrigin: `${cx}px ${cy}px`, transform: `scale(${1 + push * 0.12}) rotate(${push * -2}deg)`}}>
        {/* tambor */}
        {fk < 1 && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              perspective: 1700,
              perspectiveOrigin: `540px ${DY}px`,
              opacity: (1 - drumOut) * enter,
              maskImage: 'linear-gradient(180deg, transparent 620px, #000 820px, #000 1640px, transparent 1860px)',
              WebkitMaskImage: 'linear-gradient(180deg, transparent 620px, #000 820px, #000 1640px, transparent 1860px)',
            }}
          >
            <div style={{position: 'absolute', left: 540, top: DY, transformStyle: 'preserve-3d', transform: `translateY(${(1 - enter) * 500}px) translateZ(${-R}px)`}}>
              {LEQUE.map((src, i) => {
                if (i === HERO && heroOn) return null;
                let a = i * STEP - phi;
                a = ((((a + 180) % 360) + 360) % 360) - 180;
                if (Math.abs(a) > 95) return null;
                const lit = Math.cos((a * Math.PI) / 180);
                return (
                  <div key={src} style={{position: 'absolute', left: -CW / 2, top: -CH / 2, width: CW, height: CH, transform: `rotateX(${a}deg) translateZ(${R}px)`, backfaceVisibility: 'hidden'}}>
                    <Foto src={src} blur={heroOn ? 6 : 0} />
                    <div style={{position: 'absolute', inset: 0, borderRadius: 28, background: '#1A0206', opacity: (1 - lit) * 0.85 + (heroOn ? 0.35 : 0)}} />
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* herói: perfume que sai do tambor e vira folha */}
        {heroOn && !flat && (
          <div style={{position: 'absolute', inset: 0, perspective: 1700, perspectiveOrigin: `540px ${hcy}px`}}>
            <div style={{position: 'absolute', left: 540 - hw / 2, top: hcy - hh / 2, width: hw, height: hh, transformStyle: 'preserve-3d', transform: `translateZ(${hz}px) rotateY(${sway}deg) rotateX(${fk * 180}deg)`}}>
              <div style={{position: 'absolute', inset: 0, backfaceVisibility: 'hidden', boxShadow: '0 50px 80px rgba(15,0,4,0.6)', borderRadius: 28}}>
                <Foto src={PERFUME} />
                <div style={{position: 'absolute', inset: 0, borderRadius: 28, overflow: 'hidden'}}>
                  <div style={{position: 'absolute', left: hw * 0.62 - 24, top: 0, width: 48, height: hh * wrapV, background: SATIN_V, boxShadow: '0 0 12px rgba(0,0,0,0.4)'}} />
                  <div style={{position: 'absolute', left: 0, top: hh * 0.3 - 24, width: hw * wrapH, height: 48, background: SATIN_H, boxShadow: '0 0 12px rgba(0,0,0,0.4)'}} />
                  <div style={{position: 'absolute', inset: 0, background: `linear-gradient(180deg, rgba(255,255,255,${0.2 * Math.sin(fk * Math.PI)}), rgba(20,0,5,${0.6 * fk}))`}} />
                </div>
                {bow > 0.001 && (
                  <div style={{position: 'absolute', left: hw * 0.62 - 210 * 0.6, top: hh * 0.3 - 150 * 0.6, width: 420 * 0.6, height: 300 * 0.6}}>
                    <div style={{transform: 'scale(0.6)', transformOrigin: '0 0', filter: 'drop-shadow(0 10px 12px rgba(0,0,0,0.45))'}}>
                      <Laco k={bow} wob={wob} />
                    </div>
                  </div>
                )}
              </div>
              {/* verso = folha do dia 12 */}
              <div style={{position: 'absolute', inset: 0, transform: 'rotateX(180deg)', backfaceVisibility: 'hidden'}}>
                <div style={{position: 'absolute', left: 0, top: 0, width: PAGE.w, height: PAGE.h, transformOrigin: '0 0', transform: `scale(${hw / PAGE.w}, ${hh / PAGE.h})`}}>
                  <CalPage n={12} style={{left: 0, top: 0}} />
                  <div style={{position: 'absolute', inset: 0, borderRadius: 26, background: '#1A0206', opacity: 0.5 * (1 - fk)}} />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* agenda */}
        {flat && (
          <>
            <div style={{position: 'absolute', left: X4 - 10, top: Y4 + PAGE.h - 30, width: PAGE.w + 20, height: 100, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(0,0,0,0.6), rgba(0,0,0,0) 70%)'}} />
            <CalPage n={12} style={{left: X4, top: Y4, boxShadow: '0 50px 80px rgba(15,0,4,0.55)'}} />
            <div style={{position: 'absolute', left: 0, top: 0, transform: `translateY(${(1 - rings) * -60}px)`, opacity: Math.min(1, rings * 3)}}>
              <Rings x={X4} y={Y4} />
            </div>
            <svg width={700} height={600} viewBox="0 0 700 600" style={{position: 'absolute', left: X4, top: Y4 + 205, overflow: 'visible'}}>
              <path d={CIRC_D} fill="none" stroke={C.red} strokeWidth={24} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={CIRC_LEN} strokeDashoffset={CIRC_LEN * (1 - draw)} opacity={0.94} />
              <path d={CIRC_D} fill="none" stroke="#E8304C" strokeWidth={8} strokeLinecap="round" strokeDasharray={CIRC_LEN} strokeDashoffset={CIRC_LEN * (1 - draw)} opacity={0.5} transform="translate(-3 -4)" />
              {draw > 0 && draw < 1 && <circle cx={nib[0]} cy={nib[1]} r={15} fill="#E8304C" />}
            </svg>
          </>
        )}
      </div>

      {/* textos */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 200}}>
        <FlipText f={f} at={tU - 6} out={tTa - 24} text="Um único dia" size={124} weight={900} />
        <div style={{height: 10}} />
        <FlipText f={f} at={W('ofertas') - 8} out={tTa - 22} text="de ofertas" size={124} weight={900} />
        <div style={{height: 10}} />
        <FlipText f={f} at={W('perfumaria') - 8} out={tTa - 20} text="na perfumaria" size={124} italic weight={700} color={C.goldLight} />
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 240}}>
        <FlipText f={f} at={tTa - 6} out={tOu - 22} text="TÁ DE OLHO" size={66} font="sans" weight={700} track={0.24} color={C.gold} stagger={2} />
        <div style={{height: 18}} />
        <FlipText f={f} at={tPerf - 10} out={tOu - 20} text="naquele perfume?" size={112} italic weight={800} />
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 240}}>
        <FlipText f={f} at={tOu - 4} out={tE - 18} text="OU AINDA FALTA" size={66} font="sans" weight={700} track={0.24} color={C.gold} stagger={1.8} />
        <div style={{height: 18}} />
        <FlipText f={f} at={tEsc - 10} out={tE - 16} text="escolher um presente?" size={102} italic weight={800} stagger={1.2} />
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 240}}>
        <FlipText f={f} at={tE + 2} text="ENTÃO JÁ MARCA" size={66} font="sans" weight={700} track={0.24} color={C.gold} stagger={1.8} />
        <div style={{height: 18}} />
        <FlipText f={f} at={tA - 10} text="na agenda:" size={124} italic weight={800} />
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1545}}>
        <FlipText f={f} at={tD - 12} text="dia 12 de" size={104} weight={900} />
        <div style={{height: 4}} />
        <FlipText f={f} at={tDez - 10} text="dezembro" size={104} italic weight={700} color={C.goldLight} />
      </div>

      {/* tinta vermelha que se espalha a partir do círculo */}
      {bleed > 0 && (
        <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
          <defs>
            <filter id="borda" x="-20%" y="-20%" width="140%" height="140%">
              <feTurbulence type="fractalNoise" baseFrequency="0.012" numOctaves="3" seed="8" />
              <feDisplacementMap in="SourceGraphic" scale={90} />
            </filter>
          </defs>
          <circle cx={cx} cy={cy - 40} r={lerp(60, 1750, bleed)} fill={C.red} filter="url(#borda)" />
        </svg>
      )}
    </AbsoluteFill>
  );
};
