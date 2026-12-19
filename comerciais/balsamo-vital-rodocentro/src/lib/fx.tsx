import React from 'react';
import {AbsoluteFill, Img, random, staticFile, useCurrentFrame} from 'remotion';
import {C, FRASCO_AR, SANS, SERIF, WIDTH} from '../config';
import {EASE, prog, tw} from './motion';

let uid = 0;
const novoId = (p: string) => `${p}${uid++}`;

/** Desfoque direcional (motion blur) via SVG: bx horizontal, by vertical. */
export const Blur: React.FC<{bx?: number; by?: number; style?: React.CSSProperties; children: React.ReactNode}> = ({bx = 0, by = 0, style, children}) => {
  const id = React.useMemo(() => novoId('mb'), []);
  const ativo = bx > 0.05 || by > 0.05;
  return (
    <div style={{...style, filter: ativo ? `url(#${id})` : undefined}}>
      {ativo && (
        <svg width={0} height={0} style={{position: 'absolute'}}>
          <filter id={id} x="-30%" y="-60%" width="160%" height="220%">
            <feGaussianBlur stdDeviation={`${bx.toFixed(2)} ${by.toFixed(2)}`} />
          </filter>
        </svg>
      )}
      {children}
    </div>
  );
};

/** Granulação de filme (troca a cada 2 frames). */
export const Grain: React.FC<{op?: number}> = ({op = 0.09}) => {
  const f = useCurrentFrame();
  const seed = Math.floor(f / 2) % 50;
  return (
    <AbsoluteFill style={{pointerEvents: 'none', mixBlendMode: 'overlay', opacity: op}}>
      <svg width="100%" height="100%">
        <filter id={`gr${seed}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={seed} stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter={`url(#gr${seed})`} />
      </svg>
    </AbsoluteFill>
  );
};

export const Vinheta: React.FC<{op?: number; cor?: string}> = ({op = 0.55, cor = '0,0,0'}) => (
  <AbsoluteFill style={{pointerEvents: 'none', background: `radial-gradient(ellipse 75% 60% at 50% 48%, rgba(${cor},0) 55%, rgba(${cor},${op}) 100%)`}} />
);

/**
 * Frasco real recortado. cx/bottom em px do quadro; h altura.
 * luz: 0..1 posição da faixa de brilho; giro: -1..1 simula rotação Y (compressão + deslocamento do reflexo).
 */
export const Frasco: React.FC<{
  cx: number; bottom: number; h: number; rot?: number; giro?: number; luz?: number; op?: number;
  sombra?: number; reflexo?: number; blur?: number; brilho?: number; style?: React.CSSProperties;
}> = ({cx, bottom, h, rot = 0, giro = 0, luz = -1, op = 1, sombra = 0.55, reflexo = 0, blur = 0, brilho = 1, style}) => {
  const w = h * FRASCO_AR;
  const src = staticFile('prod/frasco.png');
  const sx = 1 - Math.abs(giro) * 0.06;
  const mask: React.CSSProperties = {WebkitMaskImage: `url(${src})`, WebkitMaskSize: '100% 100%', maskImage: `url(${src})`, maskSize: '100% 100%'};
  const banda = -40 + luz * 180; // % da faixa de luz
  return (
    <div style={{position: 'absolute', left: cx - w / 2, top: bottom - h, width: w, height: h, opacity: op, ...style}}>
      {/* sombra de contato */}
      {sombra > 0 && (
        <div style={{position: 'absolute', left: -w * 0.25, width: w * 1.5, top: h - h * 0.035, height: h * 0.07, borderRadius: '50%', background: `radial-gradient(closest-side, rgba(0,0,0,${sombra}) 0%, rgba(0,0,0,${sombra * 0.4}) 55%, rgba(0,0,0,0) 100%)`, filter: 'blur(6px)'}} />
      )}
      {/* reflexo no piso */}
      {reflexo > 0 && (
        <div style={{position: 'absolute', left: 0, top: h, width: w, height: h * 0.45, overflow: 'hidden', opacity: reflexo, transform: `rotate(${rot}deg) scaleX(${sx})`, WebkitMaskImage: 'linear-gradient(to bottom, rgba(0,0,0,0.55), rgba(0,0,0,0) 70%)', maskImage: 'linear-gradient(to bottom, rgba(0,0,0,0.55), rgba(0,0,0,0) 70%)'}}>
          <Img src={src} style={{width: w, height: h, transform: 'scaleY(-1)', filter: 'blur(3px)'}} />
        </div>
      )}
      <div style={{position: 'absolute', inset: 0, transform: `rotate(${rot}deg) scaleX(${sx})`, transformOrigin: '50% 92%', filter: `${blur > 0.05 ? `blur(${blur}px) ` : ''}brightness(${brilho}) drop-shadow(0 18px 30px rgba(0,0,0,0.35))`}}>
        <Img src={src} style={{position: 'absolute', inset: 0, width: w, height: h}} />
        {/* faixa de luz de estúdio, recortada no formato do frasco */}
        {luz > -0.5 && luz < 1.5 && (
          <div style={{position: 'absolute', inset: 0, ...mask, mixBlendMode: 'screen', background: `linear-gradient(105deg, rgba(255,255,255,0) ${banda}%, rgba(255,246,220,0.55) ${banda + 9}%, rgba(255,255,255,0) ${banda + 18}%)`}} />
        )}
        {/* luz de recorte lateral fixa (rim light) */}
        <div style={{position: 'absolute', inset: 0, ...mask, mixBlendMode: 'screen', opacity: 0.55, background: `linear-gradient(90deg, rgba(255,240,205,${0.32 + giro * 0.12}) 0%, rgba(255,255,255,0) 14%, rgba(255,255,255,0) ${80 + giro * 6}%, rgba(255,232,190,${0.28 - giro * 0.1}) 100%)`}} />
      </div>
    </div>
  );
};

/** Tamanho de fonte que cabe na largura (estimativa por caractere). */
export const caber = (txt: string, max: number, larg = WIDTH - 120, k = 0.7) => Math.min(max, larg / (txt.length * k));

/**
 * Linha de texto que entra por máscara (sobe de dentro de uma fenda) com blur vertical,
 * e sai pelo topo. a = frame de entrada, b = frame de saída (opcional).
 */
export const Fenda: React.FC<{
  txt: string; a: number; b?: number; size: number; y: number; cor?: string; font?: string; peso?: number;
  italic?: boolean; track?: number; dur?: number; dir?: 1 | -1; x?: number; align?: 'center' | 'left'; sombra?: string;
}> = ({txt, a, b, size, y, cor = C.creme, font = SERIF, peso = 900, italic = false, track = 0, dur = 22, dir = 1, x = 0, align = 'center', sombra}) => {
  const f = useCurrentFrame();
  if (f < a - 1 || (b !== undefined && f > b + dur)) return null;
  const pin = prog(f, a, a + dur, EASE.expo);
  const pout = b === undefined ? 0 : prog(f, b, b + Math.round(dur * 0.8), EASE.arcoOut);
  const ty = (1 - pin) * 105 * dir - pout * 105 * dir;
  const vel = Math.abs(1 - pin) > 0.02 && pin < 1 ? (1 - pin) * 14 : pout > 0 && pout < 1 ? pout * 16 : 0;
  const lh = size * 1.18;
  return (
    <div style={{position: 'absolute', left: align === 'center' ? 0 : x, right: align === 'center' ? 0 : undefined, top: y - lh / 2, height: lh, overflow: 'hidden', textAlign: align}}>
      <Blur by={vel}>
        <div style={{transform: `translateY(${ty}%)`, fontFamily: font, fontWeight: peso, fontStyle: italic ? 'italic' : 'normal', fontSize: size, lineHeight: `${lh}px`, letterSpacing: track, color: cor, whiteSpace: 'nowrap', fontVariationSettings: font === SERIF ? `'opsz' 144, 'SOFT' 30` : undefined, textShadow: sombra}}>
          {txt}
        </div>
      </Blur>
    </div>
  );
};

/** Rótulo pequeno em caixa-alta espaçada. */
export const Kicker: React.FC<{txt: string; a: number; b?: number; y: number; cor?: string; size?: number}> = ({txt, a, b, y, cor = C.ouroClaro, size = 40}) => (
  <Fenda txt={txt} a={a} b={b} y={y} size={size} font={SANS} peso={600} track={size * 0.22} cor={cor} dur={18} />
);

/** Partículas de poeira/luz em 3 profundidades. */
export const Poeira: React.FC<{n?: number; cor?: string; op?: number; queda?: number; seed?: string}> = ({n = 40, cor = '255,255,255', op = 0.5, queda = 0.6, seed = 'p'}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      {new Array(n).fill(0).map((_, i) => {
        const z = random(`${seed}z${i}`);
        const x0 = random(`${seed}x${i}`) * 1080;
        const y0 = random(`${seed}y${i}`) * 1920;
        const v = (0.3 + z * 1.2) * queda;
        const y = (((y0 + f * v) % 2000) + 2000) % 2000 - 40;
        const x = x0 + Math.sin(f / 70 + i) * 14 * z;
        const r = 1.5 + z * 4.5;
        return <div key={i} style={{position: 'absolute', left: x, top: y, width: r, height: r, borderRadius: '50%', background: `rgba(${cor},${op * (0.25 + z * 0.75)})`, filter: z < 0.35 ? 'blur(1.5px)' : z > 0.85 ? 'blur(2.5px)' : undefined}} />;
      })}
    </AbsoluteFill>
  );
};

/** Raios de luz suaves (cônico girando devagar). */
export const Raios: React.FC<{cx?: number; cy?: number; op?: number; cor?: string}> = ({cx = 540, cy = 900, op = 0.18, cor = '241,212,147'}) => {
  const f = useCurrentFrame();
  const ang = f * 0.08;
  return (
    <AbsoluteFill style={{pointerEvents: 'none', mixBlendMode: 'screen', opacity: op}}>
      <div style={{position: 'absolute', left: cx - 1400, top: cy - 1400, width: 2800, height: 2800, transform: `rotate(${ang}deg)`, background: `repeating-conic-gradient(from 0deg, rgba(${cor},0.9) 0deg 4deg, rgba(${cor},0) 9deg 22deg)`, WebkitMaskImage: 'radial-gradient(circle, rgba(0,0,0,1) 0%, rgba(0,0,0,0) 48%)', maskImage: 'radial-gradient(circle, rgba(0,0,0,1) 0%, rgba(0,0,0,0) 48%)'}} />
    </AbsoluteFill>
  );
};

export const Flash: React.FC<{a: number; dur?: number; cor?: string; max?: number}> = ({a, dur = 16, cor = '#FFF6DE', max = 1}) => {
  const f = useCurrentFrame();
  if (f < a || f > a + dur) return null;
  const o = tw(f, a, a + 3, 0, max, EASE.out) * (1 - prog(f, a + 3, a + dur, EASE.soft));
  return <AbsoluteFill style={{background: cor, opacity: o, pointerEvents: 'none'}} />;
};
