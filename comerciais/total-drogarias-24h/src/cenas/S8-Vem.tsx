import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, CUT, HEAVY, W} from '../config';
import {Center, type Cena} from '../kit/base';
import {FundoVermelho} from '../kit/fundos';
import {Aneis, Carimbo, Clarao, Fita, Grito, Impacto, LuzSirene, Risco, Vinheta, luz, tremor} from '../kit/sirene';
import {EASE, clamp01, lerp, prog, tw} from '../lib/motion';

/** Fileira de VEM! no fundo, correndo de lado. */
const Fileira: React.FC<{f: number; y: number; dir: number; cor: string; op: number}> = ({f, y, dir, cor, op}) => {
  const passo = 860;
  const x = ((((f - CUT.s8) * 13 * dir) % passo) + passo) % passo;
  return (
    <div style={{position: 'absolute', left: -passo - 200, top: y, display: 'flex', transform: `translateX(${x}px)`, opacity: op, fontFamily: HEAVY, fontWeight: 900, fontStyle: 'italic', fontSize: 320, lineHeight: 1, letterSpacing: '-0.035em', color: cor}}>
      {[0, 1, 2, 3].map((i) => (
        <div key={i} style={{width: passo, flexShrink: 0}}>VEM!</div>
      ))}
    </div>
  );
};

export const S8: Cena = ({f}) => {
  const a = CUT.s8;
  const at = W('vemFinal');
  const l = luz(f);
  const t = tremor(f, at, 1.7);
  // cresce sem parar e acelera no fim, para o corte pegar o movimento no meio
  const cam = 1 + tw(f, at + 2, CUT.s9 + 6, 0, 0.05, (q) => q) + tw(f, CUT.s9 - 14, CUT.s9 + 2, 0, 0.06, EASE.in);
  const linhas = prog(f, at, at + 14, EASE.out);
  return (
    <AbsoluteFill style={{background: C.redMid, overflow: 'hidden'}}>
      <FundoVermelho f={f} />
      <AbsoluteFill style={{transform: `rotate(-6deg) scale(${lerp(1.35, 1.12, linhas) * cam})`, transformOrigin: '540px 900px'}}>
        {[-1, 0, 1, 2, 3, 4, 5, 6].map((i) => (
          <Fileira key={i} f={f} y={-40 + i * 262} dir={i % 2 ? 1 : -1} cor={i % 2 ? C.redDeep : '#FF4A44'} op={(i % 2 ? 0.55 : 0.5) * linhas} />
        ))}
      </AbsoluteFill>
      <LuzSirene f={f} on={1} />
      <Clarao cor="ciano" x={1080} y={300} size={1700} opacity={0.25 + 0.4 * l.ciano} />
      <Aneis f={f} at={at} y={880} cada={14} r0={320} r1={1350} opacity={0.75} />
      <Risco cor="branco" y={890} w={2200} opacity={0.75 * clamp01(1 - (f - at - 2) / 18) * (f >= at + 2 ? 1 : 0)} />
      <Impacto f={f} at={at + 2} y={880} rx={500} ry={210} n={36} alcance={420} />
      <AbsoluteFill style={{transform: `translate(${t.x}px, ${t.y}px) scale(${cam}) rotate(-4deg)`, transformOrigin: '540px 890px'}}>
        <Center y={722} style={{paddingRight: 22}}>
          <Carimbo f={f} at={at} de={2.6} rot={-10}>
            <Grito size={322} f={f} on={1} prof={0.095} fundo={C.redDeep}>VEM!</Grito>
          </Carimbo>
        </Center>
      </AbsoluteFill>
      <Vinheta k={0.5} />
      <Fita f={f * 6} y={-34} h={150} rot={-4} enter={prog(f, a - 2, a + 12, EASE.snap)} />
      <Fita f={f * 6} dir={-1} y={1790} h={150} rot={-4} enter={prog(f, a - 2, a + 12, EASE.snap)} c1={C.cyan} c2={C.ink} />
      {/* resto da luz da porta da cena anterior */}
      <Clarao cor="branco" x={540} y={1130} size={3600} opacity={0.9 * clamp01(1 - (f - a + 1) / 8)} />
    </AbsoluteFill>
  );
};
