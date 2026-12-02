import React from 'react';
import {Img, staticFile} from 'remotion';

/**
 * Fundo "dentro da farmácia": foto nítida do ambiente (só uma leve profundidade de campo),
 * sem véu branco. Para leitura, apenas um degradê suave atrás das áreas de texto
 * (topo) e uma vinheta nas bordas. Push lento de câmera.
 */
export const PharmacyBG: React.FC<{src: string; f: number; blur?: number; topShade?: string; bottomShade?: string}> = ({
  src,
  f,
  blur = 1.5,
  topShade = 'rgba(0,20,63,0.55)',
  bottomShade = 'rgba(0,20,63,0.25)',
}) => (
  <div style={{position: 'absolute', inset: 0, overflow: 'hidden'}}>
    <Img
      src={staticFile(src)}
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        objectFit: 'cover',
        filter: blur > 0 ? `blur(${blur}px)` : undefined,
        transform: `scale(${1.04 + f * 0.00005})`,
      }}
    />
    <div style={{position: 'absolute', inset: 0, background: `linear-gradient(180deg, ${topShade} 0%, rgba(0,20,63,0) 38%, rgba(0,20,63,0) 70%, ${bottomShade} 100%)`}} />
    <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 85% 70% at 50% 50%, rgba(0,0,0,0) 60%, rgba(0,10,35,0.28) 100%)'}} />
  </div>
);

/** Painel de vidro fosco (leitura limpa sobre a foto). */
export const GlassPanel: React.FC<{left: number; top: number; width: number; height: number; opacity?: number; radius?: number}> = ({left, top, width, height, opacity = 1, radius = 44}) => (
  <div
    style={{
      position: 'absolute',
      left,
      top,
      width,
      height,
      borderRadius: radius,
      background: 'rgba(255,255,255,0.78)',
      backdropFilter: 'blur(22px) saturate(1.1)',
      WebkitBackdropFilter: 'blur(22px) saturate(1.1)',
      boxShadow: '0 20px 50px rgba(0,20,63,0.18), inset 0 1px 0 rgba(255,255,255,0.9)',
      border: '1px solid rgba(255,255,255,0.7)',
      opacity,
    }}
  />
);

/** Balcão branco da farmácia (superfície onde objetos pousam). */
export const Counter: React.FC<{top: number; opacity?: number}> = ({top, opacity = 1}) => (
  <div style={{position: 'absolute', left: 0, right: 0, top, bottom: 0, opacity}}>
    <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, #FFFFFF 0%, #F1F5FA 30%, #E2EAF3 100%)'}} />
    <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 3, background: 'rgba(255,255,255,1)', boxShadow: '0 -10px 30px rgba(0,20,63,0.25)'}} />
    <div style={{position: 'absolute', left: 0, right: 0, top: 70, height: 6, background: '#0080C0', opacity: 0.9}} />
  </div>
);
