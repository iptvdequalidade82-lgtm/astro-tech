import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {C, s, T} from '../config';
import {EASE, lerp, prog} from '../lib/motion';
import {Type3D} from '../components/Type3D';
import {RedStage} from '../components/Decor';
import {IMG} from '../produtos';

/**
 * CENA 02 — "Se você precisa comprar medicamentos, perfumaria ou produtos para a saúde"
 * Trilho horizontal: cada categoria num disco amarelo; a câmera corre para a próxima no exato da fala
 * (produto com paralaxe à frente do disco). Saída: o disco da saúde cresce e vira o fundo amarelo da cena 03.
 */
const SLOT = 1080;
const DISC = 700;
const CY = 930; // centro dos discos

type Item = {img: keyof typeof IMG; w: number; cue: number; label: string; sup?: string; size: number};

export const S2_Categorias: React.FC<{a: number; out: number}> = ({a, out}) => {
  const f = useCurrentFrame();
  const ITEMS: Item[] = [
    {img: 'remedios', w: 600, cue: s(T.medicamentos), label: 'MEDICAMENTOS', size: 150},
    {img: 'perfumes', w: 560, cue: s(T.perfumaria), label: 'PERFUMARIA', size: 170},
    {img: 'saude', w: 720, cue: s(T.saude), label: 'SAÚDE', sup: 'PRODUTOS PARA A', size: 200},
  ];
  // entrada em chicote (vem da direita)
  const inn = prog(f, a, a + 14, EASE.out);
  const blurIn = (1 - inn) * 16;
  // câmera: 0 → 1 → 2
  const p1 = prog(f, s(T.perfumaria) - 12, s(T.perfumaria) + 6, EASE.inOut);
  const p2 = prog(f, s(T.produtos) - 10, s(T.produtos) + 8, EASE.inOut);
  const cam = (p1 + p2) * SLOT;
  // velocidade (para borrar na passagem)
  const vel = Math.max(Math.sin(p1 * Math.PI), Math.sin(p2 * Math.PI));
  // saída: disco da saúde engole a tela
  const z = prog(f, out, out + 16, EASE.in);

  return (
    <AbsoluteFill style={{overflow: 'hidden', transform: `translateX(${(1 - inn) * 1080}px)`, filter: blurIn > 0.5 ? `blur(${blurIn}px)` : undefined}}>
      <RedStage cy={CY} glow={1.1} />
      <Type3D text="SE VOCÊ PRECISA DE" size={92} face="white" f={f} start={s(T.se) - 4} stagger={1.6} style={{top: 250, opacity: 1 - prog(f, out, out + 5)}} />

      {ITEMS.map((it, i) => {
        const x = 540 + i * SLOT - cam;
        const meta = (IMG as Record<string, {w: number; h: number}>)[it.img];
        const h = (it.w * meta.h) / meta.w;
        const enter = prog(f, i === 0 ? a + 8 : it.cue - 16, i === 0 ? a + 30 : it.cue + 6, EASE.out);
        const float = Math.sin((f - it.cue) / 24) * 8;
        const last = i === ITEMS.length - 1;
        const discS = last ? lerp(1, 6.5, z) : 1;
        return (
          <React.Fragment key={it.img}>
            {/* disco */}
            <div style={{position: 'absolute', left: x - DISC / 2, top: CY - DISC / 2, width: DISC, height: DISC, borderRadius: '50%', background: `radial-gradient(circle at 42% 36%, ${C.yellowHot} 0%, ${C.yellow} 45%, #F2B90F 100%)`, boxShadow: '0 30px 60px rgba(40,0,4,0.45)', transform: `scale(${lerp(0.7, 1, enter) * discS})`}} />
            {/* produto (paralaxe: corre 18% mais que o disco) */}
            <div style={{position: 'absolute', left: x - it.w / 2 - (cam - i * SLOT) * 0.18, top: CY - h / 2 + float + (1 - enter) * 60, width: it.w, height: h, opacity: Math.min(1, enter * 4) * (1 - (last ? prog(f, out, out + 6) : 0)), filter: vel > 0.2 ? `blur(${vel * 6}px)` : undefined}}>
              <Img src={staticFile(`img/${it.img}.png`)} style={{width: '100%', height: '100%', filter: 'drop-shadow(0 24px 26px rgba(60,10,0,0.35))'}} />
            </div>
            {/* rótulo */}
            <div style={{position: 'absolute', left: x - 540, width: 1080, top: 0, height: 1920, opacity: 1 - prog(f, out, out + 5)}}>
              {it.sup && <Type3D text={it.sup} size={78} face="white" f={f} start={s(T.produtos) - 2} stagger={1.4} style={{top: 1300}} />}
              <Type3D text={it.label} size={it.size} face="yellow" f={f} start={it.cue - 6} stagger={1.5} style={{top: it.sup ? 1386 : 1330}} />
            </div>
          </React.Fragment>
        );
      })}
    </AbsoluteFill>
  );
};
