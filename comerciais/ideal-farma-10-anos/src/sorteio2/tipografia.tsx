import React from 'react';
import {TYPE} from '../config';
import {EASE, clamp01, lerp, prog} from '../lib/motion';
import {Blur, Tema, TEMAS} from './kit';

/* ---------------- tipografia ---------------- */

export const ajusta = (txt: string, larg: number, max: number, k = 0.5) => Math.min(max, larg / (txt.length * k));

/**
 * Palavra grande: entra com separação RGB + motion blur + leve escala; sai em chicote lateral.
 */
export type Modo = 'rgb' | 'letras' | 'slam' | 'mascara';
export const Palavra: React.FC<{
  f: number; a: number; out?: number; txt: string; y: number; fs?: number; max?: number; cor: string; rgb: 'screen' | 'multiply';
  dir?: 1 | -1; acento?: string; acentoCor?: string; label?: boolean; ls?: number; modo?: Modo; eco?: number; barra?: string;
}> = ({f, a, out, txt, y, fs, max = 220, cor, rgb, dir = 1, acento, acentoCor = '#FF2E33', label, ls, modo = 'rgb', eco = 0, barra = '#DE1011'}) => {
  const dur = modo === 'slam' ? 10 : modo === 'letras' ? 13 + txt.length * 1.6 : modo === 'mascara' ? 20 : 13;
  const p = prog(f, a, a + dur, modo === 'slam' ? EASE.out : EASE.snap);
  const o = out === undefined ? 0 : prog(f, out, out + 9, EASE.in);
  if (p <= 0 || o >= 1) return null;
  const size = fs ?? ajusta(txt, 980, max, label ? 0.82 : 0.5);
  const base = label ? TYPE.label : TYPE.display;
  const pe = modo === 'rgb' ? p : modo === 'slam' ? clamp01(p * 1.2) : 1;
  let sep = (1 - pe) * 22 + o * 30;
  let x = (1 - pe) * 70 * dir - o * 160 * dir;
  let yy = 0;
  let bx = (1 - pe) * 26 + o * 40;
  let esc = modo === 'rgb' ? lerp(1.14, 1, p) : 1;
  if (modo === 'slam') {
    esc = lerp(2.5, 1, p);
    sep = (1 - p) * 40 + o * 30;
    x = -o * 160 * dir;
    bx = (1 - p) * 10 + o * 40;
    const t = f - (a + dur);
    if (t > 0 && t < 24) {
      const k = Math.exp(-t / 6);
      x += Math.sin(t * 1.9) * 12 * k;
      yy += Math.cos(t * 2.3) * 7 * k;
    }
  }
  if (modo === 'letras' || modo === 'mascara') {
    sep = o * 30;
    x = -o * 160 * dir;
    bx = o * 40;
  }
  const spacing = label ? lerp(size * 0.55, size * 0.24, p) : (ls ?? -size * 0.012);
  const pinta = (trecho: string, ini: number, c?: string) => {
    if (modo !== 'letras') return trecho;
    return trecho.split('').map((ch, k) => {
      const i = ini + k;
      const pc = prog(f, a + i * 1.6, a + i * 1.6 + 14, EASE.snap);
      return (
        <span key={i} style={{display: 'inline-block', transform: `translateY(${(1 - pc) * size * 0.95}px) rotate(${(1 - pc) * 8 * dir}deg)`, opacity: Math.min(1, pc * 2), filter: pc < 0.98 ? `blur(${(1 - pc) * 10}px)` : undefined, whiteSpace: 'pre', color: c}}>
          {ch}
        </span>
      );
    });
  };
  const conteudo = (c?: string) => {
    if (!acento || c) return pinta(txt, 0, c);
    const i = txt.lastIndexOf(acento);
    if (i < 0) return pinta(txt, 0);
    return (
      <>
        {pinta(txt.slice(0, i), 0)}
        <span style={{color: acentoCor}}>{pinta(acento, i)}</span>
        {pinta(txt.slice(i + acento.length), i + acento.length)}
      </>
    );
  };
  // máscara: barra de cor varre e a palavra sobe por trás dela
  const barraA = modo === 'mascara' ? prog(f, a, a + 9, EASE.inOut) : 0;
  const barraB = modo === 'mascara' ? prog(f, a + 9, a + 20, EASE.inOut) : 0;
  const sobe = modo === 'mascara' ? prog(f, a + 7, a + 20, EASE.snap) : 1;
  const larg = Math.min(1040, txt.length * size * (label ? 0.9 : 0.5) + 40);
  const camada = (c: string | undefined, dx: number, op: number, blend?: string) => (
    <div
      style={{
        position: 'absolute',
        left: 0,
        width: 1080,
        top: 0,
        textAlign: 'center',
        ...base,
        fontSize: size,
        lineHeight: `${size * 1.1}px`,
        letterSpacing: spacing,
        color: c ?? cor,
        whiteSpace: 'nowrap',
        transform: `translateX(${dx}px)`,
        opacity: op,
        mixBlendMode: blend as React.CSSProperties['mixBlendMode'],
      }}
    >
      {conteudo(c)}
    </div>
  );
  const opBase = modo === 'rgb' || modo === 'slam' ? Math.min(1, p * (modo === 'slam' ? 3 : 1.6)) : 1;
  const ecoP = prog(f, a + 4, a + 30, EASE.out);
  return (
    <>
      {eco > 0 &&
        new Array(eco).fill(0).map((_, j) => {
          const k = j + 1;
          const s = y < 960 ? -1 : 1; // eco cresce para fora do herói
          return (
            <div
              key={`e${j}`}
              style={{
                position: 'absolute',
                left: 0,
                width: 1080,
                top: y + s * k * size * 0.9 * lerp(0.2, 1, ecoP) + yy,
                textAlign: 'center',
                ...base,
                fontSize: size,
                lineHeight: `${size * 1.1}px`,
                letterSpacing: spacing,
                whiteSpace: 'nowrap',
                color: 'transparent',
                WebkitTextStroke: `2px ${cor}`,
                opacity: (0.5 / k) * ecoP * (1 - o),
                transform: `translateX(${x + s * k * 26 * (1 - ecoP)}px) scale(${esc})`,
              }}
            >
              {txt}
            </div>
          );
        })}
      <div style={{position: 'absolute', left: 0, top: y + yy, width: 1080, height: size * 1.1, transform: `translateX(${x}px) scale(${esc})`, transformOrigin: '50% 50%', opacity: opBase * (1 - o), overflow: modo === 'letras' || modo === 'mascara' ? 'hidden' : undefined}}>
        <div style={{position: 'absolute', inset: 0, transform: `translateY(${(1 - sobe) * size * 1.1}px)`}}>
          <Blur bx={bx} style={{position: 'absolute', inset: 0}}>
            {sep > 0.6 && camada('#FF2B35', sep, 0.85 * (1 - pe + o), rgb)}
            {sep > 0.6 && camada('#00C2FF', -sep, 0.85 * (1 - pe + o), rgb)}
            {camada(undefined, 0, 1)}
          </Blur>
        </div>
        {modo === 'mascara' && barraB < 1 && (
          <div style={{position: 'absolute', top: size * 0.12, height: size * 0.86, left: 540 - larg / 2 + larg * barraB, width: larg * (barraA - barraB), background: barra}} />
        )}
      </div>
    </>
  );
};

/**
 * Número gigante atrás do herói. Cada caractere pode "rolar" (odômetro) ou sair encolhendo.
 */
export type Car = {c: string[]; rolls?: number[]; sai?: number; acento?: boolean; corre?: [number, number]};
export const Gigante: React.FC<{f: number; a: number; out?: number; chars: Car[]; y: number; fs: number; tema: Tema; solido?: boolean}> = ({f, a, out, chars, y, fs, tema, solido}) => {
  const ent = prog(f, a, a + 18, EASE.snap);
  const o = out === undefined ? 0 : prog(f, out, out + 10, EASE.in);
  if (ent <= 0 || o >= 1) return null;
  const g = TEMAS[tema].gig;
  const fill = (ac?: boolean): React.CSSProperties =>
    solido
      ? {color: ac ? '#FF2E33' : TEMAS[tema].texto}
      : {
          backgroundImage: ac ? 'linear-gradient(180deg, #FF6A6A 0%, #E0121A 55%, #A0060E 100%)' : `linear-gradient(180deg, ${g[0]} 0%, ${g[1]} 55%, ${g[2]} 100%)`,
          WebkitBackgroundClip: 'text',
          backgroundClip: 'text',
          color: 'transparent',
        };
  return (
    <div style={{position: 'absolute', left: 0, width: 1080, top: y, display: 'flex', justifyContent: 'center', transform: `scale(${lerp(1.22, 1, ent) * lerp(1, 0.92, o)})`, opacity: ent * (1 - o), transformOrigin: '50% 60%'}}>
      {chars.map((ch, i) => {
        const pe = prog(f, a + i * 2, a + 16 + i * 2, EASE.snap);
        let idx = 0;
        let rolar = 0;
        (ch.rolls ?? []).forEach((r, k) => {
          const pr = prog(f, r, r + 14, EASE.snap);
          if (pr >= 1) idx = k + 1;
          else if (pr > 0) {
            idx = k;
            rolar = pr;
          }
        });
        let velC = 0;
        if (ch.corre) {
          const pos = (ff: number) => prog(ff, ch.corre![0], ch.corre![1], EASE.inOut) * (ch.c.length - 1);
          const pz = pos(f);
          idx = Math.floor(pz);
          rolar = pz - idx;
          if (idx >= ch.c.length - 1) {
            idx = ch.c.length - 1;
            rolar = 0;
          }
          velC = Math.min(34, Math.abs(pos(f + 1) - pz) * fs * 0.25);
        }
        const sai = ch.sai === undefined ? 0 : prog(f, ch.sai, ch.sai + 14, EASE.inOut);
        const vel = (ch.corre ? velC : Math.sin(rolar * Math.PI) * 16) + (1 - pe) * 18 + sai * 20;
        return (
          <div key={i} style={{height: fs * 0.98, overflow: 'hidden', maxWidth: `${(1 - sai) * 0.75}em`, fontSize: fs, opacity: 1 - sai}}>
            <Blur by={vel} bx={sai * 24}>
              <div style={{transform: `translateY(${(1 - pe) * 40 - (idx + rolar) * fs * 0.98}px)`}}>
                {ch.c.map((cc, k) => (
                  <div key={k} style={{...TYPE.display, fontSize: fs, lineHeight: `${fs * 0.98}px`, height: fs * 0.98, letterSpacing: -fs * 0.03, ...fill(!!ch.acento && k === ch.c.length - 1)}}>
                    {cc}
                  </div>
                ))}
              </div>
            </Blur>
          </div>
        );
      })}
    </div>
  );
};
