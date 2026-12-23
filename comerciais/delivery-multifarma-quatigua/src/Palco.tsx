import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {anim, keys} from './lib/motion';
import {POSES, SOFA_IMG, SOMBRA_FOLGA} from './arte';
import {CENA} from './config';
import {CENAS} from './cenas';
import type {ChavePose} from './tipos';

/** O sofá no mundo: centro em x=540, pés apoiados em y=1440, 1500 px de largura. */
export const SOFA = {x: 540, chao: 1440, w: 1500, h: 1500 / SOFA_IMG.proporcao};

/** Pose que entra caindo: parte `de` px acima do assento e pousa em f + frames (o Impulso do pouso é declarado à parte). */
export type PoseQueCai = ChavePose & {queda?: {de: number; frames: number}};

// Lidas só na hora de desenhar: as cenas também importam este arquivo.
const chaves = () => CENAS.flatMap((c) => c.camera).sort((a, b) => a.f - b.f);
const poses = (): PoseQueCai[] => CENAS.flatMap((c) => c.poses).sort((a, b) => a.f - b.f);
const impulsos = () => CENAS.flatMap((c) => c.impulsos ?? []);

export const camera = (f: number) => {
  const cs = chaves();
  const eixo = (v: 'x' | 'y' | 'z') => keys(f, cs.map((c) => [c.f, c[v], c.ease]));
  return {x: eixo('x'), y: eixo('y'), z: eixo('z')};
};

/** Prende os filhos às coordenadas do mundo do sofá. `profundidade` < 1 = mais longe (paralaxe). */
export const Mundo: React.FC<{profundidade?: number; children: React.ReactNode}> = ({profundidade = 1, children}) => {
  const c = camera(useCurrentFrame());
  const z = 1 + (c.z - 1) * profundidade;
  return (
    <AbsoluteFill
      style={{
        transformOrigin: '0 0',
        transform: `translate(540px, 960px) scale(${z}) translate(${-540 - (c.x - 540) * profundidade}px, ${-960 - (c.y - 960) * profundidade}px)`,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

export const poseEm = (f: number): PoseQueCai | undefined => poses().filter((p) => p.f <= f).pop();

/** Afundamento do sofá no frame (0 = repouso; negativo = subiu no rebote). */
export const afunda = (f: number) =>
  impulsos().reduce((s, i) => {
    const t = f - i.f;
    return t < 0 || t > 26 ? s : s + i.forca * Math.exp(-t / 5.5) * Math.cos(t * 0.62);
  }, 0);

/**
 * Desfoque de movimento numa direção só, ligado apenas nos frames rápidos: `x` e `y` são a velocidade em px por frame.
 * Use junto com `borrao(id, x, y)` no `filter` do elemento que se move.
 */
export const Borrao: React.FC<{id: string; x: number; y: number}> = ({id, x, y}) =>
  borrao(id, x, y) ? (
    <svg width="0" height="0" style={{position: 'absolute'}}>
      <filter id={id} x="-60%" y="-60%" width="220%" height="220%" colorInterpolationFilters="sRGB">
        <feGaussianBlur stdDeviation={`${Math.min(14, Math.abs(x) * 0.045)} ${Math.min(14, Math.abs(y) * 0.045)}`} />
      </filter>
    </svg>
  ) : null;
export const borrao = (id: string, x: number, y: number) => (Math.hypot(x, y) > 60 ? `url(#${id})` : undefined);

export const Palco: React.FC = () => {
  const f = useCurrentFrame();
  const atual = poseEm(f);
  const a = afunda(f);
  const pose = atual?.pose ? POSES[atual.pose] : null;
  const queda = atual?.queda;
  const t = atual ? f - atual.f - (queda?.frames ?? 0) : 99;
  const altura = (g: number) => (queda && atual ? anim(g, {from: queda.de, to: 0, start: atual.f, frames: queda.frames, ease: 'gentleIn'}) : 0);
  const alto = t < 0 ? altura(f) : 0;
  const vel = t < 0 ? altura(f) - altura(f + 1) : 0;
  // Troca de pose em stop motion: 1 frame esticada e volta com um rebote curto.
  // Nos 3 frames antes da próxima troca ela se encolhe: é a antecipação do pulo.
  const proxima = poses().find((p) => p.f > f);
  const falta = proxima && proxima.f !== CENA.c5 ? proxima.f - f : 99;
  const encolhe = falta <= 3 ? -0.034 * (4 - falta) / 3 : 0;
  const estica = encolhe + (t < 0 ? 0.05 : t > 14 ? 0 : (queda ? -0.16 : 0.055) * Math.exp(-t / 3.2) * Math.cos(t * 0.75));
  const topo = SOFA.chao - SOFA.h;
  const img = (src: string, y = 0) => (
    <Img src={staticFile(src)} style={{position: 'absolute', left: SOFA.x - SOFA.w / 2, top: topo + y, width: SOFA.w, height: SOFA.h}} />
  );
  return (
    <Mundo>
      <Img
        src={staticFile(SOFA_IMG.sombra)}
        // no chão claro a mesma sombra pesa mais
        style={{opacity: f >= CENA.c5 ? 0.6 : 1, position: 'absolute', left: SOFA.x - SOFA.w * (0.5 + SOMBRA_FOLGA.x), top: topo, width: SOFA.w * (1 + 2 * SOMBRA_FOLGA.x), height: SOFA.h * (1 + SOMBRA_FOLGA.y)}}
      />
      <div style={{position: 'absolute', inset: 0, transformOrigin: `${SOFA.x}px ${SOFA.chao}px`, transform: `scale(${1 + a * 0.012}, ${1 - a * 0.045})`}}>
        {img(SOFA_IMG.base)}
        <Borrao id="borrao-ela" x={0} y={vel} />
        {pose && (
          <div
            style={{
              position: 'absolute',
              left: SOFA.x + (pose.cx - 0.5) * SOFA.w - (pose.w * SOFA.w) / 2,
              top: topo + pose.base * SOFA.h - (pose.w * SOFA.w) / pose.proporcao + a * 14 - alto,
              width: pose.w * SOFA.w,
              height: (pose.w * SOFA.w) / pose.proporcao,
              filter: borrao('borrao-ela', 0, vel),
              transformOrigin: '50% 100%',
              transform: `rotate(${alto * 0.012}deg) scale(${1 - estica * 0.5}, ${1 + estica})`,
            }}
          >
            {(alto > 0 && pose.noAr ? pose.noAr : pose.camadas).map((c) => (
              <Img
                key={c.src}
                src={staticFile(c.src)}
                style={{
                  position: 'absolute', inset: 0, width: '100%', height: '100%',
                  transformOrigin: c.eixo ? `${c.eixo[0] * 100}% ${c.eixo[1] * 100}%` : undefined,
                  transform: c.gira ? `rotate(${c.gira(f)}deg)` : undefined,
                }}
              />
            ))}
          </div>
        )}
        {img(SOFA_IMG.frente, a * 8)}
      </div>
    </Mundo>
  );
};
