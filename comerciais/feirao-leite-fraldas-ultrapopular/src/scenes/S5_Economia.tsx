import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {s, T} from '../config';
import {clamp01, EASE, lerp, pop, prog, settle} from '../lib/motion';
import {Type3D} from '../components/Type3D';
import {Burst, Floaters, Product, Rays, RedStage} from '../components/Decor';
import {HangTag, Podium} from '../components/Extra';
import {PROD} from '../produtos';

/** CENA 05 — "…com preços imperdíveis para você economizar de verdade!" Pódio, etiquetas sem preço. */
export const S5_Economia: React.FC<{a: number; b: number}> = ({a, b}) => {
  const f = useCurrentFrame();
  const m = settle(f, a, 140); // match-cut: fraldas vêm da tela cheia
  const pod = settle(f, a + 4, 110);
  const r = pop(f, a + 12, {damping: 11, stiffness: 140});
  const ECO = s(T.economizar) - 6;
  const out = prog(f, b - 16, b, EASE.in);
  const t = (f - a) / 60;

  return (
    <AbsoluteFill style={{transform: `translateY(${-out * 1920}px)`}}>
      <RedStage cy={1100} glow={1.2} warm={0.2} />
      <Rays f={f} cx={540} cy={1200} opacity={0.7} speed={0.14} />
      <Floaters
        f={f}
        start={a + 10}
        items={[
          {x: 540, y: 600, size: 56, kind: 'star', delay: 0, depth: 1},
          {x: 70, y: 1000, size: 40, kind: 'dot', delay: 8, depth: 0.6},
          {x: 1010, y: 1040, size: 60, kind: 'cream', delay: 4, depth: 0.8},
        ]}
      />
      <HangTag f={f} start={a + 14} x={170} len={640} tone="yellow" tilt={-4} seed={0.5} />
      <HangTag f={f} start={a + 22} x={915} len={700} tone="white" tilt={4} seed={2.1} />

      <Type3D text="PREÇOS" size={170} face="white" f={f} start={Math.max(a + 2, s(T.precos) - 8)} stagger={2} style={{top: 150}} rx={8} exit={ECO - 16} />
      <Type3D text="IMPERDÍVEIS!" size={124} face="yellow" f={f} start={s(T.imperdiveis) - 8} stagger={1.8} style={{top: 338}} rx={8} exit={ECO - 12} />
      <Type3D text="PRA" size={150} face="white" f={f} start={ECO} stagger={2} style={{top: 150}} rx={8} />
      <Type3D text="ECONOMIZAR!" size={134} face="yellow" f={f} start={ECO + 6} stagger={1.8} style={{top: 320}} rx={8} />
      <Burst f={f} start={ECO + 14} cx={540} cy={420} n={30} seed={21} palette={['#FFD21F', '#FFFFFF', '#FFE45C', '#F0A300']} size={22} life={80} />

      <Podium cx={540} top={1350} w={900} h={150} p={pod} />
      {/* pirâmide com o mix da linha infantil (fotos do cliente) */}
      {/* fundo: fraldas (vem da tela cheia — match-cut) e leite */}
      <Product src={PROD.fralda.src} w={lerp(1500, 400, m)} h={lerp(1505, 401, m)} x={lerp(560, 330, m)} y={lerp(2000, 1395, m) + Math.sin(t * 1.6 + 1) * 3} ry={lerp(0, 16, m) + Math.sin(t + 1) * 5} blur={(1 - m) * 10} sheen={prog(f, a + 30, a + 80)} />
      <Product src={PROD.leite.src} w={300} h={408} x={760} y={lerp(-120, 1395, clamp01(r)) + Math.sin(t * 1.6) * 3} ry={-12 + Math.sin(t) * 5} rz={(1 - r) * 14} sheen={prog(f, a + 40, a + 90)} />
      {/* frente: lenços, sabonete, colônia, pomada */}
      {[
        {p: PROD.lencos, w: 330, x: 245, d: 18},
        {p: PROD.sabonete, h: 350, x: 470, d: 24},
        {p: PROD.colonia, h: 330, x: 630, d: 30},
        {p: PROD.pomada, w: 330, x: 850, d: 36},
      ].map(({p, w, h, x, d}, i) => {
        const e = pop(f, a + d, {damping: 11, stiffness: 150});
        const W = w ?? ((h as number) * p.w) / p.h;
        const H = h ?? ((w as number) * p.h) / p.w;
        return <Product key={p.src} src={p.src} w={W} h={H} x={x} y={lerp(1900, 1478, clamp01(e)) + (e - 1) * -40 + Math.sin(t * 1.2 + i) * 2} ry={((x - 540) / 540) * -14 + Math.sin(t * 0.8 + i) * 4} sheen={prog(f, a + 60 + i * 8, a + 110 + i * 8)} opacity={clamp01(e * 3)} />;
      })}
    </AbsoluteFill>
  );
};
