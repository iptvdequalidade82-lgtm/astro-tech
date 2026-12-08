import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {C, s, T} from '../config';
import {clamp01, EASE, lerp, pop, prog} from '../lib/motion';
import {Type3D} from '../components/Type3D';
import {Pill} from '../components/Decor';
import {YellowStage} from '../components/Extra';
import {IMG} from '../produtos';

/**
 * CENA 04 — "E, se precisar, entregamos no conforto da sua casa."
 * Cortina diagonal amarela. A moto de entrega chega freando (inclina e acomoda), sai acelerando;
 * a câmera acompanha pela rua e chega na casa. Sem giro falso de roda: o movimento vem do corpo, das faixas e do rastro.
 */
const ROAD = 1330;
const MW = 800;
const MH = (MW * IMG.moto.h) / IMG.moto.w;
const HW = 860;
const HH = (HW * IMG.casa.h) / IMG.casa.w;

export const S4_Entrega: React.FC<{a: number}> = ({a}) => {
  const f = useCurrentFrame();
  const wipe = prog(f, a, a + 16, EASE.inOut);
  const X = lerp(1500, -20, wipe);

  const tIn0 = s(T.entregamos) - 22;
  const arrive = prog(f, tIn0, tIn0 + 34, EASE.out);
  const tOut0 = s(T.conforto) - 16;
  const leave = prog(f, tOut0, tOut0 + 22, EASE.in);
  const mx = lerp(-760, 540, arrive) + leave * 1300;
  const sinceStop = f - (tIn0 + 30);
  const rock = sinceStop > 0 ? 3 * Math.exp(-sinceStop / 9) * Math.sin(sinceStop * 0.45) : 0;
  const tilt = -2.5 * Math.sin(arrive * Math.PI) * (1 - arrive) + rock - leave * 4;
  const idle = Math.sin(f * 1.6) * 1.2;
  const speed = Math.max(1 - arrive, leave) * (arrive > 0 ? 1 : 0);

  const pan = prog(f, s(T.conforto) - 6, s(T.conforto) + 20, EASE.out);
  const hx = lerp(1560, 540, pan);
  const dashOff = -pan * 1080 - arrive * 0;

  const txt1Exit = s(T.conforto) - 14;
  const casa = pop(f, s(T.casa) - 10, {stiffness: 190});

  return (
    <AbsoluteFill style={{clipPath: `polygon(${X}px 0, 1100px 0, 1100px 1920px, ${X - 420}px 1920px)`}}>
      <YellowStage cy={900} />
      {/* rua */}
      <div style={{position: 'absolute', left: 0, right: 0, top: ROAD, height: 190, background: `linear-gradient(180deg, ${C.redDeep}, ${C.redNight})`, boxShadow: '0 -10px 30px rgba(120,40,0,0.25)'}}>
        <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 10, background: C.red}} />
        {Array.from({length: 8}).map((_, i) => {
          const x = ((i * 300 + dashOff) % 2400 + 2400) % 2400 - 300;
          return <div key={i} style={{position: 'absolute', left: x, top: 92, width: 150, height: 14, borderRadius: 7, background: 'rgba(255,255,255,0.85)'}} />;
        })}
      </div>

      {/* casa (chega com a câmera) */}
      {pan > 0 && (
        <div style={{position: 'absolute', left: hx - HW / 2, top: ROAD + 46 - HH, width: HW, height: HH}}>
          <div style={{position: 'absolute', left: -120, right: -120, top: -260, bottom: -40, background: 'radial-gradient(ellipse at 50% 60%, rgba(255,255,255,0.65) 0%, rgba(255,255,255,0) 62%)'}} />
          <Img src={staticFile('img/casa.png')} style={{position: 'relative', width: '100%', height: '100%', filter: 'drop-shadow(0 18px 18px rgba(90,30,0,0.35))'}} />
        </div>
      )}

      {/* rastro de velocidade */}
      {speed > 0.05 && leave < 0.9 &&
        [0, 1, 2, 3].map((i) => (
          <div key={i} style={{position: 'absolute', left: mx - MW / 2 - 260 - i * 40, top: ROAD - MH * (0.25 + i * 0.17), width: 240 + i * 50, height: 10, borderRadius: 5, background: 'rgba(255,255,255,0.9)', opacity: speed * 0.85}} />
        ))}

      {/* moto */}
      <div style={{position: 'absolute', left: mx - MW / 2, top: ROAD + 40 - MH + idle, width: MW, height: MH, transform: `rotate(${tilt}deg)`, transformOrigin: '72% 100%', filter: speed > 0.15 ? `blur(${speed * 3}px)` : undefined}}>
        <div style={{position: 'absolute', left: '8%', right: '6%', bottom: -14, height: 34, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(40,0,4,0.55), rgba(40,0,4,0) 70%)', filter: 'blur(4px)'}} />
        <Img src={staticFile('img/moto.png')} style={{position: 'relative', width: '100%', height: '100%'}} />
      </div>

      {/* textos */}
      <Type3D text="SE PRECISAR," size={100} face="red" shadow="#B8860B" f={f} start={s(T.precisar) - 10} stagger={1.6} exit={txt1Exit} style={{top: 250}} />
      <Type3D text="ENTREGAMOS" size={150} face="red" shadow="#B8860B" f={f} start={s(T.entregamos) - 6} stagger={1.6} exit={txt1Exit + 2} style={{top: 380}} />
      <Type3D text="NO CONFORTO" size={150} face="red" shadow="#B8860B" f={f} start={s(T.conforto) - 1} stagger={1.8} style={{top: 300}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 500, display: 'flex', justifyContent: 'center'}}>
        <div style={{opacity: clamp01(casa * 2.5), transform: `translateY(${(1 - casa) * 40}px) scale(${lerp(0.8, 1, casa)}) rotate(-2deg)`}}>
          <Pill size={130} tone="red">DA SUA CASA</Pill>
        </div>
      </div>
    </AbsoluteFill>
  );
};
