import React from 'react';
import {useCurrentFrame} from 'remotion';
import {anim, keys} from '../lib/motion';
import {COR} from '../config';
import {Cruz} from './Conversa';

/* Casa em corte, em coordenadas do mundo: o sofá mora dentro dela. */
const X0 = -290;
const X1 = 1370;
const CHAO = 1440;
const BEIRAL = 96;
const CUME = -800;
const MEIO = (X0 + X1) / 2;
const PAREDE = 54;
const CREME = '#FFF0C9';
const FAIXA = '#FFE08A';
const OURO_ESCURO = '#C9990F';
/** Sombra chapada das peças na parede: luz do alto, à esquerda, como no sofá. */
const SOMBRA = '#E9D194';

export type TemposCasa = {sobe: number; porta: number; janela: number; quadro: number; telhado: number};

/** Peça que nasce do próprio apoio, com um único estilo de rebote. */
const Nasce: React.FC<{f: number; de: number; ox: number; oy: number; children: React.ReactNode}> = ({f, de, ox, oy, children}) => {
  if (f < de) return null;
  const s = anim(f, {from: 0.25, to: 1, start: de, frames: 13, ease: 'popOver'});
  return <g transform={`translate(${ox} ${oy}) scale(${s}) translate(${-ox} ${-oy})`}>{children}</g>;
};

export const Casa: React.FC<{t: TemposCasa}> = ({t}) => {
  const f = useCurrentFrame();
  if (f < t.sobe) return null;
  const altura = CHAO - BEIRAL;
  const parede = (atraso: number) => altura * keys(f, [[t.sobe + atraso, 0], [t.sobe + atraso + 10, 1.05, 'whip'], [t.sobe + atraso + 16, 1, 'softInOut']]);
  const fundo = parede(0);
  const esq = parede(2);
  const dir = parede(4);
  const larg = anim(f, {from: 0, to: 1, start: t.sobe, frames: 9, ease: 'whip'});
  // Queda acelerada, batida seca e um assentar curto.
  const cai = keys(f, [[t.telhado - 8, -1500], [t.telhado, 0, 'gentleIn'], [t.telhado + 2, 22, 'glide'], [t.telhado + 8, 0, 'popOver']]);
  const achata = keys(f, [[t.telhado, 1], [t.telhado + 2, 0.982, 'glide'], [t.telhado + 9, 1, 'popOver']]);
  return (
    <svg width="3000" height="3000" viewBox="-960 -1200 3000 3000" style={{position: 'absolute', left: -960, top: -1200, overflow: 'visible'}}>
      <g transform={`translate(0 ${CHAO}) scale(1 ${achata}) translate(0 ${-CHAO})`}>
        <rect x={X0} y={CHAO - fundo} width={X1 - X0} height={fundo} fill={CREME} />
        <clipPath id="casa-parede"><rect x={X0} y={CHAO - Math.min(fundo, altura)} width={X1 - X0} height={fundo} /></clipPath>
        <g clipPath="url(#casa-parede)">
          <rect x={X0} y={1010} width={X1 - X0} height={430} fill={FAIXA} />
          {Array.from({length: 14}, (_, i) => <rect key={i} x={X0 + 40 + i * 124} y={1030} width="62" height="410" fill="#FFD766" />)}
          <rect x={X0} y={1000} width={X1 - X0} height={20} fill="#fff" />
          {/* rodapé e chão: a linha some atrás do assento do sofá */}
          <rect x={X0} y={1214} width={X1 - X0} height={26} fill="#fff" />
          <rect x={X0} y={1240} width={X1 - X0} height={200} fill={COR.ouro} />
        </g>

        <Nasce f={f} de={t.porta} ox={1150} oy={1240}>
          <path d="M970 1240V428q0-22 22-22h316q22 0 22 22v812z" fill="#fff" />
          <rect x={992} y={428} width={316} height={812} rx={8} fill="#E8E1D6" />
          <rect x={998} y={434} width={304} height={806} rx={6} fill={COR.vermelho} />
          {[[1030, 470], [1158, 470], [1030, 640], [1158, 640]].map(([x, y]) => (
            <g key={`${x}-${y}`}>
              <rect x={x} y={y} width={112} height={142} rx={10} fill={COR.vermelhoEscuro} />
              <rect x={x + 10} y={y + 10} width={92} height={122} rx={5} fill={y < 600 ? COR.amarelo : COR.vermelho} />
              {y < 600 && <path d={`M${x + 10} ${y + 92}L${x + 72} ${y + 10}h24L${x + 10} ${y + 124}z`} fill="#fff" opacity={0.42} />}
            </g>
          ))}
          <rect x={1030} y={890} width={240} height={300} rx={10} fill={COR.vermelhoEscuro} />
          <rect x={1040} y={900} width={220} height={280} rx={5} fill={COR.vermelho} />
          <rect x={1012} y={805} width={14} height={62} rx={7} fill={COR.vermelhoEscuro} />
          <rect x={1012} y={828} width={54} height={15} rx={7} fill={COR.vermelhoEscuro} />
          <rect x={1008} y={800} width={14} height={62} rx={7} fill={COR.amarelo} />
          <rect x={1008} y={822} width={54} height={15} rx={7} fill={COR.amarelo} />
        </Nasce>

        <Nasce f={f} de={t.janela} ox={84} oy={900}>
          <g transform="translate(24 0)">
          <path d="M334 410v26h-16q-2 160-28 264v216h-428v-26h408V410z" fill={SOMBRA} />
          <rect x={-150} y={430} width={420} height={450} rx={20} fill="#fff" />
          <rect x={-120} y={460} width={360} height={390} fill={COR.amarelo} />
          <circle cx={112} cy={556} r={40} fill="#fff" />
          <path d="M-120 790q90-110 190-40t170-50v150h-360z" fill={COR.ouro} />
          <path d="M60 460v390M-120 640h360" stroke="#fff" strokeWidth="18" />
          <path d="M-120 640L30 460h26L-120 672zM70 850L240 646v44L106 850z" fill="#fff" opacity={0.3} />
          <path d="M-190 418h170q-6 250-120 400h-50zM310 418h-170q6 250 120 400h50z" fill={COR.vermelho} />
          <path d="M-150 418q0 230-14 400M-96 418q-4 190-50 330M270 418q0 230 14 400M216 418q4 190 50 330" stroke={COR.vermelhoEscuro} strokeWidth="9" fill="none" />
          <rect x={-216} y={396} width={552} height={26} rx={13} fill={OURO_ESCURO} />
          <rect x={-176} y={872} width={472} height={32} rx={10} fill="#fff" />
          </g>
        </Nasce>

        <Nasce f={f} de={t.quadro} ox={790} oy={440}>
          <g transform="translate(230 -64)">
          <rect x={459} y={416} width={230} height={230} rx={20} fill={SOMBRA} />
          <rect x={445} y={400} width={230} height={230} rx={20} fill={COR.vermelho} />
          <rect x={469} y={424} width={182} height={182} rx={8} fill="#fff" />
          <g transform="translate(502 457)"><Cruz t={116} /></g>
          </g>
        </Nasce>

        <rect x={X0} y={CHAO - esq} width={PAREDE} height={esq} fill="#fff" />
        <rect x={X1 - PAREDE} y={CHAO - dir} width={PAREDE} height={dir} fill="#fff" />
        <rect x={X0 + PAREDE} y={CHAO - esq} width={12} height={esq} fill="#EBD9A0" />
        <rect x={MEIO - ((X1 - X0) / 2 + 70) * larg} y={CHAO} width={(X1 - X0 + 140) * larg} height={62} rx={16} fill={COR.vermelhoEscuro} />

        {f >= t.telhado - 8 && (
          <g transform={`translate(0 ${cai})`}>
            <g transform={`translate(0 ${anim(f, {from: 190, to: 0, start: t.telhado + 2, frames: 11, ease: 'popOver'})})`}>
              <rect x={960} y={-620} width={170} height={480} fill={COR.vermelhoEscuro} />
              <rect x={1096} y={-620} width={34} height={480} fill="#8E0206" />
              <rect x={960} y={-594} width={170} height={16} fill="#8E0206" />
              <rect x={934} y={-656} width={222} height={62} rx={14} fill="#fff" />
            </g>
            <path d={`M${X0} ${BEIRAL + 2}L${MEIO} ${CUME + 40}L${X1} ${BEIRAL + 2}H${X1 - PAREDE}v40H${X0 + PAREDE}v-40z`} fill={CREME} />
            <clipPath id="casa-dentro"><path d={`M${X0} ${BEIRAL}L${MEIO} ${CUME}L${X1} ${BEIRAL}V${CHAO}H${X0}z`} /></clipPath>
            <g clipPath="url(#casa-dentro)"><path d={`M${X0 - 58} ${BEIRAL + 24}L${MEIO} ${CUME + 52}L${X1 + 58} ${BEIRAL + 24}`} fill="none" stroke={OURO_ESCURO} strokeOpacity=".28" strokeWidth="96" strokeLinejoin="round" transform="translate(0 34)" /></g>
            <path d={`M${X0 - 62} ${BEIRAL + 12}L${MEIO} ${CUME + 26}L${X1 + 62} ${BEIRAL + 12}`} fill="none" stroke={COR.vermelho} strokeWidth="112" strokeLinejoin="round" strokeLinecap="round" />
            <path d={`M${X0 - 40} ${BEIRAL + 46}L${MEIO} ${CUME + 78}L${X1 + 40} ${BEIRAL + 46}`} fill="none" stroke="#fff" strokeWidth="20" strokeLinejoin="round" strokeLinecap="round" />
          </g>
        )}
      </g>
    </svg>
  );
};
