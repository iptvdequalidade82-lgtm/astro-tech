import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, W} from '../config';
import {Bg, CenaProps, Contato, Etiqueta, Linha, Obj} from '../kit';
import {EASE, lerp, pendulo, pop, prog, tw} from '../lib/motion';

const MESES = ['JAN', 'FEV', 'MAR', 'ABR', 'MAI', 'JUN', 'JUL', 'AGO', 'SET', 'OUT', 'NOV', 'DEZ'];
const COL = [206, 540, 874];
const TROCA = W('economize') - 5; // o coração desce e o varal corre
const VIRA = W('todos') - 1; // começa a onda
const PASSO = 1.35, GIRO = 9;
export const viraEm = (i: number) => VIRA + i * PASSO;

/** Coração em caminho SVG numa caixa de 200, centrado em 0,0. */
const CORACAO = 'M0 78 C-16 62 -92 14 -92 -36 C-92 -68 -68 -88 -42 -88 C-22 -88 -7 -77 0 -62 C7 -77 22 -88 42 -88 C68 -88 92 -68 92 -36 C92 14 16 62 0 78 Z';

/** Batida dupla suave (tum-tum) a partir de `em`. */
const batida = (f: number, em: number) => {
  const p = (t0: number, k: number) => (f < em + t0 ? 0 : k * Math.sin(Math.min(1, (f - em - t0) / 7) * Math.PI) * (1 - Math.min(1, (f - em - t0) / 7) * 0.4));
  return p(0, 0.085) + p(6, 0.055);
};

const corda = (x: number, sag: number) => sag * (1 - Math.pow((x - 540) / 600, 2));

/** S5: o coração abre a cena (recorte em forma de coração), bate em "saúde", e o varal dos 12 meses vira para R$ 0,00. */
export const S5: React.FC<CenaProps> = ({f, a, b}) => {
  const abre = tw(f, a - 7, a + 4, 0.2, 17, (t) => t ** 1.6); // o fundo abre num movimento só, atrás do coração inteiro
  const bat = batida(f, W('Cuide')) * 0.5 + batida(f, W('saúde')) + batida(f, W('saúde') + 26) * 0.7 + batida(f, W('todos')) * 0.7 + batida(f, W('meses')) * 0.7;
  const chega = pop(f, a - 8, {damping: 13, stiffness: 150});
  const m = prog(f, TROCA, TROCA + 13, EASE.inOut);
  const cx = 540, cy = lerp(1010, 1810, m), cw = lerp(700, 660, m);
  const coracao = <Obj nome="coracao" x={cx} y={cy + Math.sin(f / 14) * 7} w={cw} rot={Math.sin(f / 19) * 1.6 - (1 - chega) * 24} sx={Math.max(0, chega) * (1 + bat)} />;
  return (
    <AbsoluteFill>
      <svg width={0} height={0} style={{position: 'absolute'}}><clipPath id="s5cor"><path d={CORACAO} transform={`translate(540 980) scale(${abre})`} /></clipPath></svg>
      <AbsoluteFill style={{clipPath: abre < 16.9 ? 'url(#s5cor)' : undefined}}>
        <Bg cor="orange">
          <AbsoluteFill style={{transform: `scale(${tw(f, a, b + 6, 1, 1.03, EASE.cruise)})`}}>
            {/* coração: herói da primeira frase, depois vira o chão vivo do varal */}
            <div style={{position: 'absolute', left: cx - 640, top: cy - 640, width: 1280, height: 1280, background: 'radial-gradient(50% 50% at 50% 50%, rgba(176,48,0,.5) 0%, rgba(176,48,0,.24) 55%, rgba(176,48,0,0) 100%)', transform: `scale(${1 + bat * 2})`, opacity: 1 - m * 0.4}} />
            <Contato x={cx + 10} y={cy + cw * 0.5} w={cw * 0.8 * (1 + bat)} h={80} cor="orange" op={0.8 * (1 - m)} />
            {abre >= 16.9 && coracao}
            {/* varal */}
            {[0, 1, 2, 3].map((l) => {
              const em = TROCA + 3 + (3 - l) * 1.6;
              if (f < em) return null;
              const y0 = 556 + l * 236 ;
              const vem = l % 2 ? 1 : -1, dx = vem * (1 - pop(f, em, {damping: 16, stiffness: 150})) * 1260; // cada corda corre de um lado, sem cruzar o título
              const sag = 30 + Math.sin(f / 16 + l) * 5 + pendulo(f, em + 7, 16, 13, 9);
              return (
                <div key={l} style={{position: 'absolute', left: dx, top: 0}}>
                  <svg width={1080} height={140} style={{position: 'absolute', left: 0, top: y0 - 40, overflow: 'visible'}}>
                    <path d={`M-1400 40 H-60 Q540 ${40 + sag * 2} 1140 40 H2500`} fill="none" stroke="rgba(96,24,0,.22)" strokeWidth={6} transform="translate(5 12)" />
                    <path d={`M-1400 40 H-60 Q540 ${40 + sag * 2} 1140 40 H2500`} fill="none" stroke="#FFF3E4" strokeWidth={6} />
                  </svg>
                  {COL.map((x, c) => {
                    const i = l * 3 + c, t = tw(f, viraEm(i), viraEm(i) + GIRO, 0, 1, EASE.soft);
                    const frente = t < 0.5, ang = Math.cos(t * Math.PI);
                    const y = y0 + corda(x, sag);
                    const rot = Math.sin(f / 13 + i * 1.7) * 1.7 + pendulo(f, em + 4, vem * 16, 17, 10) - dx * 0.012 + pendulo(f, viraEm(i) + GIRO - 2, c % 2 ? -7 : 7, 14, 10);
                    const salto = 1 + Math.sin(t * Math.PI) * 0.1;
                    return (
                      <div key={i} style={{position: 'absolute', left: x, top: y + 24, transform: `rotate(${rot}deg) scale(${Math.max(0.04, Math.abs(ang)) * salto},${salto})`}}>
                        {frente
                          ? <Etiqueta x={0} y={0} w={304} texto={MESES[i]} corpo={C.teal} cor={C.white} fundo="orange" />
                          : <Etiqueta x={0} y={0} w={304} fundo="orange" />}
                        <div style={{position: 'absolute', left: -9, top: -38, width: 18, height: 50, borderRadius: 5, background: 'linear-gradient(100deg,#FFFFFF,#FFD9B4)', boxShadow: '2px 5px 7px rgba(96,24,0,.35)'}} />
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </AbsoluteFill>
          <div style={{position: 'absolute', left: 0, right: 0, top: 236, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
            <Linha f={f} em={W('Cuide') - 2} out={TROCA - 5} size={100} peso={800}>CUIDE DA SUA</Linha>
            <Linha f={f} em={W('saúde') - 2} out={TROCA - 4} size={236} peso={900}>SAÚDE</Linha>
          </div>
          <div style={{position: 'absolute', left: 0, right: 0, top: 226, display: 'flex', flexDirection: 'column', alignItems: 'center', transform: `scale(${1 + Math.sin(f / 15) * 0.005})`}}>
            <Linha f={f} em={W('economize')} size={126} peso={900}>ECONOMIZE</Linha>
            <Linha f={f} em={W('todos') - 1} size={92} peso={850}>TODOS OS MESES</Linha>
          </div>
        </Bg>
      </AbsoluteFill>
      {abre < 16.9 && coracao}
    </AbsoluteFill>
  );
};
