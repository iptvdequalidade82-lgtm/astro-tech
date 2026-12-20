import React from 'react';
import {Easing, useCurrentFrame} from 'remotion';
import {SANS, SERIF} from '../config';
import {Blur} from '../lib/fx';
import {EASE, clamp01, lerp, prog} from '../lib/motion';
import {LARG} from './larguras';

/* ------------------------------------------------------------------ fontes */
/**
 * Mistura de identidade:
 *  serif  — Fraunces Black, a serifa clássica do rótulo do Bálsamo (produto)
 *  sans   — Bricolage Grotesque 800, a grotesca forte dos posts da Rodocentro (farmácia)
 */
export type Fonte = 'serif' | 'serifI' | 'sans' | 'sansC' | 'mona' | 'pill' | 'script';
const FONTES: Record<Fonte, {css: React.CSSProperties; tab: string}> = {
  serif: {css: {fontFamily: SERIF, fontWeight: 900, fontVariationSettings: "'opsz' 144, 'SOFT' 0, 'WONK' 0"}, tab: 'serif900'},
  serifI: {css: {fontFamily: SERIF, fontWeight: 600, fontStyle: 'italic', fontVariationSettings: "'opsz' 144, 'SOFT' 0, 'WONK' 0"}, tab: 'serif600i'},
  sans: {css: {fontFamily: SANS, fontWeight: 800, fontVariationSettings: "'wdth' 100, 'opsz' 96"}, tab: 'sans800'},
  sansC: {css: {fontFamily: SANS, fontWeight: 800, fontVariationSettings: "'wdth' 75, 'opsz' 96"}, tab: 'sans800c'},
  // v3: Mona Sans Black Itálica com largura variável (75–125) — a largura é escolhida por palavra (ver larguraMona)
  mona: {css: {fontFamily: 'Mona', fontWeight: 900, fontStyle: 'italic'}, tab: 'monaI100'},
  pill: {css: {fontFamily: 'Mona', fontWeight: 800, fontVariationSettings: "'wdth' 112"}, tab: 'mona800x'},
  script: {css: {fontFamily: 'Kaushan', fontWeight: 400}, tab: 'kaushan'},
};

/** Largura (em) na Mona Black Itálica para um valor do eixo wdth (interpolação por trechos entre os mestres 75/100/125). */
const emMona = (txt: string, w: number, lsEm: number) => {
  const tb = (k: string) => {
    const t = LARG[k];
    let s = 0;
    for (const c of txt) s += t[c] ?? t[c.toUpperCase()] ?? 0.62;
    return s + lsEm * Math.max(0, [...txt].length - 1);
  };
  return w <= 100 ? lerp(tb('monaI75'), tb('monaI100'), (w - 75) / 25) : lerp(tb('monaI100'), tb('monaI125'), (w - 100) / 25);
};
/** Escolhe a maior largura (mais encorpada) que ainda deixa a palavra no corpo máximo; se não couber nem condensada, reduz o corpo. */
export const larguraMona = (txt: string, larg: number, max: number, lsEm: number) => {
  for (let w = 125; w >= 75; w -= 2.5) {
    const fs = larg / emMona(txt, w, lsEm);
    if (fs >= max) return {w, fs: max};
  }
  return {w: 75, fs: larg / emMona(txt, 75, lsEm)};
};

/** Largura em em (medida nas fontes reais). */
export const emDe = (txt: string, fonte: Fonte, lsEm = 0) => {
  const t = LARG[FONTES[fonte].tab];
  let s = 0;
  for (const c of txt) s += t[c] ?? t[c.toUpperCase()] ?? 0.62;
  return s + lsEm * Math.max(0, [...txt].length - 1);
};
/** Corpo que faz o texto caber em `larg` px. */
export const cabe = (txt: string, fonte: Fonte, larg: number, max: number, lsEm = 0) => Math.min(max, larg / emDe(txt, fonte, lsEm));

/* ------------------------------------------------------------------ palavra gigante */
const EXPO = Easing.bezier(0.16, 1, 0.3, 1);
const GRAV = Easing.bezier(0.55, 0, 1, 0.45); // queda com peso

export type Modo = 'rgb' | 'cai' | 'slam' | 'sobe';

/**
 * Palavra gigante. Entradas:
 *  rgb  — separação RGB + motion blur horizontal + leve zoom (referência Zuno)
 *  cai  — cai com peso, achata no impacto (PESADO)
 *  slam — vem da câmera (escala 2,2 -> 1) com blur
 *  sobe — sobe de dentro de uma fenda (máscara), para o trecho claro
 * Saída: chicote lateral com blur (ou some pela fenda no modo sobe).
 */
export const Gig: React.FC<{
  a: number; b?: number; txt: string; y: number; cor: string; fonte?: Fonte; size?: number; larg?: number; max?: number;
  modo?: Modo; luz?: 'clara' | 'escura'; acento?: {txt: string; cor: string}; contorno?: number; op?: number; dir?: 1 | -1;
  ls?: number; sombra?: string; deriva?: number; eco?: boolean;
}> = ({a, b, txt, y, cor, fonte = 'mona', size, larg = 960, max = 260, modo = 'rgb', luz = 'escura', acento, contorno, op = 1, dir = 1, ls = -0.01, sombra, deriva = 0.035, eco}) => {
  const f = useCurrentFrame();
  const durIn = modo === 'cai' ? 13 : modo === 'slam' ? 9 : modo === 'sobe' ? 18 : 14;
  if (f < a) return null;
  const durOut = 10;
  const o = b === undefined ? 0 : prog(f, b, b + durOut, EASE.in);
  if (o >= 1) return null;
  const mona = fonte === 'mona' ? larguraMona(txt, larg, size ?? max, ls) : null;
  const fs = mona ? mona.fs : size ?? cabe(txt, fonte, larg, max, ls);
  const p = prog(f, a, a + durIn, modo === 'cai' ? GRAV : EXPO);
  const vida = clamp01((f - a) / 200);
  let x = 0;
  let yy = 0;
  let sx = 1;
  let sy = 1;
  let bx = 0;
  let by = 0;
  let sep = 0;
  let opac = 1;
  let clip = false;
  if (modo === 'rgb') {
    sx = sy = lerp(1.16, 1, p);
    bx = (1 - p) * 26;
    sep = (1 - p) * 30;
    x = (1 - p) * 60 * dir;
    opac = Math.min(1, p * 1.8);
  } else if (modo === 'cai') {
    yy = (1 - p) * -320;
    by = p < 1 ? (1 - p) * 4 + p * 16 : 0;
    opac = Math.min(1, p * 3);
    const t = f - (a + durIn);
    if (t >= 0 && t < 30) {
      const k = Math.exp(-t / 5);
      sy = 1 - 0.16 * k * Math.cos(t * 0.9);
      sx = 1 + 0.08 * k * Math.cos(t * 0.9);
    }
  } else if (modo === 'slam') {
    sx = sy = lerp(2.3, 1, p);
    bx = by = (1 - p) * 14;
    sep = (1 - p) * 18;
    opac = Math.min(1, p * 2.5);
  } else if (modo === 'sobe') {
    clip = true;
    yy = (1 - p) * fs * 1.1;
    by = (1 - p) * 12;
  }
  // deriva lenta depois de assentar (a palavra nunca fica morta)
  const dv = 1 + deriva * vida;
  // saída
  if (o > 0) {
    if (modo === 'sobe') {
      yy -= o * fs * 1.1;
      by += o * 12;
    } else {
      x -= o * 180 * dir;
      bx += o * 34;
      sep += o * 16;
      opac *= 1 - o;
    }
  }
  const T = FONTES[fonte];
  const lh = fs * 1.12;
  const blend = luz === 'escura' ? 'screen' : 'multiply';
  const corR = luz === 'escura' ? '#FF2A1F' : '#00D6FF';
  const corC = luz === 'escura' ? '#00E1FF' : '#FF2A50';
  const conteudo = (c?: string) => {
    if (!acento || c) return txt;
    const i = txt.lastIndexOf(acento.txt);
    if (i < 0) return txt;
    return (
      <>
        {txt.slice(0, i)}
        <span style={{color: acento.cor}}>{acento.txt}</span>
        {txt.slice(i + acento.txt.length)}
      </>
    );
  };
  const camada = (c: string | undefined, dx: number, alpha: number, mix?: string) => (
    <div
      style={{
        position: 'absolute',
        left: -200,
        width: 1480,
        top: 0,
        textAlign: 'center',
        ...T.css,
        ...(mona ? {fontVariationSettings: `'wdth' ${mona.w}`} : {}),
        fontSize: fs,
        lineHeight: `${lh}px`,
        letterSpacing: `${ls}em`,
        whiteSpace: 'nowrap',
        color: contorno ? 'transparent' : c ?? cor,
        WebkitTextStroke: contorno ? `${contorno}px ${c ?? cor}` : undefined,
        transform: `translateX(${dx}px)`,
        opacity: alpha,
        mixBlendMode: mix as React.CSSProperties['mixBlendMode'],
        textShadow: !c ? sombra ?? (luz === 'clara' ? '0 8px 22px rgba(150,90,0,0.22)' : '0 12px 34px rgba(0,0,0,0.3)') : undefined,
      }}
    >
      {conteudo(c)}
    </div>
  );
  const ecos =
    eco && f > a + durIn
      ? [1, 2].map((k) => {
          const t = (f - a - durIn) / 40;
          const e = clamp01(t - (k - 1) * 0.25);
          return (
            <div key={k} style={{position: 'absolute', inset: 0, transform: `translateY(${e * 70 * k}px) scale(${1 + e * 0.06 * k})`, opacity: (1 - e) * 0.35}}>
              {camada(undefined, 0, 1)}
            </div>
          );
        })
      : null;
  return (
    <div style={{position: 'absolute', left: 0, width: 1080, top: y - lh / 2, height: lh, overflow: clip ? 'hidden' : 'visible', opacity: op}}>
      <div style={{position: 'absolute', inset: 0, transform: `translate(${x}px, ${yy}px) scale(${sx * dv}, ${sy * dv})`, transformOrigin: modo === 'cai' ? '50% 95%' : '50% 50%', opacity: opac}}>
        <Blur bx={bx} by={by} style={{position: 'absolute', inset: 0}}>
          {ecos}
          {sep > 0.5 && camada(corR, -sep, 0.9, blend)}
          {sep > 0.5 && camada(corC, sep, 0.9, blend)}
          {camada(undefined, 0, 1)}
        </Blur>
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ pílula (kicker da farmácia) */
/**
 * Etiqueta laranja da Rodocentro (Bricolage 800 em caixa-alta, branco).
 * Entra: a pílula abre a partir do centro e o texto sobe de dentro dela. Sai: texto sobe, pílula fecha.
 */
export const Pill: React.FC<{
  a: number; b?: number; txt: string; y: number; cx?: number; fundo?: string; cor?: string; size?: number; prefixo?: React.ReactNode;
}> = ({a, b, txt, y, cx = 540, fundo = '#F47A10', cor = '#FFFFFF', size = 46, prefixo}) => {
  const f = useCurrentFrame();
  if (f < a) return null;
  const o = b === undefined ? 0 : prog(f, b, b + 10, EASE.in);
  if (o >= 1) return null;
  const abre = prog(f, a, a + 12, EXPO) * (1 - prog(f, (b ?? 1e9) + 3, (b ?? 1e9) + 10, EASE.in));
  const txtIn = prog(f, a + 4, a + 18, EXPO);
  const ls = 0.04;
  const wTxt = emDe(txt, 'pill', ls) * size;
  const pad = size * 0.72;
  const wPre = prefixo ? size * 0.9 : 0;
  const w = wTxt + pad * 2 + wPre;
  const h = size * 1.62;
  const ty = (1 - txtIn) * h * 0.9 - o * h * 0.9;
  return (
    <div style={{position: 'absolute', left: cx - w / 2, top: y - h / 2, width: w, height: h}}>
      <div style={{position: 'absolute', inset: 0, borderRadius: h / 2, background: fundo, transform: `scaleX(${abre})`, boxShadow: '0 14px 30px rgba(0,0,0,0.28), inset 0 2px 0 rgba(255,255,255,0.22)'}} />
      <div style={{position: 'absolute', inset: 0, overflow: 'hidden', borderRadius: h / 2}}>
        <div style={{position: 'absolute', left: pad, top: 0, height: h, display: 'flex', alignItems: 'center', transform: `translateY(${ty}px)`}}>
          {prefixo && <div style={{width: wPre, height: h, position: 'relative'}}>{prefixo}</div>}
          <div style={{...FONTES.pill.css, fontSize: size, lineHeight: `${h}px`, letterSpacing: `${ls}em`, color: cor, whiteSpace: 'nowrap'}}>{txt}</div>
        </div>
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ texto simples (cartela) */
export const Linha: React.FC<{a: number; txt: string; y: number; size: number; cor: string; fonte?: Fonte; ls?: number}> = ({a, txt, y, size, cor, fonte = 'sans', ls = 0.02}) => {
  const f = useCurrentFrame();
  if (f < a) return null;
  const p = prog(f, a, a + 16, EXPO);
  const lh = size * 1.2;
  return (
    <div style={{position: 'absolute', left: 0, width: 1080, top: y - lh / 2, height: lh, overflow: 'hidden', textAlign: 'center'}}>
      <div style={{...FONTES[fonte].css, fontSize: size, lineHeight: `${lh}px`, letterSpacing: `${ls}em`, color: cor, whiteSpace: 'nowrap', transform: `translateY(${(1 - p) * lh}px)`}}>{txt}</div>
    </div>
  );
};

export const fonteCss = (fonte: Fonte) => FONTES[fonte].css;
