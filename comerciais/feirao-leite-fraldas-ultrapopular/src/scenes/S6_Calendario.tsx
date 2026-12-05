import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {s, T} from '../config';
import {clamp01, EASE, lerp, pop, prog} from '../lib/motion';
import {Type3D} from '../components/Type3D';
import {Burst, Floaters, Pill, Rays, RedStage} from '../components/Decor';
import {DeskCalendar} from '../components/Extra';

/** CENA 06 — "Já salve essa data: 7 e 8 de dezembro!" Calendários 3D viram as folhas até 07 e 08. */
export const S6_Calendario: React.FC<{a: number; b: number}> = ({a, b}) => {
  const f = useCurrentFrame();
  const inn = prog(f, a, a + 16);
  const L7 = s(T.sete2) - 2;
  const L8 = s(T.oito2) - 2;
  const dz = pop(f, s(T.dez2) - 4, {damping: 10, stiffness: 190});
  const out = prog(f, b - 22, b, EASE.in);

  return (
    <AbsoluteFill style={{transform: `translateY(${(1 - inn) * 1920}px)`}}>
      <RedStage cy={1000} glow={1.3} />
      <Rays f={f} cx={540} cy={1000} opacity={0.8} speed={0.12} />
      <Floaters
        f={f}
        start={a + 6}
        items={[
          {x: 80, y: 560, size: 60, kind: 'star', delay: 0, depth: 1},
          {x: 1000, y: 540, size: 46, kind: 'dot', delay: 6, depth: 0.7},
          {x: 980, y: 1500, size: 80, kind: 'star', delay: 10, depth: 0.9},
          {x: 90, y: 1480, size: 50, kind: 'ring', delay: 4, depth: 0.6},
        ]}
      />
      <AbsoluteFill style={{opacity: 1 - out, transform: `translateY(${-out * 300}px) scale(${1 - out * 0.15})`}}>
        <Type3D text="JÁ SALVE" size={150} face="white" f={f} start={Math.max(a + 4, s(T.salve) - 6)} stagger={2.2} style={{top: 140}} rx={8} />
        <Type3D text="ESSA DATA!" size={156} face="yellow" f={f} start={s(T.data) - 10} stagger={2.2} style={{top: 304}} rx={8} />

        <div style={{position: 'absolute', left: 60, top: 600}}>
          <DeskCalendar f={f} enter={a + 6} flipFrom={a + 26} land={L7} target={7} w={450} h={600} />
        </div>
        <div style={{position: 'absolute', left: 570, top: 600}}>
          <DeskCalendar f={f} enter={a + 14} flipFrom={a + 34} land={L8} target={8} w={450} h={600} />
        </div>
        <div style={{position: 'absolute', left: 0, right: 0, top: 1290, display: 'flex', justifyContent: 'center'}}>
          <div style={{transform: `scale(${dz}) rotate(${(1 - clamp01(dz)) * 10 - 2}deg)`}}>
            <Pill size={120} tone="yellow">7 E 8 DE DEZEMBRO</Pill>
          </div>
        </div>
        <Burst f={f} start={L7} cx={285} cy={950} n={18} seed={31} palette={['#FFD21F', '#FFFFFF', '#FF2A2F']} size={18} life={60} power={0.8} />
        <Burst f={f} start={L8} cx={795} cy={950} n={18} seed={37} palette={['#FFD21F', '#FFFFFF', '#FF2A2F']} size={18} life={60} power={0.8} />
      </AbsoluteFill>
      <div style={{position: 'absolute', inset: 0, background: `rgba(255,214,120,${lerp(0, 0.0, out)})`}} />
    </AbsoluteFill>
  );
};
