import React from 'react';

/**
 * Chão de estúdio em perspectiva + sombras de contato reais.
 * O horizonte fica ACIMA do ponto de contato mais distante, então os dois pneus
 * pousam sobre o mesmo plano (3/4: a roda de trás toca o chão mais alto na tela).
 */
type P = {x: number; y: number};
export const StudioFloor: React.FC<{horizon: number; rear: P; front: P; opacity?: number; wheelW?: number; frontLift?: number}> = ({horizon, rear, front, opacity = 1, wheelW = 110, frontLift = 0}) => {
  const dx = front.x - rear.x;
  const dy = front.y - rear.y;
  const len = Math.hypot(dx, dy);
  const ang = (Math.atan2(dy, dx) * 180) / Math.PI;
  const cx = (rear.x + front.x) / 2;
  const cy = (rear.y + front.y) / 2;
  return (
    <div style={{position: 'absolute', inset: 0, opacity, pointerEvents: 'none'}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: horizon, bottom: 0, background: 'linear-gradient(180deg, #0C2E6E 0%, #08245A 18%, #041840 55%, #00143F 100%)'}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: horizon - 1, height: 2, background: 'linear-gradient(90deg, rgba(120,180,255,0) 0%, rgba(120,180,255,0.35) 50%, rgba(120,180,255,0) 100%)'}} />
      <div style={{position: 'absolute', left: cx - 520, top: cy - 170, width: 1040, height: 340, borderRadius: '50%', background: 'radial-gradient(ellipse at center, rgba(120,180,250,0.42) 0%, rgba(60,120,210,0.16) 45%, rgba(0,20,63,0) 72%)'}} />
      <div
        style={{
          position: 'absolute',
          left: cx - (len + wheelW * 1.8) / 2,
          top: cy - 46,
          width: len + wheelW * 1.8,
          height: 92,
          borderRadius: '50%',
          background: 'radial-gradient(ellipse at center, rgba(0,4,14,0.9) 0%, rgba(0,4,14,0.5) 45%, rgba(0,6,20,0) 72%)',
          filter: 'blur(10px)',
          transform: `rotate(${ang}deg)`,
        }}
      />
      {[rear, front].map((p, i) => (
        <div key={i} style={{opacity: i === 1 ? 1 - frontLift * 0.8 : 1, transform: i === 1 ? `scale(${1 + frontLift * 0.6})` : undefined, position: 'absolute', left: p.x - wheelW * 0.7, top: p.y - 14, width: wheelW * 1.4, height: 28, borderRadius: '50%', background: 'radial-gradient(ellipse at center, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.5) 40%, rgba(0,0,0,0) 72%)', filter: 'blur(2px)'}} />
      ))}
    </div>
  );
};
