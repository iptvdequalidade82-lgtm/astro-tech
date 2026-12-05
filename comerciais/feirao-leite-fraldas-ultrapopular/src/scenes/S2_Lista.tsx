import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {C, FONT, s, T} from '../config';
import {clamp01, EASE, lerp, pop, prog, settle} from '../lib/motion';
import {Type3D} from '../components/Type3D';
import {Floaters, Product, Rays, RedStage} from '../components/Decor';
import {Check} from '../components/Extra';

/** CENA 02 — "Já podem preparar a lista de compras…" Listinha 3D com ✓ desenhado; fraldas caem ao lado. */
export const S2_Lista: React.FC<{a: number; b: number}> = ({a, b}) => {
  const f = useCurrentFrame();
  const inn = prog(f, a, a + 16);
  const card = settle(f, a + 2, 110);
  const out = prog(f, b - 18, b, EASE.in);
  const c1 = s(T.lista) + 6;
  const c2 = s(T.compras) + 4;
  const drop = pop(f, s(T.compras) - 8, {damping: 10, stiffness: 150, mass: 1});
  const hover = Math.sin(f / 26) * 6;

  const item = (label: string, ck: number, y: number) => (
    <div style={{position: 'absolute', left: 54, right: 40, top: y, height: 92, display: 'flex', alignItems: 'center', gap: 26}}>
      <div style={{width: 64, height: 64, borderRadius: 12, border: `5px solid ${C.maroon}`, background: '#fff', position: 'relative', flexShrink: 0}}>
        <div style={{position: 'absolute', left: 2, top: -16}}>
          <Check f={f} start={ck} size={78} />
        </div>
      </div>
      <span style={{fontFamily: FONT.round, fontWeight: 700, fontSize: 76, color: C.maroon, lineHeight: 1, position: 'relative'}}>
        {label}
        <span style={{position: 'absolute', left: -6, right: -6, top: '54%', height: 7, borderRadius: 4, background: C.red, transformOrigin: '0 50%', transform: `scaleX(${prog(f, ck + 8, ck + 22)})`, opacity: 0.85}} />
      </span>
    </div>
  );

  return (
    <AbsoluteFill style={{opacity: inn, transform: `scale(${lerp(1.18, 1, inn)})`}}>
      <RedStage cy={900} glow={1.1} />
      <Rays f={f} cx={540} cy={980} opacity={0.6} />
      <AbsoluteFill style={{transform: `translateX(${-out * 1250}px) rotateY(${out * 30}deg)`, transformOrigin: '0 50%'}}>
        <Floaters
          f={f}
          start={a + 4}
          items={[
            {x: 90, y: 600, size: 70, kind: 'star', delay: 0, depth: 1},
            {x: 1000, y: 700, size: 52, kind: 'dot', delay: 6, depth: 0.7},
            {x: 80, y: 1450, size: 90, kind: 'cream', delay: 10, depth: 0.9},
            {x: 1010, y: 1500, size: 44, kind: 'ring', delay: 4, depth: 0.6},
          ]}
        />
        <Type3D text="PREPARE A" size={128} face="white" f={f} start={a + 2} stagger={2} style={{top: 128}} rx={8} />
        <Type3D text="LISTINHA!" size={188} face="yellow" f={f} start={s(T.lista) - 8} stagger={2.4} style={{top: 268}} rx={8} />

        {/* listinha em perspectiva */}
        <div style={{position: 'absolute', left: 90, top: 640, width: 640, height: 800, perspective: 1500}}>
          <div style={{position: 'relative', width: '100%', height: '100%', transformStyle: 'preserve-3d', transform: `translateY(${(1 - card) * 900 + hover}px) rotateX(${lerp(62, 10, card)}deg) rotateY(${lerp(-30, 12, card) + Math.sin(f / 40) * 2}deg) rotateZ(${lerp(-14, -4, card)}deg)`}}>
            <div style={{position: 'absolute', inset: 0, borderRadius: 26, background: '#E3CFB6', transform: 'translate3d(14px, 18px, -14px)', boxShadow: '0 40px 60px rgba(40,0,4,0.5)'}} />
            <div style={{position: 'absolute', inset: 0, borderRadius: 26, overflow: 'hidden', background: 'repeating-linear-gradient(180deg, #FFFDF7 0px, #FFFDF7 91px, #F1D3C6 91px, #F1D3C6 94px)', backgroundPositionY: 34}}>
              <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 150, background: 'linear-gradient(180deg,#FF3B3F,#D90F18)', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                <span style={{fontFamily: FONT.display, fontWeight: 800, fontSize: 64, color: '#fff', letterSpacing: 1, marginTop: 14}}>LISTA DE COMPRAS</span>
              </div>
              <div style={{position: 'absolute', left: 30, top: 150, bottom: 0, width: 4, background: 'rgba(224,16,26,0.35)'}} />
              {item('Fraldas', c1, 222)}
              {item('Leite', c2, 360)}
            </div>
            {/* espiral */}
            {[0.15, 0.3, 0.45, 0.6, 0.75, 0.9].map((x) => (
              <div key={x} style={{position: 'absolute', left: `${x * 100}%`, top: -26, width: 20, height: 60, marginLeft: -10, borderRadius: 10, border: '5px solid #D8D8D8', borderBottomColor: '#8C8C8C', transform: 'translateZ(4px)'}} />
            ))}
          </div>
        </div>

        {/* fraldas caem e assentam com mola */}
        <Product src="flow/produto-fralda.png" w={440} h={441} x={810} y={lerp(-200, 1560, clamp01(drop)) + (drop - 1) * -60} rz={(1 - drop) * 25 + 6} ry={-14} sheen={prog(f, c2 + 10, c2 + 50)} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
