import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {s, T} from '../config';
import {clamp01, EASE, lerp, pop, prog} from '../lib/motion';
import {Type3D} from '../components/Type3D';
import {Pill, RedStage} from '../components/Decor';
import {DeskCalendar} from '../components/Extra';

/** CENA 06 — "Já salve essa data: 7 e 8 de dezembro!" Calendários 3D viram as folhas até 07 e 08. */
export const S6_Calendario: React.FC<{a: number; b: number}> = ({a, b}) => {
  const f = useCurrentFrame();
  const inn = prog(f, a, a + 16);
  const L7 = s(T.sete2) - 2;
  const L8 = s(T.oito2) - 2;
  const out = prog(f, b - 22, b, EASE.in);

  return (
    <AbsoluteFill style={{transform: `translateY(${(1 - inn) * 1920}px)`}}>
      <RedStage cy={1000} glow={1.3} />
      <AbsoluteFill style={{opacity: 1 - out, transform: `translateY(${-out * 300}px) scale(${1 - out * 0.15})`}}>
        <Type3D text="JÁ SALVE" size={150} face="white" f={f} start={Math.max(a + 4, s(T.salve) - 6)} stagger={2.2} style={{top: 140}} rx={8} />
        <Type3D text="ESSA DATA!" size={156} face="yellow" f={f} start={s(T.data) - 10} stagger={2.2} style={{top: 304}} rx={8} />

        <div style={{position: 'absolute', left: 60, top: 600}}>
          <DeskCalendar f={f} enter={a + 6} flipFrom={a + 26} land={L7} target={7} w={450} h={600} />
        </div>
        <div style={{position: 'absolute', left: 570, top: 600}}>
          <DeskCalendar f={f} enter={a + 14} flipFrom={a + 34} land={L8} target={8} w={450} h={600} />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
