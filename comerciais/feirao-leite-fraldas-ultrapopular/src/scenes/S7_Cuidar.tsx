import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {s, T} from '../config';
import {clamp01, lerp, prog, settle} from '../lib/motion';
import {Type3D} from '../components/Type3D';
import {Floaters, Product, Rays, RedStage} from '../components/Decor';

/** CENA 07 — "Não fique de fora! … cuidar de quem você mais ama, gastando muito menos!" Ritmo calmo, luz quente. */
export const S7_Cuidar: React.FC<{a: number; b: number}> = ({a, b}) => {
  const f = useCurrentFrame();
  const inn = prog(f, a, a + 24);
  const baby = settle(f, a + 4, 70);
  const ted = settle(f, s(T.vemAi) - 10, 80);
  const prods = settle(f, s(T.oportunidade) - 6, 70);
  const out = prog(f, b - 16, b);
  const push = 1 + prog(f, a, b, (x) => x) * 0.06;
  const CU = s(T.cuidar) - 6;
  const BW = 880;
  const BH = (BW * 1592) / 1349;

  return (
    <AbsoluteFill style={{opacity: inn * (1 - out)}}>
      <RedStage cy={1050} glow={1.5} warm={1} />
      <Rays f={f} cx={540} cy={1050} opacity={0.4} speed={0.06} color="rgba(255,230,150,0.2)" />
      <div style={{position: 'absolute', left: 540 - 620, top: 1050 - 620, width: 1240, height: 1240, borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,214,120,0.55) 0%, rgba(255,170,60,0.18) 45%, rgba(255,150,0,0) 70%)'}} />
      <Floaters
        f={f}
        start={a + 10}
        drift={0.6}
        items={[
          {x: 90, y: 620, size: 60, kind: 'cream', delay: 0, depth: 1},
          {x: 990, y: 600, size: 70, kind: 'star', delay: 10, depth: 0.8},
          {x: 1000, y: 880, size: 36, kind: 'dot', delay: 20, depth: 0.5},
          {x: 70, y: 900, size: 40, kind: 'ring', delay: 26, depth: 0.6},
        ]}
      />
      <AbsoluteFill style={{transform: `scale(${push})`, transformOrigin: '540px 1250px'}}>
        {/* produtos suaves ao fundo */}
        <Product src="flow/produto-leite.png" w={250} h={340} x={lerp(60, 200, prods)} y={1130} ry={14} opacity={clamp01(prods * 1.5) * 0.95} blur={1.2} />
        <Product src="flow/produto-fralda.png" w={330} h={331} x={lerp(1020, 870, prods)} y={1130} ry={-14} opacity={clamp01(prods * 1.5) * 0.95} blur={1.2} />
        {/* bebê */}
        <div style={{position: 'absolute', left: 540 - BW / 2 + 20, top: 1590 - BH, width: BW, height: BH, opacity: clamp01(baby * 2), transform: `translateY(${(1 - baby) * 120}px) scale(${lerp(0.92, 1, baby)})`, transformOrigin: '50% 100%'}}>
          <div style={{position: 'absolute', left: '8%', right: '8%', bottom: -14, height: 60, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(60,0,6,0.55), rgba(60,0,6,0) 70%)', filter: 'blur(6px)'}} />
          <Img src={staticFile('flow/bebe-final-b.png')} style={{width: '100%', height: '100%'}} />
        </div>
        {/* ursinho */}
        <div style={{position: 'absolute', left: lerp(-420, -10, ted), top: 1590 - 400, width: 347, height: 400, transform: `rotate(${lerp(-20, -6, ted)}deg)`, transformOrigin: '50% 100%'}}>
          <Img src={staticFile('flow/ursinho.png')} style={{width: '100%', height: '100%', filter: 'drop-shadow(0 16px 18px rgba(60,0,6,0.4))'}} />
        </div>
      </AbsoluteFill>

      <Type3D text="NÃO FIQUE" size={150} face="white" f={f} start={Math.max(a + 6, s(T.naoFique) - 6)} stagger={2.2} style={{top: 130}} rx={8} exit={CU - 22} />
      <Type3D text="DE FORA!" size={180} face="yellow" f={f} start={s(T.naoFique) + 10} stagger={2.4} style={{top: 290}} rx={8} exit={CU - 18} />
      <Type3D text="CUIDAR DE QUEM" size={108} face="white" f={f} start={CU} stagger={1.6} style={{top: 150}} rx={8} />
      <Type3D text="VOCÊ AMA!" size={170} face="yellow" f={f} start={s(T.mais) - 30} stagger={2.4} style={{top: 280}} rx={8} />
    </AbsoluteFill>
  );
};
