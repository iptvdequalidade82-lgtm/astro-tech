import React from 'react';
import {Img, staticFile} from 'remotion';
import {seg} from '../lib/tempo';
import {COR} from '../config';
export const foto = (n: string) => staticFile('foto/' + n);
/** Câmera sobre uma foto: o ponto (x, y) da foto cai no centro do quadro, com zoom z. */
export type Cam = {x: number; y: number; z: number; dx?: number; dy?: number; r?: number};
/** Camada: (ox, oy) = posição do canto na foto; par = quanto ela se descola do fundo quando a câmera anda. */
export const Camada: React.FC<{src: string; w: number; h: number; ox?: number; oy?: number; cam: Cam; par?: number; esc?: number; style?: React.CSSProperties}> = ({src, w, h, ox = 0, oy = 0, cam, par = 0, esc = 1, style}) => {
  const z = cam.z * esc;
  return <Img src={foto(src)} style={{position: 'absolute', left: 0, top: 0, width: w, height: h, maxWidth: 'none', transformOrigin: '0 0', willChange: 'transform', transform: `translate(${540 + (ox - cam.x) * z + (cam.dx ?? 0) * par}px, ${960 + (oy - cam.y) * z + (cam.dy ?? 0) * par}px) scale(${z})`, ...style}} />;
};
export const Tudo: React.FC<{children?: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => <div style={{position: 'absolute', inset: 0, overflow: 'hidden', ...style}}>{children}</div>;

export type Pal = {t: number; p: string; cor?: string; tam?: number; quebra?: boolean};
const F: React.CSSProperties = {fontFamily: 'Titulo', fontWeight: 800, fontStretch: '75%', textTransform: 'uppercase', letterSpacing: '-0.025em', lineHeight: 0.93};
/** Letreiro: cada palavra sobe de trás de uma linha no instante em que é falada. */
export const Letreiro: React.FC<{t: number; linhas: Pal[][]; y: number; tam: number; sai?: number; x?: number; alinha?: 'center' | 'left'; rot?: number; sombra?: string}> = ({t, linhas, y, tam, sai = 99, x = 70, alinha = 'center', rot = 0, sombra = '0 6px 34px rgba(10,20,60,.45)'}) => {
  const s = seg(t, sai - 0.2, sai, 0, 1, 'accelExit');
  if (s >= 1) return null;
  return (
    <div style={{position: 'absolute', left: x, right: x, top: y, ...F, fontSize: tam, textAlign: alinha, color: '#fff', textShadow: sombra, transform: `rotate(${rot}deg) translateY(${-70 * s}px)`, opacity: 1 - s, transformOrigin: '50% 50%'}}>
      {linhas.map((l, i) => (
        <div key={i} style={{whiteSpace: 'nowrap', display: 'flex', justifyContent: alinha === 'center' ? 'center' : 'flex-start', gap: '0.2em', alignItems: 'baseline'}}>
          {l.map((w, j) => {
            const k = seg(t, w.t - 0.07, w.t + 0.24, 0, 1, 'snapSettle'), o = seg(t, w.t - 0.07, w.t + 0.02, 0, 1, 'softInOut');
            return <span key={j} style={{display: 'inline-block', fontSize: w.tam, color: w.cor, opacity: o, transformOrigin: '50% 100%', transform: `translateY(${(1 - k) * 0.75}em) scale(${1.14 - 0.14 * k}) rotate(${(1 - k) * 5}deg)`}}>{w.p}</span>;
          })}
        </div>
      ))}
    </div>
  );
};
/** Penumbra azul no alto: dá leitura ao letreiro sem caixa atrás. */
export const Penumbra: React.FC<{h?: number; o?: number; cor?: string}> = ({h = 900, o = 0.8, cor = '16,28,78'}) => <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: h, background: `linear-gradient(180deg, rgba(${cor},${o}) 0%, rgba(${cor},${o * 0.82}) 32%, rgba(${cor},${o * 0.32}) 68%, rgba(${cor},0) 100%)`}} />;
/** Luz da janela: brilho quente que passeia pela cena. */
export const Luz: React.FC<{x: number; y: number; o?: number; r?: number}> = ({x, y, o = 0.35, r = 900}) => <div style={{position: 'absolute', inset: 0, mixBlendMode: 'soft-light', background: `radial-gradient(${r}px ${r}px at ${x}px ${y}px, rgba(255,236,180,${o * 2}), rgba(255,220,140,${o * 0.6}) 45%, rgba(10,20,70,${o * 0.55}) 100%)`}} />;
export const Vinheta: React.FC = () => <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(120% 85% at 50% 48%, rgba(0,0,0,0) 62%, rgba(8,14,44,.34) 100%)'}} />;
export const tremor = (t: number, a: number, f = 9) => ({x: a * (Math.sin(t * f * 6.1) * 0.6 + Math.sin(t * f * 10.7 + 1) * 0.4), y: a * (Math.sin(t * f * 7.3 + 2) * 0.6 + Math.sin(t * f * 12.1) * 0.4)});
export {COR, seg};
