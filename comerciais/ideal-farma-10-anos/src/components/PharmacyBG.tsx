import React from 'react';
import {Img, staticFile} from 'remotion';

/**
 * Fundo "dentro da farmácia", mantendo o vídeo clean: foto real de prateleiras,
 * bem desfocada (profundidade de campo), com véu claro/azulado da marca por cima
 * e um leve push de câmera. Só dá a sensação de ambiente, sem disputar com o texto.
 */
export const PharmacyBG: React.FC<{src: string; f: number; veil?: string; veilOpacity?: number; blur?: number; focusX?: string}> = ({src, f, veil = '#F4F8FC', veilOpacity = 0.62, blur = 14, focusX = '50%'}) => (
  <div style={{position: 'absolute', inset: 0, overflow: 'hidden'}}>
    <Img
      src={staticFile(src)}
      style={{
        position: 'absolute',
        inset: -60,
        width: 'calc(100% + 120px)',
        height: 'calc(100% + 120px)',
        objectFit: 'cover',
        objectPosition: `${focusX} 50%`,
        filter: `blur(${blur}px) saturate(0.85)`,
        transform: `scale(${1.08 + f * 0.00006})`,
      }}
    />
    <div style={{position: 'absolute', inset: 0, background: veil, opacity: veilOpacity}} />
    {/* vinheta suave para concentrar o olhar no centro */}
    <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 75% 60% at 50% 50%, rgba(255,255,255,0.35) 0%, rgba(255,255,255,0) 70%)'}} />
  </div>
);
