import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {CONTATO, COR, HEIGHT, WIDTH} from '../config';
import {mistura, seg} from '../lib/tempo';
import {M, PALAVRAS} from '../tempos';
import {G, Linha, Tarja, type Pose} from '../texto/pecas';
import {ANEL, BARRAS, BOCA_LOGO, CIRCULO, COVINHA_ESPESSURA, COVINHAS, DO, FARMACIA, I, OLHOS_LOGO, ROSTO_LOGO, T} from './logo';
import {VERDE_TARJA, WHATS_PATH} from './whats';
import {compor} from './tipo';

const MEIO = WIDTH / 2;
const depois = (p: string, min: number) => PALAVRAS.find((w) => w[0] === p && w[1] >= min)![1];
const FALA = {
  farmacia: depois('Farmácia', 18), do: depois('do', 18), tio: depois('Tio!', 18), nosso: depois('Nosso', 19), delivery: depois('delivery', 19),
  facilita: depois('facilita', 19), a: depois('a', 20.5), sua: depois('sua', 20), vida: depois('vida!', 20),
};
const {cx: RX0, cy: RY0, rx: RRX} = ROSTO_LOGO;
const cola = (o: number) => `rotate(${o})`;

/** A carinha em coordenadas do logo, centrada em (0,0). fechaE/fechaD: 0 aberto, 1 fechado (vira arco de riso). */
const Rosto: React.FC<{fechaE: number; fechaD: number; riso: number}> = ({fechaE, fechaD, riso}) => <g transform={`translate(${-RX0} ${-RY0})`}>
  <ellipse cx={RX0} cy={RY0} rx={RRX - 2} ry={ROSTO_LOGO.ry - 2} fill={COR.amarelo} />
  <path d={ANEL} fill={COR.azul} fillRule="evenodd" />
  {OLHOS_LOGO.map((o, i) => {
    const f = i ? fechaD : fechaE;
    return <g key={i} transform={`translate(${o.cx} ${o.cy}) ${cola(o.giro * (1 - f))}`}>
      {f < 0.72 ? <ellipse rx={o.rx + 2 * f} ry={o.ry * (1 - f)} fill={COR.azul} /> : <path d="M-9 3.2Q0 -7.5 9 3.2" fill="none" stroke={COR.azul} strokeWidth={4.6} strokeLinecap="round" />}
    </g>;
  })}
  <G cx={521} cy={345} sx={1 + 0.02 * riso} sy={1 + 0.14 * riso}>
    <path d={BOCA_LOGO} fill={COR.azul} />
    {COVINHAS.map((d, i) => <path key={i} d={d} fill="none" stroke={COR.azul} strokeWidth={COVINHA_ESPESSURA} strokeLinecap="round" />)}
  </G>
</g>;

const roda = (x: number, t: number) => <g transform={`translate(${x} 0) rotate(${t * 520})`}>
  <circle r={27} fill={COR.azulEscuro} /><circle r={14} fill={COR.branco} /><path d="M-14 0H14M0 -14V14" stroke={COR.azulEscuro} strokeWidth={4} />
</g>;
/** Motinha 2D no espírito do destaque "Entrega" do Instagram deles. Origem no chão, entre as rodas; anda para +x. */
const Motinha: React.FC<{t: number}> = ({t}) => {
  const q = 2.2 * Math.sin(t * 21);
  return <g strokeLinejoin="round" strokeLinecap="round">
    {[0, 1, 2].map((i) => {const f = (t * 2.3 + i * 0.37) % 1; return <path key={i} d={`M${-150 - 60 * f} ${-50 - i * 38}h${-70 + 30 * f}`} stroke={COR.branco} strokeWidth={8} opacity={1 - f} />;})}
    <g transform="translate(0 -27)">{roda(-66, t)}{roda(76, t)}</g>
    <g transform={`translate(0 ${q - 27})`}>
      <path d="M76 0L56 -92" stroke={COR.azulEscuro} strokeWidth={11} />
      <path d="M-100 -8Q-98 -52 -52 -54H-6Q4 -54 8 -40L12 -22H34Q46 -22 50 -36L62 -84" fill="none" stroke={COR.amarelo} strokeWidth={26} />
      <path d="M-100 -8Q-98 -52 -52 -54H-6Q4 -54 8 -40L12 -8Z" fill={COR.amarelo} stroke={COR.amarelo} strokeWidth={14} />
      <path d="M58 -88l-20 -12" stroke={COR.azulEscuro} strokeWidth={10} />
      <path d="M-58 -72H-4" stroke={COR.azulEscuro} strokeWidth={15} />
      <path d="M-22 -80L22 -72L26 -24" fill="none" stroke={COR.azulEscuro} strokeWidth={23} />
      <path d="M-24 -88L-14 -136" stroke={COR.amarelo} strokeWidth={41} />
      <path d="M-12 -134L16 -104L42 -106" fill="none" stroke={COR.azulEscuro} strokeWidth={21} />
      <path d="M-12 -134L16 -104L42 -106" fill="none" stroke={COR.amarelo} strokeWidth={16} />
      <circle cx={43} cy={-106} r={9} fill="#F2B98A" />
      <circle cx={-4} cy={-180} r={29} fill="#F2B98A" />
      <path d="M-37 -174A34 34 0 0 1 29 -190L30 -182H4L-2 -160H-30Q-36 -164 -37 -174Z" fill={COR.branco} />
      <rect x={-136} y={-150} width={80} height={76} rx={11} fill={COR.amarelo} stroke={COR.branco} strokeWidth={8} />
      <g transform="translate(-96 -112) scale(.33)"><Rosto fechaE={0} fechaD={0} riso={0} /></g>
    </g>
  </g>;
};

/** Quadro final inteiro. Vale com e sem número em CONTATO. */
export const Assinatura: React.FC = () => {
  const t = useCurrentFrame() / useVideoConfig().fps;
  if (t < M.troca2D) return null;

  // Logo: primeiro grande no centro (raio 462), depois sobe para o topo da assinatura (raio 272).
  const sobe = seg(t, 18.98, 19.32, 0, 1, 'softInOut');
  const R = mistura(462, 272, sobe), cy = mistura(860, 496, sobe), e = R / CIRCULO.r;
  const L = (x: number, y: number) => [MEIO + (x - CIRCULO.cx) * e, cy + (y - CIRCULO.cy) * e];

  // Rosto: puxa fôlego, viaja em arco e assenta no lugar do "O".
  const folego = 1 + 0.035 * seg(t, 17.78, 17.94, 0, 1, 'softInOut');
  const v = seg(t, 17.94, 18.44, 0, 1, 'softInOut');
  const assenta = t > 18.4 ? Math.exp(-(t - 18.4) * 8) * Math.sin((t - 18.4) * 24) : 0;
  const batida = t > FALA.tio ? Math.exp(-(t - FALA.tio) * 8) * Math.sin((t - FALA.tio) * 22) : 0;
  const [ox, oy] = L(RX0, RY0);
  const esc = Math.exp(mistura(Math.log((430 / RRX) * folego), Math.log(e), v));
  const fx = mistura(MEIO, ox, v) - 40 * Math.sin(Math.PI * v), fy = mistura(860, oy, v) + 60 * Math.sin(Math.PI * v);
  const pisca = (a: number) => Math.sin(Math.PI * seg(t, a, a + 0.18, 0, 1, 'cruise'));
  const pi = Math.max(pisca(17.6), pisca(18.98));
  const piscadela = seg(t, 21.86, 21.95, 0, 1, 'softInOut') * (1 - seg(t, 22.26, 22.38, 0, 1, 'softInOut'));

  // O azul fecha em volta do círculo amarelo do logo.
  const abre = seg(t, 17.98, 18.5, 1160, 0, 'whip') + (t > 18.35 ? -14 * Math.exp(-(t - 18.35) * 7) * Math.sin((t - 18.35) * 20) : 0);
  const derivaS = 1 + 0.012 * seg(t, 19.6, 22.8, 0, 1, 'cruise');

  const letra = (a: number) => (i: number): Pose => {
    const b = a + i * 0.03, k = seg(t, b, b + 0.34, 0, 1, 'popOver');
    return {y: 46 * (1 - k), s: 0.35 + 0.65 * k, op: seg(t, b, b + 0.06, 0, 1, 'cruise')};
  };
  const peca = (d: string, i: number, a: number, cx: number) => <G key={d} cx={cx} cy={262} {...letra(a)(i)}><path d={d} fill={COR.azul} fillRule="evenodd" /></G>;
  const xF = [163, 199, 248, 296, 347, 393, 426, 460];
  const kT = seg(t, FALA.tio - 0.09, FALA.tio + 0.3, 0, 1, 'popOver'), kI = seg(t, FALA.tio - 0.03, FALA.tio + 0.36, 0, 1, 'popOver');

  const frase = (a: number, d = 60) => (i: number): Pose => {const b = a - 0.05 + i * 0.018, k = seg(t, b, b + 0.32, 0, 1, 'softLand'); return {y: d * (1 - k), op: seg(t, b, b + 0.09, 0, 1, 'cruise')};};
  const kf = seg(t, FALA.facilita - 0.05, FALA.facilita + 0.42, 0, 1, 'popOver');
  const bv = t > FALA.vida ? Math.exp(-(t - FALA.vida) * 7) * Math.sin((t - FALA.vida) * 20) : 0;

  const num = CONTATO.whatsapp, chamada = num ?? 'Chama no WhatsApp', tamN = num ? 83 : 64;
  const ic = 104, wn = compor(chamada, 900, tamN).largura, wb = ic + 26 + wn + 2 * 40, xb = MEIO - wb / 2, yb = 1306, hb = 142;
  const kb = seg(t, 20.6, 21.0, 0, 1, 'snapSettle'), kc = seg(t, 20.95, 21.3, 0, 1, 'softLand');
  const brilho = 1 + 0.018 * Math.sin(Math.max(0, t - 21.3) * 4.4);
  const chao = seg(t, 19.2, 19.7, 0, 1, 'softLand');

  return <svg width={WIDTH} height={HEIGHT} viewBox={`0 0 ${WIDTH} ${HEIGHT}`} style={{position: 'absolute', inset: 0}} opacity={seg(t, M.troca2D - 0.017, M.troca2D + 0.05, 0, 1, 'softInOut')}>
    <rect width={WIDTH} height={HEIGHT} fill={t > 17.95 ? COR.azul : COR.amarelo} />
    {/* chão em sorriso, com a motinha passando */}
    {t > 19.15 ? <g transform={`translate(0 ${420 * (1 - chao)})`}>
      <path d={`M-40 1722Q540 1882 1120 1722V2000H-40Z`} fill={COR.azulEscuro} />
      <path d={`M-40 1750Q540 1910 1120 1750V2000H-40Z`} fill={COR.amarelo} />
      {(() => {const x = mistura(-220, 790, seg(t, 19.55, 22.95, 0, 1, 'glide')), u = (x + 40) / 1160, y = 1750 + 320 * u * (1 - u); return <g transform={`translate(${x} ${y + 6}) rotate(${(Math.atan2(320 * (1 - 2 * u), 1160) * 180) / Math.PI}) scale(1.3)`}><Motinha t={t} /></g>;})()}
    </g> : null}
    <G cx={MEIO} cy={860} s={derivaS}>
      {t > 19 ? [1.5, 1.24].map((q, i) => <circle key={q} cx={MEIO} cy={cy} r={R * q * (seg(t, 19.02 + i * 0.05, 19.6 + i * 0.05, 0.6, 1, 'popOver') + 0.012 * Math.sin(t * 3 - i))} fill={i ? '#1C66C0' : '#1358AD'} />) : null}
      <circle cx={MEIO} cy={cy} r={R + abre + 6 * batida} fill={COR.amarelo} />
      <g transform={`translate(${MEIO} ${cy}) scale(${e}) translate(${-CIRCULO.cx} ${-CIRCULO.cy})`}>
        {FARMACIA.map((d, i) => peca(d, i, FALA.farmacia - 0.05, xF[i]))}
        {DO.map((d, i) => peca(d, i, FALA.do - 0.05, i ? 574 : 527))}
        {kT > 0 ? <G cx={306} cy={419} sy={kT} sx={0.8 + 0.2 * kT}><path d={T} fill={COR.azul} /></G> : null}
        {kI > 0 ? <G cx={411} cy={419} sy={kI} sx={0.8 + 0.2 * kI}>{I.map((d) => <path key={d} d={d} fill={COR.azul} />)}</G> : null}
        {BARRAS.map((d, i) => {const a = FALA.tio + 0.05 + (7 - i) * 0.022, k = seg(t, a, a + 0.24, 0, 1, 'whip'); return k > 0 ? <G key={d} x={40 * (1 - k)} op={Math.min(1, k * 2)}><path d={d} fill={COR.azul} /></G> : null;})}
      </g>
      <G x={fx} y={fy} s={esc} sx={1 + 0.1 * assenta + 0.04 * batida} sy={1 - 0.1 * assenta - 0.04 * batida} giro={-13 * Math.sin(Math.PI * v) - 7 * piscadela}>
        <Rosto fechaE={pi} fechaD={Math.max(pi, piscadela)} riso={Math.max(0.5 * pi, piscadela)} />
      </G>

      {t > 19.1 ? <>
        <Linha texto="Nosso delivery" tam={104} x={MEIO} y={884} cor={COR.branco} contorno={null} letra={(i) => (i < 5 ? frase(FALA.nosso)(i) : frase(FALA.delivery - 5 * 0.018)(i))} />
        <G cx={MEIO} cy={1008} giro={-2.5 - 8 * (1 - kf)} s={0.45 + 0.55 * kf} op={seg(t, FALA.facilita - 0.05, FALA.facilita + 0.02, 0, 1, 'cruise')}>
          <Tarja texto="facilita" tam={164} cx={MEIO} cy={1004} py={24} cor={COR.amarelo} base={COR.azulEscuro} tinta={COR.azul} borda={null} />
        </G>
        <G cx={MEIO} cy={1160} s={1 + 0.05 * bv}>
          <Linha texto="a sua vida!" tam={104} x={MEIO} y={1190} cor={COR.branco} contorno={null} letra={(i) => (i < 1 ? frase(FALA.a)(i) : i < 4 ? frase(FALA.sua - 0.018)(i) : frase(FALA.vida - 4 * 0.018)(i))} />
        </G>
        {kb > 0 ? <G cx={MEIO} cy={yb} s={brilho} sx={0.3 + 0.7 * kb} sy={0.6 + 0.4 * kb} op={Math.min(1, kb * 3)}>
          <rect x={xb} y={yb - hb / 2 + 10} width={wb} height={hb} rx={hb / 2} fill={COR.azulEscuro} />
          <rect x={xb} y={yb - hb / 2} width={wb} height={hb} rx={hb / 2} fill={VERDE_TARJA} stroke={COR.branco} strokeWidth={6} />
          <g transform={`translate(${xb + 36} ${yb - ic / 2}) scale(${ic / 24})`}><path d={WHATS_PATH} fill={COR.branco} /></g>
          <Linha texto={chamada} tam={tamN} ancora="e" x={xb + 36 + ic + 26} y={yb + tamN * 0.354} cor={COR.branco} contorno={null} />
        </G> : null}
        <G y={40 * (1 - kc)} op={kc}>
          <Linha texto={CONTATO.instagram} peso={800} tam={50} x={MEIO} y={1440} cor={COR.amarelo} contorno={null} />
          <Linha texto={CONTATO.cidade} peso={600} tam={38} x={MEIO} y={1494} cor={COR.branco} contorno={null} />
        </G>
      </> : null}
    </G>
  </svg>;
};
