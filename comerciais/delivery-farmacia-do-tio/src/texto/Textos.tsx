import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {COR, HEIGHT, WIDTH} from '../config';
import {VERDE_TARJA, WHATS_PATH} from '../marca/whats';
import {seg} from '../lib/tempo';
import {PALAVRAS} from '../tempos';
import {G, Linha, medidaTarja, Tarja, type Pose} from './pecas';

const MEIO = WIDTH / 2;
/** Início da n-ésima ocorrência de uma palavra. */
const ini = (p: string, n = 0) => PALAVRAS.filter((w) => w[0] === p)[n][1];
const ANTES = 0.05; // o movimento começa um tiquinho antes da sílaba

/** Letras sobem de trás da linha, em cascata curta. */
const sobe = (t: number, a: number, passo = 0.018, dur = 0.34, dist = 70) => (i: number): Pose => {
  const k = seg(t, a + i * passo, a + i * passo + dur, 0, 1, 'softLand');
  return {y: dist * (1 - k), op: seg(t, a + i * passo, a + i * passo + 0.1, 0, 1, 'cruise')};
};
const some = (t: number, a: number, d = 0.16) => 1 - seg(t, a, a + d, 0, 1, 'accelExit');

/* 1 — "Atenção," chama como um aviso: bate, treme e fica respirando em cima do letreiro 3D. */
const Atencao: React.FC<{t: number}> = ({t}) => {
  const a = -0.22, k = seg(t, a, a + 0.46, 0, 1, 'popOver'), v = t - a, s = seg(t, 1.93, 2.1, 0, 1, 'accelExit');
  return <G cx={MEIO} cy={430} y={-260 * s} op={seg(t, a, a + 0.08, 0, 1, 'cruise') * (1 - s)} s={(0.55 + 0.45 * k) * (1 + 0.012 * Math.sin(t * 4))}
    giro={-4 + 9 * Math.exp(-v * 4.2) * Math.sin(v * 27) + 0.5 * Math.sin(t * 2.2)}>
    <Tarja texto="Atenção," tam={172} cx={MEIO} cy={430} />
  </G>;
};

/* 2 — os "produtos" pulam um a um, como as caixinhas que saem da porta. */
const Precisando: React.FC<{t: number}> = ({t}) => {
  const s = seg(t, 4.36, 4.52, 0, 1, 'accelExit'), pr = ini('produtos') - ANTES, f = ini('farmácia?') - 0.14;
  return <G cx={MEIO} cy={440} x={-140 * s} op={1 - s} y={-6 * seg(t, 2.2, 4.4, 0, 1, 'cruise')}>
    <Linha texto="Está precisando de" tam={90} x={MEIO} y={296} letra={(i) => (i < 4 ? sobe(t, 2.15)(i) : i < 14 ? sobe(t, 2.51 - 4 * 0.018, 0.018)(i) : sobe(t, 2.95 - 14 * 0.018)(i))} />
    <Linha texto="produtos" tam={178} x={MEIO} y={456} traco={32} letra={(i) => {
      const a = pr + i * 0.034, k = seg(t, a, a + 0.42, 0, 1, 'popOver');
      return {y: 120 * (1 - k) - 46 * Math.sin(Math.PI * seg(t, a, a + 0.26, 0, 1, 'cruise')), giro: (i % 2 ? 16 : -16) * (1 - k), op: seg(t, a, a + 0.07, 0, 1, 'cruise')};
    }} />
    <G cx={MEIO} cy={570} giro={-2.2} sy={seg(t, f, f + 0.16, 0.4, 1, 'softLand')} op={seg(t, f, f + 0.06, 0, 1, 'cruise')}>
      <Tarja texto="de farmácia?" tam={122} cx={MEIO} cy={570} abre={seg(t, f, f + 0.34, 0.05, 1, 'snapSettle')} letra={sobe(t, f + 0.05, 0.02, 0.3, 40)} />
    </G>
  </G>;
};

/* 3 — "Calma!" desce como uma pluma; o espaço entre as letras expira. */
const Calma: React.FC<{t: number}> = ({t}) => {
  const a = ini('Calma!') - ANTES, k = seg(t, a, a + 0.75, 0, 1, 'softLand'), s = some(t, 5.32, 0.13);
  const resp = 0.5 - 0.5 * Math.cos((t - a) * 4.6);
  return <G cx={MEIO} cy={440} y={-90 * (1 - k) + 8 * resp} giro={3.5 * (1 - k) * Math.cos((t - a) * 5)} s={0.94 + 0.06 * s} op={seg(t, a, a + 0.16, 0, 1, 'softInOut') * s}>
    <Linha texto="Calma!" tam={228} track={-14 + 26 * k + 5 * resp} x={MEIO} y={512} traco={36} />
  </G>;
};

/* 4 — "sofá!" cai, amassa a almofada e volta. */
const Sofa: React.FC<{t: number}> = ({t}) => {
  const c = ini('sofá!'), s = seg(t, 7.94, 8.08, 0, 1, 'accelExit');
  const cai = seg(t, c - 0.13, c + 0.03, 0, 1, 'gentleIn'), v = Math.max(0, t - c - 0.03);
  const amassa = t > c + 0.03 ? Math.exp(-v * 5.2) * Math.cos(v * 17) : 0;
  const w = (n: string) => ini(n) - ANTES;
  const por = (at: [number, number][]) => (i: number): Pose => {const p = [...at].reverse().find((q) => i >= q[0])!; return sobe(t, p[1] - p[0] * 0.018)(i);};
  return <G cx={MEIO} cy={440} y={90 * s} op={1 - s}>
    <G y={6 * amassa} cx={MEIO} cy={350}>
      <Linha texto="Você não precisa" tam={100} x={MEIO} y={292} letra={por([[0, w('Você')], [4, w('não')], [7, w('precisa')]])} />
      <Linha texto="nem sair do" tam={118} x={MEIO} y={404} letra={por([[0, w('nem')], [3, w('sair')], [7, ini('do') - ANTES]])} />
    </G>
    <G cx={MEIO} cy={640} y={-120 * (1 - cai)} s={1.35 - 0.35 * cai} giro={-2 * cai} sx={1 + 0.09 * amassa} sy={1 - 0.2 * amassa} op={seg(t, c - 0.13, c - 0.07, 0, 1, 'cruise')}>
      <Tarja texto="sofá!" tam={196} cx={MEIO} cy={556} py={30} px={64} afunda={9 + 15 * amassa + 1.5 * Math.sin(t * 3)} />
    </G>
  </G>;
};

/* 5 — chama; o nome toma a frente; o WhatsApp entra como balão de conversa. */
const Chamar: React.FC<{t: number}> = ({t}) => {
  const f = ini('Farmácia') - ANTES, p = ini('pelo') - ANTES, w = ini('WhatsApp!') - ANTES, s = seg(t, 10.9, 11.04, 0, 1, 'accelExit');
  const troca = seg(t, p - 0.04, p + 0.24, 0, 1, 'softInOut'), kw = seg(t, w, w + 0.44, 0, 1, 'popOver');
  const toque = Math.sin(Math.PI * seg(t, ini('Tio') - 0.02, ini('Tio') + 0.24, 0, 1, 'cruise'));
  const tw = 122, ic = 100, folga = ic + 26;
  const ew = MEIO - medidaTarja('WhatsApp!', tw, 34, folga) / 2;
  return <G cx={MEIO} cy={440} s={1 - 0.12 * s} op={1 - s}>
    <G y={-50 * troca} op={1 - seg(t, p - 0.02, p + 0.12, 0, 1, 'accelExit')}>
      <Linha texto="É só chamar a" tam={116} x={MEIO} y={352} letra={(i) => {
        const a = [8.05, 8.27, 8.27, 8.47, 8.47, 8.47, 8.47, 8.47, 8.47, 8.83][i], k = seg(t, a, a + 0.36, 0, 1, 'popOver');
        return {s: 0.5 + 0.5 * k, y: 30 * (1 - k), op: seg(t, a, a + 0.08, 0, 1, 'cruise')};
      }} />
    </G>
    <G cx={MEIO} cy={480} y={-172 * troca} giro={-2.5 + 2 * toque} s={1 + 0.05 * toque}>
      <Tarja texto="Farmácia do Tio" tam={103} cx={MEIO} cy={478} abre={seg(t, f, f + 0.3, 0, 0.6, 'snapSettle') + seg(t, ini('do', 1) - 0.22, ini('do', 1), 0, 0.17) + seg(t, ini('Tio') - 0.24, ini('Tio') - 0.02, 0, 0.23)} letra={(i) => sobe(t, i < 8 ? f + 0.03 : i < 10 ? ini('do', 1) - ANTES - 0.16 : ini('Tio') - ANTES - 0.18, 0.018, 0.3, 50)(i)} />
    </G>
    <Linha texto="pelo" tam={92} x={MEIO} y={456} letra={sobe(t, p + 0.13, 0.02, 0.24, 40)} />
    <G cx={MEIO} cy={640} s={kw} giro={2 - 10 * (1 - kw)} op={seg(t, w, w + 0.05, 0, 1, 'cruise')}>
      <Tarja texto="WhatsApp!" tam={tw} cx={MEIO} cy={574} px={34} py={36} folgaE={folga} cor={VERDE_TARJA} base="#07662F" tinta={COR.branco}
        antes={<G cx={ew + 34 + ic / 2} cy={574} giro={12 * Math.exp(-Math.max(0, t - w - 0.2) * 3.2) * Math.sin((t - w) * 34)}>
          <g transform={`translate(${ew + 34} ${574 - ic / 2}) scale(${ic / 24})`}><path d={WHATS_PATH} fill={COR.branco} /></g></G>} />
    </G>
  </G>;
};

/* 6a — o pedido engata e sai pela direita junto com a motinha. */
const Pedido: React.FC<{t: number}> = ({t}) => {
  const a = ini('Faça') - ANTES, p = ini('pedido') - ANTES, s = seg(t, 12.0, 12.18, 0, 1, 'accelExit');
  const k = seg(t, p, p + 0.32, 0, 1, 'snapSettle'), re = seg(t, 11.9, 12.0, 0, 1, 'softInOut');
  return <G cx={MEIO} cy={440} x={-22 * re + 1150 * s} skew={-16 * s + 4 * re * (1 - s)}>
    <Linha texto="Faça seu" tam={138} x={MEIO} y={366} letra={(i) => sobe(t, (i < 4 ? a : ini('seu') - ANTES - 4 * 0.02), 0.02)(i)} />
    <G cx={MEIO} cy={510} giro={-3} s={0.6 + 0.4 * k} op={seg(t, p, p + 0.06, 0, 1, 'cruise')}>
      <Tarja texto="pedido" tam={186} cx={MEIO} cy={510} />
    </G>
  </G>;
};

/* 6b — cada linha chega da esquerda e freia, como a motinha na porta. */
const Receba: React.FC<{t: number}> = ({t}) => {
  const s = seg(t, 14.98, 15.14, 0, 1, 'accelExit');
  const chega = (a: number, d = 0.46): Pose => {
    const k = seg(t, a, a + d, 0, 1, 'whip'), v = Math.max(0, t - a - d * 0.62);
    return {x: -1100 * (1 - k), skew: -20 * (1 - k) + (t > a + d * 0.62 ? 7 * Math.exp(-v * 8) * Math.sin(v * 22) : 0)};
  };
  return <G cx={MEIO} cy={440} y={-70 * s} op={1 - s} x={5 * seg(t, 12.6, 15, 0, 1, 'cruise')}>
    <G cx={MEIO} cy={300} {...chega(ini('e') - 0.02, 0.4)}><Linha texto="e receba no" tam={112} x={MEIO} y={298} /></G>
    <G cx={MEIO} cy={430} {...chega(ini('conforto') - 0.1)}><G cx={MEIO} cy={430} giro={-2.2}><Tarja texto="conforto" tam={168} cx={MEIO} cy={416} /></G></G>
    <G cx={MEIO} cy={600} {...chega(ini('da') + 0.04, 0.4)}><Linha texto="da sua casa." tam={122} x={MEIO} y={632} traco={30} /></G>
  </G>;
};

/* 7 — cai a ficha. */
const JaSabe: React.FC<{t: number}> = ({t}) => {
  const j = ini('já') - ANTES, sa = ini('sabe!') - ANTES, s = some(t, 16.55, 0.13);
  const k = seg(t, j, j + 0.4, 0, 1, 'popOver'), b = Math.sin(Math.PI * seg(t, sa, sa + 0.26, 0, 1, 'cruise'));
  return <G cx={MEIO} cy={440} s={0.9 + 0.1 * s} op={s}>
    <Linha texto="Agora você" tam={138} x={MEIO} y={360} letra={(i) => sobe(t, i < 5 ? 15.18 : ini('você') - ANTES - 5 * 0.018)(i)} />
    <G cx={MEIO} cy={505} giro={-3 + 24 * (1 - k)} s={(0.4 + 0.6 * k) * (1 + 0.07 * b)} op={seg(t, j, j + 0.06, 0, 1, 'cruise')}>
      <Tarja texto="já sabe!" tam={184} cx={MEIO} cy={508} />
    </G>
  </G>;
};

/* 8 — pergunta inclina a cabeça; "Chama a" passa a bola para o logo. */
const Precisou: React.FC<{t: number}> = ({t}) => {
  const a = ini('Precisou?') - 0.03, s = seg(t, 17.36, 17.47, 0, 1, 'accelExit');
  return <G cx={MEIO} cy={350} y={-60 * s} op={1 - s} giro={-1.5 + 1.5 * seg(t, a, 17.5, 0, 1, 'cruise')}>
    <Linha texto="Precisou?" tam={168} x={MEIO} y={404} traco={32} letra={(i) => {
      const b = a + i * 0.03, k = seg(t, b, b + 0.4, 0, 1, 'popOver');
      return {y: 70 * (1 - k), s: 0.6 + 0.4 * k, giro: i === 8 ? 26 * (1 - k) + 5 * Math.sin((t - a) * 9) : 0, op: seg(t, b, b + 0.07, 0, 1, 'cruise')};
    }} />
  </G>;
};
const Chama: React.FC<{t: number}> = ({t}) => {
  const a = ini('Chama') - 0.01, k = seg(t, a, a + 0.38, 0, 1, 'popOver'), s = seg(t, 18.0, 18.13, 0, 1, 'accelExit');
  return <G cx={MEIO} cy={345} giro={-3} s={(0.5 + 0.5 * k) * (1 - 0.2 * s)} y={-50 * s} op={seg(t, a, a + 0.06, 0, 1, 'cruise') * (1 - s)}>
    <Tarja texto="Chama a" tam={150} cx={MEIO} cy={336} letra={(i) => (i === 5 ? sobe(t, ini('a', 1) - ANTES, 0, 0.2, 40)(i) : {})} />
  </G>;
};

const CENAS: [number, number, React.FC<{t: number}>][] = [
  [0, 2.12, Atencao], [2.13, 4.53, Precisando], [4.54, 5.46, Calma], [5.37, 8.09, Sofa], [8.04, 11.05, Chamar],
  [11.0, 12.2, Pedido], [12.12, 15.15, Receba], [15.16, 16.69, JaSabe], [16.68, 17.48, Precisou], [17.52, 18.14, Chama],
];
export const Textos: React.FC = () => {
  const t = useCurrentFrame() / useVideoConfig().fps;
  return <svg width={WIDTH} height={HEIGHT} viewBox={`0 0 ${WIDTH} ${HEIGHT}`} style={{position: 'absolute', inset: 0}}>
    {CENAS.map(([a, b, C], i) => (t >= a && t < b ? <C key={i} t={t} /> : null))}
  </svg>;
};
