import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {C, CUT, W} from '../config';
import {Center, Logo, Slam, Txt, type Cena} from '../kit/base';
import {FundoNoite, FundoVermelho, LuzNoVermelho} from '../kit/fundos';
import {Clarao, LuzSirene} from '../kit/sirene';
import {EASE, lerp, pop, prog, tw} from '../lib/motion';

/** Centro da explosão de luz: o miolo do logo. */
const CX = 540;
const CY = 930;
const LOGO = 910;

/** Produto real no ar em volta do logo: já está caindo quando a cena abre e boia até o fim. */
const Solta: React.FC<{f: number; at: number; src: string; x: number; y: number; h: number; rot: number; de: number; dx?: number}> = ({f, at, src, x, y, h, rot, de, dx = 0}) => {
  const p = pop(f, at, {damping: 15, stiffness: 120, mass: 0.9});
  const t = f / 60;
  return (
    <div style={{position: 'absolute', left: 0, top: 0, transform: `translate(${(1 - p) * dx}px, ${(1 - p) * de + Math.sin(t * 2.1 + x) * 12}px)`}}>
      <Img src={staticFile(`real/${src}.png`)} style={{position: 'absolute', left: x, top: y, height: h, maxWidth: 'none', transform: `translate(-50%, -50%) rotate(${rot + (1 - p) * 70 + Math.sin(t * 1.5 + y) * 4}deg)`, filter: 'contrast(1.05) saturate(1.06) drop-shadow(14px 26px 16px rgba(40,0,2,0.45))'}} />
    </div>
  );
};

/** S3: escuro; as cápsulas do logo caem no "vem"; no "Total" a luz ciano abre a tela; no "Drogarias" bate a vermelha. */
export const S3: Cena = ({f}) => {
  const vem = W('vem') - 3;
  const para = W('para') - 3;
  const tot = W('total') - 3;
  const dro = W('drogarias') - 3;

  const abre = prog(f, tot - 2, tot + 20, EASE.out); // o vermelho vivo abre do centro
  const monta = prog(f, tot - 10, tot + 6, EASE.inOut); // cápsulas vão do tamanho herói ao lugar no logo
  const cai = pop(f, CUT.s3 - 5, {damping: 13, stiffness: 190, mass: 0.8});
  const palavra = tw(f, tot, tot + 9, 0, 0.325) + tw(f, dro, dro + 13, 0, 0.675);
  const bate = (f >= tot ? 0.045 * tw(f, tot, tot + 12, 1, 0) : 0) + (f >= dro ? 0.05 * tw(f, dro, dro + 14, 1, 0) : 0);
  const push = 1 + 0.03 * prog(f, dro, CUT.s4 + 20, EASE.soft);
  const ciano = f < tot ? 0 : tw(f, tot, tot + 40, 1, 0.25);
  const verm = f < dro ? 0 : tw(f, dro, dro + 40, 1, 0.3);

  return (
    <AbsoluteFill style={{overflow: 'hidden', background: C.night}}>
      <FundoNoite f={f} />
      <LuzSirene f={f} on={1 - abre * 0.6} />
      <AbsoluteFill style={{clipPath: `circle(${abre * 1500}px at ${CX}px ${CY}px)`}}>
        <FundoVermelho f={f} />
        <LuzNoVermelho f={f} on={0.9} />
      </AbsoluteFill>

      {/* borda de luz da abertura */}
      {abre > 0 && abre < 0.8 && <div style={{position: 'absolute', left: CX - abre * 1500, top: CY - abre * 1500, width: abre * 3000, height: abre * 3000, borderRadius: '50%', boxShadow: `0 0 70px 16px ${C.cyan}, inset 0 0 90px 10px ${C.cyanHi}`, opacity: 1 - abre * 0.9}} />}

      {/* anéis de luz que saem junto com a abertura */}
      {[0, 9].map((d) => {
        const p = prog(f, tot + d, tot + d + 34, EASE.out);
        return <div key={d} style={{position: 'absolute', left: CX - 700, top: CY - 700, width: 1400, height: 1400, borderRadius: '50%', border: `${d ? 4 : 10}px solid ${d ? C.white : C.cyanHi}`, boxSizing: 'border-box', transform: `scale(${lerp(0.12, 1, p)})`, opacity: f >= tot + d ? (1 - p) * 0.8 : 0}} />;
      })}

      <Solta f={f} at={CUT.s3 - 6} src="nivea-milk" x={185} y={315} h={360} rot={-18} de={-700} />
      <Solta f={f} at={CUT.s3 + 1} src="band-aid-limpo" x={880} y={330} h={290} rot={12} de={-640} />
      <Solta f={f} at={CUT.s3 - 3} src="perfume-azul" x={820} y={1420} h={400} rot={12} de={-420} dx={760} />
      <Solta f={f} at={CUT.s3 + 4} src="cartelas-capsulas" x={300} y={1420} h={310} rot={-10} de={-300} dx={-720} />

      {/* as duas cores do logo acendem por trás da palavra correspondente */}
      <Clarao cor="ciano" x={240} y={1020} size={900} opacity={ciano * 0.22} />
      <Clarao cor="vermelho" x={740} y={1020} size={1500} opacity={verm * 0.9} />

      <Center y={530}>
        <div style={{display: 'flex', gap: 30}}>
          <Slam f={f} at={vem} style={{transformOrigin: '100% 50%'}} from={1.3}>
            <Txt size={128} extrude={C.redDeep}>VEM</Txt>
          </Slam>
          <Slam f={f} at={para} style={{transformOrigin: '0% 50%'}} from={1.15}>
            <Txt size={128} extrude={C.redDeep}>PARA A</Txt>
          </Slam>
        </div>
      </Center>

      <Center y={750}>
        <div style={{transform: `translateY(${(1 - monta) * 110 + (1 - cai) * -900}px) scale(${push + bate})`, transformOrigin: '50% 60%', position: 'relative'}}>
          <div style={{position: 'absolute', left: '50%', top: 158, width: 330, height: 64, marginLeft: -150, background: 'radial-gradient(closest-side, rgba(40,0,2,0.6), rgba(40,0,2,0))', opacity: monta}} />
          <Logo width={LOGO} capsulas={lerp(1.6, 1, monta)} palavra={palavra} />
        </div>
      </Center>
    </AbsoluteFill>
  );
};
