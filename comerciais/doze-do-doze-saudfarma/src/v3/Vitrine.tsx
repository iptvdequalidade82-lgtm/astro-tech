import React from 'react';
import {AbsoluteFill, staticFile} from 'remotion';
import {N0, s, W} from '../config';
import {EASE, pop, prog} from '../lib/motion';
import {K, P, passEdge, PassBy, Prod, RiseWord} from './kit';

/**
 * VITRINE — "um único dia de ofertas na perfumaria. Tá de olho naquele perfume ou ainda falta escolher um presente?"
 * Um único estúdio com três cenários; a câmera anda de um para o outro e um produto passando rente à câmera
 * troca o fundo (branco → vermelho → branco). Palavra gigante em duas camadas: a metade de baixo passa na frente dos produtos.
 * No "presente" uma fita de cetim abraça os frascos (recortada no formato deles) e o laço fecha.
 */
const FL = 1420;
const FL3 = 1470;

const Laco: React.FC<{k: number; wob: number}> = ({k, wob}) => (
  <svg width="420" height="300" viewBox="-210 -150 420 300" style={{overflow: 'visible'}}>
    <defs>
      <linearGradient id="v3lA" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#F0566C" />
        <stop offset="0.45" stopColor="#C8102E" />
        <stop offset="1" stopColor="#7A0719" />
      </linearGradient>
      <linearGradient id="v3lB" x1="1" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#F0566C" />
        <stop offset="0.45" stopColor="#C8102E" />
        <stop offset="1" stopColor="#7A0719" />
      </linearGradient>
    </defs>
    <g transform={`scale(${k})`}>
      <path d="M-14 10 L-90 140 L-60 128 L-44 150 L6 18 Z" fill="#9E0C25" transform={`rotate(${wob * 6})`} />
      <path d="M14 10 L92 136 L62 126 L48 150 L-6 18 Z" fill="#B30F2B" transform={`rotate(${-wob * 6})`} />
      <g transform={`rotate(${-wob * 9})`}>
        <path d="M-8 -4 C-60 -110 -200 -120 -190 -30 C-182 40 -80 30 -8 6 Z" fill="url(#v3lA)" />
        <path d="M-20 -2 C-70 -60 -150 -70 -160 -34" stroke="#7A0719" strokeWidth="6" fill="none" opacity="0.4" strokeLinecap="round" />
      </g>
      <g transform={`rotate(${wob * 9})`}>
        <path d="M8 -4 C60 -110 200 -120 190 -30 C182 40 80 30 8 6 Z" fill="url(#v3lB)" />
        <path d="M20 -2 C70 -60 150 -70 160 -34" stroke="#7A0719" strokeWidth="6" fill="none" opacity="0.4" strokeLinecap="round" />
      </g>
      <rect x="-30" y="-34" width="60" height="62" rx="20" fill="#B30F2B" />
      <rect x="-22" y="-28" width="20" height="50" rx="10" fill="#F0566C" opacity="0.55" />
    </g>
  </svg>
);

/** Palavra gigante em duas camadas (atrás e, só a metade de baixo, na frente dos produtos). */
const BigWord: React.FC<{f: number; text: string; at: number; out?: number; top: number; size: number; color: string; front?: boolean}> = ({f, text, at, out, top, size, color, front}) => (
  <div style={{position: 'absolute', left: 0, right: 0, top, clipPath: front ? 'inset(56% 0 0 0)' : undefined}}>
    <RiseWord f={f} text={text} at={at} out={out} size={size} color={color} weight={800} track={-0.045} stagger={2.2} />
  </div>
);

export const Vitrine: React.FC<{f: number}> = ({f}) => {
  const clear = f >= W('Entao') - 6;
  const tU = W('unico');
  const tOf = W('ofertas');
  const tPa = W('perfumaria');
  const tTa = W('Ta');
  const tPerf = W('perfume');
  const tOu = s(N0 + 10.0);
  const tEsc = s(N0 + 10.76);
  const tPres = W('presente');
  const tE = W('Entao');

  // câmera entre cenários
  const w2 = {a: tPa - 14, b: tPa + 10, w: 1250};
  const w3 = {a: tTa - 16, b: tTa + 8, w: 1100};
  const cam2 = prog(f, w2.a, w2.b + 8, EASE.inOut);
  const cam3 = prog(f, w3.a, w3.b + 8, EASE.inOut);
  const camSpeed = Math.abs(prog(f, w2.a, w2.b + 8, EASE.inOut) - prog(f - 1, w2.a, w2.b + 8, EASE.inOut)) + Math.abs(cam3 - prog(f - 1, w3.a, w3.b + 8, EASE.inOut));
  const bl = Math.min(10, camSpeed * 1180 / 6);
  const x1 = -1180 * cam2;
  const x2 = 1180 * (1 - cam2) - 1180 * cam3;
  const x3 = 1180 * (1 - cam3);

  const clip2 = f < w2.a ? 'inset(0 0 0 100%)' : f <= w2.b ? `inset(0 0 0 ${Math.max(0, passEdge(f, w2.a, w2.b, w2.w))}px)` : 'inset(0)';
  const clip3 = f < w3.a ? 'inset(0 0 0 100%)' : f <= w3.b ? `inset(0 0 0 ${Math.max(0, passEdge(f, w3.a, w3.b, w3.w))}px)` : 'inset(0)';

  // presente
  const band = prog(f, tOu + 12, tOu + 50, EASE.inOut);
  const bow = f >= tPres - 6 ? pop(f, tPres - 6, {damping: 8, stiffness: 220}) : 0;
  const wob = f >= tPres - 6 ? Math.sin((f - tPres + 6) / 3.2) * Math.exp(-(f - tPres + 6) / 14) : 0;
  const leave = prog(f, tE - 4, tE + 12, EASE.in);
  const out3 = prog(f, tE - 6, tE + 8, EASE.in);

  return (
    <AbsoluteFill style={{overflow: 'hidden', background: clear ? 'transparent' : K.white}}>
      {/* ---------- cenário 1: branco ---------- */}
      {f < w2.b + 10 && (
        <div style={{position: 'absolute', inset: 0, transform: `translateX(${x1}px)`}}>
          <div style={{position: 'absolute', left: 0, right: 0, top: FL + 40, height: 600, background: K.floor}} />
          <div style={{position: 'absolute', left: 0, right: 0, top: 200}}>
            <RiseWord f={f} text="Um único dia" at={tU - 6} size={108} stagger={1.6} />
          </div>
          <div style={{position: 'absolute', left: 0, right: 0, top: 320}}>
            <RiseWord f={f} text="de ofertas" at={tOf - 6} size={108} color={K.red} stagger={1.8} />
          </div>
          <Prod f={f} k="protetor" h={800} x={545} floor={FL} arrive={tU + 6} phase={1.1} blur={bl} rz={2} />
          <Prod f={f} k="milk" h={700} x={285} floor={FL} arrive={tU} phase={0} blur={bl} rz={-5} />
          <Prod f={f} k="espuma" h={720} x={800} floor={FL} arrive={tU + 12} phase={2} blur={bl} rz={6} />
        </div>
      )}

      {/* ---------- cenário 2: vermelho, "na perfumaria" ---------- */}
      {f >= w2.a && f < w3.b + 10 && (
        <AbsoluteFill style={{clipPath: clip2}}>
          <AbsoluteFill style={{background: K.red}} />
          <div style={{position: 'absolute', inset: 0, transform: `translateX(${x2}px)`}}>
            <div style={{position: 'absolute', left: 0, right: 0, top: FL + 40, height: 600, background: 'rgba(60,0,10,0.12)'}} />
            <div style={{position: 'absolute', left: 0, right: 0, top: 470}}>
              <RiseWord f={f} text="na" at={tPa - 8} size={92} color={K.white} weight={300} />
            </div>
            <BigWord f={f} text="Perfumaria" at={tPa - 4} top={600} size={196} color={K.white} />
            <Prod f={f} k="cadiveu" h={640} x={290} floor={FL} arrive={tPa - 2} phase={0.4} blur={bl} rz={-6} dark from="right" />
            <Prod f={f} k="lutex" h={660} x={795} floor={FL} arrive={tPa + 4} phase={1.7} blur={bl} rz={6} dark from="right" />
            <Prod f={f} k="fino" h={420} x={545} floor={FL + 30} lift={20} arrive={tPa + 10} phase={0.9} blur={bl} rz={-2} dark from="right" />
            <BigWord f={f} text="Perfumaria" at={tPa - 4} top={600} size={196} color={K.white} front />
          </div>
        </AbsoluteFill>
      )}

      {/* ---------- cenário 3: branco, perfume / presente ---------- */}
      {f >= w3.a && (
        <AbsoluteFill style={{clipPath: clip3, background: clear ? 'transparent' : K.white}}>
          <div style={{position: 'absolute', inset: 0, transform: `translateX(${x3}px)`}}>
            {!clear && <div style={{position: 'absolute', left: 0, right: 0, top: FL3 + 40, height: 600, background: K.floor}} />}
            <div style={{position: 'absolute', left: 0, right: 0, top: 210, opacity: 1 - out3}}>
              <RiseWord f={f} text="Tá de olho naquele" at={tTa - 2} out={tOu - 12} size={84} stagger={1.3} />
            </div>
            <div style={{position: 'absolute', left: 0, right: 0, top: 200, opacity: 1 - out3}}>
              <RiseWord f={f} text="ou ainda falta" at={tOu - 4} size={84} stagger={1.4} />
            </div>
            <div style={{position: 'absolute', left: 0, right: 0, top: 300, opacity: 1 - out3}}>
              <RiseWord f={f} text="escolher um" at={tEsc - 6} size={84} stagger={1.4} />
            </div>
            <div style={{opacity: 1 - out3}}>
              <BigWord f={f} text="perfume?" at={tPerf - 8} out={tOu - 8} top={330} size={206} color={K.red} />
              <BigWord f={f} text="presente?" at={tPres - 10} top={330} size={206} color={K.red} />
            </div>
            <div style={{position: 'absolute', inset: 0, transform: `translateY(${-leave * 1700}px) rotate(${-leave * 8}deg)`, transformOrigin: '540px 1000px', filter: leave > 0.02 ? `blur(${leave * 10}px)` : undefined}}>
              <Prod f={f} k="barbours" h={900} x={540} floor={FL3} arrive={tTa - 6} phase={0.5} blur={bl} rz={-1} from="right">
                {/* fita de cetim recortada no formato dos frascos */}
                <div style={{position: 'absolute', inset: 0, WebkitMaskImage: `url(${staticFile(P.barbours.src)})`, WebkitMaskSize: '100% 100%'}}>
                  <div style={{position: 'absolute', left: 0, top: '57%', width: `${band * 100}%`, height: '7%', background: 'linear-gradient(180deg, #7A0719 0%, #C8102E 25%, #F0566C 48%, #D81B3A 60%, #8E0B20 100%)', boxShadow: '0 4px 10px rgba(60,0,10,0.35)'}} />
                </div>
                {bow > 0.001 && (
                  <div style={{position: 'absolute', left: '50%', top: '60%', width: 0, height: 0}}>
                    <div style={{position: 'absolute', left: -126, top: -90, transform: 'scale(0.6)', transformOrigin: '0 0', filter: 'drop-shadow(0 10px 12px rgba(60,0,10,0.35))'}}>
                      <Laco k={bow} wob={wob} />
                    </div>
                  </div>
                )}
              </Prod>
            </div>
            <div style={{opacity: 1 - out3}}>
              <BigWord f={f} text="perfume?" at={tPerf - 8} out={tOu - 8} top={330} size={206} color={K.red} front />
              <BigWord f={f} text="presente?" at={tPres - 10} top={330} size={206} color={K.red} front />
            </div>
          </div>
        </AbsoluteFill>
      )}

      <PassBy f={f} k="intimo" a={w2.a} b={w2.b} w={w2.w} />
      <PassBy f={f} k="espuma" a={w3.a} b={w3.b} w={w3.w} />
    </AbsoluteFill>
  );
};
