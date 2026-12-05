import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {s, T} from '../config';
import {clamp01, EASE, lerp, pop, prog, settle} from '../lib/motion';
import {Type3D} from '../components/Type3D';
import {Floaters, Pill, Product, Rays, RedStage} from '../components/Decor';
import {SealDias} from '../components/Extra';

/** CENA 04 — "Serão dois dias com ofertas especiais em produtos da linha infantil…" */
export const S4_Produtos: React.FC<{a: number; b: number}> = ({a, b}) => {
  const f = useCurrentFrame();
  const inn = prog(f, a, a + 16);
  const pa = pop(f, a + 2, {damping: 13, stiffness: 110, mass: 1});
  const pb = settle(f, a + 20, 100);
  const orbit = (f - a) / 60;
  const pass = prog(f, b - 18, b, EASE.in); // fraldas passam na frente da câmera
  const inf = pop(f, s(T.infantil) - 4, {damping: 11, stiffness: 200});

  return (
    <AbsoluteFill style={{transform: `scale(${lerp(1.35, 1, inn)})`, opacity: inn}}>
      <RedStage cy={1000} glow={1.2} warm={0.3} />
      <Rays f={f} cx={540} cy={1050} opacity={0.6} speed={0.1} />
      <Floaters
        f={f}
        start={a + 8}
        items={[
          {x: 980, y: 640, size: 60, kind: 'star', delay: 0, depth: 1},
          {x: 70, y: 1500, size: 44, kind: 'dot', delay: 6, depth: 0.6},
          {x: 1000, y: 1470, size: 80, kind: 'cream', delay: 10, depth: 0.9},
        ]}
      />
      <div style={{opacity: 1 - pass}}>
        <Type3D text="OFERTAS" size={196} face="yellow" f={f} start={s(T.ofertas) - 8} stagger={2.4} style={{top: 150}} rx={8} />
        <Type3D text="ESPECIAIS!" size={146} face="white" f={f} start={s(T.ofertas) + 6} stagger={2.2} style={{top: 352}} rx={8} />
      </div>

      {/* leite surge por trás */}
      <Product src="flow/produto-leite.png" w={470} h={640} x={lerp(720, 790, pb) + Math.sin(orbit * 0.8) * 10} y={lerp(2000, 1440, pb)} ry={-10 + Math.sin(orbit * 0.9 + 1) * 9} sheen={prog(f, a + 50, a + 100)} opacity={clamp01(pb * 2) * (1 - pass)} />
      {/* fraldas entram pela lateral com giro */}
      <Product
        src="flow/produto-fralda.png"
        w={lerp(650, 1500, pass)}
        h={lerp(652, 1505, pass)}
        x={lerp(lerp(-420, 330, clamp01(pa)) + (pa - 1) * -60, 560, pass)}
        y={lerp(1470, 2000, pass)}
        ry={lerp(lerp(75, 12, clamp01(pa)) + Math.sin(orbit * 0.9) * 10, 0, pass)}
        rz={(1 - clamp01(pa)) * -12}
        sheen={prog(f, a + 30, a + 80)}
        blur={pass * 10}
      />

      <div style={{position: 'absolute', left: 90, top: 540, opacity: 1 - pass}}>
        <SealDias f={f} start={s(T.dois) - 4} size={250} />
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1478, display: 'flex', justifyContent: 'center', opacity: 1 - pass}}>
        <div style={{transform: `scale(${inf}) rotate(${(1 - clamp01(inf)) * -10 + 2}deg)`}}>
          <Pill size={68} tone="white">PRODUTOS DA LINHA INFANTIL</Pill>
        </div>
      </div>
    </AbsoluteFill>
  );
};
