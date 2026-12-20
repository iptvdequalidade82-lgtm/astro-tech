import React from 'react';
import {EASE, lerp, prog} from '../lib/motion';
import {T} from '../sorteio/cues';
import {Tema, TEMAS} from './kit';
import {Car, Gigante, Modo, Palavra} from './tipografia';
import {BY, KY, s, temaEm, TY, ZERO} from './tema';

/*
 * Marcações medidas na forma de onda da narração (cues.ts marca o início da frase, não da palavra):
 * "cupom" começa em ~16,93 s (sílaba tônica "pom" ~17,07 s); "para concorrer" em ~17,14 s;
 * "super" em ~17,84 s (SUPER entra junto com a íris, 17,90 s, depois que o lockup R$50/1 começa a sair); a tônica de "premiação" ("ção") em ~18,55 s; "especial" em ~26,22 s
 * (tônica "al" ~26,66 s); "com a gente" em ~26,94 s.
 * Slams entram 0,10 s antes da fala: o pico do stretch-slam cai na sílaba.
 */
const CUPOM = 16.96;
const CONCORRER = 17.14;
const ESPECIAL = 26.3;

/* Textos na tela (SÓ do roteiro) e números gigantes. */
export type W = {
  txt: string; a: number; out: number; y: number; max?: number; fs?: number; label?: boolean; acento?: string; cor?: string; dir?: 1 | -1; m?: Modo; eco?: number;
  /** separação RGB no slam (só no primeiro gancho) */
  sep?: boolean;
  /** força a cor do tema (palavra que entra um instante antes da virada de cor) */
  tema?: Tema;
};
export const PALAVRAS: W[] = [
  {m: 'letras', txt: 'TÁ CHEGANDO', a: 0.05, out: 1.42, y: TY, max: 168},
  {m: 'slam', sep: true, txt: 'A HORA!', a: 0.64, out: 1.42, y: BY, max: 190, acento: '!', dir: -1},
  {txt: 'NO DIA', a: 1.5, out: 3.0, y: KY, label: true},
  {m: 'mascara', txt: 'DE DEZEMBRO', a: T.dezembro - 0.02, out: 3.05, y: BY, max: 180, dir: -1},
  {m: 'letras', txt: 'ANOS DE HISTÓRIA', a: T.anos - 0.02, out: 5.74, y: BY, max: 150},
  {txt: 'QUEM PODE GANHAR', a: T.quem - 0.02, out: 8.3, y: KY, label: true},
  {m: 'mascara', txt: 'O PRESENTE', a: T.presente - 0.06, out: 8.3, y: TY, max: 190},
  {m: 'slam', eco: 1, txt: 'É VOCÊ!', a: T.voce - 0.1, out: 8.32, y: BY - 20, max: 190, acento: '!', dir: -1},
  {txt: 'JÁ IMAGINOU COMEÇAR', a: T.ja, out: 12.3, y: KY, label: true},
  {txt: 'DE MOTO ELÉTRICA', a: T.moto, out: 11.18, y: BY, max: 150},
  {m: 'slam', txt: 'NOVINHA?', a: T.novinha - 0.1, out: 12.32, y: BY - 10, max: 190, acento: '?', dir: -1},
  {m: 'letras', txt: 'É MUITO FÁCIL', a: T.facil + 0.04, out: 13.98, y: TY, max: 160},
  {m: 'mascara', txt: 'PARTICIPAR.', a: T.participar - 0.02, out: 14.0, y: BY - 10, max: 190, acento: '.', dir: -1},
  {txt: 'A CADA', a: T.cada, out: 15.98, y: KY, label: true},
  {m: 'mascara', txt: 'EM COMPRAS', a: T.compras - 0.02, out: 16.38, y: BY, max: 190},
  {txt: 'VOCÊ GANHA', a: 16.16, out: 17.0, y: KY, label: true},
  {m: 'slam', txt: 'CUPOM', a: CUPOM - 0.1, out: 17.9, y: BY - 10, max: 190, dir: -1},
  {txt: 'PARA CONCORRER A ESSA', a: CONCORRER, out: 17.82, y: KY, label: true},
  {m: 'slam', txt: 'SUPER', a: 17.9, out: 19.0, y: TY - 10, max: 210, tema: 'navy'},
  {m: 'mascara', txt: 'PREMIAÇÃO!', a: 18.22, out: 19.0, y: BY - 10, max: 190, acento: '!', dir: -1},
  {txt: 'ANOTE NA AGENDA:', a: T.anote, out: 21.38, y: KY, label: true},
  {m: 'letras', txt: 'VENHA FAZER', a: T.venha, out: 22.74, y: TY, max: 175},
  {m: 'mascara', txt: 'SUAS COMPRAS', a: 21.86, out: 22.74, y: BY, max: 175, dir: -1},
  {txt: 'NA IDEAL FARMA', a: T.idealF, out: 23.58, y: 1120, label: true},
  {m: 'letras', txt: 'PREPARE-SE PARA', a: T.prepare, out: 25.66, y: TY, max: 140},
  {m: 'mascara', txt: 'ESSE MOMENTO', a: T.momento, out: 27.74, y: TY, max: 150},
  {m: 'slam', txt: 'ESPECIAL', a: ESPECIAL - 0.1, out: 26.82, y: BY - 10, max: 190, dir: -1},
  {m: 'slam', txt: 'COM A GENTE!', a: T.gente - 0.1, out: 27.74, y: BY - 10, max: 190, acento: '!', dir: -1},
  {m: 'letras', txt: 'ANOS DE HISTÓRIA', a: 28.14, out: 29.02, y: BY, max: 150},
  {m: 'mascara', txt: 'MUITOS MOTIVOS', a: T.motivos - 0.02, out: 30.04, y: BY, max: 170, dir: -1},
  {m: 'slam', txt: 'PARA COMEMORAR', a: T.comemorar - 0.1, out: 31.0, y: BY, max: 170},
  {m: 'slam', txt: 'UM PRESENTÃO', a: T.um, out: 99, y: 280, max: 140},
  {m: 'letras', txt: 'ESPERANDO POR VOCÊ!', a: T.esperando - 0.04, out: 99, y: 440, max: 72, acento: '!', cor: '#9FD0F2'},
];
/** Palavras que ficam ATRÁS da moto (camadas, estilo Nomad). */
export const ATRAS: W[] = [
  {m: 'slam', txt: 'CELEBRAR', a: T.celebrar - 0.1, out: 25.66, y: 1130, max: 300, cor: '#FFFFFF'},
  {m: 'slam', txt: 'PARTICIPE.', a: T.participe - 0.02, out: 24.55, y: 1180, max: 260, acento: '.', cor: '#FFFFFF'},
];

export const Textos: React.FC<{F: number; lista: W[]}> = ({F, lista}) => (
  <>
    {lista.map((w, i) => {
      const tema = w.tema ?? temaEm(w.a + 0.06);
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
          separa={w.sep}
          barra={tema === 'vermelho' ? '#002060' : '#DE1011'}
        />
      );
    })}
  </>
);

/* ---------- números gigantes atrás do herói ---------- */
const LOCK_Y = 169; // quanto o R$50 sobe no lockup da regra
const UM_Y = 425; // topo do "1" do cupom
const d = (x: string): Car => ({c: [x]});
export const Gigantes: React.FC<{F: number}> = ({F}) => {
  const cresce = prog(F, s(3.25), s(3.75), EASE.inOut);
  // câmera atravessa o "0" do 10 na virada para "quem pode ganhar"
  const atravessa = prog(F, s(5.5), s(5.84), EASE.in);
  // lockup da regra: o R$50 não sai, encolhe e sobe para dar o lugar principal ao "1"
  const lockup = prog(F, s(T.cupom) - 9, s(T.cupom) + 5, EASE.inOut);
  return (
    <>
      {/* 30/12 → 30 → 10 */}
      <div style={{position: 'absolute', inset: 0, transform: `scale(${lerp(1, 18, atravessa)})`, transformOrigin: `${ZERO.x}px ${ZERO.y}px`}}>
        <div style={{position: 'absolute', inset: 0, transform: `scale(${lerp(1, 1.42, cresce)})`, transformOrigin: '540px 540px'}}>
          <Gigante
            f={F}
            a={s(T.trinta) - 8}
            out={s(5.8)}
            y={360}
            fs={420}
            tema="navy"
            chars={[{c: ['3', '1'], rolls: [s(T.dez) - 6]}, d('0'), {c: ['/'], sai: s(3.1), acento: true}, {c: ['1'], sai: s(3.14)}, {c: ['2'], sai: s(3.18)}]}
          />
        </div>
      </div>
      {/* 2026 → 2027 */}
      <Gigante f={F} a={s(T.ano) - 8} out={s(12.33)} y={370} fs={440} tema="navy" chars={[d('2'), d('0'), d('2'), {c: ['6', '7'], rolls: [s(T.sete) - 6], acento: true}]} />
      {/* R$50 → lockup com o 1 */}
      <div style={{position: 'absolute', inset: 0, transform: `translateY(${-LOCK_Y * lockup}px) scale(${lerp(1, 0.54, lockup)})`, transformOrigin: '540px 590px'}}>
        <Gigante f={F} a={s(T.cinquenta) - 10} out={s(17.84)} y={370} fs={420} tema="branco" chars={[d('R'), {c: ['$'], pad: 0.06}, {c: ['0', '1', '2', '3', '4', '5'], corre: [s(T.cinquenta) - 2, s(T.cinquenta) + 24]}, d('0')]} />
      </div>
      <Gigante f={F} a={s(T.cupom) - 2} out={s(17.84)} y={UM_Y} fs={600} tema="branco" slam chars={[{c: ['1'], cor: '#DE1011'}]} />
      {/* 30/12 (agenda) */}
      <Gigante f={F} a={s(T.anote) + 16} out={s(21.28)} y={370} fs={400} tema="navy" solido chars={[d('3'), d('0'), {c: ['/'], acento: true}, d('1'), d('2')]} />
      {/* 10 */}
      <Gigante f={F} a={s(T.dezAnos) - 4} out={s(30.98)} y={330} fs={540} tema="navy" chars={[d('1'), d('0')]} />
    </>
  );
};
