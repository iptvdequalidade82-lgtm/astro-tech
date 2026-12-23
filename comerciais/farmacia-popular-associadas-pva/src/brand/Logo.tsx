import React from 'react';
import {C} from '../config';
import {ARENA, ARENA_TRANSFORM} from './arena';
import {ASSOCIADAS, FARMACIAS, LOGO_BOX, LOGO_ONLY_BOX, SIMBOLO, SLOGAN} from './logoPaths';

/** Caixas de cada peça no espaço da página do manual. */
export const PART = {
  farmacias: {x: 287.1, y: 249.8, w: 142, h: 23.7},
  associadas: {x: 278.3, y: 276.4, w: 251.7, h: 36.2},
  simbolo: {x: 518.8, y: 255.9, w: 44.7, h: 40.3, cx: 541.15, cy: 276.05},
  slogan: {x: 311.9, y: 328.9, w: 180.2, h: 15.8},
};

type Props = {
  width: number;
  /** 'cor' = versão principal (fundo claro); 'branco' = lettering branco + símbolo laranja (fundo verde institucional);
   *  'monoBranco' = tudo branco (fundo colorido não institucional). */
  versao?: 'cor' | 'branco' | 'monoBranco';
  slogan?: boolean;
  /** Progresso 0→1 de cada peça (animação de entrada). */
  pFarm?: number;
  pAssoc?: number;
  pSym?: number;
  pSlogan?: number;
  /** Nome da unidade, 'ARENA PANTANAL' (0 = sem). Com ele, o slogan desce para não encostar. */
  pArena?: number;
  symSpin?: number; // graus extras de giro do símbolo
};

const Paths: React.FC<{d: string[]; fill: string}> = ({d, fill}) => (
  <g fill={fill}>
    {d.map((p, i) => (
      <path key={i} d={p} />
    ))}
  </g>
);

export const Logo: React.FC<Props> = ({width, versao = 'cor', slogan = false, pFarm = 1, pAssoc = 1, pSym = 1, pSlogan = 1, pArena = 0, symSpin = 0}) => {
  const box = slogan ? LOGO_BOX : LOGO_ONLY_BOX;
  const height = (width * box.h) / box.w;
  const farm = versao === 'cor' ? C.orange : C.white;
  const assoc = versao === 'cor' ? C.teal : C.white;
  const sym = versao === 'monoBranco' ? C.white : C.orange;
  const sl = versao === 'cor' ? C.gray80 : C.white;
  const id = React.useId().replace(/:/g, '');
  const S = PART.simbolo;
  const unidade = versao === 'monoBranco' ? C.white : C.orange;
  return (
    <svg width={width} height={height} viewBox={`${box.x} ${box.y} ${box.w} ${box.h}`} style={{display: 'block', overflow: 'visible'}}>
      <defs>
        <clipPath id={`f${id}`}>
          <rect x={PART.farmacias.x - 4} y={PART.farmacias.y - 8} width={(PART.farmacias.w + 8) * pFarm} height={PART.farmacias.h + 10} />
        </clipPath>
        <clipPath id={`a${id}`}>
          <rect x={PART.associadas.x - 6} y={PART.associadas.y - 3} width={PART.associadas.w + 14} height={PART.associadas.h + 6} />
        </clipPath>
        <clipPath id={`u${id}`}>
          <rect x={388} y={314} width={164 * pArena} height={18} />
        </clipPath>
        <clipPath id={`s${id}`}>
          <rect x={PART.slogan.x - 2} y={PART.slogan.y - 2} width={(PART.slogan.w + 4) * pSlogan} height={PART.slogan.h + 6} />
        </clipPath>
      </defs>
      <g clipPath={`url(#f${id})`} opacity={pFarm > 0 ? 1 : 0}>
        <g transform={`translate(${(1 - pFarm) * -30} 0)`}>
          <Paths d={FARMACIAS} fill={farm} />
        </g>
      </g>
      <g clipPath={`url(#a${id})`}>
        <g transform={`translate(0 ${(1 - pAssoc) * 42})`}>
          <Paths d={ASSOCIADAS} fill={assoc} />
        </g>
      </g>
      {pSym > 0.001 && (
        <g transform={`translate(${S.cx} ${S.cy}) rotate(${(1 - pSym) * -200 + symSpin}) scale(${pSym}) translate(${-S.cx} ${-S.cy})`}>
          <Paths d={SIMBOLO} fill={sym} />
        </g>
      )}
      {pArena > 0 && (
        <g clipPath={`url(#u${id})`}>
          <path d={ARENA} transform={`translate(${(1 - pArena) * -14} 0) ${ARENA_TRANSFORM}`} fill={unidade} fillRule="evenodd" />
        </g>
      )}
      {slogan && (
        <g transform={pArena > 0 ? 'translate(0 9)' : undefined} clipPath={`url(#s${id})`}>
          <Paths d={SLOGAN} fill={sl} />
        </g>
      )}
    </svg>
  );
};

/** Slogan oficial em vetor, solto do logo; `p` = revelação da esquerda para a direita. */
export const Slogan: React.FC<{width: number; color?: string; p?: number}> = ({width, color = C.white, p = 1}) => {
  const b = PART.slogan;
  return (
    <svg width={width} height={(width * (b.h + 2)) / b.w} viewBox={`${b.x} ${b.y - 1} ${b.w} ${b.h + 2}`} style={{display: 'block', clipPath: `inset(-10px ${(1 - p) * 100}% -10px 0)`}}>
      <Paths d={SLOGAN} fill={color} />
    </svg>
  );
};

/** Só o símbolo (cruz-cata-vento), centrado numa caixa quadrada de lado `size`. */
export const Simbolo: React.FC<{size: number; color?: string; rot?: number; style?: React.CSSProperties}> = ({size, color = C.orange, rot = 0, style}) => {
  const S = PART.simbolo;
  const side = Math.max(S.w, S.h);
  return (
    <svg width={size} height={size} viewBox={`${S.cx - side / 2} ${S.cy - side / 2} ${side} ${side}`} style={{display: 'block', overflow: 'visible', ...style}}>
      <g transform={`rotate(${rot} ${S.cx} ${S.cy})`}>
        <Paths d={SIMBOLO} fill={color} />
      </g>
    </svg>
  );
};
