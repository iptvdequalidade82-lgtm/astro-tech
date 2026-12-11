import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, N0, s, SANS, SERIF, W} from '../config';
import {EASE, lerp, prog} from '../lib/motion';
import {FlapTile, FlipText} from '../components/Kit2';

/**
 * CENA 5 (v2) — "passe na Farmácia do Rodrigo e aproveite. É só nesse dia!"
 * Layout editorial alinhado à esquerda sobre o vermelho que veio da tinta.
 * "É / SÓ / NESSE / DIA!": uma palavra por tela, batendo no tempo de cada sílaba, fundo alternando.
 * Fecha no painel 12.12: a última placa tenta virar para 3 e volta para o 2.
 */
const BG_A = `radial-gradient(110% 70% at 50% 42%, ${C.red} 0%, ${C.redDeep} 78%, #4E0613 100%)`;
const BG_B = `radial-gradient(110% 70% at 50% 42%, ${C.wine2} 0%, ${C.wine} 70%, #1E0207 100%)`;

const TW = 168;
const TH = 248;
const FS = 212;
const GAP = 10;
const DOT = 70;
const TOTAL = TW * 4 + GAP * 2 + DOT;
const X0 = (1080 - TOTAL) / 2;
const BY = 760;
const TX = [X0, X0 + TW + GAP, X0 + TW * 2 + GAP + DOT, X0 + TW * 3 + GAP * 2 + DOT];

export const S5_Final: React.FC<{f: number}> = ({f}) => {
  const tP = W('passe');
  const tF = W('Farmacia');
  const tR = W('Rodrigo');
  const tAp = W('aproveite');
  const tE = W('E');
  const tSo = W('so');
  const tNe = s(N0 + 17.82);
  const tDia = W('dia');
  const tFim = W('fim');
  const tLock = tFim - 6;

  const words = [
    {t: tE - 3, txt: 'É', font: SERIF, size: 860, w: 900, italic: false, stretch: 100, color: C.cream, bg: BG_A},
    {t: tSo - 3, txt: 'SÓ', font: SANS, size: 700, w: 800, italic: false, stretch: 75, color: C.goldLight, bg: BG_B},
    {t: tNe - 3, txt: 'NESSE', font: SANS, size: 330, w: 800, italic: false, stretch: 75, color: C.cream, bg: BG_A},
    {t: tDia - 3, txt: 'DIA!', font: SERIF, size: 450, w: 900, italic: true, stretch: 100, color: C.goldLight, bg: BG_B},
  ];
  let wi = -1;
  for (let i = 0; i < words.length; i++) if (f >= words[i].t) wi = i;
  const inSlam = wi >= 0 && f < tLock + 10;
  const cur = wi >= 0 ? words[wi] : null;
  const sk = cur ? prog(f, cur.t, cur.t + 8, EASE.out) : 0;
  const shake = cur && f < cur.t + 10 ? Math.sin((f - cur.t) * 3.3) * (10 - (f - cur.t)) * 2 : 0;
  const shrink = prog(f, tLock, tLock + 12, EASE.in);

  const cam = prog(f, tP - 10, tE, EASE.soft);
  const lock = f >= tLock;
  const bg = lock ? BG_A : inSlam && cur ? cur.bg : BG_A;

  // painel final
  const rif = (start: number, end: number, final: string, from: number) => {
    const seq: string[] = [''];
    const times: number[] = [];
    for (let i = 0; i < 4; i++) {
      seq.push(String((from + i * 3) % 10));
      times.push(start + i * 3);
    }
    seq.push(final);
    times.push(end);
    return {seq, times};
  };
  const A = rif(tLock + 2, tLock + 14, '1', 2);
  const B = rif(tLock + 4, tLock + 17, '2', 5);
  const Cc = rif(tLock + 6, tLock + 20, '1', 8);
  const D = rif(tLock + 8, tLock + 23, '2', 4);
  const gag0 = tFim + 34;
  const gk = prog(f, gag0, gag0 + 26, (x) => x);
  const qFake = 0.42 * Math.sin(Math.min(1, gk) * Math.PI);
  const gagShake = gk > 0.5 && gk < 1 ? Math.sin(f * 2.4) * 3 : 0;
  const dot = prog(f, tLock + 22, tLock + 32, EASE.out);
  const sig = prog(f, tLock + 18, tLock + 40, EASE.out);

  return (
    <AbsoluteFill style={{overflow: 'hidden', background: bg}}>
      {/* bloco editorial */}
      {f < tE && (
        <div style={{position: 'absolute', inset: 0, transformOrigin: '300px 900px', transform: `rotate(${lerp(-2.5, 0, cam)}deg) scale(${lerp(1.06, 1, cam)})`}}>
          <div style={{position: 'absolute', left: 92, top: 470}}>
            <FlipText f={f} at={tP - 6} text="PASSE NA" size={64} font="sans" weight={700} track={0.26} color={C.goldLight} align="left" stagger={2} />
          </div>
          <div style={{position: 'absolute', left: 78, top: 560}}>
            <FlipText f={f} at={tF - 8} text="Farmácia" size={212} weight={900} align="left" stagger={1.6} />
          </div>
          <div style={{position: 'absolute', left: 150, top: 790}}>
            <FlipText f={f} at={tR - 10} text="do Rodrigo" size={168} italic weight={700} align="left" stagger={1.5} />
          </div>
          <div style={{position: 'absolute', left: 150, top: 1050}}>
            <FlipText f={f} at={tAp - 8} text="e aproveite." size={100} italic weight={600} color={C.goldLight} align="left" stagger={1.5} />
          </div>
        </div>
      )}

      {/* uma palavra por tela */}
      {inSlam && cur && (
        <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `translate(${shake}px, ${lerp(0, -560, shrink)}px) scale(${lerp(1.9, 1, sk) * lerp(1, 0.2, shrink)})`, opacity: 1 - shrink}}>
          <div style={{fontFamily: cur.font, fontWeight: cur.w, fontStyle: cur.italic ? 'italic' : 'normal', fontStretch: `${cur.stretch}%`, fontSize: cur.size, lineHeight: 1, letterSpacing: cur.font === SANS ? '0.01em' : '-0.04em', color: cur.color, whiteSpace: 'nowrap', fontVariationSettings: cur.font === SERIF ? '"SOFT" 100, "WONK" 1, "opsz" 144' : undefined, marginTop: -60}}>
            {cur.txt}
          </div>
        </div>
      )}

      {/* fechamento */}
      {lock && (
        <div style={{position: 'absolute', inset: 0, transform: `translateX(${gagShake}px)`}}>
          <div style={{position: 'absolute', left: 0, right: 0, top: 470}}>
            <FlipText f={f} at={tLock + 4} text="É só nesse dia!" size={118} italic weight={900} stagger={1.3} />
          </div>
          <FlapTile f={f} {...A} w={TW} h={TH} size={FS} style={{left: TX[0], top: BY}} />
          <FlapTile f={f} {...B} w={TW} h={TH} size={FS} style={{left: TX[1], top: BY}} />
          <FlapTile f={f} {...Cc} w={TW} h={TH} size={FS} style={{left: TX[2], top: BY}} />
          {f < gag0 ? (
            <FlapTile f={f} {...D} w={TW} h={TH} size={FS} style={{left: TX[3], top: BY}} />
          ) : (
            <FlapTile f={1000 + 7 * qFake} seq={['2', '3']} times={[1000]} d={7} w={TW} h={TH} size={FS} style={{left: TX[3], top: BY}} />
          )}
          <div style={{position: 'absolute', left: X0 + TW * 2 + GAP + DOT / 2 - 21, top: BY + TH - 58, width: 42, height: 42, borderRadius: 21, background: `radial-gradient(circle at 35% 30%, ${C.goldLight}, ${C.gold} 60%, #8C6A2A)`, transform: `scale(${dot})`, boxShadow: '0 8px 14px rgba(0,0,0,0.45)'}} />
          <div style={{position: 'absolute', left: 0, right: 0, top: BY + TH + 110, textAlign: 'center', opacity: sig, transform: `translateY(${(1 - sig) * 30}px)`}}>
            <div style={{margin: '0 auto', width: 440 * sig, height: 4, borderRadius: 2, background: C.gold}} />
            <div style={{marginTop: 40, fontFamily: SANS, fontWeight: 700, fontSize: 58, letterSpacing: '0.16em', marginRight: '-0.16em', color: C.cream}}>FARMÁCIA DO RODRIGO</div>
            <div style={{marginTop: 18, fontFamily: SANS, fontWeight: 600, fontSize: 44, letterSpacing: '0.3em', marginRight: '-0.3em', color: C.goldLight}}>SAUDFARMA PRIME</div>
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};
