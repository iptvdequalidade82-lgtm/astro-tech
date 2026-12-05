import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {s, T} from '../config';
import {clamp01, EASE, lerp, pop, prog} from '../lib/motion';
import {Type3D} from '../components/Type3D';
import {Pill, Product, RedStage} from '../components/Decor';
import {SealDias} from '../components/Extra';
import {FRALDAS, MIX} from '../produtos';

/**
 * CENA 04 — "Serão dois dias com ofertas especiais em produtos da linha infantil…"
 * Vitrine com duas prateleiras (fotos enviadas pelo cliente): em cima as fraldas de várias marcas, embaixo o resto da linha infantil.
 * No fim, um pacote de fraldas passa na frente da câmera e revela a cena seguinte.
 */
const TOP_Y = 990; // prateleira de cima: fraldas
const BOT_Y = 1450; // prateleira de baixo: resto da linha infantil
const GAP = 50;

type Item = {src: string; w: number; h: number; cx: number};
/** Enfileira os produtos na prateleira, todos com a mesma altura (largura máxima limitada). */
const row = (list: {src: string; w: number; h: number}[], H: number, maxW: number) => {
  let x = 0;
  const items: Item[] = list.map((p) => {
    let h = H;
    let w = (p.w / p.h) * h;
    if (w > maxW) {
      w = maxW;
      h = (p.h / p.w) * w;
    }
    const it = {src: p.src, w, h, cx: x + w / 2};
    x += w + GAP;
    return it;
  });
  return {items, total: x - GAP};
};

export const S4_Produtos: React.FC<{a: number; b: number}> = ({a, b}) => {
  const f = useCurrentFrame();
  const inn = prog(f, a, a + 16);
  const pass = prog(f, b - 20, b, EASE.in);
  const inf = pop(f, s(T.infantil) - 4, {stiffness: 200});

  const up = row(FRALDAS, 330, 470);
  const dn = row(MIX, 400, 420);
  const pan = prog(f, a + 4, b - 10, EASE.inOut);
  // as duas prateleiras correm em sentidos opostos (sensação de corredor de loja)
  const offUp = lerp(80, 1000 - up.total, pan);
  const offDn = lerp(1000 - dn.total, 80, pan);

  const shelf = (y: number) => (
    <div style={{position: 'absolute', left: -40, right: -40, top: y - 6, height: 26, background: 'linear-gradient(180deg,#FFFFFF 0%,#F3E4D6 100%)', boxShadow: '0 4px 0 #B30A14, 0 22px 30px rgba(40,0,4,0.45)', opacity: 1 - pass}} />
  );
  const products = (r: {items: Item[]}, off: number, y: number, d0: number) =>
    r.items.map((p, i) => {
      const ent = pop(f, a + d0 + i * 4, {stiffness: 140});
      return <Product key={p.src} src={p.src} w={p.w} h={p.h} x={p.cx + off} y={y + 4 + (1 - clamp01(ent)) * 100} sheen={prog(f, a + 20 + i * 10, a + 60 + i * 10)} opacity={clamp01(ent * 2)} />;
    });

  return (
    <AbsoluteFill style={{transform: `scale(${lerp(1.3, 1, inn)})`, opacity: inn}}>
      <RedStage cy={1050} glow={1.2} warm={0.3} />
      <div style={{opacity: 1 - pass}}>
        <Type3D text="OFERTAS" size={196} face="yellow" f={f} start={s(T.ofertas) - 8} stagger={2.4} style={{top: 150}} />
        <Type3D text="ESPECIAIS!" size={146} face="white" f={f} start={s(T.ofertas) + 6} stagger={2.2} style={{top: 352}} />
      </div>

      {/* prateleiras */}
      {shelf(TOP_Y)}
      {shelf(BOT_Y)}
      <div style={{opacity: 1 - pass * 0.6}}>
        {products(up, offUp, TOP_Y, 4)}
        {products(dn, offDn, BOT_Y, 10)}
      </div>

      <div style={{position: 'absolute', left: 40, top: 494, opacity: 1 - pass}}>
        <SealDias f={f} start={s(T.dois) - 4} size={160} />
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1488, display: 'flex', justifyContent: 'center', opacity: 1 - pass}}>
        <div style={{opacity: clamp01(inf * 2), transform: `translateY(${(1 - inf) * 40}px) scale(${lerp(0.85, 1, inf)})`}}>
          <Pill size={56} tone="white">PRODUTOS DA LINHA INFANTIL</Pill>
        </div>
      </div>

      {/* fraldas passam na frente da câmera (transição) */}
      {pass > 0 && <Product src="flow/produto-fralda.png" w={lerp(500, 1500, pass)} h={lerp(502, 1505, pass)} x={lerp(1300, 560, pass)} y={lerp(1500, 2000, pass)} blur={pass * 10} />}
    </AbsoluteFill>
  );
};
