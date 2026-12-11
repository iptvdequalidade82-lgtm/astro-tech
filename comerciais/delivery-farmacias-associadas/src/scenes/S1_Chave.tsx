import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, FLOW, W} from '../config';
import {EASE, lerp, pop, prog, settle} from '../lib/motion';
import {FlowImg, Line, Mascote} from '../components/Kit';

/**
 * CENA 1 — "Precisou de farmácia? Pode guardar a chave, amigo!"
 * Fundo laranja: o chaveiro cai do topo e balança (o impulso de sair de casa).
 * Em "Pode": o laranja é empurrado por um painel verde; o gancho entra pela direita.
 * Em "chave": o chaveiro voa e se pendura no gancho. Em "amigo": o mascote aponta.
 */

const KEY = {w: 380, h: 747, px: 0.426}; // chaveiro-a.png (731×1437); pivô = topo da argola
const HOOK = {x: 810, y: 980, w: 300, h: 424, cx: 0.68, cy: 0.84}; // gancho.png (529×747); (cx,cy) = fundo da curva do gancho

export const S1_Chave: React.FC<{f: number}> = ({f}) => {
  const tPode = W('Pode');
  const tChave = W('chave');
  const tAmigo = W('amigo');

  // painel verde varre da direita para a esquerda (com borda laranja-escura atrasada)
  const wipe = prog(f, tPode - 6, tPode + 16, EASE.inOut);

  // --- chaveiro: queda + pêndulo amortecido; depois voa para o gancho e balança de novo
  const drop = settle(f, 0, 140);
  const fly = prog(f, tChave - 16, tChave + 2, EASE.inOut);
  const startX = 540;
  const startY = lerp(-800, 650, drop);
  const hx = HOOK.x;
  const hy = HOOK.y - 22;
  // arco do voo (sobe um pouco no meio)
  const px = lerp(startX, hx, fly);
  const py = lerp(startY, hy, fly) - Math.sin(fly * Math.PI) * 160;
  const swing1 = Math.sin(f / 9) * 16 * Math.exp(-f / 70) + Math.sin(f / 9) * 4;
  const hang = f - tChave;
  const swing2 = hang > 0 ? Math.sin(hang / 6.5) * 26 * Math.exp(-hang / 38) : 0;
  const rot = fly < 1 ? lerp(swing1, -25, fly) : swing2;
  const keyScale = lerp(1, 0.62, fly);

  // gancho entra com o painel
  const hookIn = pop(f, tPode + 4, {damping: 14, stiffness: 160});
  const hookImpact = f > tChave ? pop(f, tChave, {damping: 8, stiffness: 260}) : 0;

  return (
    <AbsoluteFill style={{background: C.orange, overflow: 'hidden'}}>
      {/* textura sutil: halo claro atrás do chaveiro */}
      <div style={{position: 'absolute', left: -200, top: 260, width: 1200, height: 1200, borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,190,140,0.45) 0%, rgba(242,92,25,0) 65%)'}} />

      {/* --- painel verde (entra em "Pode") --- */}
      <div style={{position: 'absolute', top: 0, bottom: 0, left: `${(1 - prog(f, tPode - 9, tPode + 12, EASE.inOut)) * 110}%`, width: '110%', background: C.orangeDeep}} />
      <div style={{position: 'absolute', top: 0, bottom: 0, left: `${(1 - wipe) * 110}%`, width: '110%', background: C.teal}}>
        <div style={{position: 'absolute', left: -300, top: 300, width: 1500, height: 1500, borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0) 62%)'}} />
      </div>

      {/* --- texto do comando --- */}
      <div style={{position: 'absolute', left: 84, top: 230}}>
        <Line f={f} at={tPode + 4} size={96} align="left" stretch={112} color={C.white}>
          PODE GUARDAR
        </Line>
        <Line f={f} at={tPode + 10} size={136} align="left" stretch={118} color={C.white}>
          A CHAVE,
        </Line>
        <div style={{height: 14}} />
        <div style={{display: 'inline-block', position: 'relative'}}>
          <div style={{position: 'absolute', inset: '-6px -28px -10px -24px', background: C.orange, transform: `scaleX(${prog(f, tAmigo - 4, tAmigo + 10, EASE.snap)}) skewX(-10deg)`, transformOrigin: '0 50%', borderRadius: 10}} />
          <Line f={f} at={tAmigo} size={136} align="left" stretch={118} color={C.white} style={{position: 'relative'}}>
            AMIGO!
          </Line>
        </div>
      </div>

      {/* --- gancho na parede --- */}
      <div
        style={{
          position: 'absolute',
          left: HOOK.x - HOOK.w * HOOK.cx + (1 - hookIn) * 700,
          top: HOOK.y - HOOK.h * HOOK.cy,
          width: HOOK.w,
          height: HOOK.h,
          transform: `rotate(${hookImpact > 0 ? (1 - hookImpact) * 6 : 0}deg)`,
          opacity: f > tPode ? 1 : 0,
        }}
      >
        <FlowImg file={FLOW.gancho} label="FLOW 2 · gancho" />
      </div>

      {/* --- chaveiro (pivô na argola) --- */}
      <div
        style={{
          position: 'absolute',
          left: px - KEY.w * KEY.px,
          top: py,
          width: KEY.w,
          height: KEY.h,
          transform: `rotate(${rot}deg) scale(${keyScale})`,
          transformOrigin: `${KEY.px * 100}% 0%`,
          filter: 'drop-shadow(0 30px 26px rgba(40,20,0,0.3))',
        }}
      >
        <FlowImg file={FLOW.chaveiro} label="FLOW 1 · chaveiro" />
      </div>

      {/* --- texto da pergunta (por cima do chaveiro que cai) --- */}
      <div style={{position: 'absolute', left: 84, top: 250, opacity: f < W('Pode') + 6 ? 1 : 0}}>
        <Line f={f} at={2} out={tPode - 8} size={150} align="left" stretch={112}>
          PRECISOU
        </Line>
        <Line f={f} at={W('farmacia') - 12} out={tPode - 6} size={120} align="left" stretch={96} color={C.white}>
          DE FARMÁCIA?
        </Line>
      </div>

      {/* --- mascote aponta para o gancho --- */}
      <Mascote name="ele-apresentando" f={f} at={tAmigo - 6} x={330} y={1900} h={1260} from="bottom" />
    </AbsoluteFill>
  );
};
