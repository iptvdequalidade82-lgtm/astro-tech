import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {s, T} from '../config';
import {clamp01, lerp, pop, prog, settle} from '../lib/motion';
import {Type3D} from '../components/Type3D';
import {Pill, RedStage} from '../components/Decor';

/** CENA 03 — "…nos dias 7 e 8 de dezembro teremos o grande Feirão do Leite e Fraldas!" */
export const S3_Datas: React.FC<{a: number; b: number}> = ({a, b}) => {
  const f = useCurrentFrame();
  const inn = prog(f, a, a + 18);
  const MOVE = s(T.grande) - 6;
  const mv = settle(f, MOVE, 90);
  const out = prog(f, b - 16, b);
  const REV = s(T.feirao) - 6;
  const dez = pop(f, s(T.dez1) - 4, {stiffness: 200});

  return (
    <AbsoluteFill style={{transform: `translateX(${(1 - inn) * 1080}px) scale(${1 + out * 0.4})`, opacity: 1 - out}}>
      <RedStage cy={780} glow={1.25} />

      {/* datas */}
      <AbsoluteFill style={{transform: `translateY(${mv * 440}px) scale(${lerp(1, 0.7, mv)})`, transformOrigin: '540px 900px'}}>
        <Type3D text="07" size={340} face="yellow" f={f} start={s(T.sete1) - 6} stagger={3} style={{top: 640, left: 30, right: 560}} rx={6} ry={14} />
        <Type3D text="e" size={130} face="white" f={f} start={s(T.oito1) - 12} style={{top: 800}} />
        <Type3D text="08" size={340} face="yellow" f={f} start={s(T.oito1) - 6} stagger={3} style={{top: 640, left: 560, right: 30}} rx={6} ry={-14} />
        <div style={{position: 'absolute', left: 0, right: 0, top: 1070, display: 'flex', justifyContent: 'center'}}>
          <div style={{opacity: clamp01(dez * 2), transform: `translateY(${(1 - dez) * 40}px) scale(${lerp(0.85, 1, dez)})`}}>
            <Pill size={110} tone="yellow">DE DEZEMBRO</Pill>
          </div>
        </div>
      </AbsoluteFill>

      {/* título */}
      <Type3D text="FEIRÃO" size={210} face="yellow" f={f} start={REV} stagger={2.4} style={{top: 210}} rx={10} />
      <Type3D text="DO LEITE E" size={118} face="white" f={f} start={s(T.leite) - 6} stagger={1.8} style={{top: 452}} rx={10} />
      <Type3D text="FRALDAS" size={186} face="yellow" f={f} start={s(T.fraldas) - 6} stagger={2.4} style={{top: 584}} rx={10} />
    </AbsoluteFill>
  );
};
