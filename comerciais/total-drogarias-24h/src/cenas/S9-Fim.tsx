import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, CUT, FONE, INSTA, UI} from '../config';
import {Center, Logo, Rise, Slam, Txt, type Cena} from '../kit/base';
import {FundoVermelho, LuzNoVermelho} from '../kit/fundos';
import {Foto} from '../kit/real';
import {Clarao, Fita} from '../kit/sirene';
import {EASE, clamp01, lerp, pop, prog, tw} from '../lib/motion';

const Z = CUT.s9;
/** Entradas (frames desde o corte); a última assenta em 1,2 s. */
const T = {logo: 0, palavra: 4, selo: 14, luzes: 22, entrega: 32, hora: 38, fone: 45, insta: 52};

const IcoFone: React.FC<{size: number; color: string}> = ({size, color}) => (
  <svg width={size} height={size} viewBox="0 0 24 24">
    <path fill={color} d="M6.62 10.79a15.05 15.05 0 0 0 6.59 6.59l2.2-2.2a1 1 0 0 1 1.02-.24c1.12.37 2.33.57 3.57.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1.02l-2.2 2.2Z" />
  </svg>
);
const IcoInsta: React.FC<{size: number; color: string}> = ({size, color}) => (
  <svg width={size} height={size} viewBox="0 0 48 48">
    <g fill="none" stroke={color} strokeWidth={4.4}>
      <rect x="6" y="6" width="36" height="36" rx="11" />
      <circle cx="24" cy="24" r="8.5" />
    </g>
    <circle cx="34.5" cy="13.5" r="2.8" fill={color} />
  </svg>
);

/** O que a loja vende, em foto real: saúde, higiene e perfumaria. Alturas proporcionais; os de trás vêm primeiro. A fita passa na frente e faz de balcão. */
const PRODUTOS = [
  {src: 'nivea-milk', x: 420, h: 330, at: -4},
  {src: 'listerine', x: 660, h: 338, at: -1},
  {src: 'termometro-infra', x: 252, h: 282, at: 3},
  {src: 'perfume-azul', x: 846, h: 218, at: 6},
  {src: 'band-aid', x: 540, h: 196, at: 10},
];
const Produto: React.FC<(typeof PRODUTOS)[number] & {f: number}> = ({f, src, x, h, at}) => {
  const a = Z + at;
  const meio = a + 11;
  const chao = a + 19;
  const dy = f < meio ? lerp(460, -26, prog(f, a, meio, EASE.out)) : -26 * (1 - prog(f, meio, chao, EASE.in));
  const am = f < chao ? 0 : 0.04 * Math.exp(-(f - chao) / 4) * Math.cos((f - chao) * 0.55);
  // o chão acompanha a inclinação da fita
  const y = 1842 - (x - 540) * 0.052;
  return <Foto src={src} x={x} y={y + dy} h={h} sombra={0} luz="ciano" style={{transform: `scale(${1 + am}, ${1 - am})`}} />;
};

const D = 600;
/** Selo: 24 lâmpadas no aro, uma por hora, com a luz ciano dando a volta sem apagar. */
const Selo: React.FC<{f: number}> = ({f}) => {
  const giro = (f / 160) * Math.PI * 2;
  const brilho = tw(f, Z + 92, Z + 128, -1, 1, EASE.soft);
  return (
    <div style={{position: 'relative', width: D, height: D}}>
      <div style={{position: 'absolute', inset: 0, borderRadius: '50%', background: `linear-gradient(160deg, #A30608, ${C.redDeep} 45%, #4A0304)`, boxShadow: '0 34px 70px rgba(50,0,2,0.55), inset 0 3px 0 rgba(255,170,160,0.55)'}} />
      {Array.from({length: 24}).map((_, i) => {
        const a = (i / 24) * Math.PI * 2 - Math.PI / 2;
        const on = clamp01((f - (Z + T.luzes + i * 0.9)) / 4);
        const k = Math.cos(a - giro); // 1 = lado ciano, -1 = lado branco quente
        const c = k > 0 ? C.cyanHi : '#FFE3DE';
        const forca = 0.5 + 0.5 * Math.abs(k);
        const R = D / 2 - 23;
        return <div key={i} style={{position: 'absolute', left: D / 2 + Math.cos(a) * R - 9, top: D / 2 + Math.sin(a) * R - 9, width: 18, height: 18, borderRadius: '50%', background: on > 0 ? c : '#5A0A0B', opacity: 0.35 + 0.65 * on * forca, boxShadow: on > 0 ? `0 0 ${8 + 14 * forca}px ${c}` : undefined}} />;
      })}
      <div style={{position: 'absolute', inset: 46, borderRadius: '50%', overflow: 'hidden', background: 'radial-gradient(circle at 38% 24%, #FFFFFF 40%, #FFECE9 78%, #F5CFCB)', boxShadow: 'inset 0 -10px 24px rgba(125,5,6,0.18), 0 8px 22px rgba(40,0,2,0.45)'}}>
        <div style={{position: 'absolute', top: -60, bottom: -60, left: 165, width: 130, background: 'linear-gradient(90deg, rgba(1,210,253,0), rgba(1,210,253,0.28), rgba(1,210,253,0))', transform: `translateX(${brilho * 460}px) rotate(18deg)`}} />
      </div>
      <div style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
        <Txt size={70} color={C.ink} style={{marginTop: 108}}>ABERTA</Txt>
        <Txt size={268} color={C.red} track={-0.06} style={{lineHeight: 0.86, marginTop: 4, marginLeft: -22}}>24</Txt>
        <Txt size={70} color={C.ink} style={{marginTop: 12}}>HORAS</Txt>
      </div>
    </div>
  );
};

/** S9: fechamento. Logo, selo 24 horas (herói), entrega, contato; a luz segue acesa. */
export const S9: Cena = ({f}) => {
  const caps = pop(f, Z + T.logo - 9, {damping: 14, stiffness: 230, mass: 0.7});
  const assenta = prog(f, Z, Z + 26);
  const corre = Z * 6 + (f - Z) + 60 * assenta;
  const respira = 1 + 0.012 * Math.sin(((f - Z) / 80) * Math.PI);
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: C.redMid}}>
      <FundoVermelho f={f} />
      <LuzNoVermelho f={f} on={tw(f, Z, Z + 40, 1.4, 0.9)} />
      {/* a luz do VEM! se recolhe para trás do selo */}
      <Clarao cor="branco" x={540} y={792} size={tw(f, Z, Z + 34, 4200, 1500)} opacity={tw(f, Z, Z + 34, 0.5, 0.16)} />

      {/* mesmas fitas do VEM!, já em cena no corte: desaceleram e afinam */}
      <Fita f={corre} y={-34 + assenta * 8} h={150 - assenta * 40} rot={-4 + assenta} enter={1} />

      <div style={{position: 'absolute', left: 90, top: 1650, width: 900, height: 300, opacity: assenta, background: 'radial-gradient(closest-side, rgba(40,0,2,0.7), rgba(40,0,2,0))'}} />
      <div style={{position: 'absolute', inset: 0, transformOrigin: '540px 1850px', transform: `scale(${tw(f, Z + 40, Z + 196, 1, 1.02, EASE.soft)})`}}>
        {PRODUTOS.map((p) => (
          <Produto key={p.src} {...p} f={f} />
        ))}
      </div>
      <Fita f={corre} dir={-1} y={1790 + assenta * 6} h={150 - assenta * 40} rot={-4 + assenta} enter={1} c1={C.cyan} c2={C.ink} />

      <Center y={228}>
        <div style={{position: 'absolute', left: '50%', top: 108, width: 226, height: 44, marginLeft: -103, background: 'radial-gradient(closest-side, rgba(40,0,2,0.6), rgba(40,0,2,0))', opacity: clamp01((f - Z) / 10)}} />
        <Logo width={630} capsulas={caps} palavra={prog(f, Z + T.palavra, Z + T.palavra + 16)} style={{position: 'relative'}} />
      </Center>

      <Center y={492}>
        <Slam f={f} at={Z + T.selo} from={1.35}>
          <div style={{transform: `scale(${respira * 0.92})`}}>
            <Selo f={f} />
          </div>
        </Slam>
      </Center>

      <Center y={1108}>
        <Rise f={f} at={Z + T.entrega}>
          <Txt size={76}>ENTREGA GRÁTIS</Txt>
        </Rise>
        <Slam f={f} at={Z + T.hora} from={1.3} style={{marginTop: 16}}>
          <div style={{background: `linear-gradient(180deg, ${C.cyanHi}, ${C.cyan})`, borderRadius: 40, padding: '14px 40px 15px 36px', boxShadow: '0 12px 28px rgba(60,0,2,0.35)'}}>
            <Txt size={48} color={C.ink} track={-0.02}>DAS 7H ÀS 22H</Txt>
          </div>
        </Slam>
      </Center>

      <Center y={1326}>
        <Rise f={f} at={Z + T.fone}>
          <div style={{display: 'flex', alignItems: 'center', gap: 18}}>
            <IcoFone size={62} color={C.white} />
            <Txt size={66} italic={false} track={-0.02}>{FONE}</Txt>
          </div>
        </Rise>
        <Rise f={f} at={Z + T.insta} style={{marginTop: 8}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 14, fontFamily: UI, fontWeight: 700, fontSize: 46, lineHeight: 1.1, color: C.white}}>
            <IcoInsta size={46} color={C.white} />
            {INSTA}
          </div>
        </Rise>
      </Center>
    </AbsoluteFill>
  );
};
