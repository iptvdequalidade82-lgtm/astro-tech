import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, SANS, SERIF, W} from '../config';
import {EASE, lerp, pop, prog} from '../lib/motion';
import {CalPage, Txt} from '../components/Kit';

/**
 * CENA 5 — "passe na Farmácia do Rodrigo e aproveite. É só nesse dia!"
 * Vermelho cheio. Nome da farmácia em serifa grande. No "É só nesse dia!" a frase bate na tela,
 * uma folha 13 tenta entrar pela direita e é jogada para fora. Fecha com 12.12 e as duas marcas por escrito.
 */
export const S5_Final: React.FC<{f: number}> = ({f}) => {
  const tP = W('passe');
  const tF = W('Farmacia');
  const tR = W('Rodrigo');
  const tAp = W('aproveite');
  const tE = W('E');
  const tDia = W('dia');
  const tFim = W('fim');

  const out1 = prog(f, tE - 8, tE + 6, EASE.in);
  const slam = f >= tE - 2 ? pop(f, tE - 2, {damping: 15, stiffness: 320}) : 0;
  const slam2 = f >= W('so') ? pop(f, W('so'), {damping: 15, stiffness: 300}) : 0;
  const shake = f >= W('so') && f < W('so') + 10 ? Math.sin((f - W('so')) * 3) * (10 - (f - W('so'))) * 1.5 : 0;

  // folha 13 espiando e sendo jogada fora
  const peek = prog(f, tE + 10, tE + 30, EASE.out);
  const kick = prog(f, tDia - 2, tDia + 26, EASE.in);
  const p13x = lerp(1180, 870, peek) + kick * 700;
  const p13r = lerp(18, 8, peek) + kick * 120;
  const p13y = 1460 - kick * 500;

  const sig = prog(f, tFim - 6, tFim + 20, EASE.out);
  const num = f >= tDia + 6 ? pop(f, tDia + 6, {damping: 12, stiffness: 200}) : 0;

  return (
    <AbsoluteFill style={{overflow: 'hidden', background: `radial-gradient(110% 70% at 50% 40%, ${C.red} 0%, ${C.redDeep} 80%, #5A0716 100%)`}}>
      <div style={{position: 'absolute', left: 540, top: 960, width: 2600, height: 2600, marginLeft: -1300, marginTop: -1300, opacity: 0.1, transform: `rotate(${-f * 0.12}deg)`, background: `repeating-conic-gradient(${C.goldLight} 0deg 4deg, transparent 4deg 18deg)`, maskImage: 'radial-gradient(circle, #000 0%, transparent 55%)', WebkitMaskImage: 'radial-gradient(circle, #000 0%, transparent 55%)'}} />

      {/* bloco 1: passe na Farmácia do Rodrigo e aproveite */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 560, transform: `translateY(${-out1 * 260}px)`, opacity: 1 - out1}}>
        <Txt f={f} at={tP - 4} size={64} font="sans" weight={700} track={0.24} color={C.goldLight}>
          PASSE NA
        </Txt>
        <div style={{height: 26}} />
        <Txt f={f} at={tF - 6} size={168} weight={900}>
          Farmácia
        </Txt>
        <div style={{height: 6}} />
        <Txt f={f} at={tR - 8} size={150} italic weight={700}>
          do Rodrigo
        </Txt>
        <div style={{height: 70}} />
        <Txt f={f} at={tAp - 6} size={92} italic weight={600} color={C.goldLight}>
          e aproveite.
        </Txt>
      </div>

      {/* bloco 2: É só nesse dia! */}
      {slam > 0 && (
        <div style={{position: 'absolute', left: 0, right: 0, top: 420, transform: `translateX(${shake}px)`}}>
          <div style={{textAlign: 'center', fontFamily: SANS, fontWeight: 800, fontStretch: '80%', fontSize: 120, letterSpacing: '0.04em', color: C.goldLight, transform: `scale(${lerp(2.2, 1, slam)})`, opacity: Math.min(1, slam * 2)}}>É SÓ</div>
          <div style={{textAlign: 'center', fontFamily: SERIF, fontStyle: 'italic', fontWeight: 900, fontSize: 176, letterSpacing: '-0.03em', lineHeight: 1.05, color: C.cream, fontVariationSettings: '"SOFT" 100, "WONK" 1, "opsz" 144', transform: `scale(${lerp(2.4, 1, slam2)})`, opacity: Math.min(1, slam2 * 2), marginTop: 6, whiteSpace: 'nowrap'}}>
            nesse dia!
          </div>
        </div>
      )}

      {/* 12.12 */}
      {num > 0 && (
        <div style={{position: 'absolute', left: 0, right: 0, top: 850, textAlign: 'center', fontFamily: SERIF, fontWeight: 900, fontStyle: 'italic', fontSize: 300, letterSpacing: '-0.055em', lineHeight: 1, color: C.goldLight, fontVariationSettings: '"SOFT" 100, "WONK" 1, "opsz" 144', transform: `scale(${num})`, textShadow: '0 14px 30px rgba(40,0,8,0.45)'}}>
          12.12
        </div>
      )}

      {/* folha 13 */}
      {peek > 0 && kick < 1 && (
        <div style={{position: 'absolute', left: p13x, top: p13y, width: 700, height: 820, transform: `scale(0.42) rotate(${p13r}deg)`, transformOrigin: '0 0'}}>
          <CalPage n={13} style={{left: 0, top: 0, boxShadow: '0 30px 50px rgba(0,0,0,0.4)'}} />
        </div>
      )}

      {/* assinatura */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 1270, textAlign: 'center', opacity: sig, transform: `translateY(${(1 - sig) * 40}px)`}}>
        <div style={{margin: '0 auto', width: 420 * sig, height: 4, borderRadius: 2, background: C.gold}} />
        <div style={{marginTop: 40, fontFamily: SANS, fontWeight: 700, fontSize: 58, letterSpacing: '0.16em', marginRight: '-0.16em', color: C.cream}}>FARMÁCIA DO RODRIGO</div>
        <div style={{marginTop: 18, fontFamily: SANS, fontWeight: 600, fontSize: 44, letterSpacing: '0.3em', marginRight: '-0.3em', color: C.goldLight}}>SAUDFARMA PRIME</div>
      </div>
    </AbsoluteFill>
  );
};
