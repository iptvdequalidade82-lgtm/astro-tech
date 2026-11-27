import React from 'react';
import {Img, staticFile} from 'remotion';
import {COLORS} from '../config';
import {SCREEN} from '../lib/geom';

/**
 * Mockup de celular 3D com renders fotográficos (Flow):
 *  - frente: aro de titânio + bisel + Dynamic Island (a tela é um buraco transparente;
 *    a conversa animada fica atrás dele)
 *  - traseira: vidro verde-esmeralda com módulo de câmera (aparece quando o aparelho gira)
 *  - espessura: camadas em Z iluminadas como metal, entre frente e traseira
 * Medidas derivadas do render da frente: tela 454×997 px dentro de 505×1039 px.
 */
const IMG = {w: 505, h: 1039, hole: {x: 25, y: 20, w: 454, h: 997}};
const K = SCREEN.w / IMG.hole.w;
export const PHONE = {
  screenW: SCREEN.w,
  screenH: SCREEN.h,
  screenR: SCREEN.r,
  screenX: Math.round(IMG.hole.x * K),
  screenY: Math.round(IMG.hole.y * K),
  depth: 34,
};
export const PHONE_W = Math.round(IMG.w * K);
export const PHONE_H = Math.round(IMG.h * K);
const OUTER_R = Math.round(PHONE_W * 0.165);
const LAYERS = 26;

type Props = {
  rotX: number;
  rotY: number;
  rotZ: number;
  /** 0→1: o aparelho se materializa em volta da tela (abertura). */
  build?: number;
  children: React.ReactNode;
  overlay?: React.ReactNode;
  /** algo preso atrás do aparelho e que gira junto (ex.: a mão) */
  behind?: React.ReactNode;
};

export const PhoneMockup: React.FC<Props> = ({rotX, rotY, rotZ, build = 1, children, overlay, behind}) => {
  const light = rotY * 2.2 + rotZ;
  const edgeLight = Math.max(0, Math.min(1, 0.55 + Math.sin(((rotY + 20) * Math.PI) / 180) * 0.6));
  const frameScale = 0.9 + 0.1 * build;

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        transformStyle: 'preserve-3d',
        transform: `rotateX(${rotX}deg) rotateY(${rotY}deg) rotateZ(${rotZ}deg)`,
      }}
    >
      {behind && <div style={{position: 'absolute', inset: 0, transform: `translateZ(${-PHONE.depth - 8}px)`}}>{behind}</div>}
      {/* traseira (render) */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          transform: `translateZ(${-PHONE.depth}px) rotateY(180deg)`,
          backfaceVisibility: 'hidden',
          opacity: build,
        }}
      >
        <Img src={staticFile('flow/celular-traseira.png')} style={{width: '100%', height: '100%'}} />
      </div>

      {/* espessura metálica */}
      {Array.from({length: LAYERS}, (_, i) => {
        const t = i / (LAYERS - 1);
        const band = Math.exp(-Math.pow((t - 0.5) / 0.22, 2));
        const c = Math.round(58 + band * 95 * edgeLight + (1 - t) * 8);
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              inset: 3,
              borderRadius: OUTER_R,
              background: `rgb(${c - 3},${c + 3},${c})`,
              transform: `translateZ(${-1.5 - t * (PHONE.depth - 3)}px)`,
              opacity: build,
            }}
          />
        );
      })}

      {/* tela (conteúdo vivo) */}
      <div
        style={{
          position: 'absolute',
          left: PHONE.screenX - 2,
          top: PHONE.screenY - 2,
          width: PHONE.screenW + 4,
          height: PHONE.screenH + 4,
          borderRadius: PHONE.screenR + 2,
          overflow: 'hidden',
          transform: 'translateZ(0.4px)',
          backfaceVisibility: 'hidden',
          background: COLORS.waBg,
        }}
      >
        <div style={{position: 'absolute', left: 2, top: 2, width: PHONE.screenW, height: PHONE.screenH}}>
          {children}
          {overlay}
        </div>
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: `linear-gradient(${112 + rotY * 1.5}deg, rgba(255,255,255,0) ${22 + light * 0.6}%, rgba(255,255,255,0.13) ${31 + light * 0.6}%, rgba(255,255,255,0.03) ${37 + light * 0.6}%, rgba(255,255,255,0) ${46 + light * 0.6}%)`,
          }}
        />
        <div style={{position: 'absolute', inset: 0, boxShadow: 'inset 0 0 16px rgba(0,0,0,0.25)'}} />
      </div>

      {/* frente (render: aro + bisel + ilha) */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          transform: `translateZ(0.8px) scale(${frameScale})`,
          backfaceVisibility: 'hidden',
          opacity: build,
        }}
      >
        <Img src={staticFile('flow/celular-frente.png')} style={{width: '100%', height: '100%'}} />
      </div>
    </div>
  );
};

/** Sombra em duas camadas (ambiente + contato). */
export const PhoneShadow: React.FC<{x: number; y: number; w: number; spread: number; opacity: number}> = ({
  x,
  y,
  w,
  spread,
  opacity,
}) => (
  <>
    <div
      style={{
        position: 'absolute',
        left: x - (w * 1.3) / 2,
        top: y - 70,
        width: w * 1.3,
        height: 140,
        borderRadius: '50%',
        background: 'radial-gradient(ellipse at center, rgba(8,40,22,0.28), rgba(8,40,22,0) 70%)',
        filter: 'blur(28px)',
        transform: `scaleX(${spread})`,
        opacity,
      }}
    />
    <div
      style={{
        position: 'absolute',
        left: x - (w * 0.8) / 2,
        top: y - 22,
        width: w * 0.8,
        height: 44,
        borderRadius: '50%',
        background: 'radial-gradient(ellipse at center, rgba(5,25,14,0.55), rgba(5,25,14,0) 70%)',
        filter: 'blur(9px)',
        transform: `scaleX(${spread})`,
        opacity,
      }}
    />
  </>
);
