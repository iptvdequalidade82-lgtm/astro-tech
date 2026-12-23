import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {Logo, Simbolo} from '../brand/Logo';
import {C, W} from '../config';
import {Bg, CenaProps, sombra} from '../kit';
import {EASE, lerp, pendulo, pop, prog, tw} from '../lib/motion';
import {batida, Faixa, Grande, passagem, Z_TROCA} from './S1';
import {empurra} from './S3';

const T = {farm: W('Farmácias', 1), assoc: W('Associadas', 1), prog: W('programa'), farmacia: W('Farmácia'), popular: W('Popular'), gov: W('Governo'), fed: W('Federal')};

/** Placa do programa: só o nome, em branco no vermelho (sem a marca oficial do governo). */
const Placa: React.FC<{f: number}> = ({f}) => {
  const em = T.farmacia; // a placa pousa junto com a palavra "Farmácia"
  if (f < em - 7) return null;
  const cai = tw(f, em - 7, em, -1150, 0, (t) => t ** 1.7);
  const p1 = f < em ? 0 : 20 * Math.exp(-(f - em) / 4) * Math.cos((f - em) * 0.8);
  const p2 = f < T.popular ? 0 : 50 * Math.exp(-(f - T.popular) / 5) * Math.cos((f - T.popular) * 0.6);
  const rot = -2.5 + (f < em ? (1 - prog(f, em - 7, em)) * -9 : 0) + pendulo(f, em, 1.5, 12, 8) + pendulo(f, T.popular, -2.6, 13, 11);
  const brilho = tw(f, T.gov, T.gov + 20, -40, 140, EASE.inOut);
  return (
    <div style={{position: 'absolute', left: 60, top: 528 + cai + p1 + p2, width: 960, height: 470, transform: `rotate(${rot}deg)`, borderRadius: 74, background: 'linear-gradient(160deg, #F0474D 0%, #DB262D 38%, #C31A21 100%)', boxShadow: `inset 0 5px 0 rgba(255,255,255,.35), inset 0 -4px 0 rgba(90,0,6,.35), 5px 9px 0 #A8141B, 9px 18px 0 #8C0D14, ${sombra('teal', 1.5)}`}}>
      <div style={{position: 'absolute', inset: 20, borderRadius: 56, border: '6px solid rgba(255,255,255,.92)'}} />
      <div style={{position: 'absolute', inset: 0, borderRadius: 74, overflow: 'hidden'}}>
        <div style={{position: 'absolute', top: -60, height: 600, width: 190, left: `${brilho}%`, transform: 'skewX(-18deg)', background: 'linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,.3), rgba(255,255,255,0))'}} />
      </div>
      {f >= em - 3 && <Grande x={474} y={156} size={130} borda="#8C0D14" esc={batida(f, em, 1.25)}>FARMÁCIA</Grande>}
      {f >= T.popular - 3 && <Grande x={474} y={306} size={148} borda="#8C0D14" esc={batida(f, T.popular, 2.1)}>POPULAR</Grande>}
    </div>
  );
};

export const S2: React.FC<CenaProps> = ({f, a, b}) => {
  const v = passagem(f, a);
  const dentro = f >= a + 4;
  const chegada = tw(f, a - 8, a + 18, 0.6, 1); // a câmera sai do furo e desacelera aqui dentro
  const sobe = tw(f, T.prog - 7, T.prog + 9, 0, 1, EASE.inOut); // logo cede o centro para a placa
  const soco = f < T.popular ? 0 : Math.exp(-(f - T.popular) / 5);
  const respira = 1 + tw(f, T.assoc, b, 0, 0.05, EASE.cruise);
  const x = -1080 * empurra(f, b);
  const recuo = tw(f, T.assoc - 7, T.assoc + 9, 0, 1, EASE.inOut); // plano próximo em "Farmácias", abre para o logo inteiro
  const LW = 900, mola = pop(f, T.prog - 2, {damping: 15, stiffness: 150});
  const pulo = f < T.popular ? 0 : -46 * Math.sin(Math.min(1, (f - T.popular) / 11) * Math.PI) * Math.exp(-(f - T.popular) / 30);
  const giro = -40 + tw(f, a - 8, a + 26, -150, 0) + (f - a) * 0.22 + soco * 5;
  return (
    <AbsoluteFill style={{transform: `translateX(${x}px)`, overflow: 'hidden'}}>
      <AbsoluteFill style={dentro ? undefined : {clipPath: `circle(${v.r}px at ${v.x}px ${v.y}px)`}}>
        <Bg cor="teal">
          <AbsoluteFill style={{transform: `scale(${chegada * (1 + soco * 0.03)})`, transformOrigin: '540px 900px'}}>
            {/* cenário: o símbolo da marca como cata-vento gigante, em relevo no fundo */}
            <div style={{position: 'absolute', left: -340, top: lerp(20, -130, sobe)}}>
              <Simbolo size={1760} color="rgba(255,255,255,.085)" rot={giro} />
            </div>
            <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{position: 'absolute', overflow: 'visible'}}>
              <g transform={`translate(0 ${tw(f, a - 4, a + 20, 420, 0)})`}>
                <path d="M-200 1600 C 220 1430 620 1720 1300 1500 V2500 H-200 Z" fill={C.orange} />
                <path d="M-200 1652 C 220 1480 620 1772 1300 1552 V2500 H-200 Z" fill={C.tealDeep} />
              </g>
            </svg>
            {/* logo oficial */}
            <div style={{position: 'absolute', left: 540 - LW / 2, top: 690, transformOrigin: '50% 50%', transform: `translate(${lerp(330, 0, recuo)}px,${lerp(0, -486, sobe) + soco * -16}px) scale(${lerp(1.62, 1, recuo) * lerp(1, 0.8, sobe) * respira})`}}>
              <Logo width={LW} versao="branco" pFarm={prog(f, T.farm - 2, T.farm + 13)} pAssoc={prog(f, T.assoc - 2, T.assoc + 11)} pSym={pop(f, T.assoc + 7, {damping: 13, stiffness: 150})} pArena={prog(f, T.assoc + 12, T.assoc + 25)} symSpin={soco * 30} />
            </div>
            {/* mascote apresenta a placa */}
            {f >= T.prog - 2 && (
              <Img src={staticFile('img/ele-apresentando.webp')} style={{position: 'absolute', left: -42, top: 946 + (1 - mola) * 1150 + pulo, width: 1190, transformOrigin: '50% 100%', transform: `rotate(${(1 - mola) * 7 + Math.sin(f / 11) * 0.8}deg) scale(${1 + soco * 0.02},${1 - soco * 0.035})`, filter: 'drop-shadow(18px 30px 26px rgba(4,52,47,.35))'}} />
            )}
          </AbsoluteFill>
          <AbsoluteFill style={{transform: `scale(${respira})`, transformOrigin: '540px 700px'}}>
            <Placa f={f} />
            <Faixa f={f} em={T.gov - 5} x={424} y={1066} w={728} size={84} bg={C.white} cor={C.tealDeep} rot={-2.5} fundo="teal">DO GOVERNO</Faixa>
            <Faixa f={f} em={T.fed - 2} x={770} y={1168} w={500} size={84} bg={C.orange} cor={C.white} rot={-2.5} fundo="teal">FEDERAL</Faixa>
          </AbsoluteFill>
        </Bg>
      </AbsoluteFill>
      {/* a etiqueta passando pela câmera: mesma forma da S1, em vetor puro */}
      {!dentro && v.z > Z_TROCA && (
        <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
          <g transform={`translate(${v.x} ${v.y}) rotate(${v.rot}) scale(${v.k}) translate(-300 -46)`}>
            <path d="M96 6 H504 Q524 6 538 20 L586 72 Q596 84 596 100 V336 Q596 368 564 368 H36 Q4 368 4 336 V100 Q4 84 14 72 L62 20 Q76 6 96 6 Z M300 26 a20 20 0 1 0 .01 0 Z" fill={C.white} fillRule="evenodd" />
            <circle cx="300" cy="46" r="27" fill="none" stroke={C.orange} strokeWidth="11" />
          </g>
        </svg>
      )}
    </AbsoluteFill>
  );
};
