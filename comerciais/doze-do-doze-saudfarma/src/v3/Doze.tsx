import React from 'react';
import {AbsoluteFill} from 'remotion';
import {W} from '../config';
import {EASE, lerp, prog} from '../lib/motion';
import {FlyWord, K, RiseWord} from './kit';
import {dotPath} from './Abertura';

/**
 * 12.12 (vermelho) — "…doze do doze da SaudFarma Prime"
 * O ponto vermelho explode e vira o fundo. "12" chega no primeiro "doze", ".12" no segundo.
 * O nome entra por baixo. Respiração lenta da composição.
 */
export const Doze: React.FC<{f: number}> = ({f}) => {
  const t1 = W('doze1');
  const t2 = W('doze2');
  const tS = W('Saud');
  const tP = W('Prime');
  const boom = prog(f, t1 - 8, t1 + 16, EASE.inOut);
  const d = dotPath(t1 - 8);
  const breathe = 1 + Math.sin((f - t1) / 40) * 0.012;
  const push = lerp(1, 1.06, prog(f, t1, W('unico'), EASE.soft));

  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <AbsoluteFill style={{background: K.red, clipPath: boom < 1 ? `circle(${lerp(18, 2300, boom)}px at ${d.x}px ${d.y}px)` : undefined}}>
        <AbsoluteFill style={{background: 'radial-gradient(90% 60% at 50% 42%, rgba(255,255,255,0.10), rgba(0,0,0,0) 60%), radial-gradient(130% 90% at 50% 50%, rgba(0,0,0,0) 60%, rgba(60,0,10,0.35) 100%)'}} />
        <div style={{position: 'absolute', inset: 0, transform: `scale(${breathe * push})`, transformOrigin: '540px 820px'}}>
          <div style={{position: 'absolute', left: 0, right: 0, top: 640}}>
            <FlyWord f={f} text="12.12" at={[t1 - 2, t1 + 2, t2 - 4, t2, t2 + 3]} size={330} color={K.white} weight={900} track={-0.06} />
          </div>
          <div style={{position: 'absolute', left: 0, right: 0, top: 1050}}>
            <RiseWord f={f} text="SaudFarma" at={tS - 6} size={120} color={K.white} weight={800} stagger={1.8} />
          </div>
          <div style={{position: 'absolute', left: 0, right: 0, top: 1180}}>
            <RiseWord f={f} text="PRIME" at={tP - 8} size={74} color={K.white} weight={300} track={0.42} stagger={2.6} style={{paddingLeft: '0.42em'}} />
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
