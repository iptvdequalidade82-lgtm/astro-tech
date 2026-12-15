import React from 'react';
import {staticFile} from 'remotion';
import {C} from './config';

/* Motoboy em ilustração chapada (flat), de perfil, indo para a direita.
   Desenhado em SVG para animar rodas, suspensão e cabeça sem cara de IA.
   viewBox 600 x 420, chão em y = 402. */

export type Paleta = {
  moto: string;
  motoSombra: string;
  jaqueta: string;
  calca: string;
  capacete: string;
  faixa: string;
  caixa: string;
  caixaBorda: string;
  pneu: string;
  aro: string;
  pele: string;
  frBranco?: boolean;
};

export const PAL_CLARO: Paleta = {
  moto: C.red,
  motoSombra: C.redDeep,
  jaqueta: C.navy,
  calca: C.navy2,
  capacete: C.red,
  faixa: C.white,
  caixa: C.white,
  caixaBorda: C.navy,
  pneu: C.navy,
  aro: '#C9CFDA',
  pele: '#E9B48C',
};

export const PAL_AZUL: Paleta = {
  ...PAL_CLARO,
  jaqueta: C.white,
  calca: '#C9CFDA',
  capacete: C.red,
  faixa: C.white,
  caixaBorda: C.white,
  pneu: '#061026',
  aro: C.white,
};

export const PAL_VERMELHO: Paleta = {
  ...PAL_CLARO,
  moto: C.white,
  motoSombra: '#D9DEE8',
  jaqueta: C.navy,
  capacete: C.white,
  faixa: C.navy,
  caixa: C.navy,
  caixaBorda: C.navy,
  frBranco: true,
};

const Roda: React.FC<{cx: number; cy: number; giro: number; p: Paleta}> = ({cx, cy, giro, p}) => (
  <g>
    <circle cx={cx} cy={cy} r={58} fill={p.pneu} />
    <circle cx={cx} cy={cy} r={34} fill={p.aro} />
    <g transform={`rotate(${giro} ${cx} ${cy})`}>
      {[0, 72, 144, 216, 288].map((a) => (
        <rect key={a} x={cx - 4} y={cy - 32} width={8} height={30} rx={4} fill={p.pneu} transform={`rotate(${a} ${cx} ${cy})`} />
      ))}
    </g>
    <circle cx={cx} cy={cy} r={10} fill={p.pneu} />
  </g>
);

export const Motoboy: React.FC<{
  f: number;
  width: number;
  pal?: Paleta;
  velocidade?: number; // 0 = parado, 1 = rodando
  fumaca?: boolean;
  giro?: number; // ângulo das rodas (quando o deslocamento é conhecido)
}> = ({f, width, pal = PAL_CLARO, velocidade = 1, fumaca = true, giro: giroFixo}) => {
  const p = pal;
  const giro = giroFixo ?? f * 24;
  const bob = Math.sin(f * 0.9) * 3 * velocidade; // suspensão
  const cabeca = Math.sin(f * 0.45 + 1) * 1.6 * velocidade;
  const h = (width * 420) / 600;
  return (
    <svg width={width} height={h} viewBox="0 0 600 420" style={{overflow: 'visible', display: 'block'}}>
      {/* sombra no chão */}
      <ellipse cx={315} cy={404} rx={250} ry={10} fill="rgba(0,0,0,0.18)" />
      {/* fumaça */}
      {fumaca &&
        velocidade > 0 &&
        [0, 1, 2].map((i) => {
          const t = ((f * 0.05 + i / 3) % 1 + 1) % 1;
          return <circle key={i} cx={52 - t * 130} cy={318 - t * 30} r={8 + t * 22} fill={p.aro} opacity={0.55 * (1 - t) * Math.min(1, velocidade)} />;
        })}
      <Roda cx={150} cy={344} giro={giro} p={p} />
      <Roda cx={478} cy={344} giro={giro} p={p} />
      <g transform={`translate(0 ${bob})`}>
        {/* garfo dianteiro */}
        <line x1={448} y1={150} x2={478} y2={340} stroke={p.pneu} strokeWidth={16} strokeLinecap="round" />
        {/* paralama dianteiro */}
        <path d="M 412 304 C 420 262 532 256 548 300 L 532 304 C 516 276 438 280 428 306 Z" fill={p.moto} />
        {/* carenagem traseira (cobre a roda de trás) */}
        <path d="M 56 312 C 56 252 104 220 180 220 L 306 220 C 326 220 334 238 328 258 L 316 304 L 236 304 C 222 276 196 262 152 262 C 112 262 90 284 84 312 Z" fill={p.moto} />
        <path d="M 236 304 L 316 304 L 312 318 L 240 318 Z" fill={p.motoSombra} />
        {/* lanterna traseira */}
        <rect x={52} y={262} width={16} height={26} rx={6} fill={C.redDeep} />
        {/* assoalho */}
        <path d="M 236 300 L 402 300 L 410 326 L 228 326 Z" fill={p.motoSombra} />
        {/* escudo frontal */}
        <path d="M 380 326 L 422 326 C 462 300 476 240 466 132 L 438 128 C 434 214 408 274 378 300 Z" fill={p.moto} />
        {/* farol */}
        <ellipse cx={468} cy={176} rx={11} ry={18} fill="#FFF4C2" />
        {/* guidão */}
        <line x1={426} y1={126} x2={466} y2={116} stroke={p.pneu} strokeWidth={14} strokeLinecap="round" />
        {/* banco */}
        <path d="M 140 222 C 140 200 160 194 196 194 L 296 194 C 318 194 326 208 322 222 Z" fill={p.pneu} />
        {/* bauzinho de entrega com a marca */}
        <rect x={64} y={70} width={150} height={128} rx={16} fill={p.caixa} stroke={p.caixaBorda} strokeWidth={8} />
        <rect x={96} y={194} width={88} height={12} rx={4} fill={p.pneu} />
        <image
          href={staticFile('img/fr.png')}
          x={86}
          y={98}
          width={106}
          height={59}
          preserveAspectRatio="xMidYMid meet"
          style={p.frBranco ? {filter: 'brightness(0) invert(1)'} : undefined}
        />
        {/* perna */}
        <path d="M 250 186 L 352 196" stroke={p.calca} strokeWidth={46} strokeLinecap="round" />
        <path d="M 352 196 L 376 290" stroke={p.calca} strokeWidth={40} strokeLinecap="round" />
        <path d="M 352 296 L 410 296 C 414 296 416 288 410 284 L 372 276 Z" fill={p.pneu} />
        {/* tronco (jaqueta) */}
        <path d="M 226 196 C 222 150 248 104 292 92 L 330 100 C 330 150 306 192 282 204 Z" fill={p.jaqueta} />
        {/* braço */}
        <path d="M 312 112 L 372 160 L 428 128" fill="none" stroke={p.jaqueta} strokeWidth={30} strokeLinecap="round" strokeLinejoin="round" />
        <circle cx={430} cy={126} r={14} fill={p.pneu} />
        {/* pescoço + capacete */}
        <g transform={`rotate(${cabeca} 316 92)`}>
          <rect x={300} y={74} width={26} height={24} fill={p.pele} />
          <path d="M 268 60 C 268 18 300 0 330 2 C 366 4 386 30 384 64 L 384 76 L 276 80 C 270 76 268 68 268 60 Z" fill={p.capacete} />
          {/* faixa do capacete */}
          <path d="M 272 50 C 286 24 316 12 344 14 L 342 26 C 318 26 294 36 282 56 Z" fill={p.faixa} />
          {/* viseira */}
          <path d="M 340 34 C 362 34 382 44 386 62 L 386 72 L 344 72 C 336 60 334 46 340 34 Z" fill={C.navy} />
          <path d="M 350 40 C 364 42 374 48 378 56" stroke="rgba(255,255,255,0.55)" strokeWidth={5} fill="none" strokeLinecap="round" />
        </g>
      </g>
    </svg>
  );
};
