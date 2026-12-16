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
  const bx = 100 + 46 * Math.sin(a);
  const bw = 10 + 34 * Math.abs(Math.cos(a));
  const front = Math.cos(a) > 0 ? 1 : 0.35;
  return (
    <svg width={w} height={(w * 236) / 200} viewBox="0 0 200 236" style={{display: 'block', overflow: 'visible'}}>
      <defs>
        <linearGradient id={`d${id}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#B83A06" />
          <stop offset="0.35" stopColor="#F25C19" />
          <stop offset="0.6" stopColor="#FF7A33" />
          <stop offset="1" stopColor="#B83A06" />
        </linearGradient>
        <radialGradient id={`g${id}`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#FFF6DA" />
          <stop offset="0.45" stopColor="#FFC07A" stopOpacity="0.9" />
          <stop offset="1" stopColor="#FF8A3D" stopOpacity="0" />
        </radialGradient>
        <clipPath id={`c${id}`}>
          <path d="M38 168 L38 96 A62 62 0 0 1 162 96 L162 168 Z" />
        </clipPath>
        <filter id={`b${id}`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="5" />
        </filter>
      </defs>
      {/* cúpula */}
      <path d="M38 168 L38 96 A62 62 0 0 1 162 96 L162 168 Z" fill={`url(#d${id})`} />
      <g clipPath={`url(#c${id})`}>
        {/* aceso: brilho geral */}
        <rect x="0" y="0" width="200" height="200" fill="#FFB070" opacity={on * (0.18 + st * 0.5)} />
        {/* refletor girando */}
        <ellipse cx={bx} cy="120" rx={bw} ry="58" fill={`url(#g${id})`} opacity={on * front} filter={`url(#b${id})`} />
        <ellipse cx={bx} cy="120" rx={bw * 0.35} ry="40" fill="#FFFBEE" opacity={on * front * 0.9} filter={`url(#b${id})`} />
        {/* frisos da lente */}
        {[58, 79, 100, 121, 142].map((x) => (
          <rect key={x} x={x - 1.5} y="30" width="3" height="150" fill="#7A2400" opacity="0.18" />
        ))}
        {/* reflexo */}
        <path d="M52 160 L52 100 A48 48 0 0 1 78 58" fill="none" stroke="#fff" strokeWidth="9" strokeLinecap="round" opacity="0.38" />
      </g>
      {/* aro e base */}
      <rect x="22" y="162" width="156" height="20" rx="10" fill="#0A3A35" />
      <path d="M30 180 H170 L162 222 Q160 230 152 230 H48 Q40 230 38 222 Z" fill={C.tealInk} />
      <rect x="30" y="180" width="140" height="6" fill="#000" opacity="0.18" />
      <g transform="translate(86 191)">
        <Simbolo size={28} color={C.white} />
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

/* ================================================================== CENAS */

/** S1 — fitas de aviso entram, a sirene cai e acende, varre a tela: "ATENÇÃO, PEDRA PRETA!" */
const S1: React.FC<{f: number}> = ({f}) => {
  const LIGA = 22;
  const on = f >= LIGA ? 1 : 0;
  const st = strobe(f) * on;
  const queda = pop(f, 4, {damping: 11, stiffness: 150, mass: 1});
  const shake = (at: number, k = 1.4) => (f >= at && f < at + 12 ? Math.sin((f - at) * 2.6) * (12 - (f - at)) * k : 0);
  const sx = shake(LIGA, 1) + shake(W('atencao')) + shake(W('pedra')) + shake(W('preta'));
  const push = tw(f, 0, CUT.s2, 1, 1.04, EASE.soft);
  const fitas = prog(f, 0, 18, EASE.snap);
  const lampY = lerp(-420, 330, queda);
  const flash = on ? tw(f, LIGA, LIGA + 10, 0.85, 0) : 0;
  return (
    <AbsoluteFill style={{background: `radial-gradient(120% 80% at 50% 28%, #0B3A34 0%, ${C.night} 55%, #020F0D 100%)`, overflow: 'hidden'}}>
      <div style={{position: 'absolute', inset: 0, transform: `translateX(${sx}px) scale(${push})`}}>
        {on > 0 && <Feixes f={f} x={540} y={lampY + 180} alpha={0.5} />}
        {on > 0 && <Feixes f={f + 13} x={540} y={lampY + 180} color="255,235,200" alpha={0.16} />}
        <AbsoluteFill style={{background: `rgba(242,92,25,${st * 0.2})`}} />
        {/* halo da sirene */}
        <div style={{position: 'absolute', left: 540 - 420, top: lampY + 180 - 420, width: 840, height: 840, borderRadius: '50%', background: `radial-gradient(circle, rgba(255,140,70,${on * (0.4 + st * 0.45)}) 0%, rgba(242,92,25,${on * (0.18 + st * 0.2)}) 35%, rgba(242,92,25,0) 68%)`}} />
        <div style={{position: 'absolute', left: 540 - 180, top: lampY, filter: on ? `drop-shadow(0 0 ${24 + st * 40}px rgba(255,150,80,0.85))` : 'drop-shadow(0 20px 30px rgba(0,0,0,0.6))'}}>
          <Sirene f={f} w={360} on={on} />
        </div>
        <Center y={940}>
          <Slam f={f} at={W('atencao')}>
            <Txt size={128} extrude={C.tealDeep} rim={C.orange}>
              ATENÇÃO,
            </Txt>
          </Slam>
          <div style={{height: 26}} />
          <Txt size={186} color={C.orange} extrude={C.orangeDeep} rim={C.white}>
            <Letras f={f} at={W('pedra') - 2} text="PEDRA" step={2} />
          </Txt>
          <div style={{height: 10}} />
          <Txt size={186} color={C.orange} extrude={C.orangeDeep} rim={C.white}>
            <Letras f={f} at={W('preta') - 2} text="PRETA!" step={2} />
          </Txt>
        </Center>
      </div>
      <Fita f={f} y={-40} h={150} enter={fitas} rot={-4} />
      <Fita f={f} y={1810} h={150} dir={-1} enter={fitas} rot={-4} />
      <AbsoluteFill style={{background: 'radial-gradient(130% 90% at 50% 50%, transparent 55%, rgba(0,0,0,0.55) 100%)'}} />
      <AbsoluteFill style={{background: '#FFE7D2', opacity: flash}} />
    </AbsoluteFill>
  );
};

/** S2 — a luz da sirene invade a tela: "AVISO DE PLANTÃO!" */
const S2: React.FC<{f: number}> = ({f}) => {
  const a = CUT.s2;
  const flood = prog(f, a, a + 18, EASE.out);
  const z = tw(f, a, CUT.s3, 1, 1.06, EASE.soft);
  const lamp = prog(f, a, a + 22, EASE.snap);
  const st = strobe(f);
  return (
    <AbsoluteFill style={{background: C.night, overflow: 'hidden'}}>
      <div style={{position: 'absolute', inset: 0, clipPath: `circle(${flood * 130}% at 50% 25%)`, background: `radial-gradient(110% 70% at 50% 25%, ${C.teal} 0%, ${C.tealDeep} 55%, ${C.tealInk} 100%)`}}>
        <Padrao f={f} color={C.white} opacity={0.07} />
        <Feixes f={f} x={540} y={480} color="255,255,255" alpha={0.24} />
        <Feixes f={f} x={540} y={480} alpha={0.3} />
        <div style={{position: 'absolute', left: 540 - 105, top: lerp(250, 300, lamp), filter: `drop-shadow(0 0 ${20 + st * 36}px rgba(255,150,80,0.9))`, transform: `scale(${lerp(1.4, 1, lamp)})`}}>
          <Sirene f={f} w={210} on={1} />
        </div>
        <div style={{position: 'absolute', inset: 0, transform: `scale(${z})`}}>
          <Center y={700}>
            <Slam f={f} at={W('aviso')} from={0.6}>
              <Pilula bg={C.tealInk} color={C.white} border={C.orange} size={78}>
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
    </AbsoluteFill>
  );
};

/** S5 — relógio 24 h: o arco acende das 07h às 19h, o dia vira noite. */
const S5: React.FC<{f: number}> = ({f}) => {
  const a = CUT.s5;
  const cx = 540;
  const cy = 1000;
  const R = 330;
  const ang = (h: number) => (h / 24) * 360 - 90; // 0h no topo
  const fill = prog(f, W('sete'), W('horas') + 10, EASE.inOut);
  const hNow = 7 + 12 * fill;
  const night = prog(f, W('dezenove') - 6, W('seteNoite') + 20, EASE.soft);
  const dial = pop(f, a, {damping: 16, stiffness: 140});
  const bg = `linear-gradient(180deg, ${night > 0.5 ? C.night : '#FFF3E6'} 0%, ${night > 0.5 ? C.tealInk : '#FCE3D2'} 100%)`;
  const toXY = (h: number, r = R) => [cx + Math.cos((ang(h) * Math.PI) / 180) * r, cy + Math.sin((ang(h) * Math.PI) / 180) * r];
  const arc = (h0: number, h1: number) => {
    const [x0, y0] = toXY(h0);
    const [x1, y1] = toXY(h1);
    const large = (h1 - h0) / 24 > 0.5 ? 1 : 0;
    return `M ${x0} ${y0} A ${R} ${R} 0 ${large} 1 ${x1} ${y1}`;
  };
  const [hx, hy] = toXY(hNow);
  const showMorning = f >= W('sete') && f < W('dezenove');
  const showNight = f >= W('dezenove');
  const ink = night > 0.5 ? C.white : C.tealInk;
  const sub = (txt: string, at: number, color: string) => (
    <div style={{opacity: prog(f, at, at + 10), transform: `translateY(${(1 - prog(f, at, at + 14, EASE.snap)) * 24}px)`}}>
      <Txt size={64} color={color} stretch={110}>
        {txt}
      </Txt>
    </div>
  );
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <AbsoluteFill style={{background: 'linear-gradient(180deg, #FFF3E6 0%, #FCE3D2 100%)'}} />
      <AbsoluteFill style={{background: `linear-gradient(180deg, ${C.night} 0%, ${C.tealInk} 100%)`, opacity: night}} />
      <Padrao f={f} color={night > 0.5 ? C.white : C.orange} opacity={0.07} seed={11} />
      {/* faixa superior: DAS 07H ÀS 19H montando */}
      <Center y={250} style={{flexDirection: 'row', justifyContent: 'center', gap: 26}}>
        <Rise f={f} at={W('das')}>
          <Txt size={92} color={ink}>
            DAS 07H
          </Txt>
        </Rise>
        <Rise f={f} at={W('as')}>
          <Txt size={92} color={C.orange}>
            ÀS 19H
          </Txt>
        </Rise>
      </Center>
      <div style={{position: 'absolute', inset: 0, transform: `scale(${lerp(0.7, 1, dial)})`, transformOrigin: `${cx}px ${cy}px`, opacity: clamp01(dial * 1.5)}}>
        <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
          <circle cx={cx} cy={cy} r={R + 70} fill={night > 0.5 ? 'rgba(255,255,255,0.06)' : C.white} />
          <circle cx={cx} cy={cy} r={R} fill="none" stroke={night > 0.5 ? 'rgba(255,255,255,0.16)' : C.tealSoft} strokeWidth={46} />
          {Array.from({length: 24}).map((_, h) => {
            const [x0, y0] = toXY(h, R + 44);
            const [x1, y1] = toXY(h, R + (h % 6 === 0 ? 62 : 54));
            return <line key={h} x1={x0} y1={y0} x2={x1} y2={y1} stroke={night > 0.5 ? 'rgba(255,255,255,0.45)' : C.tealDeep} strokeWidth={h % 6 === 0 ? 6 : 3} strokeLinecap="round" />;
          })}
          {fill > 0.001 && <path d={arc(7, hNow)} fill="none" stroke={C.orange} strokeWidth={46} strokeLinecap="round" />}
          {fill > 0.001 && <circle cx={hx} cy={hy} r={34} fill={C.white} stroke={C.orange} strokeWidth={8} />}
        </svg>
        {/* sol nas 07h, lua nas 19h */}
        {(() => {
          const [sx, sy] = toXY(7, R + 150);
          const [mx, my] = toXY(19, R + 150);
          const ps = pop(f, W('manha') - 6);
          const pm = pop(f, W('noite') - 10);
          return (
            <>
              <div style={{position: 'absolute', left: sx - 55, top: sy - 55, transform: `scale(${ps}) rotate(${f * 0.6}deg)`}}>
                <IcoSol size={110} color={C.orange} />
              </div>
              <div style={{position: 'absolute', left: mx - 50, top: my - 50, transform: `scale(${pm})`}}>
                <IcoLua size={100} color={night > 0.5 ? '#FFE9C9' : C.tealDeep} />
              </div>
            </>
          );
        })()}
        {/* hora no centro */}
        <div style={{position: 'absolute', left: cx - 300, width: 600, top: cy - 150, height: 300, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}>
          {showMorning && (
            <>
              <Slam f={f} at={W('sete')} from={1.4}>
                <Txt size={200} color={C.tealInk} italic={false} stretch={100} track={-0.04}>
                  07H
                </Txt>
              </Slam>
              {sub('DA MANHÃ', W('manha'), C.orange)}
            </>
          )}
          {showNight && (
            <>
              <Slam f={f} at={W('dezenove')} from={1.4}>
                <Txt size={200} color={night > 0.5 ? C.white : C.tealInk} italic={false} stretch={100} track={-0.04}>
                  19H
                </Txt>
              </Slam>
              {sub('07 DA NOITE', W('seteNoite'), C.orange)}
            </>
          )}
        </div>
      </div>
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
