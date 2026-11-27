import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {ASSETS, COLORS, FONT_DISPLAY} from '../config';
import {EASE, lerp, pop, prog, settle, tw} from '../lib/motion';

/**
 * CENA 03 — Produtos por categoria.
 * Palavra gigante atravessa a tela (com rastro de motion blur controlado),
 * produtos entram girando em 3D com spring, sombra de contato reage à altura.
 * Sem preços, sem descontos, sem atributos inventados.
 */

type Item = {src: string; w: number; h: number; x: number; y: number; z: number; ry: number; rz: number; card?: boolean; delay: number};
type Beat = {from: number; to: number; word: string; chip: string; items: Item[]};

const BEATS: Beat[] = [
  {
    from: 8,
    to: 104,
    word: 'BEBÊ',
    chip: 'Cuidados infantis',
    items: [{src: ASSETS.xo, w: 360, h: 919, x: 0, y: -20, z: 0, ry: 0, rz: -7, delay: 6}],
  },
  {
    from: 104,
    to: 200,
    word: 'BELEZA',
    chip: 'Higiene e beleza',
    items: [
      {src: ASSETS.elseve, w: 470, h: 385, x: -90, y: -60, z: 60, ry: 14, rz: -4, card: true, delay: 4},
      {src: ASSETS.clear, w: 300, h: 442, x: 230, y: 160, z: -60, ry: -18, rz: 5, card: true, delay: 10},
    ],
  },
  {
    from: 200,
    to: 290,
    word: 'SAÚDE',
    chip: 'Saúde e dia a dia',
    items: [
      {src: ASSETS.sinustrat, w: 290, h: 331, x: -255, y: 120, z: -80, ry: 22, rz: -5, card: true, delay: 10},
      {src: ASSETS.artrimed, w: 320, h: 309, x: 250, y: 150, z: -80, ry: -22, rz: 5, card: true, delay: 14},
      {src: ASSETS.gtech, w: 470, h: 338, x: 0, y: -110, z: 90, ry: 0, rz: -2, card: true, delay: 4},
    ],
  },
];

const CX = 540;
const CY = 960;
const FLOOR_Y = 1360;

const BigWord: React.FC<{f: number; b: Beat}> = ({f, b}) => {
  const len = b.to - b.from;
  const xAt = (fr: number) => {
    if (fr < b.from + 22) return tw(fr, b.from - 2, b.from + 22, 1250, 110, EASE.out);
    if (fr < b.to - 16) return tw(fr, b.from + 22, b.to - 16, 110, -110, (t) => t);
    return tw(fr, b.to - 16, b.to + 2, -110, -1500, EASE.in);
  };
  if (f < b.from - 4 || f > b.to + 4) return null;
  const x = xAt(f);
  const v = x - xAt(f - 1); // velocidade (px/frame) → intensidade do rastro
  const ghosts = Math.abs(v) > 6 ? [0.5, 0.28, 0.12] : [];
  const style: React.CSSProperties = {
    position: 'absolute',
    top: CY - 250,
    left: 0,
    width: 1080,
    textAlign: 'center',
    fontFamily: FONT_DISPLAY,
    fontWeight: 900,
    fontStyle: 'italic',
    fontSize: b.word.length > 5 ? 270 : 320,
    letterSpacing: -12,
    lineHeight: 1,
    whiteSpace: 'nowrap',
    color: '#fff',
  };
  void len;
  return (
    <>
      {ghosts.map((o, i) => (
        <div key={i} style={{...style, transform: `translateX(${x - v * (i + 1) * 0.9}px)`, opacity: o * 0.5}}>
          {b.word}
        </div>
      ))}
      <div style={{...style, transform: `translateX(${x}px)`}}>{b.word}</div>
    </>
  );
};

const Product: React.FC<{f: number; b: Beat; it: Item; idx: number}> = ({f, b, it, idx}) => {
  const st = b.from + it.delay;
  const inP = settle(f, st, 95);
  const spin = pop(f, st, {damping: 14, stiffness: 110});
  const out = prog(f, b.to - 14 + idx * 2, b.to + 6, EASE.in);
  if (f < st - 1 || out >= 1) return null;

  const y = lerp(900, 0, inP) - out * 1300;
  const ry = lerp(110, it.ry, spin) + Math.sin((f - st) / 30) * 4 + out * -60;
  const rz = lerp(it.rz - 25, it.rz, spin) + out * 20;
  const bob = Math.sin((f - st) / 26 + idx) * 10;
  const lift = 1 - inP + out; // 0 = pousado

  return (
    <>
      {/* sombra de contato — encolhe quando o objeto sobe */}
      <div
        style={{
          position: 'absolute',
          left: CX + it.x - it.w * 0.45,
          top: FLOOR_Y + it.y * 0.25 - 30,
          width: it.w * 0.9,
          height: 60,
          borderRadius: '50%',
          background: 'radial-gradient(ellipse at center, rgba(0,25,10,0.45), rgba(0,25,10,0) 70%)',
          filter: 'blur(10px)',
          transform: `scale(${Math.max(0, 1 - lift * 0.9) * (1 - bob / 200)})`,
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
          transformStyle: 'preserve-3d',
          transform: `translateZ(${it.z}px) rotateY(${ry}deg) rotateZ(${rz}deg)`,
        }}
      >
        {it.card ? (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              borderRadius: 42,
              overflow: 'hidden',
              background: '#0E110F',
              boxShadow: '0 40px 80px rgba(0,30,12,0.45), 0 0 0 5px rgba(255,255,255,0.9)',
            }}
          >
            <Img
              src={staticFile(it.src)}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                WebkitMaskImage: 'radial-gradient(ellipse 75% 75% at 50% 50%, #000 62%, transparent 100%)',
              }}
            />
            {/* brilho de vitrine */}
            <div
              style={{
                position: 'absolute',
                inset: 0,
                background: `linear-gradient(${120 + ry}deg, rgba(255,255,255,0) 35%, rgba(255,255,255,0.18) 48%, rgba(255,255,255,0) 60%)`,
              }}
            />
          </div>
        ) : (
          <Img
            src={staticFile(it.src)}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'contain',
              filter: 'drop-shadow(0 50px 50px rgba(0,30,12,0.35))',
            }}
          />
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
    <div style={{position: 'absolute', top: FLOOR_Y + 70, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
      <div style={{overflow: 'hidden', borderRadius: 50, padding: 4}}>
        <div
          style={{
            background: '#fff',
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

  // partículas: cruzes de farmácia em 3 profundidades, reagem às trocas de categoria
  const kick = BEATS.reduce((acc, b) => acc + prog(f, b.from - 4, b.from + 20, EASE.out), 0);
  const parts = [
    {x: 120, y: 420, s: 26, d: 0.4},
    {x: 930, y: 520, s: 18, d: 0.25},
    {x: 860, y: 1240, s: 30, d: 0.55},
    {x: 170, y: 1180, s: 16, d: 0.2},
    {x: 540, y: 330, s: 14, d: 0.3},
  ];

  return (
    <AbsoluteFill style={{opacity: bgIn, overflow: 'hidden'}}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse 85% 55% at 50% 46%, #12A452 0%, ${COLORS.green} 42%, ${COLORS.greenDeep} 100%)`,
        }}
      />
      {/* chão / horizonte sutil */}
      <div
        style={{
          position: 'absolute',
          top: FLOOR_Y - 40,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'linear-gradient(180deg, rgba(0,40,18,0) 0%, rgba(0,40,18,0.28) 100%)',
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
              background: i % 2 ? 'rgba(255,255,255,0.35)' : 'rgba(255,255,255,0.18)',
              clipPath:
                'polygon(35% 0,65% 0,65% 35%,100% 35%,100% 65%,65% 65%,65% 100%,35% 100%,35% 65%,0 65%,0 35%,35% 35%)',
              transform: `rotate(${f * 0.4 * (i % 2 ? 1 : -1) + kick * 45}deg)`,
            }}
          />
        ))}
        {BEATS.map((b, i) => (
          <BigWord key={i} f={f} b={b} />
        ))}
        <AbsoluteFill style={{perspective: 1800, perspectiveOrigin: '50% 45%'}}>
          {BEATS.map((b, bi) => b.items.map((it, ii) => <Product key={`${bi}-${ii}`} f={f} b={b} it={it} idx={ii} />))}
        </AbsoluteFill>
        {BEATS.map((b, i) => (
          <Chip key={i} f={f} b={b} />
        ))}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
