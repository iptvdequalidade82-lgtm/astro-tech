import React from 'react';
import {Img, staticFile} from 'remotion';
import {seg} from './lib/tempo';
import {COR} from './config';
const cheio: React.CSSProperties = {position: 'absolute', left: 0, top: 0, width: '100%', height: '100%'};
export const img = (n: string) => staticFile('img/' + n);

/** Revela como passada de rolo de tinta. p vai de 0 a 1; `dir` -1 pinta da direita para a esquerda. */
export const Rolo: React.FC<{p: number; w: number; dir?: 1 | -1; style?: React.CSSProperties; children: React.ReactNode}> = ({p, w, dir = 1, style, children}) => {
  if (p <= 0) return null;
  const W = w * 2.4, x = -W * 0.9 * (1 - p);
  const m: React.CSSProperties = p >= 1 ? {} : {maskImage: `url(${img('rolo.png')})`, maskSize: `${W}px 100%`, maskPosition: `${x}px 0`, maskRepeat: 'no-repeat'};
  return <div style={{...style, transform: dir < 0 ? 'scaleX(-1)' : undefined}}><div style={{...cheio, position: 'relative', ...m}}>{dir < 0 ? <div style={{...cheio, position: 'relative', transform: 'scaleX(-1)'}}>{children}</div> : children}</div></div>;
};

let cx: CanvasRenderingContext2D | null = null;
const largura = (s: string) => {
  cx ??= document.createElement('canvas').getContext('2d')!;
  cx.font = '900 1000px Muro';
  return cx.measureText(s).width / 1000;
};
export type Linha = {t: string; at: number; ate?: number; cor?: string; w?: number; max?: number; dur?: number};
/** Letreiro pintado: cada linha ocupa a largura pedida, com sombra em bloco como pintura de muro. */
export const Letreiro: React.FC<{t: number; linhas: Linha[]; x?: number; y: number; w?: number; sombra: string; mistura?: 'multiply' | 'normal'; gap?: number; rot?: number}> = ({t, linhas, x = 70, y, w = 940, sombra, mistura = 'normal', gap = 26, rot = 0}) => {
  let cy = 0;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, mixBlendMode: mistura, transform: `rotate(${rot}deg)`}}>
      {linhas.map((l) => {
        const lw = l.w ?? w, tam = Math.min(lw / largura(l.t), l.max ?? 460);
        const acento = /[ÁÀÂÃÉÊÍÓÔÕÚ]/.test(l.t) ? 0.17 : 0, desce = /[,Ç]/.test(l.t) ? 0.06 : 0;
        const alt = tam * (0.7 + acento), topo = cy, d = Math.round(tam * 0.036);
        cy += alt + tam * desce + gap;
        const p = seg(t, l.at, l.at + (l.dur ?? 0.2), 0, 1, 'glide');
        const s = Array.from({length: d}, (_, i) => `${i + 1}px ${i + 1}px 0 ${sombra}`).join(',');
        return (
          <Rolo key={l.t + l.at} p={p} w={w + 60} style={{position: 'absolute', left: -20, top: topo - 20, width: w + 60, height: alt + 60}}>
            <div style={{position: 'absolute', left: 20 + (w - tam * largura(l.t)) / 2, top: 20 + acento * tam, height: tam * 0.7, whiteSpace: 'pre', font: `900 ${tam}px/1 Muro`, lineHeight: `${tam * 0.7}px`, color: l.cor ?? COR.vermelho, textShadow: s}}>{l.t}</div>
          </Rolo>
        );
      })}
    </div>
  );
};

/** Parede de verdade, com relevo por cima da tinta e a sombra das folhas mexendo com o vento. */
export const Parede: React.FC<{cor: 'amarelo' | 'vermelho'; t: number; folha?: number; lado?: 1 | -1; children?: React.ReactNode}> = ({cor, t, folha = 0.85, lado = 1, children}) => (
  <div style={{...cheio, overflow: 'hidden', isolation: 'isolate'}}>
    <Img src={img(`muro-${cor}.jpg`)} style={{...cheio, objectFit: 'cover'}} />
    {children}
    <Img src={img(`relevo-${cor}.jpg`)} style={{...cheio, objectFit: 'cover', mixBlendMode: 'multiply', opacity: cor === 'vermelho' ? 0.7 : 0.4}} />
    <Img src={img('folhas.jpg')} style={{position: 'absolute', left: -260, top: -160, width: 1600, height: 2300, objectFit: 'fill', mixBlendMode: 'multiply', opacity: folha, transform: `scaleX(${lado}) translate(${-150 + 16 * Math.sin(t * 1.9)}px, ${10 * Math.sin(t * 1.3 + 1)}px) rotate(${1.1 * Math.sin(t * 1.55)}deg) skewX(${0.9 * Math.sin(t * 2.3)}deg)`, transformOrigin: '0 0'}} />
    <div style={{...cheio, background: 'radial-gradient(120% 80% at 62% 32%, rgba(255,240,200,.16), rgba(0,0,0,0) 45%, rgba(40,0,0,.34) 100%)'}} />
  </div>
);
