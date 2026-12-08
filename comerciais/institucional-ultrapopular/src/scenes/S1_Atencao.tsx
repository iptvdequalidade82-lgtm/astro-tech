import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {C, s, shadowFor, T, TYPE} from '../config';
import {clamp01, EASE, lerp, pop, prog} from '../lib/motion';
import {Type3D} from '../components/Type3D';
import {Pill, RedStage} from '../components/Decor';
import {Fita, PinIcon} from '../components/Extra';

/**
 * CENA 01 — "Atenção, moradores de Uruana!"
 * Duas fitas de sinalização cruzam a tela já no 1º frame (gancho visual sem som);
 * "ATENÇÃO!" bate no centro com tranco curto; "moradores de" + selo URUANA.
 * Saída: chicote para a esquerda (whip) a partir de `out`.
 */
export const S1_Atencao: React.FC<{out: number}> = ({out}) => {
  const f = useCurrentFrame();
  const slam = s(T.atencao) - 3;
  const sl = pop(f, slam, {stiffness: 260, mass: 0.8});
  const hit = f >= slam + 6 ? Math.exp(-(f - slam - 6) / 5) : 0;
  const shake = Math.sin((f - slam) * 2.1) * 16 * hit;
  const uru = pop(f, s(T.uruana) - 4, {stiffness: 200});

  // whip
  const w = prog(f, out, out + 12, EASE.in);
  const blur = Math.sin(w * Math.PI) * 18;

  return (
    <AbsoluteFill style={{overflow: 'hidden', transform: `translateX(${-w * 1080}px)`, filter: blur > 0.5 ? `blur(${blur}px)` : undefined}}>
      <RedStage cy={760} glow={1.25} />
      <AbsoluteFill style={{transform: `translate(${shake}px, ${shake * 0.5}px)`}}>
        <Fita f={f} top={170} rot={-7} dir={1} enter={prog(f, 0, 16, EASE.out)} />
        <Fita f={f} top={1430} rot={6} dir={-1} enter={prog(f, 3, 19, EASE.out)} />

        {/* ATENÇÃO! — bate e assenta */}
        <div style={{position: 'absolute', left: 0, right: 0, top: 520, display: 'flex', justifyContent: 'center'}}>
          <div
            style={{
              ...TYPE.head,
              fontSize: 228,
              lineHeight: 1,
              color: C.yellow,
              letterSpacing: 2,
              textShadow: shadowFor(228),
              opacity: clamp01(sl * 3),
              transform: `scale(${lerp(1.9, 1, sl)})`,
              visibility: f < slam ? 'hidden' : 'visible',
            }}
          >
            ATENÇÃO!
          </div>
        </div>

        <Type3D text="MORADORES DE" size={112} face="white" f={f} start={s(T.moradores) - 4} stagger={2} style={{top: 860}} />
        <div style={{position: 'absolute', left: 0, right: 0, top: 1050, display: 'flex', justifyContent: 'center'}}>
          <div style={{opacity: clamp01(uru * 2), transform: `translateY(${(1 - uru) * 40}px) scale(${lerp(0.8, 1, uru)}) rotate(-2deg)`}}>
            <Pill size={150} tone="yellow" style={{gap: 30}}>
              <PinIcon w={84} fill={C.red} dot="#fff" />
              URUANA!
            </Pill>
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
