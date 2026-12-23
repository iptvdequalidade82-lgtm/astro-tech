import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {CICLO, Clarao, Feixe, luz} from './sirene';

/** Fundos da peça. Imagem pronta (scripts/prep-fundos.py) com deriva lenta só por transform. f = frame absoluto, então a deriva continua igual entre cenas. */
const Fundo: React.FC<{f: number; img: string; base: string}> = ({f, img, base}) => {
  const t = (f / 60) * Math.PI * 2;
  const x = Math.sin(t / 11) * 34;
  const y = Math.cos(t / 14) * 44;
  return (
    <AbsoluteFill style={{background: base, overflow: 'hidden'}}>
      <Img
        src={staticFile(`img/${img}.jpg`)}
        style={{position: 'absolute', left: -80, top: -120, width: 1240, height: 2160, maxWidth: 'none', transform: `translate(${x}px, ${y}px) scale(${1.02 + Math.sin(t / 9) * 0.02})`}}
      />
    </AbsoluteFill>
  );
};
/** Vermelho vivo da marca, com clarões rosados e cantos escuros. */
export const FundoVermelho: React.FC<{f: number}> = ({f}) => <Fundo f={f} img="fundo-vermelho" base="#C60405" />;
/** Escuro avermelhado, para a sirene aparecer. */
export const FundoNoite: React.FC<{f: number}> = ({f}) => <Fundo f={f} img="fundo-noite" base="#240203" />;
/** Papel claro quente, para descansar o olho. */
export const FundoClaro: React.FC<{f: number}> = ({f}) => <Fundo f={f} img="fundo-claro" base="#FFF3F0" />;

/**
 * Cápsula azul e branca da marca, em vetor. w = comprimento em px (altura = 46% de w); rot em graus (0 = deitada, azul à esquerda).
 * A luz fica sempre no alto da tela, então o brilho acompanha a rotação. sombra desenha a sombra solta embaixo.
 */
export const Capsula: React.FC<{w: number; rot?: number; sombra?: boolean; style?: React.CSSProperties}> = ({w, rot = 0, sombra = true, style}) => {
  const id = React.useId().replace(/:/g, '');
  // Com a peça de cabeça para baixo, espelha na vertical para a luz continuar vindo de cima.
  const r = ((rot % 360) + 360) % 360;
  const vira = r > 90 && r < 270;
  const corpo = 'M46 2H154a44 44 0 0 1 0 88H46a44 44 0 0 1 0-88Z';
  return (
    <svg width={w} height={w * 0.46} viewBox="0 0 200 92" style={{display: 'block', overflow: 'visible', ...style}}>
      <defs>
        <linearGradient id={`a${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2E9AD8" />
          <stop offset="0.28" stopColor="#3AA6E2" />
          <stop offset="0.55" stopColor="#1C8ECC" />
          <stop offset="0.85" stopColor="#12679A" />
          <stop offset="1" stopColor="#1A78B0" />
        </linearGradient>
        <linearGradient id={`b${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#F2F3F5" />
          <stop offset="0.3" stopColor="#FFFFFF" />
          <stop offset="0.58" stopColor="#E6E7EA" />
          <stop offset="0.86" stopColor="#B4B3BA" />
          <stop offset="1" stopColor="#CDC6CA" />
        </linearGradient>
        <radialGradient id={`c${id}`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0.55" stopColor="#06314D" stopOpacity="0" />
          <stop offset="1" stopColor="#06314D" stopOpacity="0.5" />
        </radialGradient>
        <radialGradient id={`s${id}`}>
          <stop offset="0" stopColor="#1A0102" stopOpacity="0.5" />
          <stop offset="0.6" stopColor="#1A0102" stopOpacity="0.2" />
          <stop offset="1" stopColor="#1A0102" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`h${id}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity="0.95" />
          <stop offset="0.45" stopColor="#fff" stopOpacity="0.55" />
          <stop offset="1" stopColor="#fff" stopOpacity="0.25" />
        </linearGradient>
        <clipPath id={`k${id}`}>
          <path d={corpo} />
        </clipPath>
      </defs>
      {sombra && <ellipse cx="104" cy="66" rx="104" ry="50" fill={`url(#s${id})`} transform={`translate(${6} ${16}) rotate(${rot} 98 50)`} />}
      <g transform={`rotate(${rot} 100 46)${vira ? ' translate(0 92) scale(1 -1)' : ''}`}>
        <g clipPath={`url(#k${id})`}>
          <rect x="0" y="0" width="200" height="92" fill={`url(#b${id})`} />
          <path d="M0 0H103Q108 46 103 92H0Z" fill={`url(#a${id})`} />
          {/* degrau do encaixe */}
          <path d="M103 0Q108 46 103 92H110Q115 46 110 0Z" fill="#5E6672" opacity="0.28" />
          <path d="M100.5 0Q105.5 46 100.5 92" stroke="#9FDCFB" strokeOpacity="0.55" strokeWidth="1.6" fill="none" />
          {/* pontas arredondadas perdem luz */}
          <circle cx="46" cy="46" r="45" fill={`url(#c${id})`} opacity="0.8" clipPath="inset(0 45px 0 0)" />
          <path d="M160 0H200V92H160Q196 46 160 0Z" fill="#8F8C96" opacity="0.28" />
          {/* luz rebatida do chão vermelho */}
          <path d="M30 86Q100 93 170 86L160 92H40Z" fill="#FF8A80" opacity="0.35" />
        </g>
        {/* reflexo principal e ponto de luz */}
        <path d="M34 18Q40 13 50 13H94Q95.500 18 96 24H46Q38 24 34 27Q29 25 34 18Z" fill={`url(#h${id})`} />
        <path d="M118 13H150Q160 13 166 18Q170 24 164 25Q158 23 150 23H119.500Q119 18 118 13Z" fill="#fff" opacity="0.9" />
        <ellipse cx="24" cy="36" rx="4.500" ry="7" fill="#fff" opacity="0.75" transform="rotate(24 24 36)" />
      </g>
    </svg>
  );
};

/**
 * A sirene sobre fundo VERMELHO: o ciano em cheio vira lilás e lava o contraste do logo, então aqui o giro é branco quente e as laterais acendem de leve.
 * Mesmo ciclo de LuzSirene. No escuro, use LuzSirene.
 */
export const LuzNoVermelho: React.FC<{f: number; on?: number; y?: number}> = ({f, on = 1, y = -160}) => {
  const l = luz(f);
  const a = (f / CICLO) * 180;
  return (
    <AbsoluteFill style={{pointerEvents: 'none', overflow: 'hidden'}}>
      <Clarao cor="vermelho" x={0} y={860} size={2100} opacity={l.vermelho * on * 0.8} />
      <Clarao cor="ciano" x={1130} y={860} size={1300} opacity={l.ciano * on * 0.3} />
      <Feixe cor="branco" x={540} y={y} size={4600} ang={a} opacity={0.3 * on} />
      <Feixe cor="ciano" x={540} y={y} size={4600} ang={a + 180} opacity={0.3 * on} />
    </AbsoluteFill>
  );
};
