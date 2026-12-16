import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {BODY, C, SANS} from '../config';
import {EASE, clamp01, lerp, prog} from './motion';
import larg from './larguras.json';

/* ---------- texto: linha revelada por máscara ---------- */
export const Linha: React.FC<{
  f: number;
  at: number;
  out?: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({f, at, out, children, style}) => {
  if (f < at - 1) return null;
  const pin = prog(f, at, at + 28, EASE.out);
  const pout = out != null ? prog(f, out - 14, out, EASE.in) : 0;
  if (pout >= 1) return null;
  return (
    <div style={{overflow: 'hidden', padding: '0.14em 0 0.16em', margin: '-0.14em 0 -0.16em', ...style}}>
      <div style={{transform: `translateY(${(1 - pin) * 105 - pout * 105}%) rotate(${(1 - pin) * 2.5}deg)`, transformOrigin: '0 100%'}}>{children}</div>
    </div>
  );
};

/** Título com palavras sincronizadas à fala: cada palavra sobe da máscara no seu tempo. */
export const Titulo: React.FC<{
  f: number;
  palavras: string;
  at: number[];
  out?: number;
  top: number;
  size: number;
  cor?: string;
  peso?: number;
  align?: 'left' | 'center';
  left?: number;
  track?: string;
}> = ({f, palavras, at, out, top, size, cor = C.white, peso = 800, align = 'left', left = 96, track = '-0.025em'}) => {
  const ws = palavras.split(' ');
  return (
    <div
      style={{
        position: 'absolute',
        top,
        left: align === 'left' ? left : 0,
        right: align === 'left' ? undefined : 0,
        display: 'flex',
        justifyContent: align === 'left' ? 'flex-start' : 'center',
        gap: `0 ${0.26 * size}px`,
        fontFamily: SANS,
        fontWeight: peso,
        fontSize: size,
        letterSpacing: track,
        lineHeight: 1.05,
        color: cor,
        whiteSpace: 'nowrap',
      }}
    >
      {ws.map((w, i) => (
        <Linha key={i} f={f} at={at[Math.min(i, at.length - 1)] - 2} out={out}>
          {w}
        </Linha>
      ))}
    </div>
  );
};

/** Sobretítulo: fio que cresce + texto espaçado que assenta. */
export const Olho: React.FC<{f: number; at: number; out?: number; text: string; top: number; cor?: string; align?: 'left' | 'center'; icone?: React.ReactNode}> = ({
  f,
  at,
  out,
  text,
  top,
  cor = C.cyan,
  align = 'left',
  icone,
}) => {
  if (f < at - 1) return null;
  const fio = prog(f, at - 2, at + 18, EASE.out);
  const tx = prog(f, at + 4, at + 26, EASE.out);
  const sai = out != null ? prog(f, out - 12, out, EASE.in) : 0;
  if (sai >= 1) return null;
  return (
    <div
      style={{
        position: 'absolute',
        top,
        left: align === 'left' ? 96 : 0,
        right: align === 'left' ? undefined : 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: align === 'left' ? 'flex-start' : 'center',
        gap: 22,
        opacity: 1 - sai,
        transform: `translateY(${-sai * 20}px)`,
      }}
    >
      {icone ?? <div style={{width: 56 * fio, height: 3, background: cor, borderRadius: 2}} />}
      <div
        style={{
          fontFamily: BODY,
          fontWeight: 700,
          fontSize: 30,
          letterSpacing: `${lerp(0.34, 0.2, tx)}em`,
          color: cor,
          opacity: tx,
          transform: `translateX(${(1 - tx) * -14}px)`,
          whiteSpace: 'nowrap',
        }}
      >
        {text}
      </div>
    </div>
  );
};

/* ---------- fundo azul da marca com luz em movimento ---------- */
export const FundoAzul: React.FC<{f: number; tom?: 'deep' | 'royal'}> = ({f, tom = 'deep'}) => {
  const base = tom === 'deep' ? `radial-gradient(120% 75% at 30% 20%, ${C.royal} 0%, ${C.deep} 62%, #030E2C 100%)` : `radial-gradient(120% 75% at 70% 25%, ${C.blue} 0%, ${C.royal} 55%, ${C.deep} 100%)`;
  return (
    <AbsoluteFill style={{background: base, overflow: 'hidden'}}>
      <div
        style={{
          position: 'absolute',
          width: 1100,
          height: 1100,
          left: 300 + Math.sin(f * 0.006) * 180,
          top: -200 + Math.cos(f * 0.005) * 140,
          borderRadius: '50%',
          background: `radial-gradient(circle, ${C.cyan}38 0%, transparent 65%)`,
          filter: 'blur(40px)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          width: 1300,
          height: 1300,
          left: -500 + Math.cos(f * 0.004) * 160,
          top: 1000 + Math.sin(f * 0.005) * 160,
          borderRadius: '50%',
          background: `radial-gradient(circle, ${C.blue}55 0%, transparent 65%)`,
          filter: 'blur(50px)',
        }}
      />
    </AbsoluteFill>
  );
};

/* ---------- foto com movimento de câmera (push + deriva) ---------- */
export const Foto: React.FC<{
  src: string;
  f: number;
  de: number;
  ate: number;
  s0?: number;
  s1?: number;
  x0?: number;
  x1?: number;
  y0?: number;
  y1?: number;
  origem?: string;
  filtro?: string;
}> = ({src, f, de, ate, s0 = 1.08, s1 = 1.18, x0 = 0, x1 = 0, y0 = 0, y1 = 0, origem = '50% 50%', filtro}) => {
  const t = EASE.soft(clamp01((f - de) / Math.max(1, ate - de)));
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `translate(${lerp(x0, x1, t)}px, ${lerp(y0, y1, t)}px) scale(${lerp(s0, s1, t)})`, transformOrigin: origem}}>
        <Img src={staticFile(src)} style={{width: '100%', height: '100%', objectFit: 'cover', filter: filtro}} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ---------- logo com reflexo de luz ---------- */
export const Logo: React.FC<{w: number; f: number; at: number}> = ({w, f, at}) => {
  const wipe = prog(f, at, at + 30, EASE.inOut);
  const sheen = prog(f, at + 26, at + 64, EASE.inOut);
  const sc = lerp(0.94, 1, prog(f, at, at + 40, EASE.out));
  const src = staticFile('img/logo-niteroi.png');
  return (
    <div style={{position: 'relative', width: w, clipPath: `inset(-10% ${(1 - wipe) * 100}% -10% 0)`, transform: `scale(${sc})`}}>
      <Img src={src} style={{width: w, display: 'block'}} />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: `linear-gradient(105deg, transparent ${sheen * 150 - 35}%, rgba(255,255,255,0.7) ${sheen * 150 - 22}%, transparent ${sheen * 150 - 9}%)`,
          WebkitMaskImage: `url(${src})`,
          WebkitMaskSize: '100% 100%',
          maskImage: `url(${src})`,
          maskSize: '100% 100%',
          opacity: sheen > 0 && sheen < 1 ? 1 : 0,
        }}
      />
    </div>
  );
};

/* =====================================================================
   v4 — linguagem das referências (Zuno / Nomad): palavra gigante por batida,
   entrada com separação RGB + rastro de movimento, herói 3D no centro.
   ===================================================================== */

export const hash = (n: number) => {
  const x = Math.sin(n * 12.9898) * 43758.5453;
  return x - Math.floor(x);
};

/** Tamanho de fonte para o texto ocupar `w` px (Inter Tight 800). */
export const fit = (text: string, w: number, track = -0.012) => {
  const t = larg as Record<string, number>;
  const em = [...text].reduce((a, c) => a + (t[c] ?? 0.62) + track, 0);
  return w / em;
};

/** Palavra gigante: entra com rastro, fatias deslocadas e RGB; sai do mesmo jeito. */
export const Mega: React.FC<{
  f: number;
  text: string;
  at: number;
  out?: number;
  top: number;
  w?: number;
  size?: number;
  max?: number;
  color?: string;
  peso?: number;
  track?: number;
  blend?: 'screen' | 'multiply';
  seed?: number;
  dir?: 1 | -1;
  sombra?: string;
}> = ({f, text, at, out, top, w = 840, size, max = 180, color = C.white, peso = 800, track = -0.012, blend = 'screen', seed = 1, dir: d0 = 1, sombra}) => {
  if (f < at - 2) return null;
  const pout = out != null ? prog(f, out - 7, out, EASE.in) : 0;
  if (pout >= 1) return null;
  const sz = size ?? Math.min(max, fit(text, w, track));
  const pin = prog(f, at - 2, at + 13, EASE.out);
  const g = Math.max(1 - pin, pout);
  const dir = (pout > 0 ? -1 : 1) * d0;
  const k = Math.floor(f / 2);
  const j = (n: number) => hash(k * 7.13 + n * 3.7 + seed * 31.1) - 0.5;
  const shift = dir * g * 130;
  const base: React.CSSProperties = {
    position: 'absolute',
    left: -300,
    right: -300,
    top: top - 0.3 * sz,
    padding: `${0.3 * sz}px 0 ${0.2 * sz}px`,
    textAlign: 'center',
    fontFamily: SANS,
    fontWeight: peso,
    fontSize: sz,
    letterSpacing: `${track}em`,
    lineHeight: 1,
    whiteSpace: 'nowrap',
  };
  const op = clamp01((f - at + 3) / 4);
  const corpo = `translateX(${shift}px) skewX(${-g * 14 * dir}deg) scaleX(${1 + g * 0.25})`;
  const vivo = g > 0.015;
  const fatias = vivo ? [[0, 34], [34, 67], [67, 100]] : [[0, 100]];
  return (
    <div style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>
      {vivo && (
        <>
          {[1, 2, 3].map((i) => (
            <div key={`g${i}`} style={{...base, color, opacity: 0.18 * g * op, transform: `translateX(${shift - dir * i * g * 80}px) scaleX(${1 + g * 0.25})`, filter: 'blur(4px)'}}>
              {text}
            </div>
          ))}
          <div style={{...base, color: '#FF2D6F', mixBlendMode: blend, opacity: g * op, transform: `translateX(${shift + g * 36 + j(1) * 60 * g}px) scaleX(${1 + g * 0.25})`}}>{text}</div>
          <div style={{...base, color: C.cyan, mixBlendMode: blend, opacity: g * op, transform: `translateX(${shift - g * 36 + j(2) * 60 * g}px) scaleX(${1 + g * 0.25})`}}>{text}</div>
        </>
      )}
      {fatias.map(([a, b], i) => (
        <div
          key={i}
          style={{
            ...base,
            color,
            opacity: op,
            textShadow: sombra,
            clipPath: vivo ? `inset(${a}% 0 ${100 - b}% 0)` : undefined,
            transform: vivo ? `${corpo} translateX(${j(i + 5) * g * 160}px)` : undefined,
            filter: vivo ? `blur(${g * 3.5}px)` : undefined,
          }}
        >
          {text}
        </div>
      ))}
    </div>
  );
};

/** Sobretítulo pequeno espaçado com a mesma entrada (mais curta). */
export const Tag: React.FC<{f: number; text: string; at: number; out?: number; top: number; color?: string; size?: number; blend?: 'screen' | 'multiply'}> = ({
  f,
  text,
  at,
  out,
  top,
  color = C.cyan,
  size = 34,
  blend,
}) => <Mega f={f} text={text} at={at} out={out} top={top} size={size} color={color} peso={700} track={0.24} blend={blend} seed={7} />;

/** Ícone da marca (cápsula-coração) como objeto 3D: extrusão, luz que corre, reflexo no chão. */
export const Icone3D: React.FC<{size: number; ry?: number; rx?: number; rz?: number; reflexo?: boolean; brilho?: number}> = ({size, ry = 0, rx = 0, rz = 0, reflexo = true, brilho = 0}) => {
  const src = staticFile('img/icone-niteroi.png');
  const h = size * (427 / 448);
  const camadas = 9;
  const pos = 50 + ry * 0.6 + brilho * 80;
  const corpo = (
    <div style={{position: 'relative', width: size, height: h, transformStyle: 'preserve-3d', transform: `perspective(2200px) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg)`}}>
      {Array.from({length: camadas}, (_, i) => (
        <Img
          key={i}
          src={src}
          style={{position: 'absolute', inset: 0, width: size, height: h, transform: `translateZ(${-i * size * 0.006}px)`, filter: i === 0 ? 'none' : `brightness(${0.55 - i * 0.03}) saturate(1.2)`}}
        />
      )).reverse()}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          transform: 'translateZ(1px)',
          background: `linear-gradient(115deg, transparent ${pos - 18}%, rgba(255,255,255,0.85) ${pos}%, transparent ${pos + 18}%)`,
          WebkitMaskImage: `url(${src})`,
          WebkitMaskSize: '100% 100%',
          mixBlendMode: 'overlay',
        }}
      />
    </div>
  );
  return (
    <div style={{position: 'relative', width: size, height: h}}>
      <div style={{position: 'absolute', inset: 0, filter: `drop-shadow(0 ${size * 0.08}px ${size * 0.09}px rgba(0,8,30,0.55)) drop-shadow(0 0 ${size * 0.12}px ${C.cyan}55)`}}>{corpo}</div>
      {reflexo && (
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: h * 1.04,
            width: size,
            height: h,
            transform: 'scaleY(-1)',
            opacity: 0.22,
            filter: 'blur(3px)',
            WebkitMaskImage: 'linear-gradient(0deg, black 0%, transparent 45%)',
          }}
        >
          {corpo}
        </div>
      )}
    </div>
  );
};

/** Anel tipo HUD atrás do herói: arcos tracejados girando, marcas e um arco que se desenha. */
export const Anel: React.FC<{f: number; r: number; cor?: string; desenho?: number; op?: number; seed?: number}> = ({f, r, cor = C.cyan, desenho = 1, op = 1, seed = 0}) => {
  const L = 2 * Math.PI * r;
  return (
    <svg width={r * 2 + 80} height={r * 2 + 80} viewBox={`${-r - 40} ${-r - 40} ${r * 2 + 80} ${r * 2 + 80}`} style={{opacity: op, overflow: 'visible'}}>
      <circle r={r} fill="none" stroke={cor} strokeOpacity={0.9} strokeWidth={4} strokeDasharray={`${L * 0.62 * desenho} ${L}`} transform={`rotate(${-90 + f * 0.6 + seed * 50})`} strokeLinecap="round" />
      <circle r={r - 26} fill="none" stroke="#FFFFFF" strokeOpacity={0.25} strokeWidth={2} strokeDasharray="3 16" transform={`rotate(${-f * 0.3})`} />
      <circle r={r + 24} fill="none" stroke={cor} strokeOpacity={0.35} strokeWidth={2} strokeDasharray={`${L * 0.12} ${L * 0.08}`} transform={`rotate(${f * 0.2 + seed * 90})`} />
      {Array.from({length: 4}, (_, i) => (
        <line key={i} x1={0} y1={-r - 44} x2={0} y2={-r - 18} stroke={cor} strokeWidth={4} strokeLinecap="round" transform={`rotate(${i * 90 + 45 + f * 0.6})`} opacity={desenho} />
      ))}
    </svg>
  );
};

/** Bokeh / partículas de luz. */
export const Bokeh: React.FC<{f: number; n?: number; cor?: string; op?: number; seed?: number}> = ({f, n = 16, cor = C.gold, op = 1, seed = 0}) => (
  <AbsoluteFill style={{pointerEvents: 'none'}}>
    {Array.from({length: n}, (_, i) => {
      const a = hash(i + seed * 17);
      const b = hash(i * 3.3 + 7 + seed);
      const s = 10 + hash(i * 5.1 + seed) * 46;
      const y = ((b * 2100 - f * (0.6 + a * 1.4)) % 2100 + 2100) % 2100 - 100;
      return (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: a * 1080 + Math.sin(f * 0.02 + i) * 20,
            top: y,
            width: s,
            height: s,
            borderRadius: '50%',
            background: `radial-gradient(circle, ${cor} 0%, ${cor}00 70%)`,
            opacity: op * (0.35 + 0.65 * hash(i * 9.7 + seed)),
            filter: s > 40 ? 'blur(2px)' : undefined,
          }}
        />
      );
    })}
  </AbsoluteFill>
);

/** Símbolo universal de pagamento por aproximação (ondas). */
export const Aprox: React.FC<{size: number; cor?: string; sw?: number; prog?: number}> = ({size, cor = '#FFFFFF', sw = 8, prog: p = 1}) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <g fill="none" stroke={cor} strokeWidth={sw} strokeLinecap="round">
      {['M30 32 Q42 50 30 68', 'M48 20 Q66 50 48 80', 'M66 8 Q90 50 66 92'].map((d, i) => (
        <path key={i} d={d} opacity={clamp01(p * 3 - i)} />
      ))}
    </g>
  </svg>
);

/** Punch-in de câmera a cada batida. */
export const punch = (f: number, batidas: number[], forca = 0.03) => batidas.reduce((a, b) => a + forca * prog(f, b - 3, b + 6, EASE.out) * (1 - prog(f, b + 6, b + 34, EASE.inOut)), 0);
