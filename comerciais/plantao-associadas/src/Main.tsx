/**
 * AVISO DE PLANTÃO — conceito "giroflex de marca": o símbolo laranja da Associadas vira a luz de sirene
 * que abre o vídeo no escuro, acende a tela no "Aviso de plantão" e volta para fechar a peça.
 * Todo texto em tela sai do roteiro; o fechamento traz só os dados de contato.
 */
import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {Logo, Simbolo} from './brand/Logo';
import {C, DURATION, FONT, INSTA, MUSIC_END, MUSIC_FILE, MUSIC_UNDER, N0, W, WHATSAPP, s} from './config';
import {EASE, clamp01, lerp, pop, prog, settle, tw} from './lib/motion';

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

/* ------------------------------------------------------------------ fotos reais */
/** Foto 1116x2000 em "cover" no quadro 1080x1920. */
const FK = 1080 / 1116; // escala
const FH = 2000 * FK; // 1935,5
const FY = (1920 - FH) / 2; // -7,7
const fx = (x: number) => x * FK;
const fy = (y: number) => y * FK + FY;

const Foto: React.FC<{src: string; style?: React.CSSProperties; clip?: string}> = ({src, style, clip}) => (
  <Img src={staticFile(src)} style={{position: 'absolute', left: 0, top: FY, width: 1080, height: FH, clipPath: clip, ...style}} />
);

/** Matriz que leva um retângulo w×h para um quadrilátero (perspectiva real). */
const quad = (w: number, h: number, q: [number, number][]) => {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = q;
  const dx1 = x1 - x2, dx2 = x3 - x2, dx3 = x0 - x1 + x2 - x3;
  const dy1 = y1 - y2, dy2 = y3 - y2, dy3 = y0 - y1 + y2 - y3;
  const den = dx1 * dy2 - dx2 * dy1;
  const g = (dx3 * dy2 - dx2 * dy3) / den;
  const hh = (dx1 * dy3 - dx3 * dy1) / den;
  const a = (x1 - x0 + g * x1) / w, b = (x3 - x0 + hh * x3) / h;
  const d = (y1 - y0 + g * y1) / w, e = (y3 - y0 + hh * y3) / h;
  return `matrix3d(${a},${d},0,${g / w},${b},${e},0,${hh / h},0,0,1,0,${x0},${y0},0,1)`;
};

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

/** Centro da cúpula na foto da sirene (coordenadas da foto original). */
const LAMP = {x: 558, y: 1010};

/** Sirene real ligando e girando: brilho pulsando, feixes varrendo a fumaça, reflexo correndo dentro da cúpula. */
const SireneReal: React.FC<{f: number; liga: number; zoom?: number; dark?: number}> = ({f, liga, zoom = 1, dark = 0}) => {
  const on = clamp01((f - liga) / 4);
  const st = strobe(f) * on;
  const lx = fx(LAMP.x);
  const ly = fy(LAMP.y);
  const a = (f * 7 * Math.PI) / 180;
  const band = 0.5 + 0.5 * Math.sin(a); // reflexo atravessando a cúpula
  const handheld = `translate(${Math.sin(f / 23) * 3}px, ${Math.cos(f / 31) * 3}px)`;
  return (
    <AbsoluteFill style={{transform: `${handheld} scale(${zoom})`, transformOrigin: `${lx}px ${ly}px`}}>
      <Foto src="real/sirene.jpg" style={{filter: `brightness(${lerp(0.16, 0.92 + st * 0.28, on)}) saturate(${lerp(0.6, 1.08, on)})`}} />
      {/* feixes girando na fumaça */}
      {on > 0 && (
        <div style={{position: 'absolute', inset: 0, opacity: on, mixBlendMode: 'screen'}}>
          <Feixes f={f} x={lx} y={ly} color="255,140,50" alpha={0.42} size={3400} />
          <Feixes f={f + 9} x={lx} y={ly} color="255,200,140" alpha={0.12} size={3400} />
        </div>
      )}
      {/* reflexo do refletor correndo dentro da cúpula */}
      {on > 0 && (
        <div style={{position: 'absolute', left: fx(330), top: fy(770), width: fx(800) - fx(330), height: fy(1265) - fy(770), borderRadius: '42% 42% 8% 8%', overflow: 'hidden', mixBlendMode: 'screen', opacity: on}}>
          <div style={{position: 'absolute', top: 0, bottom: 0, left: `${lerp(-30, 100, band)}%`, width: '34%', background: 'linear-gradient(90deg, rgba(255,180,90,0) 0%, rgba(255,214,150,0.75) 50%, rgba(255,180,90,0) 100%)', filter: 'blur(14px)'}} />
        </div>
      )}
      {/* clarão da lâmpada */}
      <div style={{position: 'absolute', left: lx - 520, top: ly - 520, width: 1040, height: 1040, borderRadius: '50%', mixBlendMode: 'screen', background: `radial-gradient(circle, rgba(255,170,90,${on * (0.16 + st * 0.38)}) 0%, rgba(242,92,25,${on * (0.08 + st * 0.16)}) 38%, rgba(242,92,25,0) 70%)`}} />
      <AbsoluteFill style={{background: `rgba(${Math.round(242 * st)},${Math.round(92 * st)},25,${st * 0.1})`, mixBlendMode: 'screen'}} />
      {dark > 0 && <AbsoluteFill style={{background: `linear-gradient(180deg, rgba(8,4,2,${dark * 0.3}) 0%, rgba(8,4,2,${dark * 0.55}) 60%, rgba(8,4,2,${dark * 0.85}) 100%)`}} />}
    </AbsoluteFill>
  );
};

/** S1 — a sirene real acende no escuro: "ATENÇÃO, PEDRA PRETA!" */
const S1: React.FC<{f: number}> = ({f}) => {
  const LIGA = 20;
  const shake = (at: number, k = 1.2) => (f >= at && f < at + 12 ? Math.sin((f - at) * 2.6) * (12 - (f - at)) * k : 0);
  const sx = shake(W('atencao')) + shake(W('pedra')) + shake(W('preta'));
  const push = tw(f, 0, CUT.s2, 1.0, 1.08, EASE.soft);
  const flash = tw(f, LIGA, LIGA + 12, 0.55, 0);
  return (
    <AbsoluteFill style={{background: '#050403', overflow: 'hidden'}}>
      <div style={{position: 'absolute', inset: 0, transform: `translateX(${sx}px)`}}>
        <SireneReal f={f} liga={LIGA} zoom={push} />
      </div>
      {/* leitura: escurece topo e base onde vai texto */}
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0) 26%, rgba(0,0,0,0) 66%, rgba(0,0,0,0.6) 100%)'}} />
      <div style={{position: 'absolute', inset: 0, transform: `translateX(${sx * 0.6}px)`}}>
        <Center y={170}>
          <Slam f={f} at={W('atencao')}>
            <Txt size={132} extrude={C.tealInk} rim={C.orange}>
              ATENÇÃO,
            </Txt>
          </Slam>
        </Center>
        <Center y={1440}>
          <Txt size={186} color={C.white} extrude={C.orangeDeep} rim={C.orange}>
            <Letras f={f} at={W('pedra') - 2} text="PEDRA" step={2} />
          </Txt>
          <div style={{height: 8}} />
          <Txt size={186} color={C.orange} extrude={C.orangeDeep} rim={C.white}>
            <Letras f={f} at={W('preta') - 2} text="PRETA!" step={2} />
          </Txt>
        </Center>
      </div>
      <AbsoluteFill style={{background: '#FFD9B0', opacity: f >= LIGA ? flash : 0, mixBlendMode: 'screen'}} />
    </AbsoluteFill>
  );
};

/** S2 — câmera entra na luz da sirene: "AVISO DE PLANTÃO!" */
const S2: React.FC<{f: number}> = ({f}) => {
  const a = CUT.s2;
  const z = lerp(1.08, 1.5, prog(f, a - 2, a + 14, EASE.out)) + tw(f, a + 14, CUT.s3, 0, 0.08, EASE.soft);
  const blur = tw(f, a, a + 10, 14, 2.5);
  return (
    <AbsoluteFill style={{background: '#050403', overflow: 'hidden'}}>
      <div style={{position: 'absolute', inset: 0, filter: `blur(${blur}px)`}}>
        <SireneReal f={f} liga={-99} zoom={z} dark={0.75} />
      </div>
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0) 30%, rgba(0,0,0,0.5) 72%, rgba(0,0,0,0.8) 100%)'}} />
      <Center y={1080}>
        <Slam f={f} at={W('aviso')} from={0.6}>
          <Pilula bg={C.tealInk} color={C.white} border={C.orange} size={78}>
            AVISO DE
          </Pilula>
        </Slam>
        <div style={{height: 40}} />
        <Txt size={168} extrude={C.tealInk} rim={C.orange} stretch={100}>
          <Letras f={f} at={W('plantao') - 3} text="PLANTÃO!" step={2} from={90} />
        </Txt>
      </Center>
      <AbsoluteFill style={{background: '#FFE2C4', opacity: tw(f, a, a + 12, 0.9, 0)}} />
    </AbsoluteFill>
  );
};

/* Calendário real: folha da frente (coordenadas da foto original) */
const FOLHA: [number, number][] = [
  [248, 452],
  [946, 470],
  [1006, 1478],
  [338, 1542],
];
const FOLHA_Q = FOLHA.map(([x, y]) => [fx(x), fy(y)] as [number, number]);
const FOLHA_CLIP = `polygon(${FOLHA.map(([x, y]) => `${x * FK}px ${y * FK}px`).join(',')})`;

/** S3 — calendário de verdade: a folha é destacada e revela DEZEMBRO / 20 / DOMINGO impressos. */
const S3: React.FC<{f: number}> = ({f}) => {
  const a = CUT.s3;
  const rasga = W('domingo') - 14;
  const t = prog(f, rasga, rasga + 26, EASE.in);
  const push = tw(f, a, CUT.s4, 1.0, 1.07, EASE.soft);
  const circ = prog(f, W('vinte') + 2, W('vinte') + 26, EASE.inOut);
  const hingeX = fx(600);
  const hingeY = fy(462);
  const PW = 700;
  const PH = 1040;
  // contorno de caneta ao redor do 20 (traço à mão)
  const anel = 'M 120 470 C 110 300, 300 250, 380 262 C 560 280, 640 380, 600 560 C 560 730, 300 760, 170 680 C 90 630, 80 520, 150 430';
  return (
    <AbsoluteFill style={{background: '#D8D8D8', overflow: 'hidden'}}>
      <div style={{position: 'absolute', inset: 0, transform: `scale(${push})`, transformOrigin: '540px 980px'}}>
        <Foto src="real/calendario.jpg" />
        {/* impressão na folha de baixo */}
        <div style={{position: 'absolute', left: 0, top: 0, width: PW, height: PH, transformOrigin: '0 0', transform: quad(PW, PH, FOLHA_Q), mixBlendMode: 'multiply'}}>
          <div style={{position: 'absolute', top: 70, left: 0, right: 0, textAlign: 'center'}}>
            <Txt size={84} color="#26201E" italic={false} stretch={96} weight={800} track={0.08}>
              DEZEMBRO
            </Txt>
          </div>
          <div style={{position: 'absolute', top: 210, left: 0, right: 0, textAlign: 'center'}}>
            <Txt size={540} color="#D3361B" italic={false} stretch={78} weight={800} track={-0.05}>
              20
            </Txt>
          </div>
          <div style={{position: 'absolute', top: 860, left: 0, right: 0, textAlign: 'center'}}>
            <Txt size={92} color="#D3361B" italic={false} stretch={96} weight={800} track={0.06}>
              DOMINGO
            </Txt>
          </div>
          <svg width={PW} height={PH} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
            <path d={anel} transform="translate(360 510) scale(1.16 1.1) translate(-360 -510)" fill="none" stroke={C.orange} strokeWidth={16} strokeLinecap="round" strokeDasharray={2200} strokeDashoffset={2200 * (1 - circ)} opacity={0.85} />
          </svg>
        </div>
        {/* sombra da folha levantando sobre a de baixo */}
        <div style={{position: 'absolute', left: 0, top: 0, width: PW, height: PH, transformOrigin: '0 0', transform: quad(PW, PH, FOLHA_Q), background: 'linear-gradient(180deg, rgba(0,0,0,0.35), rgba(0,0,0,0) 60%)', opacity: Math.sin(Math.min(1, t * 1.4) * Math.PI) * 0.7}} />
        {/* folha da frente sendo destacada */}
        {t < 1 && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              transformOrigin: `${hingeX}px ${hingeY}px`,
              transform: `perspective(1600px) translateY(${-t * t * 900}px) rotateX(${t * 70}deg) rotateZ(${-t * 18}deg)`,
              opacity: 1 - clamp01((t - 0.75) / 0.25),
              filter: `brightness(${1 - t * 0.25}) drop-shadow(0 ${30 * t}px ${40 * t}px rgba(0,0,0,${0.35 * t}))`,
            }}
          >
            <Foto src="real/calendario.jpg" clip={FOLHA_CLIP} />
          </div>
        )}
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

/** S5 — relógio de parede real: os ponteiros correm das 7h às 19h e a parede escurece (dia → noite). */
const S5: React.FC<{f: number}> = ({f}) => {
  const a = CUT.s5;
  const D = 760; // diâmetro do relógio
  const k = D / 584;
  const cx = 540;
  const cy = 930;
  const pvx = 292 * k;
  const pvy = 297.3 * k;
  const R = D / 2;
  const hk = (0.86 * R) / 992; // escala dos ponteiros
  const run = (fr: number) => 7 + 12 * prog(fr, W('sete') + 6, W('horas') + 6, EASE.inOut);
  const hNow = run(f);
  const minAng = (h: number) => ((h * 60) % 60) * 6;
  const hourAng = (h: number) => (h % 12) * 30 + ((h * 60) % 60) * 0.5;
  const speed = Math.abs(minAng(run(f)) - minAng(run(f - 1)) + 360) % 360;
  const night = prog(f, W('dezenove') - 10, W('seteNoite') + 16, EASE.soft);
  const enter = settle(f, a - 2, 110);
  const Ponteiro: React.FC<{src: string; px: number; py: number; w: number; h: number; ang: number; op?: number}> = ({src, px, py, w, h, ang, op = 1}) => (
    <Img
      src={staticFile(src)}
      style={{position: 'absolute', left: cx - px * hk, top: cy - py * hk, width: w * hk, height: h * hk, transformOrigin: `${px * hk}px ${py * hk}px`, transform: `rotate(${ang}deg)`, opacity: op, filter: 'drop-shadow(5px 9px 5px rgba(0,0,0,0.28))'}}
    />
  );
  const ink = night > 0.5 ? C.white : C.tealInk;
  const sub = (txt: string, at: number) => (
    <div style={{opacity: prog(f, at, at + 10), transform: `translateY(${(1 - prog(f, at, at + 14, EASE.snap)) * 24}px)`}}>
      <Txt size={70} color={C.orange} stretch={110}>
        {txt}
      </Txt>
    </div>
  );
  return (
    <AbsoluteFill style={{background: '#D6D6D6', overflow: 'hidden'}}>
      {/* parede: luz de estúdio de dia, azul-noite depois */}
      <AbsoluteFill style={{background: 'radial-gradient(90% 60% at 50% 45%, #E4E4E4 0%, #D3D3D3 60%, #BDBDBD 100%)'}} />
      <AbsoluteFill style={{background: `radial-gradient(90% 60% at 50% 45%, #123C38 0%, ${C.night} 70%, #020D0B 100%)`, opacity: night * 0.97}} />
      <Grao />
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
      <div style={{position: 'absolute', inset: 0, transform: `translateY(${(1 - enter) * 120}px) scale(${lerp(0.9, 1, enter)})`, transformOrigin: `${cx}px ${cy}px`, opacity: clamp01(enter * 1.6)}}>
        {/* sombra na parede */}
        <div style={{position: 'absolute', left: cx - R + 14, top: cy - R + 26, width: D, height: D, borderRadius: '50%', background: 'rgba(0,0,0,0.32)', filter: 'blur(26px)'}} />
        <div style={{position: 'absolute', left: cx - pvx, top: cy - pvy, filter: `brightness(${1 - night * 0.18})`}}>
          <Img src={staticFile('real/relogio.png')} style={{width: D, display: 'block'}} />
        </div>
        {/* ponteiro dos minutos com rastro de movimento quando corre */}
        {speed > 12 &&
          [3, 2, 1].map((i) => <Ponteiro key={i} src="real/ponteiro-min.png" px={78} py={992} w={168} h={1072} ang={minAng(hNow) - speed * i * 0.22} op={0.12} />)}
        <Ponteiro src="real/ponteiro-hora.png" px={81} py={796} w={174} h={883} ang={hourAng(hNow)} />
        <Ponteiro src="real/ponteiro-min.png" px={78} py={992} w={168} h={1072} ang={minAng(hNow)} />
        <div style={{position: 'absolute', left: cx - 13, top: cy - 13, width: 26, height: 26, borderRadius: 13, background: 'radial-gradient(circle at 35% 35%, #fff, #bbb)', boxShadow: '1px 2px 3px rgba(0,0,0,0.35)'}} />
      </div>
      {/* hora em destaque */}
      <Center y={1420}>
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
