import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {s, T} from '../config';
import {clamp01, EASE, lerp, pop, prog, settle} from '../lib/motion';
import {Type3D} from '../components/Type3D';
import {Product, RedStage} from '../components/Decor';
import {Podium} from '../components/Extra';
import {PROD} from '../produtos';

/** CENA 05 — "…com preços imperdíveis para você economizar de verdade!" Pódio, etiquetas sem preço. */
export const S5_Economia: React.FC<{a: number; b: number}> = ({a, b}) => {
  const f = useCurrentFrame();
  const m = settle(f, a, 140); // match-cut: fraldas vêm da tela cheia
  const pod = settle(f, a + 4, 110);
  const r = pop(f, a + 12, {damping: 11, stiffness: 140});
  const ECO = s(T.economizar) - 6;
  const out = prog(f, b - 16, b, EASE.in);

  return (
    <AbsoluteFill style={{transform: `translateY(${-out * 1920}px)`}}>
      <RedStage cy={1100} glow={1.2} warm={0.2} />

      <Type3D text="PREÇOS" size={170} face="white" f={f} start={Math.max(a + 2, s(T.precos) - 8)} stagger={2} style={{top: 150}} rx={8} exit={ECO - 16} />
      <Type3D text="IMPERDÍVEIS!" size={124} face="yellow" f={f} start={s(T.imperdiveis) - 8} stagger={1.8} style={{top: 338}} rx={8} exit={ECO - 12} />
      <Type3D text="PRA" size={150} face="white" f={f} start={ECO} stagger={2} style={{top: 150}} rx={8} />
      <Type3D text="ECONOMIZAR!" size={134} face="yellow" f={f} start={ECO + 6} stagger={1.8} style={{top: 320}} rx={8} />

      {/* o conjunto cresce depois do match-cut para ocupar o centro da tela */}
      <div style={{position: 'absolute', inset: 0, transform: `scale(${lerp(1, 1.14, m)})`, transformOrigin: '540px 1420px'}}>
      <Podium cx={540} top={1350} w={800} h={150} p={pod} />
      {/* pirâmide com o mix da linha infantil (fotos do cliente) */}
      {/* fundo: fraldas (vem da tela cheia — match-cut) e leite */}
      <Product src={PROD.fralda.src} w={lerp(1500, 400, m)} h={lerp(1505, 401, m)} x={lerp(560, 330, m)} y={lerp(2000, 1395, m)} blur={(1 - m) * 10} sheen={prog(f, a + 30, a + 80)} />
      <Product src={PROD.leite.src} w={300} h={408} x={760} y={lerp(-120, 1395, clamp01(r))} rz={(1 - r) * 8} sheen={prog(f, a + 40, a + 90)} />
      {/* frente: lenços, sabonete, colônia, pomada */}
      {[
        {p: PROD.lencos, w: 330, x: 265, d: 18},
        {p: PROD.sabonete, h: 350, x: 470, d: 24},
        {p: PROD.colonia, h: 330, x: 630, d: 30},
        {p: PROD.pomada, w: 330, x: 830, d: 36},
      ].map(({p, w, h, x, d}, i) => {
        const e = pop(f, a + d, {damping: 11, stiffness: 150});
        const W = w ?? ((h as number) * p.w) / p.h;
        const H = h ?? ((w as number) * p.h) / p.w;
        return <Product key={p.src} src={p.src} w={W} h={H} x={x} y={lerp(1900, 1478, clamp01(e))} sheen={prog(f, a + 60 + i * 8, a + 110 + i * 8)} opacity={clamp01(e * 3)} />;
      })}
      </div>
    </AbsoluteFill>
  );
};
