import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, CIDADE, FONT_DISPLAY, W} from '../config';
import {Bg, CenaProps, Contato, Etiqueta, sombra} from '../kit';
import {Logo, Simbolo, Slogan} from '../brand/Logo';
import {EASE, lerp, pendulo, pop, prog, tw} from '../lib/motion';
import {Mascote} from './S4';

const ELE = W('aqui', 2) - 3, ELA = W('você', 3) - 2; // cada mascote entra na sua palavra
const TAG = W('amigo') + 1; // a etiqueta dá o tranco no fio

/** S7: a câmera atravessa a porta da S6 (o vão cresce até virar a tela) e a assinatura se monta na fala. */
export const S7: React.FC<CenaProps> = ({f, a, b}) => {
  // a câmera da S6 entra na loja até as prateleiras encherem o quadro; dali o verde abre em círculo, com aro laranja
  const raio = tw(f, a - 3, a + 7, 0, 1500, (t) => t ** 1.7), aro = tw(f, a - 5, a + 5, 0, 1500, (t) => t ** 1.7);
  const S = W('Associadas', 3);
  const desce = prog(f, TAG - 14, TAG + 6, EASE.soft); // o logo cede espaço para a etiqueta
  const ele = pop(f, ELE, {damping: 15, stiffness: 150}), ela = pop(f, ELA, {damping: 15, stiffness: 150});
  const fio = 330 + (1 - prog(f, TAG - 7, TAG, (x) => x * x)) * -820 + (f >= TAG ? Math.exp(-(f - TAG) / 4) * Math.sin((f - TAG) / 1.8) * 26 : 0);
  // o símbolo atravessa a porta grande, sozinho, e encaixa no logo quando a voz diz "Associadas"
  const enc = prog(f, S - 5, S + 8, EASE.inOut), pronto = f >= S + 8, topo = lerp(490, 530, desce);
  const nasce = pop(f, a - 4, {damping: 13, stiffness: 130});
  const lado = lerp(600 * nasce, 140.2, enc), sx = lerp(540, 917, enc) + Math.sin(enc * Math.PI) * 130, sy = lerp(1130, topo + 85.4, enc) - Math.sin(enc * Math.PI) * 60;
  const brilho = pop(f, S + 8, {damping: 9, stiffness: 260});
  const cid = prog(f, S + 14, S + 27);
  return (
    <AbsoluteFill>
      {raio < 1500 && <AbsoluteFill style={{background: C.orange, clipPath: `circle(${aro}px at 540px 1100px)`}} />}
      <AbsoluteFill style={{clipPath: raio < 1500 ? `circle(${raio}px at 540px 1100px)` : undefined}}>
      <Bg cor="teal">
        <AbsoluteFill style={{transform: `scale(${lerp(0.72, 1, prog(f, a - 8, a + 12, EASE.soft)) * tw(f, a + 12, b, 1, 1.02, EASE.cruise)})`}}>
          <div style={{position: 'absolute', left: -260, top: 60}}><Simbolo size={1600} color="rgba(255,255,255,.055)" rot={f * 0.12} /></div>
          <div style={{position: 'absolute', left: -400, top: 1650, width: 1880, height: 1000, borderRadius: '50%', background: 'radial-gradient(60% 50% at 45% 12%, #0FA9A7 0%, #068786 60%, #046E6E 100%)', boxShadow: '0 -10px 40px rgba(4,52,47,.18)'}} />
          <Contato x={262} y={1796} w={420 * Math.max(0, ele * 2.5 - 1.5)} h={74} cor="teal" />
          <Contato x={808} y={1796} w={420 * Math.max(0, ela * 2.5 - 1.5)} h={74} cor="teal" />
          <Mascote nome="ele-apresentando" f={f} x={262} pe={1800 + (1 - ele) * 1400} h={690} rot={(1 - ele) * -16} />
          <Mascote nome="ela-apresentando" f={f} fase={20} x={800} pe={1800 + (1 - ela) * 1400} h={650} rot={(1 - ela) * 16} />
          <div style={{position: 'absolute', left: 90, top: topo, transform: `scale(${1 + Math.sin(f / 17) * 0.004})`}}>
            <Logo width={900} versao="branco" pFarm={prog(f, W('Farmácias', 3) - 2, W('Farmácias', 3) + 12)} pAssoc={prog(f, S - 2, S + 11)}
              pSym={pronto ? 1 + (1 - brilho) * 0.22 : 0} pArena={prog(f, S + 10, S + 23)} />
          </div>
          <div style={{position: 'absolute', left: 540 - 365, top: topo + 282}}><Slogan width={730} p={prog(f, W('aqui', 2) - 1, W('amigo') + 8, EASE.soft)} /></div>
          {!pronto && <Simbolo size={lado} rot={(1 - enc) * -270 + (f - a) * 2.2 * (1 - enc)} style={{position: 'absolute', left: sx - lado / 2, top: sy - lado / 2, filter: 'drop-shadow(8px 20px 18px rgba(4,52,47,.32))'}} />}
          <div style={{position: 'absolute', left: 0, right: 0, top: lerp(935, 962, desce), display: 'flex', justifyContent: 'center'}}>
            <div style={{transform: 'rotate(-2deg)', background: C.orange, boxShadow: sombra('teal'), padding: '13px 34px 15px', clipPath: cid < 1 ? `inset(-20px ${(1 - cid) * 100}% -60px 0)` : undefined}}>
              <div style={{fontFamily: FONT_DISPLAY, fontStyle: 'italic', fontWeight: 850, fontStretch: '110%', letterSpacing: '-0.015em', fontSize: 66, lineHeight: 1.05, color: C.white, whiteSpace: 'nowrap', transform: `translateX(${(1 - cid) * -60}px)`}}>{CIDADE.toUpperCase()}</div>
            </div>
          </div>
          {f >= TAG - 7 && (
            <div style={{position: 'absolute', left: 540, top: -60, transform: `rotate(${pendulo(f, TAG, 9, 34, 26) + Math.sin((f - TAG) / 15) * 1.1}deg)`}}>
              <Etiqueta x={0} y={fio} w={420} fio={900} fundo="teal" rot={pendulo(f, TAG + 2, -6, 20, 16)} />
            </div>
          )}
        </AbsoluteFill>
      </Bg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
