import React from 'react';
import {Img, staticFile} from 'remotion';
import {COR} from '../config';
import {EASE} from '../lib/motion';
import {seg} from '../lib/tempo';
export const real = (n: string) => staticFile(`real/${n}`);
const S = (p: number) => { const a = p ** 2.1, b = (1 - p) ** 2.1; return a / (a + b); };
export type Virada = {t: number; dur?: number; eixo?: 'x' | 'y'; dir?: 1 | -1};
const D = 0.34;
/** Deslocamento de quem está no painel i (-1..1 telas) e a velocidade 0..1 no instante t. */
export const chega = (t: number, v: Virada) => { const p = Math.min(1, Math.max(0, (t - v.t) / (v.dur ?? D))); return {p, d: (1 - S(p)) * (v.dir ?? 1), v: 4 * p * (1 - p)}; };
/** O tranco que a virada dá em quem está na mão: vai para trás, volta e assenta. */
export const tranco = (t: number, vs: Virada[], eixo: 'x' | 'y' = 'x') => vs.reduce((s, v) => { const u = t - v.t; if (u <= 0 || (v.eixo ?? 'x') !== eixo) return s; return s + (v.dir ?? 1) * -Math.sin(u * 9.4) * Math.exp(-u * 4.6) * (1 - Math.exp(-u * 26)); }, 0);
const PASSO = 1.16;
/** Painel de mundo: foto que entra e sai na virada, com arrasto de câmera na velocidade. */
export const Painel: React.FC<{t: number; img: string; entra: Virada; sai?: Virada; y?: number; zoom?: number; foco?: string; children?: React.ReactNode; luz?: number; semArrasto?: boolean}> = ({t, img, entra, sai, y = 0, zoom = 1.12, foco = '50% 50%', children, luz = 1, semArrasto}) => {
  if (t < entra.t || (sai && t >= sai.t + (sai.dur ?? D))) return null;
  const a = chega(t, entra), b = sai ? chega(t, sai) : {p: 0, d: sai ? 1 : 0, v: 0}, off = b.p > 0 ? -(1 - Math.abs(b.d)) * (sai!.dir ?? 1) : a.d, eixo = b.p > 0 ? sai!.eixo ?? 'x' : entra.eixo ?? 'x', vel = b.p > 0 ? b.v : a.p < 1 ? a.v : 0;
  const T = eixo === 'x' ? `translate(${off * 1080 * PASSO}px,0)` : `translate(0,${off * 1920 * PASSO}px)`, z = zoom + (t - entra.t) * 0.02, bs: React.CSSProperties = {position: 'absolute', left: -90, top: -160 + y, width: 1260, height: 2240, transform: `scale(${z / 1.12})`, transformOrigin: foco};
  return (
    <div style={{position: 'absolute', inset: 0, transform: T}}>
      <Img src={real(img + '.jpg')} style={{...bs, filter: luz !== 1 ? `brightness(${luz})` : undefined}} />
      {!semArrasto && vel > 0.02 && <Img src={real(img + (eixo === 'y' ? '-arrasto-v.jpg' : '-arrasto.jpg'))} style={{...bs, opacity: Math.min(1, vel * 1.7)}} />}
      {children && <div style={{position: 'absolute', inset: 0, filter: vel > 0.25 ? `blur(${(vel * 7).toFixed(1)}px)` : undefined}}>{children}</div>}
    </div>
  );
};
export const Txt: React.FC<{x?: number; y: number; t: number; em: number; size: number; cor?: string; largura?: number; children: string; sai?: number; sombra?: boolean; al?: 'left' | 'center' | 'right'; esp?: number; de?: 'baixo' | 'corte'}> = ({x = 540, y, t, em, size, cor = COR.branco, largura = 74, children, sai = 99, sombra = true, al = 'center', esp = -0.025, de = 'baixo'}) => {
  if (t < em || t > sai + 0.16) return null;
  const letras = children.split(''), s = seg(t, sai, sai + 0.16, 0, 1, 'accelExit'), tx = al === 'center' ? '-50%' : al === 'right' ? '-100%' : '0%';
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(${tx},${-s * 60}px)`, opacity: 1 - s, whiteSpace: 'pre', display: 'flex', fontFamily: 'Arc', fontWeight: 900, fontStretch: `${largura}%`, fontSize: size, lineHeight: 1, letterSpacing: `${esp}em`, color: cor, textShadow: sombra ? '0 6px 26px rgba(8,16,34,.42), 0 2px 5px rgba(8,16,34,.3)' : undefined}}>
      {letras.map((c, i) => { const k = de === 'corte' ? 1 : EASE.snapSettle(Math.min(1, Math.max(0, (t - em - i * 0.012) / 0.3))); return <span key={i} style={{display: 'inline-block', transform: `translateY(${(1 - k) * 0.62}em) rotate(${(1 - k) * 7}deg) scale(${0.72 + 0.28 * k})`, transformOrigin: '0 100%', opacity: Math.min(1, k * 1.6), width: c === ' ' ? '.27em' : undefined}}>{c === ' ' ? '\u00a0' : c}</span>; })}
    </div>
  );
};
