/**
 * AVISO DE PLANTÃO — conceito "giroflex de marca": o símbolo laranja da Associadas vira a luz de sirene
 * que abre o vídeo no escuro, acende a tela no "Aviso de plantão" e volta para fechar a peça.
 * Todo texto em tela sai do roteiro; o fechamento traz só os dados de contato.
 */
import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {Logo, Simbolo} from './brand/Logo';
import {C, DURATION, FONT, INSTA, MUSIC_END, MUSIC_FILE, MUSIC_UNDER, N0, W, WHATSAPP, s} from './config';
import {EASE, clamp01, lerp, pop, prog, tw} from './lib/motion';

/* ------------------------------------------------------------------ cortes */
const CUT = {
  s2: W('aviso') - 6,
  s3: W('neste') - 4,
  s4: W('farmacias') - 10,
  s5: W('das') - 4,
  s6: W('entao') - 6,
  s7: W('precisou') - 6,
  s8: W('conte') - 6,
  s9: W('sempre') - 6,
  s10: W('fim') + 12,
};

/* ------------------------------------------------------------------ tipografia */
type TxtProps = {
  children: React.ReactNode;
  size: number;
  color?: string;
  stretch?: number;
  weight?: number;
  italic?: boolean;
  extrude?: string | null; // cor da extrusão (eco da arte estática do cliente)
  rim?: string | null; // contorno inferior
  track?: number;
  style?: React.CSSProperties;
};
const Txt: React.FC<TxtProps> = ({children, size, color = C.white, stretch = 112, weight = 900, italic = true, extrude = null, rim = null, track = -0.01, style}) => {
  const d = Math.max(3, Math.round(size * 0.045));
  const sh: string[] = [];
  if (extrude) for (let i = 1; i <= d; i++) sh.push(`${i * 0.6}px ${i}px 0 ${extrude}`);
  if (rim) sh.push(`${d * 0.6 + 1.5}px ${d + 3}px 0 ${rim}`);
  return (
    <div
      style={{
        fontFamily: FONT,
        fontSize: size,
        fontWeight: weight,
        fontStyle: italic ? 'italic' : 'normal',
        fontStretch: `${stretch}%`,
        letterSpacing: `${track}em`,
        lineHeight: 0.95,
        color,
        whiteSpace: 'nowrap',
        textShadow: sh.length ? sh.join(',') : undefined,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

/** Entrada "carimbo": escala de cima + blur de movimento curto. */
const Slam: React.FC<{f: number; at: number; children: React.ReactNode; from?: number; style?: React.CSSProperties}> = ({f, at, children, from = 1.55, style}) => {
  const p = pop(f, at, {damping: 14, stiffness: 260, mass: 0.7});
  const vis = f >= at;
  const blur = tw(f, at, at + 7, 10, 0);
  return (
    <div style={{opacity: vis ? clamp01((f - at) / 3 + 0.2) : 0, transform: `scale(${lerp(from, 1, p)})`, filter: blur > 0.3 ? `blur(${blur}px)` : undefined, ...style}}>
      {children}
    </div>
  );
};

/** Entrada por máscara de baixo para cima. */
const Rise: React.FC<{f: number; at: number; dur?: number; children: React.ReactNode; style?: React.CSSProperties}> = ({f, at, dur = 16, children, style}) => {
  const p = prog(f, at, at + dur, EASE.snap);
  return (
    <div style={{overflow: 'hidden', padding: '0.12em 0.25em', margin: '-0.12em -0.25em', ...style}}>
      <div style={{transform: `translateY(${(1 - p) * 110}%)`}}>{children}</div>
    </div>
  );
};

const Center: React.FC<{y: number; children: React.ReactNode; style?: React.CSSProperties}> = ({y, children, style}) => (
  <div style={{position: 'absolute', left: 0, right: 0, top: y, display: 'flex', flexDirection: 'column', alignItems: 'center', ...style}}>{children}</div>
);

/* ------------------------------------------------------------------ giroflex */
/** Feixes de luz girando a partir de um ponto — a "sirene" feita com o símbolo da marca. */
const Feixes: React.FC<{f: number; x: number; y: number; color?: string; alpha?: number; speed?: number; size?: number}> = ({f, x, y, color = '242,92,25', alpha = 0.55, speed = 7, size = 3200}) => {
  const a = (f * speed) % 360;
  return (
    <div
      style={{
        position: 'absolute',
        left: x - size / 2,
        top: y - size / 2,
        width: size,
        height: size,
        borderRadius: '50%',
        background: `conic-gradient(from ${a}deg at 50% 50%, rgba(${color},0) 0deg, rgba(${color},${alpha}) 16deg, rgba(${color},0) 34deg, rgba(${color},0) 180deg, rgba(${color},${alpha}) 196deg, rgba(${color},0) 214deg, rgba(${color},0) 360deg)`,
        maskImage: 'radial-gradient(circle, #000 0%, #000 18%, transparent 62%)',
        WebkitMaskImage: 'radial-gradient(circle, #000 0%, #000 18%, transparent 62%)',
        mixBlendMode: 'screen',
      }}
    />
  );
};

/** Pulso do giroflex: 0→1 cada vez que um feixe passa "de frente". */
const strobe = (f: number, speed = 7) => {
  const a = ((f * speed) % 180) / 180; // dois feixes por volta
  return Math.pow(Math.max(0, Math.cos((a - 0.5) * Math.PI * 2)), 10);
};

const Giroflex: React.FC<{f: number; x: number; y: number; size: number; at?: number; speed?: number}> = ({f, x, y, size, at = 0, speed = 7}) => {
  const p = pop(f, at, {damping: 12, stiffness: 200});
  const st = strobe(f, speed);
  return (
    <>
      <div
        style={{
          position: 'absolute',
          left: x - size * 1.6,
          top: y - size * 1.6,
          width: size * 3.2,
          height: size * 3.2,
          borderRadius: '50%',
          background: `radial-gradient(circle, rgba(255,140,70,${0.55 + st * 0.4}) 0%, rgba(242,92,25,${0.25 + st * 0.3}) 30%, rgba(242,92,25,0) 66%)`,
          transform: `scale(${p})`,
        }}
      />
      <div style={{position: 'absolute', left: x - size / 2, top: y - size / 2, transform: `scale(${p * (1 + st * 0.06)})`, filter: `drop-shadow(0 0 ${18 + st * 30}px rgba(255,150,80,0.9))`}}>
        <Simbolo size={size} color={C.orange} rot={(f * speed) / 4} />
      </div>
    </>
  );
};

/* ------------------------------------------------------------------ ícones (traço simples) */
const ic = {fill: 'none', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};
const IcoCal: React.FC<{size: number; color: string}> = ({size, color}) => (
  <svg width={size} height={size} viewBox="0 0 48 48">
    <g {...ic} stroke={color} strokeWidth={4}>
      <rect x="6" y="9" width="36" height="33" rx="6" />
      <path d="M6 19h36M16 5v8M32 5v8" />
    </g>
    <g fill={color}>
      <rect x="13" y="25" width="6" height="5" rx="1.5" />
      <rect x="21" y="25" width="6" height="5" rx="1.5" />
      <rect x="29" y="25" width="6" height="5" rx="1.5" />
      <rect x="13" y="33" width="6" height="5" rx="1.5" />
      <rect x="21" y="33" width="6" height="5" rx="1.5" />
    </g>
  </svg>
);
const IcoClock: React.FC<{size: number; color: string}> = ({size, color}) => (
  <svg width={size} height={size} viewBox="0 0 48 48">
    <g {...ic} stroke={color} strokeWidth={4.2}>
      <circle cx="24" cy="24" r="18" />
      <path d="M24 13v11l7 6" />
    </g>
  </svg>
);
const IcoPin: React.FC<{size: number; color: string}> = ({size, color}) => (
  <svg width={size} height={size} viewBox="0 0 48 48">
    <path fill={color} d="M24 3C15.7 3 9 9.6 9 17.8 9 29 24 45 24 45s15-16 15-27.2C39 9.6 32.3 3 24 3Zm0 20.5a6 6 0 1 1 0-12 6 6 0 0 1 0 12Z" />
  </svg>
);
const IcoInsta: React.FC<{size: number; color: string}> = ({size, color}) => (
  <svg width={size} height={size} viewBox="0 0 48 48">
    <g {...ic} stroke={color} strokeWidth={4}>
      <rect x="6" y="6" width="36" height="36" rx="11" />
      <circle cx="24" cy="24" r="8.5" />
    </g>
    <circle cx="34.5" cy="13.5" r="2.6" fill={color} />
  </svg>
);
const IcoWa: React.FC<{size: number; color: string}> = ({size, color}) => (
  <svg width={size} height={size} viewBox="0 0 32 32">
    <path
      fill={color}
      d="M16.04 3C8.86 3 3.03 8.82 3.03 16c0 2.29.6 4.53 1.74 6.5L3 29l6.68-1.75A12.95 12.95 0 0 0 16.04 29C23.2 29 29.04 23.18 29.04 16S23.2 3 16.04 3Zm0 23.78c-1.97 0-3.9-.53-5.58-1.53l-.4-.24-3.97 1.04 1.06-3.86-.26-.4A10.74 10.74 0 0 1 5.24 16c0-5.95 4.85-10.79 10.8-10.79S26.83 10.05 26.83 16s-4.84 10.78-10.79 10.78Zm5.92-8.07c-.33-.16-1.93-.95-2.23-1.06-.3-.11-.52-.16-.73.16-.22.33-.84 1.06-1.03 1.27-.19.22-.38.25-.7.08-.33-.16-1.38-.51-2.62-1.62-.97-.86-1.62-1.93-1.81-2.26-.19-.33-.02-.5.14-.67.15-.15.33-.38.49-.57.16-.19.22-.33.33-.54.11-.22.05-.41-.03-.57-.08-.16-.73-1.76-1-2.41-.26-.63-.53-.55-.73-.56h-.62c-.22 0-.57.08-.87.41-.3.33-1.14 1.11-1.14 2.71s1.17 3.15 1.33 3.36c.16.22 2.3 3.5 5.57 4.91.78.34 1.39.54 1.86.69.78.25 1.49.21 2.05.13.63-.09 1.93-.79 2.2-1.55.27-.76.27-1.41.19-1.55-.08-.14-.3-.22-.62-.38Z"
    />
  </svg>
);
const IcoPilula: React.FC<{size: number; color: string; accent: string}> = ({size, color, accent}) => (
  <svg width={size} height={size} viewBox="0 0 48 48">
    <g transform="rotate(-40 24 24)">
      <path d="M24 9h0a0 0 0 0 1 0 0v15H15V18a9 9 0 0 1 9-9Z" fill="none" />
      <path d="M15 24h18v6a9 9 0 0 1-18 0v-6Z" fill={accent} />
      <rect x="15" y="9" width="18" height="30" rx="9" fill="none" stroke={color} strokeWidth="4" />
      <path d="M15 24h18" stroke={color} strokeWidth="4" />
    </g>
  </svg>
);
const IcoSaude: React.FC<{size: number; color: string; accent: string}> = ({size, color, accent}) => (
  <svg width={size} height={size} viewBox="0 0 48 48">
    <path {...ic} stroke={color} strokeWidth={4} d="M24 41S6 30.5 6 17.5A9.5 9.5 0 0 1 24 13a9.5 9.5 0 0 1 18 4.5C42 30.5 24 41 24 41Z" />
    <path stroke={accent} strokeWidth={4.5} strokeLinecap="round" d="M24 20v12M18 26h12" />
  </svg>
);
const IcoCuidado: React.FC<{size: number; color: string; accent: string}> = ({size, color, accent}) => (
  <svg width={size} height={size} viewBox="0 0 48 48">
    <path {...ic} stroke={color} strokeWidth={4} d="M24 5s-13 14.5-13 24a13 13 0 0 0 26 0C37 19.5 24 5 24 5Z" />
    <path {...ic} stroke={accent} strokeWidth={4} d="M18 30a6 6 0 0 0 6 6" />
  </svg>
);
const IcoSol: React.FC<{size: number; color: string}> = ({size, color}) => (
  <svg width={size} height={size} viewBox="0 0 48 48">
    <circle cx="24" cy="24" r="9" fill={color} />
    <g stroke={color} strokeWidth={4} strokeLinecap="round">
      {Array.from({length: 8}).map((_, i) => {
        const a = (i * Math.PI) / 4;
        return <line key={i} x1={24 + Math.cos(a) * 14} y1={24 + Math.sin(a) * 14} x2={24 + Math.cos(a) * 20} y2={24 + Math.sin(a) * 20} />;
      })}
    </g>
  </svg>
);
const IcoLua: React.FC<{size: number; color: string}> = ({size, color}) => (
  <svg width={size} height={size} viewBox="0 0 48 48">
    <path fill={color} d="M30.5 6.5A17.5 17.5 0 1 0 41.5 33 14 14 0 0 1 30.5 6.5Z" />
  </svg>
);

/* ------------------------------------------------------------------ fundos */
/** Padrão de símbolos da marca, deriva lenta. */
const Padrao: React.FC<{f: number; color: string; opacity: number; seed?: number}> = ({f, color, opacity, seed = 0}) => {
  const items = Array.from({length: 14}).map((_, i) => {
    const r = (n: number) => ((Math.sin((i + 1) * 91.7 + n * 13.1 + seed) + 1) / 2) % 1;
    return {x: r(1) * 1080, y: r(2) * 1920, sz: 40 + r(3) * 70, rot: r(4) * 360, sp: 0.2 + r(5) * 0.5};
  });
  return (
    <AbsoluteFill style={{opacity}}>
      {items.map((it, i) => (
        <div key={i} style={{position: 'absolute', left: it.x - it.sz / 2, top: ((it.y - f * it.sp * 1.2) % 2040 + 2040) % 2040 - 60}}>
          <Simbolo size={it.sz} color={color} rot={it.rot + f * it.sp} />
        </div>
      ))}
    </AbsoluteFill>
  );
};

const Grao: React.FC = () => (
  <AbsoluteFill
    style={{
      opacity: 0.06,
      backgroundImage: 'radial-gradient(rgba(0,0,0,0.6) 1px, transparent 1px)',
      backgroundSize: '5px 5px',
      mixBlendMode: 'multiply',
      pointerEvents: 'none',
    }}
  />
);

/* ------------------------------------------------------------------ pílulas */
const Pilula: React.FC<{bg: string; color: string; icon?: React.ReactNode; size: number; children: React.ReactNode; border?: string; style?: React.CSSProperties}> = ({bg, color, icon, size, children, border, style}) => (
  <div
    style={{
      display: 'flex',
      alignItems: 'center',
      gap: size * 0.32,
      background: bg,
      color,
      borderRadius: size * 0.6,
      padding: `${size * 0.26}px ${size * 0.55}px`,
      border: border ? `${Math.round(size * 0.07)}px solid ${border}` : undefined,
      boxShadow: '0 18px 40px rgba(6,35,31,0.22)',
      ...style,
    }}
  >
    {icon}
    {icon && <div style={{width: Math.max(3, size * 0.05), alignSelf: 'stretch', background: color, opacity: 0.85, borderRadius: 3}} />}
    <Txt size={size} color={color} stretch={108}>
      {children}
    </Txt>
  </div>
);

/* ------------------------------------------------------------------ sirene (giroflex ilustrado) */
/** Lâmpada de giroflex em vetor: cúpula laranja translúcida, refletor girando por dentro, base com o símbolo da marca. */
const Sirene: React.FC<{f: number; w: number; on: number; speed?: number}> = ({f, w, on, speed = 7}) => {
  const id = React.useId().replace(/:/g, '');
  const a = ((f * speed) * Math.PI) / 180;
  const st = strobe(f, speed) * on;
  const face = Math.cos(a); // 1 = espelho virado para a câmera
  const mx = 120 + 40 * Math.sin(a);
  const mw = 8 + 50 * Math.abs(face);
  const lit = on * (0.35 + 0.65 * Math.max(0, face));
  return (
    <svg width={w} height={(w * 300) / 240} viewBox="0 0 240 300" style={{display: 'block', overflow: 'visible'}}>
      <defs>
        <linearGradient id={`dome${id}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#A8360A" />
          <stop offset="0.18" stopColor="#E0531A" />
          <stop offset="0.5" stopColor="#FF7A2E" />
          <stop offset="0.82" stopColor="#E0531A" />
          <stop offset="1" stopColor="#A8360A" />
        </linearGradient>
        <linearGradient id={`domeOn${id}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#E2581C" />
          <stop offset="0.5" stopColor="#FFB36B" />
          <stop offset="1" stopColor="#E2581C" />
        </linearGradient>
        <radialGradient id={`mir${id}`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#FFFDF2" />
          <stop offset="0.35" stopColor="#FFE2A8" />
          <stop offset="0.75" stopColor="#FFA24D" stopOpacity="0.85" />
          <stop offset="1" stopColor="#FF7A2E" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`chrome${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#F4F6F6" />
          <stop offset="0.45" stopColor="#AEB8B7" />
          <stop offset="0.55" stopColor="#7E8B8A" />
          <stop offset="1" stopColor="#D8DEDD" />
        </linearGradient>
        <linearGradient id={`base${id}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#062A26" />
          <stop offset="0.5" stopColor={C.tealInk} />
          <stop offset="1" stopColor="#062A26" />
        </linearGradient>
        <clipPath id={`clip${id}`}>
          <path d="M52 214 L60 92 Q63 42 120 40 Q177 42 180 92 L188 214 Z" />
        </clipPath>
        <filter id={`blur${id}`} x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation="6" />
        </filter>
      </defs>
      {/* cúpula */}
      <path d="M52 214 L60 92 Q63 42 120 40 Q177 42 180 92 L188 214 Z" fill={`url(#dome${id})`} />
      <g clipPath={`url(#clip${id})`}>
        <rect x="0" y="0" width="240" height="240" fill={`url(#domeOn${id})`} opacity={on * (0.25 + st * 0.55)} />
        {/* lâmpada e espelho girando */}
        <rect x="114" y="150" width="12" height="40" rx="4" fill="#5A2A10" opacity="0.5" />
        <ellipse cx={mx} cy="128" rx={mw} ry="60" fill={face > 0 ? `url(#mir${id})` : '#C8571F'} opacity={face > 0 ? lit : 0.55} filter={`url(#blur${id})`} />
        <ellipse cx={mx} cy="128" rx={mw * 0.4} ry="34" fill="#FFFFFF" opacity={on * Math.max(0, face) * 0.9} filter={`url(#blur${id})`} />
        <circle cx="120" cy="132" r="13" fill="#FFF8E6" opacity={0.4 + on * 0.6} />
        {/* frisos horizontais da lente (Fresnel) */}
        {Array.from({length: 11}).map((_, i) => (
          <g key={i}>
            <rect x="40" y={64 + i * 14} width="160" height="3" fill="#7A2200" opacity="0.22" />
            <rect x="40" y={67 + i * 14} width="160" height="1.5" fill="#FFE0C2" opacity="0.28" />
          </g>
        ))}
        {/* brilho do vidro */}
        <path d="M74 204 L80 96 Q84 62 108 52" fill="none" stroke="#FFFFFF" strokeWidth="11" strokeLinecap="round" opacity="0.45" />
        <path d="M94 56 Q120 48 146 54" fill="none" stroke="#FFFFFF" strokeWidth="6" strokeLinecap="round" opacity="0.5" />
        <rect x="160" y="70" width="10" height="140" rx="5" fill="#5A1A00" opacity="0.25" />
      </g>
      {/* aro cromado + base */}
      <rect x="40" y="208" width="160" height="22" rx="8" fill={`url(#chrome${id})`} />
      <path d="M46 230 H194 L184 282 Q182 292 172 292 H68 Q58 292 56 282 Z" fill={`url(#base${id})`} />
      <rect x="46" y="230" width="148" height="6" fill="#000" opacity="0.3" />
      <rect x="62" y="238" width="10" height="46" rx="5" fill="#fff" opacity="0.08" />
      <g transform="translate(103 244)">
        <Simbolo size={34} color={C.white} />
      </g>
    </svg>
  );
};

/** Fita de aviso: listras diagonais correndo (topo e base da abertura). */
const Fita: React.FC<{f: number; y: number; h: number; dir?: number; enter: number; rot?: number}> = ({f, y, h, dir = 1, enter, rot = 0}) => (
  <div
    style={{
      position: 'absolute',
      left: -200,
      right: -200,
      top: y,
      height: h,
      transform: `translateX(${(1 - enter) * 1500 * dir}px) rotate(${rot}deg)`,
      background: `repeating-linear-gradient(-45deg, ${C.orange} 0 46px, #0B1F1C 46px 92px)`,
      backgroundPositionX: `${f * 3 * dir}px`,
      boxShadow: '0 10px 30px rgba(0,0,0,0.45)',
      borderTop: '4px solid rgba(255,255,255,0.12)',
      borderBottom: '4px solid rgba(0,0,0,0.3)',
    }}
  />
);

/** Palavra que entra letra a letra (pop escalonado). */
const Letras: React.FC<{f: number; at: number; text: string; step?: number; from?: number}> = ({f, at, text, step = 2, from = 70}) => (
  <>
    {Array.from(text).map((ch, i) => {
      const p = pop(f, at + i * step, {damping: 12, stiffness: 260, mass: 0.7});
      return (
        <span key={i} style={{display: 'inline-block', whiteSpace: 'pre', opacity: f >= at + i * step ? 1 : 0, transform: `translateY(${(1 - p) * from}%) scale(${lerp(0.4, 1, Math.min(1.2, p))}) rotate(${(1 - p) * -14}deg)`}}>
          {ch}
        </span>
      );
    })}
  </>
);

/* ------------------------------------------------------------------ elementos de farmácia (ilustração plana) */
type Kind = 'capsula' | 'capsulaT' | 'comprimido' | 'cruz' | 'curativo' | 'gota' | 'coracao' | 'brilho' | 'burst';
const sombra = 'drop-shadow(0 14px 18px rgba(6,35,31,0.28))';

const Desenho: React.FC<{k: Kind; s: number; light?: boolean}> = ({k, s, light}) => {
  const id = React.useId().replace(/:/g, '');
  switch (k) {
    case 'capsula':
    case 'capsulaT': {
      const c1 = k === 'capsula' ? C.orange : C.teal;
      const c2 = k === 'capsula' ? '#C9440B' : C.tealDeep;
      return (
        <svg width={s} height={s} viewBox="0 0 100 100" style={{overflow: 'visible'}}>
          <defs>
            <linearGradient id={`a${id}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={c1} />
              <stop offset="1" stopColor={c2} />
            </linearGradient>
            <linearGradient id={`b${id}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#FFFFFF" />
              <stop offset="1" stopColor="#D9DEDD" />
            </linearGradient>
          </defs>
          <g transform="rotate(-38 50 50)">
            <path d="M50 32 H30 a18 18 0 0 0 0 36 H50 Z" fill={`url(#a${id})`} />
            <path d="M50 32 H70 a18 18 0 0 1 0 36 H50 Z" fill={`url(#b${id})`} />
            <rect x="16" y="37" width="66" height="5" rx="2.5" fill="#fff" opacity="0.55" />
          </g>
        </svg>
      );
    }
    case 'comprimido':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <ellipse cx="50" cy="56" rx="34" ry="30" fill="#C9D2D0" />
          <ellipse cx="50" cy="50" rx="34" ry="30" fill="#FFFFFF" />
          <ellipse cx="50" cy="50" rx="28" ry="24" fill="#F1F4F3" />
          <rect x="47.5" y="28" width="5" height="44" rx="2.5" fill="#CBD3D1" />
          <path d="M30 40 Q38 28 52 26" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
        </svg>
      );
    case 'cruz':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <defs>
            <linearGradient id={`c${id}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={light ? '#FFFFFF' : '#3FCBBB'} />
              <stop offset="1" stopColor={light ? '#E4ECEA' : C.tealDeep} />
            </linearGradient>
          </defs>
          <rect x="10" y="10" width="80" height="80" rx="24" fill={`url(#c${id})`} />
          <path d="M42 26 h16 v16 h16 v16 h-16 v16 h-16 v-16 h-16 v-16 h16 Z" fill={light ? C.orange : '#FFFFFF'} />
          <path d="M22 30 Q24 18 38 16" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity="0.5" />
        </svg>
      );
    case 'curativo':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <g transform="rotate(32 50 50)">
            <rect x="6" y="34" width="88" height="32" rx="16" fill="#F7C9A6" />
            <rect x="36" y="34" width="28" height="32" fill="#EFB08A" />
            {[42, 50, 58].map((x) => [42, 50, 58].map((y) => <circle key={`${x}${y}`} cx={x} cy={y} r="1.8" fill="#D98E63" />))}
            <rect x="12" y="39" width="20" height="4" rx="2" fill="#fff" opacity="0.6" />
          </g>
        </svg>
      );
    case 'gota':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <defs>
            <linearGradient id={`g${id}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#6FE0D2" />
              <stop offset="1" stopColor={C.tealDeep} />
            </linearGradient>
          </defs>
          <path d="M50 8 C50 8 20 44 20 64 a30 30 0 0 0 60 0 C80 44 50 8 50 8 Z" fill={`url(#g${id})`} />
          <path d="M36 62 a14 14 0 0 0 10 16" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" opacity="0.7" />
        </svg>
      );
    case 'coracao':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <defs>
            <linearGradient id={`h${id}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#FF8A4C" />
              <stop offset="1" stopColor="#D8440E" />
            </linearGradient>
          </defs>
          <path d="M50 86 C20 66 8 50 8 34 a21 21 0 0 1 42 -8 a21 21 0 0 1 42 8 C92 50 80 66 50 86 Z" fill={`url(#h${id})`} />
          <path d="M22 30 a10 10 0 0 1 12 -8" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" opacity="0.6" />
        </svg>
      );
    case 'brilho':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <path d="M50 4 C54 38 62 46 96 50 C62 54 54 62 50 96 C46 62 38 54 4 50 C38 46 46 38 50 4 Z" fill={light ? '#FFFFFF' : '#FFC25A'} />
        </svg>
      );
    default:
      return null;
  }
};

type El = {k: Kind; x: number; y: number; s: number; at: number; r?: number; light?: boolean; color?: string};

/** Elemento que entra com pulo e fica flutuando. 'burst' = explosão de traços (impacto de palavra). */
const Elem: React.FC<{f: number; e: El; i: number}> = ({f, e, i}) => {
  if (f < e.at) return null;
  if (e.k === 'burst') {
    const t = prog(f, e.at, e.at + 20, EASE.out);
    if (t >= 1) return null;
    const n = 12;
    return (
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, overflow: 'visible', pointerEvents: 'none'}}>
        {Array.from({length: n}).map((_, j) => {
          const an = (j / n) * Math.PI * 2 + 0.2;
          const r0 = e.s * (0.55 + t * 0.6);
          const r1 = e.s * (0.62 + t * 0.95);
          return <line key={j} x1={e.x + Math.cos(an) * r0} y1={e.y + Math.sin(an) * r0 * 0.75} x2={e.x + Math.cos(an) * r1} y2={e.y + Math.sin(an) * r1 * 0.75} stroke={e.color ?? C.white} strokeWidth={12 * (1 - t) + 2} strokeLinecap="round" opacity={1 - t} />;
        })}
      </svg>
    );
  }
  const p = pop(f, e.at, {damping: 10, stiffness: 190, mass: 0.8});
  const bob = Math.sin((f + i * 23) / 24) * 12;
  const rot = (e.r ?? 0) + (1 - p) * -60 + Math.sin((f + i * 41) / 36) * 7;
  return (
    <div style={{position: 'absolute', left: e.x - e.s / 2, top: e.y - e.s / 2 + bob, width: e.s, height: e.s, transform: `scale(${p}) rotate(${rot}deg)`, filter: e.k === 'brilho' ? undefined : sombra, opacity: e.k === 'brilho' ? 0.6 + 0.4 * Math.abs(Math.sin((f + i * 17) / 10)) : 1}}>
      <Desenho k={e.k} s={e.s} light={e.light} />
    </div>
  );
};

const Elementos: React.FC<{f: number; lista: El[]}> = ({f, lista}) => (
  <AbsoluteFill style={{pointerEvents: 'none'}}>
    {lista.map((e, i) => (
      <Elem key={i} f={f} e={e} i={i} />
    ))}
  </AbsoluteFill>
);

/** Corações subindo atrás dos mascotes (cuidado com a família). */
const Coracoes: React.FC<{f: number; from: number}> = ({f, from}) => (
  <AbsoluteFill style={{pointerEvents: 'none'}}>
    {Array.from({length: 9}).map((_, i) => {
      const r = (n: number) => ((Math.sin((i + 1) * 77.1 + n * 5.3) + 1) / 2) % 1;
      const start = from + i * 9;
      if (f < start) return null;
      const t = ((f - start) % 120) / 120;
      const x = 330 + r(1) * 420 + Math.sin(t * 6 + i) * 30;
      const y = 1500 - t * 820;
      const s = 50 + r(2) * 50;
      return (
        <div key={i} style={{position: 'absolute', left: x - s / 2, top: y, opacity: Math.sin(t * Math.PI) * 0.9, transform: `scale(${0.6 + t * 0.5}) rotate(${Math.sin(t * 5 + i) * 15}deg)`}}>
          <Desenho k="coracao" s={s} />
        </div>
      );
    })}
  </AbsoluteFill>
);

/* ================================================================== CENAS */

/** Ícone flat de sirene (pictograma, mesma linguagem dos ícones dos cards). */
const IconeSirene: React.FC<{s: number; color: string; st?: number}> = ({s, color, st = 0}) => (
  <svg width={s} height={s} viewBox="0 0 100 100" style={{overflow: 'visible'}}>
    <g stroke={color} strokeWidth={7} strokeLinecap="round" opacity={0.55 + st * 0.45}>
      <line x1="50" y1="4" x2="50" y2="14" />
      <line x1="18" y1="16" x2="25" y2="24" />
      <line x1="82" y1="16" x2="75" y2="24" />
      <line x1="4" y1="44" x2="14" y2="45" />
      <line x1="96" y1="44" x2="86" y2="45" />
    </g>
    <path d="M28 76 L28 56 Q28 32 50 32 Q72 32 72 56 L72 76 Z" fill={color} />
    <rect x="18" y="78" width="64" height="12" rx="5" fill={color} />
    <path d="M40 70 L40 56 Q40 44 50 43" stroke={C.tealInk} strokeWidth={6} strokeLinecap="round" fill="none" opacity={0.5} />
  </svg>
);

/** Luz de giroflex: as duas metades da tela piscam alternadas (laranja / âmbar). */
const LuzAlerta: React.FC<{f: number; on: number; k?: number}> = ({f, on, k = 1}) => {
  const ph = Math.sin(f * 0.42);
  const L = Math.pow(Math.max(0, ph), 3) * on * k;
  const R = Math.pow(Math.max(0, -ph), 3) * on * k;
  return (
    <>
      <AbsoluteFill style={{background: `radial-gradient(110% 80% at 0% 45%, rgba(255,110,40,${L * 1}) 0%, rgba(242,92,25,${L * 0.5}) 50%, rgba(242,92,25,0) 75%)`, mixBlendMode: 'screen'}} />
      <AbsoluteFill style={{background: `radial-gradient(110% 80% at 100% 45%, rgba(255,200,130,${R * 0.85}) 0%, rgba(255,150,70,${R * 0.38}) 50%, rgba(255,150,70,0) 75%)`, mixBlendMode: 'screen'}} />
    </>
  );
};

/** Anéis de alerta saindo do centro do texto, um a cada pulso. */
const Aneis: React.FC<{f: number; from: number; y: number; every?: number; color?: string}> = ({f, from, y, every = 30, color = '242,92,25'}) => (
  <>
    {[0, 1, 2].map((i) => {
      const t0 = from + i * every;
      if (f < t0) return null;
      const t = ((f - t0) % (every * 3)) / (every * 3);
      const r = 120 + t * 900;
      return <div key={i} style={{position: 'absolute', left: 540 - r, top: y - r, width: r * 2, height: r * 2, borderRadius: '50%', border: `${6 - t * 4}px solid rgba(${color},${(1 - t) * 0.55})`}} />;
    })}
  </>
);

/** S1 — tela escura, fitas entram, a luz do giroflex acende pelas bordas: "ATENÇÃO, PEDRA PRETA!" */
const S1: React.FC<{f: number}> = ({f}) => {
  const LIGA = 22;
  const on = (f >= LIGA && f < LIGA + 3) || f >= LIGA + 7 ? 1 : 0; // pisca e firma
  const shake = (at: number, k = 1.4) => (f >= at && f < at + 12 ? Math.sin((f - at) * 2.6) * (12 - (f - at)) * k : 0);
  const sx = shake(W('atencao')) + shake(W('pedra')) + shake(W('preta'));
  const push = tw(f, 0, CUT.s2, 1, 1.05, EASE.soft);
  const fitas = prog(f, 0, 18, EASE.snap);
  const flash = on ? tw(f, LIGA, LIGA + 8, 0.7, 0) : 0;
  const ph = Math.sin(f * 0.42);
  const flare = Math.pow(Math.abs(ph), 12) * on;
  return (
    <AbsoluteFill style={{background: `radial-gradient(120% 80% at 50% 40%, #0B3A34 0%, ${C.night} 55%, #020F0D 100%)`, overflow: 'hidden'}}>
      <div style={{position: 'absolute', inset: 0, transform: `translateX(${sx}px) scale(${push})`}}>
        <Padrao f={f} color={C.white} opacity={0.04} />
        {on > 0 && <Feixes f={f} x={540} y={-260} alpha={0.55} size={4200} speed={5} />}
        {on > 0 && <Feixes f={f + 18} x={540} y={2180} color="255,214,170" alpha={0.26} size={4200} speed={-5} />}
        <LuzAlerta f={f} on={on} />
        <Aneis f={f} from={W('atencao')} y={960} />
        {/* clarão horizontal no pico de cada lado */}
        <div style={{position: 'absolute', left: -100, top: 960 - 7, width: 1280, height: 14, borderRadius: 7, background: 'linear-gradient(90deg, rgba(255,170,90,0), rgba(255,236,200,0.9) 50%, rgba(255,170,90,0))', opacity: flare * 0.55, filter: 'blur(2px)', mixBlendMode: 'screen'}} />
        <Center y={660}>
          <Slam f={f} at={W('atencao')}>
            <Txt size={140} extrude={C.tealDeep} rim={C.orange}>
              ATENÇÃO,
            </Txt>
          </Slam>
          <div style={{height: 30}} />
          <Txt size={200} color={C.orange} extrude={C.orangeDeep} rim={C.white}>
            <Letras f={f} at={W('pedra') - 2} text="PEDRA" step={2} />
          </Txt>
          <div style={{height: 12}} />
          <Txt size={200} color={C.orange} extrude={C.orangeDeep} rim={C.white}>
            <Letras f={f} at={W('preta') - 2} text="PRETA!" step={2} />
          </Txt>
        </Center>
      </div>
      <Fita f={f} y={-40} h={150} enter={fitas} rot={-4} />
      <Fita f={f} y={1810} h={150} dir={-1} enter={fitas} rot={-4} />
      <AbsoluteFill style={{background: 'radial-gradient(130% 90% at 50% 50%, transparent 55%, rgba(0,0,0,0.55) 100%)'}} />
      <AbsoluteFill style={{background: '#FFE7D2', opacity: flash}} />
      <Elementos f={f} lista={[{k: 'burst', x: 540, y: 1120, s: 400, at: W('preta') + 8, color: C.white}]} />
    </AbsoluteFill>
  );
};

/** S2 — a luz invade a tela em verde-água: "AVISO DE PLANTÃO!" com o ícone de sirene no selo. */
const S2: React.FC<{f: number}> = ({f}) => {
  const a = CUT.s2;
  const flood = prog(f, a, a + 18, EASE.out);
  const z = tw(f, a, CUT.s3, 1, 1.06, EASE.soft);
  const st = Math.pow(Math.abs(Math.sin(f * 0.42)), 6);
  return (
    <AbsoluteFill style={{background: C.night, overflow: 'hidden'}}>
      <div style={{position: 'absolute', inset: 0, clipPath: `circle(${flood * 130}% at 50% 40%)`, background: `radial-gradient(110% 70% at 50% 40%, ${C.teal} 0%, ${C.tealDeep} 55%, ${C.tealInk} 100%)`}}>
        <Padrao f={f} color={C.white} opacity={0.07} />
        <Feixes f={f} x={540} y={-260} color="255,255,255" alpha={0.16} size={4200} speed={5} />
        <LuzAlerta f={f} on={1} k={0.55} />
        <Aneis f={f} from={W('aviso')} y={940} color="255,255,255" every={28} />
        <div style={{position: 'absolute', inset: 0, transform: `scale(${z})`}}>
          <Center y={700}>
            <Slam f={f} at={W('aviso')} from={0.6}>
              <Pilula bg={C.tealInk} color={C.white} border={C.orange} size={78} icon={<IconeSirene s={78} color={C.orange} st={st} />}>
                AVISO DE
              </Pilula>
            </Slam>
            <div style={{height: 46}} />
            <Txt size={158} extrude={C.tealInk} rim={C.orange} stretch={100}>
              <Letras f={f} at={W('plantao') - 3} text="PLANTÃO!" step={2} from={90} />
            </Txt>
          </Center>
        </div>
        <Fita f={f} y={1700} h={110} enter={prog(f, W('plantao'), W('plantao') + 16, EASE.snap)} rot={-4} />
      </div>
      <AbsoluteFill style={{background: '#fff', opacity: tw(f, a, a + 10, 0.9, 0)}} />
      <Elementos f={f} lista={[{k: 'burst', x: 540, y: 940, s: 420, at: W('plantao') + 10, color: C.orange}]} />
    </AbsoluteFill>
  );
};


/** S3 — "NESTE DOMINGO, DIA 20 DE DEZEMBRO": folha de calendário plana que vira. */
const S3: React.FC<{f: number}> = ({f}) => {
  const a = CUT.s3;
  const flip = pop(f, W('domingo') - 4, {damping: 15, stiffness: 120});
  const num = pop(f, W('vinte'), {damping: 11, stiffness: 220});
  const mes = prog(f, W('dezembro'), W('dezembro') + 18, EASE.snap);
  const drift = tw(f, a, CUT.s4, 0, -30, EASE.soft);
  const ring = prog(f, W('vinte'), W('vinte') + 40);
  return (
    <AbsoluteFill style={{background: C.paper, overflow: 'hidden'}}>
      <Padrao f={f} color={C.teal} opacity={0.1} seed={3} />
      <Center y={300}>
        <Rise f={f} at={W('neste')}>
          <Txt size={84} color={C.tealDeep} stretch={110}>
            NESTE
          </Txt>
        </Rise>
        <div style={{height: 8}} />
        <Txt size={150} color={C.orange} extrude={C.orangeDeep}>
          <Letras f={f} at={W('domingo') - 4} text="DOMINGO" step={2} />
        </Txt>
      </Center>
      <div style={{position: 'absolute', left: 540 - 300, top: 700 + drift, width: 600, perspective: 1600}}>
        {/* anel de impacto do número */}
        <div
          style={{
            position: 'absolute',
            left: 300 - 460,
            top: 420 - 460,
            width: 920,
            height: 920,
            borderRadius: '50%',
            border: `6px solid ${C.orange}`,
            opacity: (1 - ring) * 0.7,
            transform: `scale(${0.5 + ring * 0.6})`,
          }}
        />
        <div
          style={{
            transformOrigin: '50% 0%',
            transform: `rotateX(${(1 - flip) * -95}deg)`,
            opacity: flip > 0.02 ? 1 : 0,
            background: C.white,
            borderRadius: 48,
            overflow: 'hidden',
            boxShadow: '0 50px 90px rgba(14,78,72,0.25), 0 10px 24px rgba(14,78,72,0.15)',
          }}
        >
          <div style={{background: C.teal, height: 190, display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative'}}>
            <div style={{position: 'absolute', top: -24, left: 140, width: 30, height: 80, borderRadius: 15, background: C.tealInk}} />
            <div style={{position: 'absolute', top: -24, right: 140, width: 30, height: 80, borderRadius: 15, background: C.tealInk}} />
            <div style={{clipPath: `inset(0 ${(1 - mes) * 100}% 0 0)`}}>
              <Txt size={92} color={C.white} stretch={112}>
                DEZEMBRO
              </Txt>
            </div>
          </div>
          <div style={{height: 470, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}>
            <div style={{transform: `scale(${num})`, opacity: f >= W('vinte') ? 1 : 0}}>
              <Txt size={360} color={C.tealInk} stretch={100} track={-0.04} italic={false}>
                20
              </Txt>
            </div>
            <div style={{opacity: prog(f, W('domingo'), W('domingo') + 12), marginTop: 6}}>
              <Txt size={50} color={C.orange} stretch={110}>
                DOMINGO
              </Txt>
            </div>
          </div>
        </div>
      </div>
      <Grao />
      <Elementos f={f} lista={[
    {k: 'capsula', x: 115, y: 1520, s: 225, at: CUT.s3 + 10, r: 10},
    {k: 'comprimido', x: 105, y: 820, s: 165, at: CUT.s3 + 16},
    {k: 'cruz', x: 970, y: 1470, s: 195, at: CUT.s3 + 22, r: -8},
    {k: 'brilho', x: 900, y: 640, s: 104, at: W('vinte')},
    {k: 'brilho', x: 190, y: 1180, s: 72, at: W('vinte') + 4},
    {k: 'burst', x: 540, y: 1125, s: 330, at: W('vinte'), color: C.orange},
  ]} />
    </AbsoluteFill>
  );
};

/** S4 — "A FARMÁCIAS ASSOCIADAS ESTARÁ DE PLANTÃO" */
const S4: React.FC<{f: number}> = ({f}) => {
  const a = CUT.s4;
  const pF = prog(f, W('farmacias') - 2, W('farmacias') + 18, EASE.snap);
  const pA = prog(f, W('associadas') - 4, W('associadas') + 18, EASE.snap);
  const pS = pop(f, W('associadas') + 8, {damping: 12, stiffness: 160});
  const z = tw(f, a, CUT.s5, 1.0, 1.06, EASE.soft);
  const stamp = pop(f, W('plantao2'), {damping: 11, stiffness: 240});
  return (
    <AbsoluteFill style={{background: `radial-gradient(110% 75% at 50% 40%, ${C.teal} 0%, ${C.tealDeep} 60%, ${C.tealInk} 100%)`, overflow: 'hidden'}}>
      <Padrao f={f} color={C.white} opacity={0.08} seed={7} />
      <Feixes f={f} x={540} y={820} color="255,255,255" alpha={0.16} speed={3} />
      <div style={{position: 'absolute', inset: 0, transform: `scale(${z})`}}>
        <Center y={700}>
          <Logo width={860} versao="branco" pFarm={pF} pAssoc={pA} pSym={pS} symSpin={f * 1.5} />
        </Center>
        <Center y={1200}>
          <Rise f={f} at={W('estara')}>
            <Txt size={96} color={C.white} stretch={110}>
              ESTARÁ
            </Txt>
          </Rise>
          <div style={{height: 30}} />
          <div style={{transform: `scale(${lerp(1.9, 1, stamp)}) rotate(${lerp(-12, -3, stamp)}deg)`, opacity: f >= W('plantao2') ? 1 : 0}}>
            <Pilula bg={C.orange} color={C.white} size={86} icon={<Simbolo size={78} color={C.white} rot={f * 3} />}>
              DE PLANTÃO
            </Pilula>
          </div>
        </Center>
      </div>
      <Elementos f={f} lista={[
    {k: 'capsula', x: 135, y: 430, s: 210, at: CUT.s4 + 6, r: 20},
    {k: 'cruz', x: 945, y: 440, s: 180, at: CUT.s4 + 12, light: true, r: 8},
    {k: 'coracao', x: 125, y: 1620, s: 195, at: CUT.s4 + 18, r: -10},
    {k: 'gota', x: 955, y: 1640, s: 180, at: CUT.s4 + 24, r: 12},
    {k: 'brilho', x: 870, y: 1010, s: 91, at: W('associadas'), light: true},
    {k: 'brilho', x: 210, y: 980, s: 65, at: W('associadas') + 6, light: true},
    {k: 'burst', x: 540, y: 1390, s: 300, at: W('plantao2'), color: C.white},
  ]} />
    </AbsoluteFill>
  );
};

/** S5 — relógio de parede ilustrado: ponteiros correm das 7h às 19h, o sol se põe atrás dele e a lua aparece. */
const mixHex = (h1: string, h2: string, t: number) => {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const a = p(h1), b = p(h2);
  return `rgb(${a.map((v, i) => Math.round(lerp(v, b[i], clamp01(t)))).join(',')})`;
};
const ceu = (t: number, top: boolean) => {
  // 0 = dia, 0.5 = entardecer, 1 = noite
  const dia = top ? '#FFF1E2' : '#FCDCC4';
  const tarde = top ? '#F7A35C' : '#F25C19';
  const noite = top ? '#06231F' : '#0E4E48';
  return t < 0.5 ? mixHex(dia, tarde, t * 2) : mixHex(tarde, noite, (t - 0.5) * 2);
};

const S5: React.FC<{f: number}> = ({f}) => {
  const a = CUT.s5;
  const cx = 540;
  const cy = 930;
  const RC = 350; // caixa
  const RF = 300; // mostrador
  const run = (fr: number) => 7 + 12 * prog(fr, W('sete') + 6, W('horas') + 6, EASE.inOut);
  const hNow = run(f);
  const tDay = (hNow - 7) / 12; // 0..1 do dia
  const night = prog(f, W('dezenove') - 10, W('seteNoite') + 16, EASE.soft);
  const sky = clamp01(tDay * 0.55 + night * 0.45);
  const minAng = (h: number) => ((h * 60) % 60) * 6;
  const hourAng = (h: number) => (h % 12) * 30 + ((h * 60) % 60) * 0.5;
  let speed = minAng(run(f)) - minAng(run(f - 1));
  if (speed < 0) speed += 360;
  const enter = pop(f, a - 2, {damping: 14, stiffness: 150});
  // sol percorre um arco atrás do relógio e se põe à direita
  const sa = lerp(200, 345, tDay) * (Math.PI / 180);
  const sunX = cx + Math.cos(sa) * 470;
  const sunY = cy + 120 + Math.sin(sa) * 640;
  const moonP = prog(f, W('dezenove') - 4, W('seteNoite') + 24, EASE.out);
  const ink = night > 0.5 ? C.white : C.tealInk;
  const hand = (len: number, wid: number, tail: number, color: string) =>
    `M ${-wid / 2} ${tail} L ${-wid * 0.32} ${-len} Q 0 ${-len - wid * 0.7} ${wid * 0.32} ${-len} L ${wid / 2} ${tail} Q 0 ${tail + wid * 0.8} ${-wid / 2} ${tail} Z`;
  const sub = (txt: string, at: number) => (
    <div style={{opacity: prog(f, at, at + 10), transform: `translateY(${(1 - prog(f, at, at + 14, EASE.snap)) * 24}px)`}}>
      <Txt size={70} color={C.orange} stretch={110}>
        {txt}
      </Txt>
    </div>
  );
  const stars = Array.from({length: 28}).map((_, i) => {
    const r = (n: number) => ((Math.sin((i + 1) * 57.3 + n * 9.7) + 1) / 2) % 1;
    return {x: r(1) * 1080, y: r(2) * 1300 + 80, s: 2 + r(3) * 4, ph: r(4) * 6};
  });
  return (
    <AbsoluteFill style={{background: `linear-gradient(180deg, ${ceu(sky, true)} 0%, ${ceu(sky, false)} 100%)`, overflow: 'hidden'}}>
      {/* estrelas */}
      {stars.map((s0, i) => (
        <div key={i} style={{position: 'absolute', left: s0.x, top: s0.y, width: s0.s, height: s0.s, borderRadius: '50%', background: '#FFF6E0', opacity: night * (0.45 + 0.55 * Math.abs(Math.sin(f / 14 + s0.ph)))}} />
      ))}
      {/* sol */}
      <div style={{position: 'absolute', left: sunX - 360, top: sunY - 360, width: 720, height: 720, borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,214,120,0.75) 0%, rgba(255,170,80,0.3) 30%, rgba(255,150,60,0) 62%)', opacity: 1 - night}} />
      <div style={{position: 'absolute', left: sunX - 120, top: sunY - 120, width: 240, height: 240, borderRadius: '50%', background: 'radial-gradient(circle at 40% 38%, #FFE9A8 0%, #FFC25A 55%, #F78A2A 100%)', opacity: 1 - night, boxShadow: '0 0 80px rgba(255,190,90,0.7)'}} />
      {/* lua */}
      <div style={{position: 'absolute', left: 170, top: lerp(1500, 330, moonP), width: 190, height: 190, borderRadius: '50%', background: 'radial-gradient(circle at 38% 36%, #FFF9EC 0%, #F3E6C8 70%, #DCCCA8 100%)', boxShadow: `0 0 ${60 + 40 * Math.sin(f / 20)}px rgba(255,240,200,0.45)`, opacity: moonP}}>
        <div style={{position: 'absolute', left: 120, top: 50, width: 34, height: 34, borderRadius: '50%', background: 'rgba(160,140,100,0.22)'}} />
        <div style={{position: 'absolute', left: 55, top: 115, width: 24, height: 24, borderRadius: '50%', background: 'rgba(160,140,100,0.2)'}} />
      </div>
      {/* chão / horizonte */}
      <div style={{position: 'absolute', left: -200, right: -200, top: 1330, bottom: -200, borderRadius: '50% 50% 0 0 / 120px 120px 0 0', background: sky < 0.5 ? mixHex('#F3C9A8', '#E98A4F', sky * 2) : mixHex('#E98A4F', '#082B27', (sky - 0.5) * 2)}} />
      <Center y={150} style={{flexDirection: 'row', justifyContent: 'center', gap: 26}}>
        <Rise f={f} at={W('das')}>
          <Txt size={96} color={ink}>
            DAS 07H
          </Txt>
        </Rise>
        <Rise f={f} at={W('as')}>
          <Txt size={96} color={C.orange}>
            ÀS 19H
          </Txt>
        </Rise>
      </Center>
      {/* relógio */}
      <div style={{position: 'absolute', inset: 0, transform: `scale(${lerp(0.55, 1, enter)}) rotate(${(1 - enter) * -14}deg)`, transformOrigin: `${cx}px ${cy}px`, opacity: clamp01(enter * 2)}}>
        <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
          <defs>
            <radialGradient id="faceG" cx="0.5" cy="0.42" r="0.6">
              <stop offset="0" stopColor="#FFFFFF" />
              <stop offset="0.8" stopColor="#F4F2EE" />
              <stop offset="1" stopColor="#E2DED8" />
            </radialGradient>
            <linearGradient id="caseG" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#3FCBBB" />
              <stop offset="0.5" stopColor={C.teal} />
              <stop offset="1" stopColor={C.tealDeep} />
            </linearGradient>
            <filter id="sh" x="-30%" y="-30%" width="160%" height="160%">
              <feDropShadow dx="0" dy="26" stdDeviation="24" floodColor="#06231F" floodOpacity="0.35" />
            </filter>
            <filter id="hs" x="-50%" y="-50%" width="200%" height="200%">
              <feDropShadow dx="5" dy="9" stdDeviation="4" floodColor="#000" floodOpacity="0.28" />
            </filter>
          </defs>
          {night > 0 && <circle cx={cx} cy={cy} r={RC + 60} fill="rgba(255,190,120,0.18)" opacity={night} />}
          <circle cx={cx} cy={cy} r={RC} fill="url(#caseG)" filter="url(#sh)" />
          <circle cx={cx} cy={cy} r={RC - 10} fill="none" stroke="#FFFFFF" strokeOpacity="0.25" strokeWidth="4" />
          <circle cx={cx} cy={cy} r={RF + 14} fill={C.tealInk} />
          <circle cx={cx} cy={cy} r={RF} fill="url(#faceG)" />
          {Array.from({length: 60}).map((_, i) => {
            const an = (i * 6 * Math.PI) / 180;
            const big = i % 5 === 0;
            const r0 = RF - (big ? 46 : 22);
            const r1 = RF - 14;
            return (
              <line key={i} x1={cx + Math.sin(an) * r0} y1={cy - Math.cos(an) * r0} x2={cx + Math.sin(an) * r1} y2={cy - Math.cos(an) * r1} stroke={big ? C.tealInk : '#9AA5A3'} strokeWidth={big ? 9 : 3} strokeLinecap="round" />
            );
          })}
          {[12, 3, 6, 9].map((n) => {
            const an = ((n % 12) * 30 * Math.PI) / 180;
            const r = RF - 92;
            return (
              <text key={n} x={cx + Math.sin(an) * r} y={cy - Math.cos(an) * r + 24} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={68} fill={C.tealInk} style={{fontStretch: '96%'}}>
                {n}
              </text>
            );
          })}
          {/* rastro do ponteiro dos minutos */}
          {speed > 6 &&
            Array.from({length: 8}).map((_, i) => {
              const an = ((minAng(hNow) - speed * (i + 1) * 0.35) * Math.PI) / 180;
              return <line key={i} x1={cx} y1={cy} x2={cx + Math.sin(an) * (RF - 40)} y2={cy - Math.cos(an) * (RF - 40)} stroke={C.orange} strokeOpacity={0.16 - i * 0.018} strokeWidth={14} strokeLinecap="round" />;
            })}
          <g transform={`translate(${cx} ${cy}) rotate(${hourAng(hNow)})`} filter="url(#hs)">
            <path d={hand(175, 24, 34, C.tealInk)} fill={C.tealInk} />
          </g>
          <g transform={`translate(${cx} ${cy}) rotate(${minAng(hNow)})`} filter="url(#hs)">
            <path d={hand(250, 15, 44, C.tealInk)} fill={C.tealInk} />
          </g>
          <circle cx={cx} cy={cy} r={22} fill={C.orange} />
          <circle cx={cx} cy={cy} r={7} fill="#FFFFFF" />
          {/* reflexo do vidro */}
          <path d={`M ${cx - RF * 0.78} ${cy - RF * 0.2} A ${RF * 0.85} ${RF * 0.85} 0 0 1 ${cx + RF * 0.25} ${cy - RF * 0.8}`} fill="none" stroke="#FFFFFF" strokeOpacity={0.55} strokeWidth={14} strokeLinecap="round" />
        </svg>
        <div style={{position: 'absolute', left: cx - 30, top: cy + 120}}>
          <Simbolo size={60} color={C.orange} rot={f * 0.6} />
        </div>
      </div>
      <Center y={1440}>
        {f < W('dezenove') ? (
          <>
            <Slam f={f} at={W('sete')} from={1.4}>
              <Txt size={170} color={C.tealInk} italic={false} stretch={100} track={-0.03}>
                07H
              </Txt>
            </Slam>
            {sub('DA MANHÃ', W('manha'))}
          </>
        ) : (
          <>
            <Slam f={f} at={W('dezenove')} from={1.4}>
              <Txt size={170} color={night > 0.5 ? C.white : C.tealInk} italic={false} stretch={100} track={-0.03}>
                19H
              </Txt>
            </Slam>
            {sub('07 DA NOITE', W('seteNoite'))}
          </>
        )}
      </Center>
    </AbsoluteFill>
  );
};


/** S6 — "ENTÃO, JÁ SABE:" sobre laranja, listras de giroflex. */
const S6: React.FC<{f: number}> = ({f}) => {
  const a = CUT.s6;
  return (
    <AbsoluteFill style={{background: C.orange, overflow: 'hidden'}}>
      <AbsoluteFill
        style={{
          background: `repeating-linear-gradient(-30deg, rgba(255,255,255,0.07) 0 70px, transparent 70px 160px)`,
          transform: `translateX(${((f - a) * 6) % 185}px) scale(1.3)`,
        }}
      />
      <Feixes f={f} x={540} y={960} color="255,255,255" alpha={0.2} speed={9} />
      <Center y={760}>
        <Rise f={f} at={W('entao')}>
          <Txt size={120} color={C.white} stretch={112}>
            ENTÃO,
          </Txt>
        </Rise>
        <div style={{height: 20}} />
        <Txt size={190} color={C.white} extrude={C.orangeDeep} rim={C.tealInk}>
          <Letras f={f} at={W('jaSabe') - 3} text="JÁ SABE:" step={2} from={90} />
        </Txt>
      </Center>
      <Elementos f={f} lista={[
    {k: 'comprimido', x: 145, y: 1360, s: 195, at: W('jaSabe') + 4},
    {k: 'capsulaT', x: 935, y: 1320, s: 225, at: W('jaSabe') + 8, r: -20},
    {k: 'cruz', x: 905, y: 520, s: 180, at: CUT.s6 + 6, light: true, r: 10},
    {k: 'brilho', x: 210, y: 540, s: 91, at: CUT.s6 + 10, light: true},
    {k: 'burst', x: 540, y: 990, s: 420, at: W('jaSabe') + 2, color: C.white},
  ]} />
    </AbsoluteFill>
  );
};

/** S7 — "PRECISOU DE..." três linhas com ícones de traço. */
const S7: React.FC<{f: number}> = ({f}) => {
  const rows = [
    {t: 'MEDICAMENTOS', at: W('medicamentos'), icon: (c: string, acc: string) => <IcoPilula size={110} color={c} accent={acc} />},
    {t: ['PRODUTOS', 'DE SAÚDE'], at: W('produtos'), icon: (c: string, acc: string) => <IcoSaude size={110} color={c} accent={acc} />},
    {t: ['CUIDADOS', 'PESSOAIS'], at: W('cuidados'), icon: (c: string, acc: string) => <IcoCuidado size={110} color={c} accent={acc} />},
  ];
  const activeIdx = rows.reduce((acc, r, i) => (f >= r.at - 2 ? i : acc), -1);
  return (
    <AbsoluteFill style={{background: C.paper, overflow: 'hidden'}}>
      <Padrao f={f} color={C.teal} opacity={0.08} seed={17} />
      <Center y={300}>
        <Rise f={f} at={W('precisou')}>
          <Txt size={110} color={C.tealDeep}>
            PRECISOU DE
          </Txt>
        </Rise>
      </Center>
      {rows.map((r, i) => {
        const p = pop(f, r.at - 4, {damping: 26, stiffness: 200});
        const active = i === activeIdx;
        const act = prog(f, r.at - 2, r.at + 10);
        const fade = i < activeIdx ? 1 - prog(f, rows[i + 1].at - 2, rows[i + 1].at + 10) : act;
        const bg = `rgb(${Math.round(lerp(255, 51, fade))},${Math.round(lerp(255, 186, fade))},${Math.round(lerp(255, 171, fade))})`;
        const ink = fade > 0.5 ? C.white : C.tealInk;
        const lines = Array.isArray(r.t) ? r.t : [r.t];
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: 80,
              right: 80,
              top: 560 + i * 330,
              height: 280,
              borderRadius: 44,
              background: bg,
              display: 'flex',
              alignItems: 'center',
              padding: '0 40px',
              gap: 36,
              boxShadow: active ? '0 40px 80px rgba(31,143,132,0.35)' : '0 16px 36px rgba(14,78,72,0.12)',
              transform: `translateX(${(1 - p) * 1100}px) scale(${active ? 1 + 0.03 * act : 1})`,
            }}
          >
            <div style={{width: 170, height: 170, borderRadius: 85, background: fade > 0.5 ? 'rgba(255,255,255,0.18)' : C.tealSoft, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0}}>
              {r.icon(ink, C.orange)}
            </div>
            <div>
              {lines.map((l, k) => (
                <Txt key={k} size={lines.length > 1 ? 76 : 66} color={ink} stretch={lines.length > 1 ? 106 : 100}>
                  {l}
                </Txt>
              ))}
            </div>
          </div>
        );
      })}
      <Grao />
      <Elementos f={f} lista={[
    {k: 'capsula', x: 985, y: 575, s: 180, at: W('medicamentos') + 4, r: 15},
    {k: 'comprimido', x: 905, y: 540, s: 120, at: W('medicamentos') + 8},
    {k: 'curativo', x: 985, y: 900, s: 195, at: W('produtos') + 4},
    {k: 'cruz', x: 895, y: 870, s: 126, at: W('produtos') + 8, r: -10},
    {k: 'gota', x: 990, y: 1230, s: 165, at: W('cuidados') + 4, r: 10},
    {k: 'brilho', x: 870, y: 1200, s: 78, at: W('cuidados') + 8},
  ]} />
    </AbsoluteFill>
  );
};

/** S8 — "CONTE COM A FARMÁCIAS ASSOCIADAS DE PEDRA PRETA!" */
const S8: React.FC<{f: number}> = ({f}) => {
  const a = CUT.s8;
  const pF = prog(f, W('farmacias2') - 4, W('farmacias2') + 16, EASE.snap);
  const pA = prog(f, W('farmacias2') + 6, W('farmacias2') + 26, EASE.snap);
  const pS = pop(f, W('farmacias2') + 14, {damping: 12, stiffness: 160});
  const pin = pop(f, W('pedra2') - 4, {damping: 10, stiffness: 200});
  const z = tw(f, a, CUT.s9, 1, 1.05, EASE.soft);
  return (
    <AbsoluteFill style={{background: C.white, overflow: 'hidden'}}>
      <Feixes f={f} x={540} y={1000} color="51,186,171" alpha={0.16} speed={3} />
      <Padrao f={f} color={C.orange} opacity={0.07} seed={23} />
      <div style={{position: 'absolute', inset: 0, transform: `scale(${z})`}}>
        <Center y={640}>
          <Rise f={f} at={W('conte')}>
            <Txt size={96} color={C.orange} stretch={110}>
              CONTE COM A
            </Txt>
          </Rise>
        </Center>
        <Center y={880}>
          <Logo width={900} versao="cor" pFarm={pF} pAssoc={pA} pSym={pS} symSpin={f * 1.2} />
        </Center>
        <Center y={1320}>
          <div style={{transform: `scale(${pin})`, opacity: f >= W('pedra2') - 4 ? 1 : 0}}>
            <Pilula bg={C.tealInk} color={C.white} size={70} icon={<IcoPin size={68} color={C.orange} />}>
              DE PEDRA PRETA!
            </Pilula>
          </div>
        </Center>
      </div>
      <Elementos f={f} lista={[
    {k: 'capsula', x: 125, y: 420, s: 210, at: CUT.s8 + 8, r: 25},
    {k: 'cruz', x: 955, y: 450, s: 186, at: CUT.s8 + 14, r: -8},
    {k: 'coracao', x: 135, y: 1600, s: 189, at: W('pedra2'), r: -12},
    {k: 'comprimido', x: 945, y: 1610, s: 165, at: W('pedra2') + 6},
    {k: 'brilho', x: 880, y: 1150, s: 85, at: W('farmacias2') + 20},
    {k: 'burst', x: 540, y: 1360, s: 320, at: W('pedra2'), color: C.orange},
  ]} />
    </AbsoluteFill>
  );
};

/** S9 — mascotes: "SEMPRE PERTO DE VOCÊ, CUIDANDO DA SUA SAÚDE E DE TODA A SUA FAMÍLIA!" */
const S9: React.FC<{f: number}> = ({f}) => {
  const a = CUT.s9;
  const ela = pop(f, a + 4, {damping: 15, stiffness: 120});
  const ele = pop(f, W('toda') - 6, {damping: 14, stiffness: 140});
  const swapOut = prog(f, W('cuidando') - 8, W('cuidando') + 2, EASE.in);
  const bob = (o: number) => Math.sin((f + o) / 22) * 6;
  return (
    <AbsoluteFill style={{background: `radial-gradient(120% 80% at 50% 30%, ${C.teal} 0%, ${C.tealDeep} 62%, ${C.tealInk} 100%)`, overflow: 'hidden'}}>
      <Padrao f={f} color={C.white} opacity={0.08} seed={29} />
      {/* bloco 1 */}
      <div style={{opacity: 1 - swapOut, transform: `translateY(${-swapOut * 60}px)`}}>
        <Center y={230}>
          <Rise f={f} at={W('sempre')}>
            <Txt size={98} color={C.white} extrude={C.tealInk}>
              SEMPRE PERTO
            </Txt>
          </Rise>
          <div style={{height: 14}} />
          <Txt size={124} color={C.orange} extrude={C.orangeDeep} rim={C.white}>
            <Letras f={f} at={W('voce') - 8} text="DE VOCÊ," step={2} />
          </Txt>
        </Center>
      </div>
      {/* bloco 2 */}
      {f >= W('cuidando') - 2 && (
        <Center y={200}>
          <Rise f={f} at={W('cuidando') - 2}>
            <Txt size={88} color={C.white} stretch={108}>
              CUIDANDO DA
            </Txt>
          </Rise>
          <div style={{height: 6}} />
          <Rise f={f} at={W('saude') - 6}>
            <Txt size={124} color={C.white} extrude={C.tealInk}>
              SUA SAÚDE
            </Txt>
          </Rise>
          <div style={{height: 22}} />
          <Rise f={f} at={W('toda') - 6}>
            <Txt size={74} color={C.white} stretch={108}>
              E DE TODA A SUA
            </Txt>
          </Rise>
          <div style={{height: 10}} />
          <Txt size={136} color={C.orange} extrude={C.orangeDeep} rim={C.white}>
            <Letras f={f} at={W('familia') - 3} text="FAMÍLIA!" step={2} />
          </Txt>
        </Center>
      )}
      <Coracoes f={f} from={W('cuidando')} />
      {/* chão de luz */}
      <div style={{position: 'absolute', left: -100, right: -100, bottom: -260, height: 620, borderRadius: '50%', background: 'radial-gradient(closest-side, rgba(255,255,255,0.22), rgba(255,255,255,0))'}} />
      <Img
        src={staticFile('img/ela-apresentando.webp')}
        style={{position: 'absolute', height: 1180, left: lerp(-700, -20, ela), bottom: -150 + bob(0), filter: 'drop-shadow(0 30px 40px rgba(6,35,31,0.35))'}}
      />
      <Img
        src={staticFile('img/ele-joinha.webp')}
        style={{position: 'absolute', height: 1130, left: lerp(1100, 360, ele), bottom: -130 + bob(30), filter: 'drop-shadow(0 30px 40px rgba(6,35,31,0.35))'}}
      />
      <Elementos f={f} lista={[
    {k: 'brilho', x: 930, y: 760, s: 83, at: W('sempre') + 6, light: true},
    {k: 'brilho', x: 140, y: 700, s: 62, at: W('perto'), light: true},
    {k: 'burst', x: 540, y: 575, s: 330, at: W('familia') + 6, color: C.white},
  ]} />
    </AbsoluteFill>
  );
};

/** S10 — fechamento: logo, data, horário e contatos. Giroflex volta, calmo. */
const S10: React.FC<{f: number}> = ({f}) => {
  const a = CUT.s10;
  const logo = prog(f, a, a + 22, EASE.snap);
  const p1 = pop(f, a + 14, {damping: 15, stiffness: 180});
  const p2 = pop(f, a + 22, {damping: 15, stiffness: 180});
  const c1 = prog(f, a + 34, a + 52, EASE.snap);
  const c2 = prog(f, a + 42, a + 60, EASE.snap);
  return (
    <AbsoluteFill style={{background: `radial-gradient(120% 80% at 50% 25%, ${C.tealDeep} 0%, ${C.tealInk} 60%, ${C.night} 100%)`, overflow: 'hidden'}}>
      <Feixes f={f} x={540} y={560} alpha={0.32} speed={5} />
      <Padrao f={f} color={C.white} opacity={0.05} seed={31} />
      <Center y={420}>
        <Logo width={820} versao="branco" pFarm={logo} pAssoc={logo} pSym={pop(f, a + 6, {damping: 12, stiffness: 150})} symSpin={f * 1.5} />
      </Center>
      <Center y={900}>
        <div style={{transform: `scale(${p1})`}}>
          <Pilula bg={C.white} color={C.tealInk} size={72} icon={<IcoCal size={76} color={C.orange} />}>
            DOMINGO, 20/12
          </Pilula>
        </div>
        <div style={{height: 34}} />
        <div style={{transform: `scale(${p2})`}}>
          <Pilula bg={C.orange} color={C.white} size={72} icon={<IcoClock size={76} color={C.white} />}>
            DAS 07H ÀS 19H
          </Pilula>
        </div>
      </Center>
      <Center y={1400}>
        <div style={{display: 'flex', alignItems: 'center', gap: 26, opacity: c1, transform: `translateY(${(1 - c1) * 40}px)`}}>
          <div style={{width: 104, height: 104, borderRadius: 52, background: '#25D366', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
            <IcoWa size={66} color="#fff" />
          </div>
          <Txt size={86} color={C.white} italic={false} stretch={100} weight={800} track={0}>
            {WHATSAPP}
          </Txt>
        </div>
        <div style={{height: 34}} />
        <div style={{display: 'flex', alignItems: 'center', gap: 20, opacity: c2, transform: `translateY(${(1 - c2) * 40}px)`}}>
          <IcoInsta size={62} color={C.white} />
          <Txt size={60} color={C.white} italic={false} stretch={100} weight={700} track={0}>
            {INSTA}
          </Txt>
        </div>
      </Center>
      <Elementos f={f} lista={[
    {k: 'capsula', x: 115, y: 1730, s: 195, at: CUT.s10 + 40, r: 15},
    {k: 'cruz', x: 975, y: 1740, s: 165, at: CUT.s10 + 46, r: -10},
    {k: 'brilho', x: 920, y: 210, s: 85, at: CUT.s10 + 30, light: true},
    {k: 'brilho', x: 160, y: 250, s: 59, at: CUT.s10 + 36, light: true},
  ]} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ transição: varredura dupla de luz */
const Varredura: React.FC<{f: number; at: number; dir?: 1 | -1; c1?: string; c2?: string}> = ({f, at, dir = 1, c1 = C.orange, c2 = C.teal}) => {
  const d = 22;
  if (f < at - d / 2 - 2 || f > at + d / 2 + 6) return null;
  const t = (f - (at - d / 2)) / d;
  const bar = (off: number, color: string, w: number) => {
    const p = EASE.inOut(clamp01(t - off));
    const x = lerp(-1.6, 1.6, p) * 1080 * dir;
    return <div style={{position: 'absolute', top: -400, bottom: -400, left: 540 - w / 2 + x, width: w, background: color, transform: 'rotate(18deg)'}} />;
  };
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      {bar(0, c1, 1500)}
      {bar(0.12, c2, 380)}
    </AbsoluteFill>
  );
};

/* ================================================================== MAIN */
export const Main: React.FC<{sirene?: boolean}> = ({sirene = true}) => {
  const f = useCurrentFrame();
  const scenes: [number, number, React.FC<{f: number}>][] = [
    [0, CUT.s2, S1],
    [CUT.s2, CUT.s3, S2],
    [CUT.s3, CUT.s4, S3],
    [CUT.s4, CUT.s5, S4],
    [CUT.s5, CUT.s6, S5],
    [CUT.s6, CUT.s7, S6],
    [CUT.s7, CUT.s8, S7],
    [CUT.s8, CUT.s9, S8],
    [CUT.s9, CUT.s10, S9],
    [CUT.s10, DURATION, S10],
  ];
  const musicVol = (fr: number) =>
    interpolate(fr, [CUT.s2 - 20, CUT.s2 + 10, W('fim'), W('fim') + 30, DURATION - 50, DURATION - 2], [0, MUSIC_UNDER, MUSIC_UNDER, MUSIC_END, MUSIC_END, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{background: C.night}}>
      {scenes.map(([a, b, Comp], i) =>
        f >= a && f < b ? (
          <AbsoluteFill key={i} style={{transform: i === 0 ? undefined : `scale(${1 + 0.035 * EASE.soft(clamp01((f - a) / Math.max(1, b - a)))})`}}>
            <Comp f={f} />
          </AbsoluteFill>
        ) : null,
      )}
      <Varredura f={f} at={CUT.s3} />
      <Varredura f={f} at={CUT.s4} dir={-1} c1={C.teal} c2={C.orange} />
      <Varredura f={f} at={CUT.s5} />
      <Varredura f={f} at={CUT.s6} dir={-1} c1={C.orange} c2={C.white} />
      <Varredura f={f} at={CUT.s7} c1={C.teal} c2={C.orange} />
      <Varredura f={f} at={CUT.s8} dir={-1} />
      <Varredura f={f} at={CUT.s9} c1={C.teal} c2={C.white} />
      <Varredura f={f} at={CUT.s10} dir={-1} c1={C.tealInk} c2={C.orange} />
      <Sequence from={s(N0)}>
        <Audio src={staticFile('audio/marcio.mp3')} />
      </Sequence>
      {sirene && (
        <Sequence from={22}>
          <Audio src={staticFile('audio/sirene.wav')} volume={(fr: number) => interpolate(fr, [0, 4, s(N0) - 22 - 8, s(N0) - 22 + 4, CUT.s3 - 22 - 40, CUT.s3 - 22 - 10], [0, 0.5, 0.5, 0.17, 0.15, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})} />
        </Sequence>
      )}
      <Audio src={staticFile(MUSIC_FILE)} volume={musicVol} />
    </AbsoluteFill>
  );
};
