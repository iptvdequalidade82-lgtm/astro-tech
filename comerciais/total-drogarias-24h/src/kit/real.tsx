import React from 'react';
import {Img, staticFile} from 'remotion';

/**
 * Objeto real recortado (public/real/*.png), com o acabamento único da peça: leve ganho de contraste,
 * sombra de contato no chão e, se pedido, luz de recorte da sirene. x é o centro e y é a base (onde encosta no chão).
 */
export const Foto: React.FC<{
  src: string;
  x: number;
  y: number;
  h: number;
  rot?: number;
  escala?: number;
  opacity?: number;
  /** 0 a 1; use 0 para objeto no ar. */
  sombra?: number;
  /** Largura da sombra em relação à altura do objeto. */
  sombraW?: number;
  luz?: 'nenhuma' | 'ciano' | 'vermelho';
  espelha?: boolean;
  style?: React.CSSProperties;
}> = ({src, x, y, h, rot = 0, escala = 1, opacity = 1, sombra = 0.55, sombraW = 0.7, luz = 'nenhuma', espelha = false, style}) => (
  <div style={{position: 'absolute', left: x, top: y, opacity, ...style}}>
    {sombra > 0 && (
      <div style={{position: 'absolute', left: (-h * sombraW) / 2, top: -h * 0.05, width: h * sombraW, height: h * 0.1, opacity: sombra, background: 'radial-gradient(closest-side, rgba(30,0,2,0.85), rgba(30,0,2,0.35) 55%, rgba(30,0,2,0))'}} />
    )}
    <Img
      src={staticFile(`real/${src}.png`)}
      style={{
        position: 'absolute',
        height: h,
        bottom: 0,
        left: 0,
        maxWidth: 'none',
        transformOrigin: '50% 100%',
        transform: `translateX(-50%) rotate(${rot}deg) scale(${espelha ? -escala : escala}, ${escala})`,
        filter: `contrast(1.05) saturate(1.06)${luz === 'nenhuma' ? '' : ` drop-shadow(${espelha ? -3 : 3}px -2px 0 ${luz === 'ciano' ? 'rgba(6,238,248,0.55)' : 'rgba(250,60,50,0.6)'})`}`,
      }}
    />
  </div>
);
