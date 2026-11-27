import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {COLORS, FONT_DISPLAY, PRODUCT_IMAGES} from '../config';
import {EASE, lerp, pop, prog, settle, tw} from '../lib/motion';
import {BlankPack, PackKind} from '../components/BlankPack';

/**
 * CENA 03 — Produtos por categoria.
 * Palavra gigante em duas camadas (contorno ao fundo + sólida) atravessa a tela;
 * o produto principal entra girando em 3D com spring, os de apoio entram em
 * profundidade (parallax). Piscina de luz no chão + sombra de contato que reage à altura.
 * Sem preços, sem descontos, sem atributos inventados.
 */

type Item = {
  slot: string;
  kind: PackKind;
  tint: string;
  w: number;
  h: number;
  x: number;
  y: number;
  z: number;
  ry: number;
  rz: number;
  delay: number;
  hero?: boolean;
};
type Beat = {from: number; to: number; word: string; chip: string; items: Item[]};

const BEATS: Beat[] = [
  {
    from: 8,
    to: 104,
    word: 'BEBÊ',
    chip: 'Cuidados infantis',
    items: [
      {slot: 'infantilApoio', kind: 'box', tint: '#7BC89A', w: 300, h: 350, x: -250, y: 120, z: -260, ry: 18, rz: -3, delay: 12},
      {slot: 'infantilHero', kind: 'tube', tint: '#A9D9BC', w: 250, h: 650, x: 40, y: -10, z: 0, ry: -8, rz: -8, delay: 4, hero: true},
    ],
  },
  {
    from: 104,
    to: 200,
    word: 'BELEZA',
    chip: 'Higiene e beleza',
    items: [
      {slot: 'belezaApoio', kind: 'tube', tint: COLORS.red, w: 200, h: 520, x: 260, y: 110, z: -240, ry: -20, rz: 9, delay: 12},
      {slot: 'belezaHero', kind: 'bottle', tint: COLORS.greenDeep, w: 270, h: 690, x: -50, y: -20, z: 0, ry: 10, rz: -5, delay: 4, hero: true},
    ],
  },
  {
    from: 200,
    to: 290,
    word: 'SAÚDE',
    chip: 'Saúde e dia a dia',
    items: [
      {slot: 'saudeApoio1', kind: 'spray', tint: COLORS.red, w: 170, h: 470, x: -300, y: 130, z: -220, ry: 22, rz: -6, delay: 12},
      {slot: 'saudeApoio2', kind: 'box', tint: COLORS.green, w: 280, h: 326, x: 290, y: 170, z: -220, ry: -16, rz: 4, delay: 15},
      {slot: 'saudeHero', kind: 'device', tint: COLORS.green, w: 520, h: 452, x: 0, y: -40, z: 40, ry: -6, rz: -3, delay: 4, hero: true},
    ],
  },
];

const CX = 540;
const CY = 960;
const FLOOR_Y = 1330;

const wordX = (fr: number, b: Beat) => {
  if (fr < b.from + 24) return tw(fr, b.from - 2, b.from + 24, 1300, 90, EASE.out);
  if (fr < b.to - 16) return tw(fr, b.from + 24, b.to - 16, 90, -90, (t) => t);
  return tw(fr, b.to - 16, b.to + 2, -90, -1600, EASE.in);
};

const BigWord: React.FC<{f: number; b: Beat}> = ({f, b}) => {
  if (f < b.from - 4 || f > b.to + 4) return null;
  const x = wordX(f, b);
  const v = x - wordX(f - 1, b);
  const fast = Math.abs(v) > 22;
  const style: React.CSSProperties = {
    position: 'absolute',
    top: CY - 230,
    left: 0,
    width: 1080,
    textAlign: 'center',
    fontFamily: FONT_DISPLAY,
    fontWeight: 900,
    fontStyle: 'italic',
    fontSize: b.word.length > 5 ? 262 : 312,
    letterSpacing: -10,
    lineHeight: 1,
    whiteSpace: 'nowrap',
  };
  return (
    <>
      {/* contorno em profundidade: move mais devagar (parallax) */}
      <div
        style={{
          ...style,
          top: CY - 470,
          color: 'transparent',
          WebkitTextStroke: '3px rgba(255,255,255,0.28)',
          transform: `translateX(${x * 0.55}px) scale(0.92)`,
        }}
      >
        {b.word}
      </div>
      <div
        style={{
          ...style,
          color: '#fff',
          transform: `translateX(${x}px)`,
          filter: fast ? `blur(${Math.min(10, Math.abs(v) / 8)}px)` : undefined,
          textShadow: '0 30px 60px rgba(0,40,15,0.25)',
        }}
      >
        {b.word}
      </div>
    </>
  );
};

const Product: React.FC<{f: number; b: Beat; it: Item; idx: number; bi: number}> = ({f, b, it, idx, bi}) => {
  const st = b.from + it.delay;
  const inP = settle(f, st, it.hero ? 95 : 80);
  const spin = pop(f, st, {damping: 15, stiffness: 105});
  const out = prog(f, b.to - 14 + idx * 2, b.to + 6, EASE.in);
  if (f < st - 1 || out >= 1) return null;

  const fromBelow = it.hero ? 1000 : 700;
  const y = lerp(fromBelow, 0, inP) - out * 1300;
  const ry = lerp(it.hero ? 200 : 70, it.ry, spin) + Math.sin((f - st) / 34) * 5 + out * -50;
  const rz = lerp(it.rz - 22, it.rz, spin) + out * 18;
  const bob = Math.sin((f - st) / 28 + idx * 1.7) * (it.hero ? 12 : 8);
  const lift = Math.min(1, 1 - inP + out);
  const src = PRODUCT_IMAGES[it.slot];
  const depthScale = 1 + it.z / 1800;

  return (
    <>
      <div
        style={{
          position: 'absolute',
          left: CX + it.x * depthScale - it.w * 0.42 * depthScale,
          top: FLOOR_Y + it.y * 0.18 - 26 + it.z * 0.12,
          width: it.w * 0.84 * depthScale,
          height: 52,
          borderRadius: '50%',
          background: 'radial-gradient(ellipse at center, rgba(0,22,9,0.5), rgba(0,22,9,0) 70%)',
          filter: 'blur(9px)',
          transform: `scale(${Math.max(0, 1 - lift * 0.9) * (1 - bob / 220)})`,
          opacity: Math.max(0, 1 - lift),
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: CX + it.x - it.w / 2,
          top: CY + it.y - it.h / 2 + y + bob,
          width: it.w,
          height: it.h,
          transform: `translateZ(${it.z}px) rotateY(${ry}deg) rotateZ(${rz}deg)`,
          filter: `drop-shadow(0 40px 40px rgba(0,30,12,0.32))${it.hero ? '' : ' brightness(0.95)'}`,
        }}
      >
        {src ? (
          <Img src={staticFile(src)} style={{width: '100%', height: '100%', objectFit: 'contain'}} />
        ) : (
          <BlankPack kind={it.kind} tint={it.tint} id={`p${bi}-${idx}`} />
        )}
      </div>
    </>
  );
};

const Chip: React.FC<{f: number; b: Beat}> = ({f, b}) => {
  const p = prog(f, b.from + 16, b.from + 40, EASE.snap);
  const o = prog(f, b.to - 12, b.to, EASE.in);
  if (f < b.from || f > b.to + 2) return null;
  return (
    <div style={{position: 'absolute', top: FLOOR_Y + 66, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
      <div style={{overflow: 'hidden', borderRadius: 50, padding: 4}}>
        <div
          style={{
            background: 'rgba(255,255,255,0.96)',
            color: COLORS.greenDeep,
            fontFamily: FONT_DISPLAY,
            fontWeight: 800,
            fontSize: 44,
            letterSpacing: -0.5,
            padding: '20px 46px',
            borderRadius: 50,
            display: 'flex',
            alignItems: 'center',
            gap: 18,
            transform: `translateY(${(1 - p) * 130 - o * 130}%)`,
            boxShadow: '0 16px 40px rgba(0,40,15,0.25)',
          }}
        >
          <span
            style={{
              width: 22,
              height: 22,
              background: COLORS.red,
              clipPath: 'polygon(35% 0,65% 0,65% 35%,100% 35%,100% 65%,65% 65%,65% 100%,35% 100%,35% 65%,0 65%,0 35%,35% 35%)',
            }}
          />
          {b.chip}
        </div>
      </div>
    </div>
  );
};

export const S3Products: React.FC = () => {
  const f = useCurrentFrame();
  const bgIn = prog(f, 6, 16, EASE.soft);
  const whip = prog(f, 284, 306, EASE.in);
  const kick = BEATS.reduce((acc, b) => acc + prog(f, b.from - 4, b.from + 20, EASE.out), 0);
  const parts = [
    {x: 120, y: 420, s: 24, d: 0.4},
    {x: 930, y: 520, s: 16, d: 0.25},
    {x: 880, y: 1230, s: 28, d: 0.55},
    {x: 160, y: 1170, s: 14, d: 0.2},
    {x: 560, y: 330, s: 12, d: 0.3},
  ];

  return (
    <AbsoluteFill style={{opacity: bgIn, overflow: 'hidden'}}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse 85% 55% at 50% 46%, #12A452 0%, ${COLORS.green} 42%, ${COLORS.greenDeep} 100%)`,
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: 540 - 520,
          top: FLOOR_Y - 140,
          width: 1040,
          height: 280,
          borderRadius: '50%',
          background: 'radial-gradient(ellipse at center, rgba(255,255,255,0.20), rgba(255,255,255,0) 68%)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          top: FLOOR_Y + 40,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'linear-gradient(180deg, rgba(0,40,18,0) 0%, rgba(0,40,18,0.3) 100%)',
        }}
      />
      <AbsoluteFill
        style={{
          transform: `translateX(${-whip * 1300}px)`,
          filter: whip > 0.05 ? `blur(${whip * 6}px)` : undefined,
        }}
      >
        {parts.map((p, i) => (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: p.x - kick * 260 * p.d,
              top: p.y + Math.sin(f / 40 + i) * 14,
              width: p.s * 2,
              height: p.s * 2,
              background: i % 2 ? 'rgba(255,255,255,0.30)' : 'rgba(255,255,255,0.16)',
              clipPath:
                'polygon(35% 0,65% 0,65% 35%,100% 35%,100% 65%,65% 65%,65% 100%,35% 100%,35% 65%,0 65%,0 35%,35% 35%)',
              transform: `rotate(${f * 0.4 * (i % 2 ? 1 : -1) + kick * 45}deg)`,
            }}
          />
        ))}
        {BEATS.map((b, i) => (
          <BigWord key={i} f={f} b={b} />
        ))}
        <AbsoluteFill style={{perspective: 1800, perspectiveOrigin: '50% 45%', transformStyle: 'preserve-3d'}}>
          {BEATS.map((b, bi) => b.items.map((it, ii) => <Product key={`${bi}-${ii}`} f={f} b={b} it={it} idx={ii} bi={bi} />))}
        </AbsoluteFill>
        {BEATS.map((b, i) => (
          <Chip key={i} f={f} b={b} />
        ))}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
