import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {C, s, shadowFor, T, TYPE} from '../config';
import {clamp01, EASE, lerp, pop, prog} from '../lib/motion';
import {Type3D} from '../components/Type3D';
import {Burst, RedStage} from '../components/Decor';

/**
 * CENA 06 — "Venha ser Ultra Popular você também, vem!"
 * Tipografia cinética no ritmo da fala; no "VEM!" as linhas saem e a palavra bate gigante com confete.
 * Saída: o "VEM!" atravessa a câmera (zoom-through) para a assinatura.
 */
export const S6_VenhaSer: React.FC<{a: number; out: number}> = ({a, out}) => {
  const f = useCurrentFrame();
  const inn = prog(f, a + 2, a + 12, EASE.out);
  const vemAt = s(T.vem) - 4;
  const linesOut = vemAt - 10;
  const vem = pop(f, vemAt, {stiffness: 280, mass: 0.8});
  const hit = f >= vemAt + 5 ? Math.exp(-(f - vemAt - 5) / 5) : 0;
  const shake = Math.sin((f - vemAt) * 2.3) * 14 * hit;
  const thr = prog(f, out, out + 14, EASE.in);
  const drift = prog(f, a, linesOut, (x) => x);

  return (
    <AbsoluteFill style={{opacity: inn, transform: `scale(${lerp(1.12, 1, inn)})`}}>
      <RedStage cy={820} glow={1.3} />
      <AbsoluteFill style={{transform: `translate(${shake}px, ${shake * 0.6}px) scale(${1 + drift * 0.04})`}}>
        <Type3D text="VENHA SER" size={140} face="white" f={f} start={s(T.venha2) - 6} stagger={1.6} exit={linesOut} style={{top: 360}} />
        <Type3D text="ULTRA" size={240} face="yellow" f={f} start={s(T.ultra2) - 6} exit={linesOut + 2} style={{top: 530}} />
        <Type3D text="POPULAR" size={240} face="yellow" f={f} start={s(T.popular2) - 4} exit={linesOut + 4} style={{top: 770}} />
        <Type3D text="VOCÊ TAMBÉM," size={130} face="white" f={f} start={s(T.voce) - 4} stagger={1.6} exit={linesOut + 6} style={{top: 1120}} />

        <Burst f={f} start={vemAt + 2} cx={540} cy={860} n={46} seed={11} palette={[C.yellow, '#FFFFFF', C.yellowHot, '#FF5A5A']} size={30} life={80} power={1.1} />
        <div style={{position: 'absolute', left: 0, right: 0, top: 610, display: 'flex', justifyContent: 'center', visibility: f < vemAt ? 'hidden' : 'visible'}}>
          <div
            style={{
              ...TYPE.head,
              fontSize: 440,
              lineHeight: 1,
              color: C.yellow,
              textShadow: shadowFor(440),
              opacity: clamp01(vem * 3) * (1 - prog(f, out + 6, out + 14)),
              transform: `scale(${lerp(2.2, 1, vem) * lerp(1, 9, thr)}) rotate(-4deg)`,
              transformOrigin: '50% 55%',
            }}
          >
            VEM!
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
