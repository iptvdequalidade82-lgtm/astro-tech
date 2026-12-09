import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {C, s, T} from '../config';
import {EASE, lerp, pop, prog} from '../lib/motion';
import {Type3D} from '../components/Type3D';
import {RedStage} from '../components/Decor';
import {IMG} from '../produtos';

/**
 * CENA 02 — "Se você precisa comprar medicamentos, perfumaria ou produtos para a saúde"
 * Trilho horizontal: cada categoria num disco amarelo; a câmera corre para a próxima no exato da fala
 * (produtos com paralaxe à frente do disco, entrando um a um). Perfumaria e saúde usam as fotos do cliente. Saída: o disco da saúde cresce e vira o fundo amarelo da cena 03.
 */
const SLOT = 1080;
const DISC = 700;
const CY = 850; // centro dos discos

/** Produto do grupo: altura em px, deslocamento x do centro do disco, base (y do pé), rotação. Ordem = de trás pra frente. */
type Prod = {img: keyof typeof IMG; h: number; dx: number; base: number; rot?: number; ry?: number};
type Item = {key: string; group: Prod[]; cue: number; label: string; sup?: string; size: number};

export const S2_Categorias: React.FC<{a: number; out: number}> = ({a, out}) => {
  const f = useCurrentFrame();
  const ITEMS: Item[] = [
    {
      key: 'med',
      group: [
        {img: 'doralgina', h: 250, dx: -95, base: CY + 70, rot: -6, ry: 14},
        {img: 'ibupril', h: 250, dx: -75, base: CY + 280, rot: 4, ry: -12},
        {img: 'cimegripe', h: 470, dx: 250, base: CY + 300, rot: 3},
      ], cue: s(T.medicamentos), label: 'MEDICAMENTOS', size: 150},
    {
      key: 'perf',
      group: [
        // fundo (mais alto e menor) → frente
        {img: 'serum', h: 300, dx: -400, base: CY + 250, rot: -4},
        {img: 'hidratante', h: 470, dx: -120, base: CY + 260},
        {img: 'oleo-bebe', h: 360, dx: 175, base: CY + 260, rot: 3},
        {img: 'perfume-preto', h: 430, dx: -285, base: CY + 320, rot: -3},
        {img: 'perfume-dourado', h: 450, dx: 35, base: CY + 330},
        {img: 'perfume-azul', h: 330, dx: 340, base: CY + 320, rot: 3},
      ],
      cue: s(T.perfumaria),
      label: 'PERFUMARIA',
      size: 170,
    },
    {
      key: 'saude',
      group: [
        {img: 'enxaguante', h: 520, dx: -325, base: CY + 275, rot: -3},
        {img: 'curativo', h: 370, dx: -35, base: CY + 290, rot: -2},
        {img: 'termometro-infravermelho', h: 540, dx: 280, base: CY + 300, rot: 4},
        {img: 'termometro-digital', h: 450, dx: 10, base: CY + 340},
      ],
      cue: s(T.saude),
      label: 'SAÚDE',
      sup: 'PRODUTOS PARA A',
      size: 180,
    },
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
        const enter = prog(f, i === 0 ? a + 8 : it.cue - 16, i === 0 ? a + 30 : it.cue + 6, EASE.out);
        // cada grupo começa a entrar quando a câmera chega nele (nada de disco vazio)
        const t0 = i === 0 ? a + 8 : i === 1 ? it.cue - 14 : s(T.produtos) + 2;
        const float = Math.sin((f - it.cue) / 24) * 8;
        const last = i === ITEMS.length - 1;
        const discS = last ? lerp(1, 6.5, z) : 1;
        const exitP = last ? prog(f, out - 8, out + 4, EASE.in) : 0; // produtos saem antes do disco engolir a tela
        const px = x - (cam - i * SLOT) * 0.18; // paralaxe: corre 18% mais que o disco
        return (
          <React.Fragment key={it.key}>
            {/* disco */}
            <div style={{position: 'absolute', left: x - DISC / 2, top: CY - DISC / 2, width: DISC, height: DISC, borderRadius: '50%', background: `radial-gradient(circle at 42% 36%, ${C.yellowHot} 0%, ${C.yellow} 45%, #F2B90F 100%)`, boxShadow: '0 30px 60px rgba(40,0,4,0.45)', transform: `scale(${lerp(0.7, 1, enter) * discS})`}} />
            {/* produtos (entram um a um, de trás pra frente) */}
            <div style={{position: 'absolute', inset: 0, filter: vel > 0.2 ? `blur(${vel * 6}px)` : undefined}}>
              {it.group.map((p, k) => {
                const meta = (IMG as Record<string, {w: number; h: number}>)[p.img];
                const w = (p.h * meta.w) / meta.h;
                const e = pop(f, t0 + k * (it.group.length > 4 ? 3 : 4));
                const bob = Math.sin((f - it.cue) / 24 + k * 1.3) * 6;
                return (
                  <div key={p.img} style={{position: 'absolute', left: px + p.dx - w / 2, top: p.base - p.h + float * 0.4 + bob + (1 - e) * 90, width: w, height: p.h, opacity: Math.min(1, e * 4) * (1 - exitP), transform: `perspective(1400px) rotateY(${p.ry ?? 0}deg) rotate(${(p.rot ?? 0) + (1 - e) * 8}deg) scale(${lerp(0.55, 1, e) * lerp(1, 0.4, exitP)})`, transformOrigin: '50% 70%'}}>
                    <Img src={staticFile(`img/${p.img}.png`)} style={{width: '100%', height: '100%', filter: 'drop-shadow(0 22px 22px rgba(60,10,0,0.38))'}} />
                  </div>
                );
              })}
            </div>
            {/* rótulo */}
            <div style={{position: 'absolute', left: x - 540, width: 1080, top: 0, height: 1920, opacity: 1 - prog(f, out, out + 5)}}>
              {it.sup && <Type3D text={it.sup} size={78} face="white" f={f} start={s(T.produtos) - 2} stagger={1.4} style={{top: 1218}} />}
              <Type3D text={it.label} size={it.size} face="yellow" f={f} start={it.cue - 6} stagger={1.5} style={{top: it.sup ? 1300 : 1250}} />
            </div>
          </React.Fragment>
        );
      })}
    </AbsoluteFill>
  );
};
