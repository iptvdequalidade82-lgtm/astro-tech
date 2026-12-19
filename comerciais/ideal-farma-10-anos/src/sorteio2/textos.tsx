import React from 'react';
import {EASE, lerp, prog} from '../lib/motion';
import {T} from '../sorteio/cues';
import {TEMAS} from './kit';
import {Car, Gigante, Modo, Palavra} from './tipografia';
import {BY, KY, s, temaEm, TY, ZERO} from './tema';

/* Textos na tela (SÓ do roteiro) e números gigantes. */
export type W = {txt: string; a: number; out: number; y: number; max?: number; fs?: number; label?: boolean; acento?: string; cor?: string; dir?: 1 | -1; m?: Modo; eco?: number};
export const PALAVRAS: W[] = [
  {m: 'letras', txt: 'TÁ CHEGANDO', a: 0.05, out: 1.42, y: TY, max: 168},
  {m: 'slam', eco: 2, txt: 'A HORA!', a: 0.74, out: 1.42, y: BY, max: 230, dir: -1},
  {txt: 'NO DIA', a: 1.5, out: 3.0, y: KY, label: true, max: 46},
  {m: 'mascara', txt: 'DE DEZEMBRO', a: T.dezembro - 0.02, out: 3.05, y: BY, max: 180, dir: -1},
  {m: 'letras', txt: 'ANOS DE HISTÓRIA', a: T.anos - 0.02, out: 5.74, y: BY, max: 150},
  {txt: 'QUEM PODE GANHAR', a: T.quem - 0.02, out: 8.3, y: KY, label: true, max: 44},
  {m: 'mascara', txt: 'O PRESENTE', a: T.presente - 0.06, out: 8.3, y: TY, max: 190},
  {m: 'slam', eco: 2, txt: 'É VOCÊ!', a: T.voce - 0.02, out: 8.32, y: BY - 20, max: 260, acento: '!', dir: -1},
  {txt: 'JÁ IMAGINOU COMEÇAR', a: T.ja, out: 12.3, y: KY, label: true, max: 42},
  {txt: 'DE MOTO ELÉTRICA', a: T.moto, out: 11.38, y: BY, max: 150},
  {m: 'slam', txt: 'NOVINHA?', a: T.novinha - 0.02, out: 12.32, y: BY - 10, max: 240, dir: -1},
  {m: 'letras', txt: 'É MUITO FÁCIL', a: T.facil + 0.04, out: 13.98, y: TY, max: 160},
  {m: 'mascara', txt: 'PARTICIPAR.', a: T.participar - 0.02, out: 14.0, y: BY - 10, max: 230, acento: '.', dir: -1},
  {txt: 'A CADA', a: T.cada, out: 16.38, y: KY, label: true, max: 46},
  {m: 'mascara', txt: 'EM COMPRAS', a: T.compras - 0.02, out: 16.38, y: BY, max: 190},
  {txt: 'VOCÊ GANHA', a: T.cupom - 0.3, out: 16.78, y: KY, label: true, max: 46},
  {m: 'slam', eco: 2, txt: 'CUPOM', a: T.cupom, out: 17.9, y: BY - 10, max: 250, dir: -1},
  {txt: 'PARA CONCORRER A ESSA', a: T.concorrer, out: 17.9, y: KY, label: true, max: 40},
  {m: 'slam', eco: 2, txt: 'SUPER', a: T.super - 0.02, out: 19.1, y: TY - 10, max: 210},
  {m: 'mascara', txt: 'PREMIAÇÃO!', a: 18.22, out: 19.1, y: BY - 10, max: 230, acento: '!', dir: -1},
  {txt: 'ANOTE NA AGENDA:', a: T.anote, out: 21.38, y: KY, label: true, max: 46},
  {m: 'letras', txt: 'VENHA FAZER', a: T.venha, out: 22.74, y: TY, max: 175},
  {m: 'mascara', txt: 'SUAS COMPRAS', a: 21.86, out: 22.74, y: BY, max: 175, dir: -1},
  {txt: 'NA IDEAL FARMA', a: T.idealF, out: 23.58, y: BY + 30, label: true, max: 50},
  {m: 'letras', txt: 'PREPARE-SE PARA', a: T.prepare, out: 25.66, y: TY, max: 140},
  {m: 'slam', eco: 2, txt: 'CELEBRAR', a: T.celebrar - 0.04, out: 25.66, y: BY - 10, max: 240, dir: -1},
  {m: 'mascara', txt: 'ESSE MOMENTO ESPECIAL', a: T.momento, out: 27.74, y: TY, max: 110},
  {m: 'slam', txt: 'COM A GENTE!', a: T.gente - 0.04, out: 27.74, y: BY - 10, max: 200, acento: '!', dir: -1},
  {m: 'letras', txt: 'ANOS DE HISTÓRIA', a: 28.14, out: 29.2, y: BY, max: 150},
  {m: 'mascara', txt: 'MUITOS MOTIVOS', a: T.motivos - 0.02, out: 30.24, y: BY, max: 170, dir: -1},
  {m: 'slam', txt: 'PARA COMEMORAR', a: T.comemorar - 0.02, out: 31.0, y: BY, max: 170},
  {m: 'slam', txt: 'UM PRESENTÃO', a: T.um, out: 99, y: 330, max: 160},
  {m: 'letras', txt: 'ESPERANDO POR VOCÊ!', a: T.esperando - 0.04, out: 99, y: 520, max: 80, cor: '#9FD0F2'},
];
/** Palavra que fica ATRÁS da moto (camadas, estilo Nomad). */
export const ATRAS: W[] = [{m: 'slam', txt: 'PARTICIPE.', a: T.participe - 0.02, out: 24.55, y: 1250, max: 260, acento: '.', cor: '#FFFFFF'}];

export const Textos: React.FC<{F: number; lista: W[]}> = ({F, lista}) => (
  <>
    {lista.map((w, i) => {
      const tema = temaEm(w.a + 0.06);
      const t = TEMAS[tema];
      return (
        <Palavra
          key={i}
          f={F}
          a={s(w.a)}
          out={s(w.out)}
          txt={w.txt}
          y={w.y}
          max={w.max}
          fs={w.fs}
          label={w.label}
          cor={w.cor ?? (w.label ? t.kicker : t.texto)}
          rgb={t.rgb}
          dir={w.dir}
          acento={w.acento}
          acentoCor={tema === 'vermelho' ? '#FFFFFF' : '#FF2E33'}
          modo={w.m}
          eco={w.eco}
          barra={tema === 'vermelho' ? '#002060' : '#DE1011'}
        />
      );
    })}
  </>
);

/* ---------- números gigantes atrás do herói ---------- */
const d = (x: string): Car => ({c: [x]});
export const Gigantes: React.FC<{F: number}> = ({F}) => {
  const cresce = prog(F, s(3.25), s(3.75), EASE.inOut);
  // câmera atravessa o "0" do 10 na virada para "quem pode ganhar"
  const atravessa = prog(F, s(5.5), s(5.84), EASE.in);
  return (
    <>
      {/* 30/12 → 30 → 10 */}
      <div style={{position: 'absolute', inset: 0, transform: `scale(${lerp(1, 18, atravessa)})`, transformOrigin: `${ZERO.x}px ${ZERO.y}px`}}>
      <div style={{position: 'absolute', inset: 0, transform: `scale(${lerp(1, 1.42, cresce)})`, transformOrigin: '540px 540px'}}>
        <Gigante
          f={F}
          a={s(T.trinta) - 8}
          out={s(5.8)}
          y={290}
          fs={420}
          tema="navy"
          chars={[{c: ['3', '1'], rolls: [s(T.dez) - 6]}, d('0'), {c: ['/'], sai: s(3.1)}, {c: ['1'], sai: s(3.14)}, {c: ['2'], sai: s(3.18)}]}
        />
      </div>
      </div>
      {/* 2026 → 2027 */}
      <Gigante f={F} a={s(T.ano) - 8} out={s(12.33)} y={300} fs={440} tema="navy" chars={[d('2'), d('0'), d('2'), {c: ['6', '7'], rolls: [s(T.sete) - 6], acento: true}]} />
      {/* R$50 → 1 */}
      <Gigante f={F} a={s(T.cinquenta) - 10} out={s(T.cupom) - 6} y={300} fs={420} tema="branco" chars={[d('R'), d('$'), {c: ['0', '1', '2', '3', '4', '5'], corre: [s(T.cinquenta) - 4, s(T.cinquenta) + 34]}, d('0')]} />
      <Gigante f={F} a={s(T.cupom) - 2} out={s(17.9)} y={180} fs={640} tema="branco" chars={[{c: ['1'], acento: true}]} />
      {/* 30/12 (agenda) */}
      <Gigante f={F} a={s(T.trintaDoze) - 8} out={s(21.38)} y={300} fs={400} tema="navy" solido chars={[d('3'), d('0'), {c: ['/'], acento: true}, d('1'), d('2')]} />
      {/* 10 */}
      <Gigante f={F} a={s(T.dezAnos) - 4} out={s(30.98)} y={175} fs={620} tema="navy" chars={[d('1'), d('0')]} />
    </>
  );
};

