import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {s, T} from '../config';
import {clamp01, EASE, lerp, pop, prog} from '../lib/motion';
import {Type3D} from '../components/Type3D';
import {Floaters, Pill, Product, Rays, RedStage} from '../components/Decor';
import {SealDias} from '../components/Extra';
import {MIX} from '../produtos';

/**
 * CENA 04 — "Serão dois dias com ofertas especiais em produtos da linha infantil…"
 * Vitrine: a câmera corre pela prateleira mostrando o mix da linha infantil (fotos enviadas pelo cliente).
 * No fim, um pacote de fraldas passa na frente da câmera e revela a cena seguinte.
 */
const SHELF_Y = 1450;
const GAP = 80;

export const S4_Produtos: React.FC<{a: number; b: number}> = ({a, b}) => {
  const f = useCurrentFrame();
  const inn = prog(f, a, a + 16);
  const pass = prog(f, b - 20, b, EASE.in);
  const inf = pop(f, s(T.infantil) - 4, {damping: 11, stiffness: 200});

  // posições na prateleira (mundo)
  let x = 0;
  const items = MIX.map((p) => {
    const w = p.w;
    const cx = x + w / 2;
    x += w + GAP;
    return {...p, cx};
  });
  const total = x - GAP;
  const pan = prog(f, a + 4, b - 10, EASE.inOut);
  const off = lerp(150, 930 - total, pan); // primeiro produto à esquerda → último à direita

  return (
    <AbsoluteFill style={{transform: `scale(${lerp(1.3, 1, inn)})`, opacity: inn}}>
      <RedStage cy={1050} glow={1.2} warm={0.3} />
      <Rays f={f} cx={540} cy={1100} opacity={0.6} speed={0.1} />
      <Floaters
        f={f}
        start={a + 8}
        items={[
          {x: 980, y: 640, size: 90, kind: 'star', delay: 0, depth: 1},
          {x: 90, y: 860, size: 70, kind: 'cream', delay: 6, depth: 0.7},
          {x: 1000, y: 1000, size: 60, kind: 'dot', delay: 10, depth: 0.9},
        ]}
      />
      <div style={{opacity: 1 - pass}}>
        <Type3D text="OFERTAS" size={196} face="yellow" f={f} start={s(T.ofertas) - 8} stagger={2.4} style={{top: 150}} />
        <Type3D text="ESPECIAIS!" size={146} face="white" f={f} start={s(T.ofertas) + 6} stagger={2.2} style={{top: 352}} />
      </div>

      {/* prateleira */}
      <div style={{position: 'absolute', left: -40, right: -40, top: SHELF_Y - 6, height: 26, background: 'linear-gradient(180deg,#FFFFFF 0%,#F3E4D6 100%)', boxShadow: '0 4px 0 #B30A14, 0 22px 30px rgba(40,0,4,0.45)', opacity: 1 - pass}} />

      {/* produtos (com leve giro conforme passam pela câmera) */}
      <div style={{opacity: 1 - pass * 0.6}}>
        {items.map((p, i) => {
          const sx = p.cx + off;
          const ent = pop(f, a + 6 + i * 5, {damping: 13, stiffness: 140});
          const ry = ((sx - 540) / 540) * -16;
          return <Product key={p.src} src={p.src} w={p.w} h={p.h} x={sx} y={SHELF_Y + 4 + (1 - clamp01(ent)) * 120} ry={ry} sheen={prog(f, a + 20 + i * 12, a + 60 + i * 12)} opacity={clamp01(ent * 2)} />;
        })}
      </div>

      <div style={{position: 'absolute', left: 90, top: 540, opacity: 1 - pass}}>
        <SealDias f={f} start={s(T.dois) - 4} size={250} />
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1488, display: 'flex', justifyContent: 'center', opacity: 1 - pass}}>
        <div style={{transform: `scale(${inf}) rotate(${(1 - clamp01(inf)) * -10 + 1}deg)`}}>
          <Pill size={56} tone="white">PRODUTOS DA LINHA INFANTIL</Pill>
        </div>
      </div>

      {/* fraldas passam na frente da câmera (transição) */}
      {pass > 0 && <Product src="flow/produto-fralda.png" w={lerp(500, 1500, pass)} h={lerp(502, 1505, pass)} x={lerp(1300, 560, pass)} y={lerp(1500, 2000, pass)} ry={lerp(-30, 0, pass)} blur={pass * 10} />}
    </AbsoluteFill>
  );
};
