import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {s, T} from '../config';
import {clamp01, lerp, pop, prog, settle} from '../lib/motion';
import {Type3D} from '../components/Type3D';
import {Burst, Floaters, Pill, Rays, RedStage} from '../components/Decor';

/** CENA 03 — "…nos dias 7 e 8 de dezembro teremos o grande Feirão do Leite e Fraldas!" */
export const S3_Datas: React.FC<{a: number; b: number}> = ({a, b}) => {
  const f = useCurrentFrame();
  const inn = prog(f, a, a + 18);
  const MOVE = s(T.grande) - 6;
  const mv = settle(f, MOVE, 90);
  const out = prog(f, b - 14, b);
  const REV = s(T.feirao) - 6;
  const dez = pop(f, s(T.dez1) - 4, {damping: 10, stiffness: 190});
  const peek = settle(f, s(T.fraldas) + 4, 80);
  const bob = Math.sin(f / 20) * 8;

  return (
    <AbsoluteFill style={{transform: `translateX(${(1 - inn) * 1080}px) scale(${1 + out * 0.4})`, opacity: 1 - out}}>
      <RedStage cy={780} glow={1.25} />
      <Rays f={f} cx={540} cy={780} opacity={0.85} speed={0.16} />
      <Floaters
        f={f}
        start={a + 6}
        items={[
          {x: 90, y: 260, size: 64, kind: 'star', delay: 0, depth: 1},
          {x: 990, y: 210, size: 80, kind: 'star', delay: 8, depth: 0.8},
          {x: 1010, y: 1000, size: 40, kind: 'dot', delay: 4, depth: 0.6},
          {x: 70, y: 1620, size: 50, kind: 'ring', delay: 12, depth: 0.7},
          {x: 980, y: 1640, size: 70, kind: 'cream', delay: 14, depth: 0.9},
        ]}
      />

      {/* bebê espia pela lateral */}
      <div style={{position: 'absolute', left: lerp(1120, 690, peek), top: 1400, width: 480, height: 457, transform: `rotate(${lerp(-50, -26, peek)}deg) translateY(${bob}px)`, opacity: clamp01(peek * 2)}}>
        <Img src={staticFile('flow/bebe-principal.png')} style={{width: '100%', height: '100%'}} />
      </div>

      {/* datas */}
      <AbsoluteFill style={{transform: `translateY(${mv * 440}px) scale(${lerp(1, 0.7, mv)})`, transformOrigin: '540px 900px'}}>
        <Type3D text="07" size={340} face="yellow" f={f} start={s(T.sete1) - 6} stagger={3} style={{top: 640, left: 30, right: 560}} rx={6} ry={14} />
        <Type3D text="e" size={130} face="white" f={f} start={s(T.oito1) - 12} style={{top: 800}} />
        <Type3D text="08" size={340} face="yellow" f={f} start={s(T.oito1) - 6} stagger={3} style={{top: 640, left: 560, right: 30}} rx={6} ry={-14} />
        <div style={{position: 'absolute', left: 0, right: 0, top: 1070, display: 'flex', justifyContent: 'center'}}>
          <div style={{transform: `scale(${dez}) rotate(${(1 - clamp01(dez)) * 8 - 2}deg)`}}>
            <Pill size={110} tone="yellow">DE DEZEMBRO</Pill>
          </div>
        </div>
      </AbsoluteFill>

      {/* título */}
      <Type3D text="FEIRÃO" size={210} face="yellow" f={f} start={REV} stagger={2.4} style={{top: 210}} rx={10} />
      <Type3D text="DO LEITE E" size={118} face="white" f={f} start={s(T.leite) - 6} stagger={1.8} style={{top: 452}} rx={10} />
      <Type3D text="FRALDAS" size={186} face="yellow" f={f} start={s(T.fraldas) - 6} stagger={2.4} style={{top: 584}} rx={10} />
      <Burst f={f} start={REV + 4} cx={540} cy={420} n={42} seed={11} palette={['#FFD21F', '#FFFFFF', '#FFE45C', '#FF2A2F', '#F0A300']} size={24} life={90} power={1.1} />
      <Burst f={f} start={s(T.sete1) - 2} cx={270} cy={820} n={16} seed={5} palette={['#FFD21F', '#FFFFFF']} size={18} life={50} power={0.7} />
      <Burst f={f} start={s(T.oito1) - 2} cx={810} cy={820} n={16} seed={7} palette={['#FFD21F', '#FFFFFF']} size={18} life={50} power={0.7} />
    </AbsoluteFill>
  );
};
