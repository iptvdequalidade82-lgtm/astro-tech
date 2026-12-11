import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, W} from '../config';
import {EASE, pop, prog} from '../lib/motion';
import {Mascote} from '../components/Kit';
import {Logo, Simbolo} from '../brand/Logo';
import {WaPill} from './S5_Peca';

/**
 * CENA 6 — "Farmácias Associadas. Aqui você tem amigos."
 * Fundo verde institucional (versão do manual: lettering branco + símbolo laranja).
 * O símbolo gira e abre a íris verde; FARMÁCIAS desliza, Associadas sobe, o símbolo assenta;
 * o slogan (vetor original, Museo) é revelado em "Aqui". Os dois mascotes apresentam a marca.
 */

export const S6_Assinatura: React.FC<{f: number}> = ({f}) => {
  const tF = W('Farmacias2');
  const tA = W('Associadas2');
  const tAqui = W('Aqui');
  const iris = prog(f, tF - 22, tF - 2, EASE.inOut);
  const r = iris * 2300;
  const lp = (a: number, d = 18) => prog(f, a, a + d, EASE.snap);
  const sym = pop(f, tA + 10, {damping: 11, stiffness: 160});
  const drift = Math.sin((f - tF) / 80) * 6;

  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: 540 - r, top: 760 - r, width: r * 2, height: r * 2, borderRadius: '50%', background: C.teal, overflow: 'hidden'}}>
        <div style={{position: 'absolute', left: r - 540, top: r - 760, width: 1080, height: 1920}}>
          <div style={{position: 'absolute', left: -460, top: 0, width: 2000, height: 1600, borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,255,255,0.24) 0%, rgba(255,255,255,0) 60%)'}} />
          {/* padrão de símbolos (tinta clara) */}
          {[
            {x: -120, y: 120, s: 420, r: 1},
            {x: 820, y: 40, s: 300, r: -1},
            {x: 860, y: 1180, s: 380, r: 1},
            {x: -160, y: 1240, s: 360, r: -1},
          ].map((q, i) => (
            <div key={i} style={{position: 'absolute', left: q.x, top: q.y, opacity: 0.16 * prog(f, tF + i * 4, tF + 30 + i * 4)}}>
              <Simbolo size={q.s} color={C.white} rot={q.r * (f - tF) * 0.25} />
            </div>
          ))}

          {/* logo */}
          <div style={{position: 'absolute', left: 90, top: 520 + drift}}>
            <Logo width={900} versao="branco" slogan pFarm={lp(tF - 2)} pAssoc={lp(tA - 6, 20)} pSym={Math.max(0, sym)} pSlogan={prog(f, tAqui - 4, tAqui + 34, EASE.inOut)} />
          </div>

          {/* WhatsApp */}
          <div style={{position: 'absolute', left: 0, right: 0, top: 940, display: 'flex', justifyContent: 'center'}}>
            <WaPill f={f} at={W('amigos') + 10} scale={0.86} />
          </div>

          <Mascote name="ele-apresentando" f={f} at={tAqui - 10} x={250} y={1960} h={1050} from="left" />
          <Mascote name="ela-apresentando" f={f} at={tAqui + 2} x={820} y={1950} h={960} from="right" />
        </div>
      </div>
    </AbsoluteFill>
  );
};
