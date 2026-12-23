import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {C, FONT_DISPLAY} from './config';
import {EASE, prog, tw} from './lib/motion';

export type CenaProps = {f: number; a: number; b: number}; // f = frame absoluto; a, b = começo e fim da cena
const tinta = {orange: '96,24,0', teal: '4,52,47', paper: '92,58,40'};
export type Fundo = keyof typeof tinta;

/** Fundo da cena: cor da marca com uma luz só, vinda de cima à esquerda. */
export const Bg: React.FC<{cor: Fundo; children?: React.ReactNode}> = ({cor, children}) => {
  const g = {
    orange: `radial-gradient(120% 80% at 28% 18%, #FF9A35 0%, ${C.orange} 48%, #EC6500 100%)`,
    teal: `radial-gradient(120% 80% at 28% 18%, #1CC4C2 0%, ${C.teal} 45%, #008C8B 100%)`,
    paper: `radial-gradient(120% 80% at 28% 18%, #FFFFFF 0%, ${C.paper} 50%, #EAE4DC 100%)`,
  }[cor];
  return <AbsoluteFill style={{background: g, overflow: 'hidden'}}>{children}</AbsoluteFill>;
};

/** Pilha de sombra única da peça: cai para baixo e à direita, na tinta do fundo. */
export const sombra = (cor: Fundo, k = 1) =>
  [[1, 3, 3, 0.2], [3, 8, 10, 0.16], [7, 20, 28, 0.15], [14, 40, 60, 0.14]]
    .map(([x, y, b, a]) => `${x * k}px ${y * k}px ${b * k}px rgba(${tinta[cor]},${a})`).join(', ');

/** Linha de título que sobe de trás de uma máscara. `out` = frame em que sai. */
export const Linha: React.FC<{f: number; em: number; out?: number; size?: number; color?: string; peso?: number; largura?: number; dur?: number; children: React.ReactNode; style?: React.CSSProperties}> =
  ({f, em, out, size = 104, color = C.white, peso = 850, largura = 112, dur = 12, children, style}) => {
    const p = prog(f, em, em + dur);
    const q = out === undefined ? 0 : prog(f, out, out + 7, EASE.exit);
    if (f < em || q >= 1) return <div style={{height: size * 1.08, ...style}} />;
    return (
      <div style={{overflow: 'hidden', padding: '0.26em 0.14em 0.1em', margin: '-0.26em -0.14em -0.1em', fontSize: size, lineHeight: 1.08, ...style}}>
        <div style={{fontFamily: FONT_DISPLAY, fontStyle: 'italic', fontWeight: peso, fontStretch: `${largura}%`, letterSpacing: '-0.02em', color, whiteSpace: 'nowrap', transform: `translateY(${(1 - p) * 125 - q * 125}%) rotate(${(1 - p) * 3}deg)`, transformOrigin: '0 100%'}}>
          {children}
        </div>
      </div>
    );
  };

/** Objeto 3D pré-renderizado (public/obj/<nome>.png), posicionado pelo centro. */
export const Obj: React.FC<{nome: string; x: number; y: number; w: number; rot?: number; sx?: number; sy?: number; op?: number; style?: React.CSSProperties}> =
  ({nome, x, y, w, rot = 0, sx = 1, sy = sx, op = 1, style}) => (
    <Img src={staticFile(`obj/${nome}.png`)} style={{position: 'absolute', left: x, top: y, width: w, opacity: op, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${sx},${sy})`, ...style}} />
  );

/** Sombra de contato no chão. */
export const Contato: React.FC<{x: number; y: number; w: number; h?: number; cor: Fundo; op?: number}> = ({x, y, w, h = 56, cor, op = 1}) => (
  <div style={{position: 'absolute', left: x - w / 2 + 14, top: y - h / 2, width: w, height: h, opacity: op, background: `radial-gradient(50% 50% at 50% 50%, rgba(${tinta[cor]},.5) 0%, rgba(${tinta[cor]},.2) 55%, rgba(${tinta[cor]},0) 100%)`}} />
);

/** Coluna de um dígito rolando. */
const Digito: React.FC<{v: number; alt: number; filtro?: string}> = ({v, alt, filtro}) => {
  const n = ((v % 10) + 10) % 10;
  return (
    <span style={{display: 'inline-block', height: alt, overflow: 'hidden', verticalAlign: 'top', width: alt * 0.66, textAlign: 'center', maskImage: 'linear-gradient(transparent 1%, #000 13%, #000 87%, transparent 99%)'}}>
      <span style={{display: 'block', transform: `translateY(${-n * alt}px)`, filter: filtro}}>
        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((d, i) => <span key={i} style={{display: 'block', height: alt, lineHeight: `${alt}px`}}>{d}</span>)}
      </span>
    </span>
  );
};

/**
 * A ETIQUETA, objeto que costura a peça. Pendurada pelo furo (o ponto x,y é o furo).
 * giro: 0 = R$ 0,00 parado; > 0 = voltas que faltam para os dígitos zerarem.
 * `borrao` (opcional, 0 = nenhum) = rastro vertical dos dígitos quando rolam rápido.
 * `texto` troca o preço por uma palavra (ex.: nome do mês).
 */
export const Etiqueta: React.FC<{x: number; y: number; w: number; rot?: number; esc?: number; giro?: number; texto?: string; cor?: string; corpo?: string; fundo: Fundo; fio?: number; op?: number; borrao?: number}> =
  ({x, y, w, rot = 0, esc = 1, giro = 0, borrao = 0, texto, cor = C.orange, corpo = C.white, fundo, fio = 0, op = 1}) => {
    const h = w * 0.62, k = w / 600, alt = 190 * k;
    const idB = 'b' + React.useId().replace(/:/g, '');
    // odômetro: o preço só cai, do valor inicial até 0,00
    const cent = Math.max(0, (giro * 947) / 44.45), uni = cent % 10, dez = (Math.floor(cent / 10) % 10) + Math.max(0, uni - 9), int = Math.floor(cent / 100) + Math.max(0, (cent % 100) - 99);
    const filtro = borrao > 0.4 ? `url(#${idB})` : undefined;
    return (
      <div style={{position: 'absolute', left: x, top: y, width: 0, height: 0, opacity: op, transform: `rotate(${rot}deg) scale(${esc})`}}>
        {fio > 0 && <div style={{position: 'absolute', left: -2.5 * k, top: -fio, width: 5 * k, height: fio + 6 * k, borderRadius: 9, background: C.tealInk}} />}
        <svg width={w} height={h} viewBox="0 0 600 372" style={{position: 'absolute', left: -w / 2, top: -44 * k, overflow: 'visible', filter: `drop-shadow(${4 * k}px ${12 * k}px ${12 * k}px rgba(${tinta[fundo]},.34))`}}>
          {filtro && <filter id={idB} x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation={`0 ${borrao * k * 2}`} /></filter>}
          <path d="M96 6 H504 Q524 6 538 20 L586 72 Q596 84 596 100 V336 Q596 368 564 368 H36 Q4 368 4 336 V100 Q4 84 14 72 L62 20 Q76 6 96 6 Z M300 26 a20 20 0 1 0 .01 0 Z" fill={corpo} fillRule="evenodd" />
          <circle cx="300" cy="46" r="27" fill="none" stroke={cor} strokeWidth="11" />
        </svg>
        <div style={{position: 'absolute', left: -w / 2 + (texto ? 0 : 6 * k), top: 78 * k - 10 * k, width: w, textAlign: 'center', fontFamily: FONT_DISPLAY, fontWeight: 900, fontStretch: texto ? '105%' : '92%', color: cor, fontSize: texto ? 150 * k : alt * 0.98, lineHeight: `${alt}px`, height: alt, marginTop: 26 * k, whiteSpace: 'nowrap', letterSpacing: '-0.02em', fontVariantNumeric: 'tabular-nums', transform: texto ? undefined : 'scale(.9)'}}>
          {texto ?? (
            <>
              <span style={{fontSize: '0.46em', verticalAlign: 'top', lineHeight: `${alt * 0.72}px`, marginRight: 12 * k}}>R$</span>
              <Digito v={int} alt={alt} />
              <span>,</span>
              <Digito v={dez} alt={alt} filtro={borrao > 2 ? filtro : undefined} />
              <Digito v={uni} alt={alt} filtro={filtro} />
            </>
          )}
        </div>
      </div>
    );
  };

/** Câmera da cena: aproximação lenta e constante, para a tela nunca parar. */
export const Camera: React.FC<{f: number; a: number; b: number; de?: number; para?: number; children: React.ReactNode}> = ({f, a, b, de = 1, para = 1.05, children}) => (
  <AbsoluteFill style={{transform: `scale(${tw(f, a, b, de, para, EASE.cruise)})`}}>{children}</AbsoluteFill>
);
