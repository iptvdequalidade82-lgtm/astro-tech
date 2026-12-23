import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {C, HEAVY} from '../config';
import {EASE, clamp01, lerp, pop, prog, tw} from '../lib/motion';

/** Toda cena recebe o frame ABSOLUTO do vídeo; use W('palavra') e CUT direto. */
export type Cena = React.FC<{f: number}>;

type TxtProps = {
  children: React.ReactNode;
  size: number;
  color?: string;
  weight?: 800 | 900;
  italic?: boolean;
  /** Cor da extrusão (volume do título), como no formato sirene. */
  extrude?: string | null;
  track?: number;
  style?: React.CSSProperties;
};
/** Letra da peça: Montserrat Black itálica nos gritos, reta no resto. */
export const Txt: React.FC<TxtProps> = ({children, size, color = C.white, weight = 900, italic = true, extrude = null, track = -0.035, style}) => {
  const d = Math.max(3, Math.round(size * 0.05));
  const sh: string[] = [];
  if (extrude) for (let i = 1; i <= d; i++) sh.push(`${i * 0.55}px ${i}px 0 ${extrude}`);
  return (
    <div style={{fontFamily: HEAVY, fontSize: size, fontWeight: weight, fontStyle: italic && weight === 900 ? 'italic' : 'normal', letterSpacing: `${track}em`, lineHeight: 1, color, whiteSpace: 'nowrap', textShadow: sh.length ? sh.join(',') : undefined, ...style}}>
      {children}
    </div>
  );
};

/** Entrada "carimbo": cai de cima e assenta. */
export const Slam: React.FC<{f: number; at: number; children: React.ReactNode; from?: number; style?: React.CSSProperties}> = ({f, at, children, from = 1.55, style}) => {
  const p = pop(f, at, {damping: 15, stiffness: 260, mass: 0.7});
  const blur = tw(f, at, at + 7, 10, 0);
  return (
    <div style={{opacity: f >= at ? clamp01((f - at) / 3 + 0.2) : 0, transform: `scale(${lerp(from, 1, p)})`, filter: blur > 0.3 ? `blur(${blur}px)` : undefined, ...style}}>
      {children}
    </div>
  );
};

/** Entrada por máscara, de baixo para cima. */
export const Rise: React.FC<{f: number; at: number; dur?: number; children: React.ReactNode; style?: React.CSSProperties}> = ({f, at, dur = 16, children, style}) => {
  const p = prog(f, at, at + dur, EASE.snap);
  return (
    <div style={{overflow: 'hidden', padding: '14px 40px 24px', margin: '-14px -40px -24px', ...style}}>
      <div style={{transform: `translateY(${(1 - p) * 130}%)`, opacity: f >= at ? 1 : 0}}>{children}</div>
    </div>
  );
};

/** Palavra que entra letra a letra. */
export const Letras: React.FC<{f: number; at: number; text: string; step?: number; from?: number}> = ({f, at, text, step = 2, from = 70}) => (
  <>
    {Array.from(text).map((ch, i) => {
      const p = pop(f, at + i * step, {damping: 14, stiffness: 260, mass: 0.7});
      return (
        <span key={i} style={{display: 'inline-block', whiteSpace: 'pre', opacity: f >= at + i * step ? 1 : 0, transform: `translateY(${(1 - p) * from}%) scale(${lerp(0.4, 1, Math.min(1.2, p))}) rotate(${(1 - p) * -12}deg)`}}>
          {ch}
        </span>
      );
    })}
  </>
);

export const Center: React.FC<{y: number; children: React.ReactNode; style?: React.CSSProperties}> = ({y, children, style}) => (
  <div style={{position: 'absolute', left: 0, right: 0, top: y, display: 'flex', flexDirection: 'column', alignItems: 'center', ...style}}>{children}</div>
);

/** Logo oficial refeito em alta a partir da arte enviada (scripts/prep-logo.py): palavra em vetor, cápsulas em 4x. */
export const Logo: React.FC<{width: number; capsulas?: number; palavra?: number; slogan?: number; style?: React.CSSProperties}> = ({width, capsulas = 1, palavra = 1, slogan = 0, style}) => (
  <div style={{width, display: 'flex', flexDirection: 'column', alignItems: 'center', ...style}}>
    <Img src={staticFile('img/capsulas-4x.png')} style={{width: width * 0.3, transform: `translateY(${(1 - capsulas) * -60}px) scale(${capsulas})`, opacity: capsulas > 0.01 ? 1 : 0}} />
    <div style={{width, marginTop: width * 0.035, clipPath: `inset(-20% ${(1 - palavra) * 100}% -20% 0)`}}>
      <Img src={staticFile('img/wordmark.svg')} style={{width, display: 'block'}} />
    </div>
    {slogan > 0 && <Img src={staticFile('img/slogan.png')} style={{width: width * 0.8, marginTop: width * 0.03, clipPath: `inset(-20% ${(1 - slogan) * 100}% -20% 0)`}} />}
  </div>
);

/** Grão leve; o PNG já vem pronto. */
export const Grao: React.FC<{f: number}> = ({f}) => (
  <AbsoluteFill style={{backgroundImage: `url(${staticFile('img/grain.png')})`, backgroundPosition: `${(f * 37) % 300}px ${(f * 53) % 300}px`, opacity: 0.04, pointerEvents: 'none'}} />
);
