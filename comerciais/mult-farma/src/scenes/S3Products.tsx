import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {COLORS, FONT_DISPLAY, PRODUCT_IMAGES} from '../config';
import {EASE, lerp, prog, settle} from '../lib/motion';

/**
 * CENA 03 — Produtos (estúdio publicitário, um único set contínuo).
 * As três categorias estão lado a lado no mesmo estúdio; a câmera faz
 * travellings entre elas (camera tracking) com parallax em três planos:
 * palavra ao fundo (0.55×), produtos (1×) e partículas de luz na frente (1.35×).
 * Cada produto tem entrada, flutuação, assentamento, brilho e sombra próprios,
 * mais reflexo suave no piso. Sem pedestais, sem textos duplicados.
 */

type Item = {slot: string; w: number; h: number; x: number; y: number; z: number; rz: number; phase: number; from: 'below' | 'side'};
type Beat = {x: number; word: string; arrive: number; items: Item[]};

const FLOOR_Y = 1330;
const BEATS: Beat[] = [
  {
    x: 0,
    word: 'Bebê',
    arrive: 6,
    items: [{slot: 'infantilHero', w: 300, h: 783, x: 40, y: 0, z: 0, rz: -6, phase: 0, from: 'below'}],
  },
  {
    x: 1180,
    word: 'Beleza',
    arrive: 108,
    items: [
      {slot: 'belezaApoio', w: 210, h: 647, x: 210, y: -40, z: -1, rz: 5, phase: 1.3, from: 'side'},
      {slot: 'belezaHero', w: 520, h: 514, x: -90, y: 120, z: 1, rz: -3, phase: 0.4, from: 'side'},
    ],
  },
  {
    x: 2360,
    word: 'Higiene',
    arrive: 204,
    items: [
      {slot: 'higieneApoio', w: 300, h: 685, x: 150, y: 20, z: -1, rz: 4, phase: 2.1, from: 'side'},
      {slot: 'higieneHero', w: 250, h: 696, x: -150, y: 10, z: 1, rz: -7, phase: 0.8, from: 'side'},
    ],
  },
];

const camX = (f: number) => {
  const a = lerp(0, BEATS[1].x, prog(f, 92, 122, EASE.inOut));
  const b = lerp(0, BEATS[2].x - BEATS[1].x, prog(f, 188, 218, EASE.inOut));
  const exit = lerp(0, 1500, prog(f, 282, 306, EASE.in));
  return a + b + exit + f * 0.25; // deriva lenta: a câmera nunca fica parada
};
const camSpeed = (f: number) => camX(f) - camX(f - 1);

const Word: React.FC<{f: number; b: Beat; cx: number}> = ({f, b, cx}) => {
  const d = b.x - cx;
  const sx = d * 0.55;
  const vis = Math.max(0, 1 - Math.abs(d) / 520); // só a categoria em foco aparece
  if (vis <= 0) return null;
  return (
    <div
      style={{
        position: 'absolute',
        left: sx,
        top: 255,
        opacity: vis,
        width: 1080,
        textAlign: 'center',
        fontFamily: FONT_DISPLAY,
        fontWeight: 800,
        fontSize: 210,
        letterSpacing: -8,
        lineHeight: 1,
        color: COLORS.green,
        whiteSpace: 'nowrap',
      }}
    >
      {b.word.split('').map((ch, i) => {
        const p = prog(f, b.arrive + 4 + i * 2.5, b.arrive + 34 + i * 2.5, EASE.snap);
        return (
          <span key={i} style={{display: 'inline-block', padding: '0 2px'}}>
            <span style={{display: 'inline-block', transform: `translateY(${(1 - p) * 60}px)`, opacity: p, filter: p < 0.95 ? `blur(${(1 - p) * 8}px)` : undefined}}>{ch}</span>
          </span>
        );
      })}
    </div>
  );
};

const Product: React.FC<{f: number; b: Beat; it: Item; cx: number; idx: number}> = ({f, b, it, cx, idx}) => {
  const src = PRODUCT_IMAGES[it.slot];
  const sx = b.x + it.x - cx;
  if (!src || Math.abs(sx) > 1300) return null;
  const st = b.arrive + idx * 6;
  const land = settle(f, st, it.from === 'below' ? 90 : 110);
  const enterY = it.from === 'below' ? lerp(950, 0, land) : lerp(-140, 0, land);
  const enterX = it.from === 'side' ? lerp(240 * (it.x > 0 ? 1 : -1), 0, land) : 0;
  const float = Math.sin((f + it.phase * 40) / 32) * 12;
  const rz = lerp(it.rz + (it.x > 0 ? 14 : -14), it.rz, land) + Math.sin((f + it.phase * 30) / 45) * 1.4;
  const blur = Math.min(10, Math.abs(camSpeed(f)) / 6);
  const scale = (it.z > 0 ? 1.04 : it.z < 0 ? 0.92 : 1) * 1.18; // produtos maiores na tela
  const w = it.w * scale;
  const h = it.h * scale;
  const top = 930 + it.y - (it.h * 1.18) / 2 + enterY + float;
  const lift = Math.max(0, FLOOR_Y - (top + h));
  const shadowK = Math.max(0, 1 - lift / 260);
  const shine = lerp(-30, 130, prog(f, st + 14, st + 46, EASE.inOut));
  const left = 540 + sx - w / 2 + enterX;

  return (
    <>
      <div
        style={{
          position: 'absolute',
          left: left + w / 2 - it.w * 0.55,
          top: FLOOR_Y - 34,
          width: it.w * 1.1,
          height: 68,
          borderRadius: '50%',
          background: 'radial-gradient(ellipse at center, rgba(0,32,14,0.22), rgba(0,32,14,0) 70%)',
          filter: 'blur(10px)',
          opacity: shadowK * land,
          transform: `scale(${0.75 + 0.25 * shadowK})`,
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: left + w / 2 - it.w * 0.33,
          top: FLOOR_Y - 10,
          width: it.w * 0.66,
          height: 20,
          borderRadius: '50%',
          background: 'radial-gradient(ellipse at center, rgba(0,25,10,0.36), rgba(0,25,10,0) 70%)',
          filter: 'blur(4px)',
          opacity: Math.pow(shadowK, 2) * land,
        }}
      />
      {/* reflexo no piso */}
      <div
        style={{
          position: 'absolute',
          left,
          top: FLOOR_Y + lift,
          width: w,
          height: h,
          transform: `scaleY(-1) rotate(${-rz}deg)`,
          transformOrigin: '50% 0%',
          opacity: 0.22 * land,
          WebkitMaskImage: 'linear-gradient(0deg, rgba(0,0,0,0) 75%, rgba(0,0,0,1) 100%)',
          filter: `blur(${2 + blur}px)`,
        }}
      >
        <Img src={staticFile(src)} style={{width: '100%', height: '100%', objectFit: 'contain'}} />
      </div>
      <div
        style={{
          position: 'absolute',
          left,
          top,
          width: w,
          height: h,
          transform: `rotate(${rz}deg)`,
          transformOrigin: '50% 90%',
          filter: `drop-shadow(0 6px 10px rgba(0,30,12,0.14))${blur > 0.5 ? ` blur(${blur * 0.35}px)` : ''}`,
        }}
      >
        <Img src={staticFile(src)} style={{width: '100%', height: '100%', objectFit: 'contain'}} />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            WebkitMaskImage: `url(${staticFile(src)})`,
            WebkitMaskSize: 'contain',
            WebkitMaskRepeat: 'no-repeat',
            WebkitMaskPosition: 'center',
            background: `linear-gradient(110deg, rgba(255,255,255,0) ${shine - 10}%, rgba(255,255,255,0.42) ${shine}%, rgba(255,255,255,0) ${shine + 10}%)`,
          }}
        />
      </div>
    </>
  );
};

export const S3Products: React.FC = () => {
  const f = useCurrentFrame();
  const cx = camX(f);
  const bgIn = prog(f, 4, 14, EASE.soft);

  return (
    <AbsoluteFill style={{opacity: bgIn, overflow: 'hidden', background: '#F3F6F3'}}>
      <AbsoluteFill
        style={{
          background: 'radial-gradient(ellipse 75% 50% at 50% 40%, #FFFFFF 0%, #F4F7F4 55%, #E3EAE4 100%)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: FLOOR_Y - 60,
          bottom: 0,
          background: 'linear-gradient(180deg, rgba(210,222,213,0) 0%, rgba(210,222,213,0.55) 10%, rgba(196,210,200,0.9) 100%)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: -20,
          top: FLOOR_Y - 110,
          width: 1120,
          height: 220,
          borderRadius: '50%',
          background: 'radial-gradient(ellipse at center, rgba(255,255,255,0.9), rgba(255,255,255,0) 70%)',
        }}
      />
      {BEATS.map((b, i) => (
        <Word key={i} f={f} b={b} cx={cx} />
      ))}
      {BEATS.map((b, bi) =>
        [...b.items].sort((p, q) => p.z - q.z).map((it) => (
          <Product key={`${bi}-${it.slot}`} f={f} b={b} it={it} cx={cx} idx={b.items.indexOf(it)} />
        ))
      )}
      {Array.from({length: 7}, (_, i) => {
        const x = ((((i * 520 + 180 - cx * 1.35) % 3640) + 3640) % 3640) - 600;
        const y = 300 + ((i * 377) % 1300);
        const r = 30 + (i % 3) * 22;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: x,
              top: y + Math.sin(f / 50 + i) * 20,
              width: r * 2,
              height: r * 2,
              borderRadius: '50%',
              background: 'radial-gradient(circle, rgba(0,132,61,0.07), rgba(0,132,61,0) 70%)',
              filter: 'blur(3px)',
            }}
          />
        );
      })}
      {/* máscara por objeto: o produto da próxima categoria passa rente à câmera e revela o novo set */}
      {[
        {slot: 'belezaHero', a: 90, b: 124, w: 1500},
        {slot: 'higieneApoio', a: 186, b: 220, w: 1100},
      ].map((wp, i) => {
        const src = PRODUCT_IMAGES[wp.slot];
        if (!src || f < wp.a || f > wp.b) return null;
        const p = prog(f, wp.a, wp.b, EASE.inOut);
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: lerp(1150, -wp.w - 150, p),
              top: 960 - wp.w * 0.62,
              width: wp.w,
              height: wp.w * 1.24,
              transform: `rotate(${lerp(-12, 10, p)}deg)`,
              filter: 'blur(7px)',
            }}
          >
            <Img src={staticFile(src)} style={{width: '100%', height: '100%', objectFit: 'contain'}} />
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
