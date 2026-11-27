import React from 'react';
import {COLORS} from '../config';

/**
 * Mockup de celular em 3D real (CSS preserve-3d).
 * - aro de titânio com chanfro polido e reflexo especular que acompanha a rotação
 * - espessura feita de camadas em Z, iluminadas como metal escovado (faixa de brilho central)
 * - traseira de vidro com módulo de câmera (aparece quando o aparelho gira)
 * - botões laterais, Dynamic Island com lente, vidro com reflexo e sombra interna
 */
export const PHONE = {
  screenW: 600,
  screenH: 1250,
  screenR: 78,
  bezel: 16,
  frame: 7,
  depth: 34,
};
export const PHONE_W = PHONE.screenW + (PHONE.bezel + PHONE.frame) * 2;
export const PHONE_H = PHONE.screenH + (PHONE.bezel + PHONE.frame) * 2;
const OUTER_R = PHONE.screenR + PHONE.bezel + PHONE.frame;

type Props = {
  rotX: number;
  rotY: number;
  rotZ: number;
  /** 0→1: aparelho se materializa em volta da tela (usado na abertura). */
  build?: number;
  children: React.ReactNode;
  /** conteúdo de cobertura sobre a tela (ex.: verde da transição) */
  overlay?: React.ReactNode;
};

const LAYERS = 28;

export const PhoneMockup: React.FC<Props> = ({rotX, rotY, rotZ, build = 1, children, overlay}) => {
  // ângulo de luz relativo: o brilho do metal desliza conforme o aparelho gira
  const light = rotY * 2.2 + rotZ;
  const edgeLight = Math.max(0, Math.min(1, 0.55 + Math.sin(((rotY + 20) * Math.PI) / 180) * 0.6));

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        transformStyle: 'preserve-3d',
        transform: `rotateX(${rotX}deg) rotateY(${rotY}deg) rotateZ(${rotZ}deg)`,
      }}
    >
      {/* traseira */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          borderRadius: OUTER_R,
          transform: `translateZ(${-PHONE.depth}px) rotateY(180deg)`,
          backfaceVisibility: 'hidden',
          background: `linear-gradient(${150 + light}deg, #1E3328 0%, #0E1A14 45%, #20372B 100%)`,
          boxShadow: 'inset 0 0 0 7px #8C979100',
          opacity: build,
        }}
      >
        <div
          style={{
            position: 'absolute',
            left: 40,
            top: 40,
            width: 250,
            height: 250,
            borderRadius: 70,
            background: 'linear-gradient(145deg,#2C4537,#13221A)',
            boxShadow: 'inset 0 2px 2px rgba(255,255,255,0.18), 0 6px 18px rgba(0,0,0,0.45)',
          }}
        >
          {[
            [30, 30],
            [140, 30],
            [85, 135],
          ].map(([x, y], i) => (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: x,
                top: y,
                width: 82,
                height: 82,
                borderRadius: '50%',
                background: 'radial-gradient(circle at 40% 35%, #3B4A55 0%, #0B0F12 45%, #000 70%)',
                boxShadow: '0 0 0 6px #1B2A22, 0 0 0 8px #56645C',
              }}
            />
          ))}
        </div>
      </div>

      {/* espessura: metal escovado com faixa de brilho no meio */}
      {Array.from({length: LAYERS}, (_, i) => {
        const t = i / (LAYERS - 1);
        const band = Math.exp(-Math.pow((t - 0.5) / 0.22, 2));
        const base = 52 + band * 95 * edgeLight + (1 - t) * 10;
        const c = Math.round(base);
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              inset: 0,
              borderRadius: OUTER_R,
              background: `rgb(${c - 4},${c + 2},${c - 1})`,
              transform: `translateZ(${-1 - t * (PHONE.depth - 2)}px)`,
              opacity: build,
            }}
          />
        );
      })}

      {/* botões: protuberâncias na lateral */}
      {[
        {side: 'left', top: 250, h: 70},
        {side: 'left', top: 360, h: 120},
        {side: 'left', top: 500, h: 120},
        {side: 'right', top: 420, h: 190},
      ].map((b, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            [b.side]: -5,
            top: b.top,
            width: 10,
            height: b.h,
            borderRadius: 5,
            background: `linear-gradient(90deg, #4C5751, #B9C3BD 50%, #4C5751)`,
            transform: `translateZ(${-PHONE.depth / 2}px)`,
            opacity: build,
          }}
        />
      ))}

      {/* aro frontal polido (chanfro) */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          borderRadius: OUTER_R,
          background: `linear-gradient(${125 + light}deg, #E9EFEB 0%, #7F8B84 18%, #2A322E 38%, #C9D2CC 55%, #39423D 72%, #A9B3AD 100%)`,
          opacity: build,
          backfaceVisibility: 'hidden',
        }}
      />
      {/* bisel interno escuro */}
      <div
        style={{
          position: 'absolute',
          inset: PHONE.frame + PHONE.bezel * (1 - build),
          borderRadius: OUTER_R - PHONE.frame - PHONE.bezel * (1 - build),
          background: '#050706',
          boxShadow: 'inset 0 0 0 1.5px rgba(255,255,255,0.10)',
          transform: 'translateZ(0.3px)',
          backfaceVisibility: 'hidden',
        }}
      />

      {/* tela */}
      <div
        style={{
          position: 'absolute',
          left: PHONE.frame + PHONE.bezel,
          top: PHONE.frame + PHONE.bezel,
          width: PHONE.screenW,
          height: PHONE.screenH,
          borderRadius: PHONE.screenR,
          overflow: 'hidden',
          transform: 'translateZ(0.6px)',
          backfaceVisibility: 'hidden',
          background: COLORS.waBg,
        }}
      >
        {children}
        {/* Dynamic Island */}
        <div
          style={{
            position: 'absolute',
            top: 16,
            left: PHONE.screenW / 2 - 76,
            width: 152,
            height: 42,
            borderRadius: 21,
            background: '#020303',
            opacity: build,
          }}
        >
          <div
            style={{
              position: 'absolute',
              right: 14,
              top: 11,
              width: 20,
              height: 20,
              borderRadius: 10,
              background: 'radial-gradient(circle at 40% 35%, #2B3F5C, #05080C 60%)',
            }}
          />
        </div>
        {overlay}
        {/* sombra interna junto ao bisel */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            borderRadius: PHONE.screenR,
            boxShadow: 'inset 0 0 14px rgba(0,0,0,0.22)',
            pointerEvents: 'none',
          }}
        />
        {/* reflexo do vidro: faixa diagonal + véu superior */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: `linear-gradient(${112 + rotY * 1.5}deg, rgba(255,255,255,0) ${22 + light * 0.6}%, rgba(255,255,255,0.13) ${31 + light * 0.6}%, rgba(255,255,255,0.03) ${37 + light * 0.6}%, rgba(255,255,255,0) ${46 + light * 0.6}%)`,
            pointerEvents: 'none',
          }}
        />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'linear-gradient(180deg, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0) 30%)',
            pointerEvents: 'none',
          }}
        />
      </div>
    </div>
  );
};

/** Sombra em duas camadas (ambiente + contato), alinhada ao aparelho. */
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
