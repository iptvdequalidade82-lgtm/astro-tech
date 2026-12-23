import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, CUT, W} from '../config';
import {Center, Slam, Txt, type Cena} from '../kit/base';
import {Capsula, FundoVermelho} from '../kit/fundos';
import {Clarao, luz} from '../kit/sirene';
import {EASE, clamp01, lerp, pop, prog, tw} from '../lib/motion';

const AMBAR = '#FFB400'; // sombra do amarelo
const TROCA = W('quem') - 11;
const BATE = W('economizou') - 1;

/** Raios largos girando devagar. */
const Raios: React.FC<{f: number; cor: string; op: number; y: number}> = ({f, cor, op, y}) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, opacity: op}}>
    <g transform={`translate(540 ${y}) rotate(${f * 0.12})`}>
      {Array.from({length: 14}).map((_, i) => (
        <path key={i} d="M0 0L-190 -1700H190Z" fill={cor} transform={`rotate(${(i * 360) / 14})`} />
      ))}
    </g>
  </svg>
);

const TAG = 'M262 0H698Q722 0 740 16L922 180Q940 197 940 222V920Q940 980 880 980H80Q20 980 20 920V222Q20 197 38 180L220 16Q238 0 262 0Z';

/** Etiqueta de preço em volume, 960x980, furo em (480, 92). */
const Etiqueta: React.FC<{brilho: number; faixa: number; children?: React.ReactNode}> = ({brilho, faixa, children}) => (
  <div style={{position: 'relative', width: 960, height: 980}}>
    <svg width={960} height={1010} viewBox="0 0 960 1010" style={{position: 'absolute', overflow: 'visible'}}>
      <defs>
        <linearGradient id="tgf" x1="0" y1="0" x2="0.6" y2="1">
          <stop offset="0" stopColor="#fff" />
          <stop offset="0.6" stopColor="#FFF6F4" />
          <stop offset="1" stopColor="#F3D9D5" />
        </linearGradient>
        <linearGradient id="tgy" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFE666" />
          <stop offset="0.4" stopColor={C.yellow} />
          <stop offset="1" stopColor={AMBAR} />
        </linearGradient>
        <linearGradient id="tgm" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff" />
          <stop offset="0.5" stopColor="#C5C8D0" />
          <stop offset="1" stopColor="#7C8190" />
        </linearGradient>
        <linearGradient id="tgb" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0.95" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <clipPath id="tgc"><path d={TAG} /></clipPath>
      </defs>
      <path d={TAG} fill="#3A0103" opacity={0.28} transform="translate(26 58)" />
      <path d={TAG} fill="#3A0103" opacity={0.25} transform="translate(18 42)" />
      {[24, 20, 16, 12, 8, 4].map((k) => (
        <path key={k} d={TAG} fill={k > 20 ? '#7D0506' : '#B30508'} transform={`translate(${k * 0.5} ${k})`} />
      ))}
      <path d={TAG} fill="url(#tgf)" />
      <path d={TAG} fill="none" stroke={C.red} strokeWidth={11} transform="translate(480 490) scale(0.958 0.957) translate(-480 -490)" />
      <g clipPath="url(#tgc)">
        <g transform={`translate(0 ${(1 - faixa) * 290})`}>
          <rect x={0} y={722} width={960} height={262} fill="url(#tgy)" />
          <rect x={0} y={722} width={960} height={9} fill="#FFF3B0" />
          <rect x={0} y={712} width={960} height={10} fill="#8A3A00" opacity={0.18} />
        </g>
        <path d="M-60 0H200L-40 1000H-300Z" fill="url(#tgb)" transform={`translate(${brilho * 1500 - 200} 0)`} opacity={0.8} />
      </g>
      <circle cx={480} cy={96} r={50} fill="url(#tgm)" />
      <circle cx={480} cy={96} r={47} fill="none" stroke="#fff" strokeOpacity={0.8} strokeWidth={4} />
      <circle cx={480} cy={96} r={30} fill="#5E0305" />
    </svg>
    <div style={{position: 'absolute', inset: 0}}>{children}</div>
  </div>
);

/** Carimbo: base vermelha e cabo que é a cápsula da marca. 900x600, borracha em y=600. */
const Carimbo: React.FC = () => (
  <div style={{position: 'relative', width: 900, height: 600}}>
    <Capsula w={250} rot={90} sombra={false} style={{position: 'absolute', left: 325, top: 150}} />
    <svg width={900} height={600} viewBox="0 0 900 600" style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
      <defs>
        <linearGradient id="cbv" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FF6A64" />
          <stop offset="0.3" stopColor={C.red} />
          <stop offset="1" stopColor="#8E0306" />
        </linearGradient>
        <linearGradient id="cbw" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#B9BDC8" />
          <stop offset="0.3" stopColor="#fff" />
          <stop offset="1" stopColor="#9A9EAB" />
        </linearGradient>
      </defs>
      <path d="M352 318H548V350C548 372 566 384 600 392H300C334 384 352 372 352 350Z" fill="url(#cbw)" />
      <path d="M64 420C64 398 82 386 104 386H796C818 386 836 398 836 420L862 548H38Z" fill="url(#cbv)" />
      <path d="M96 404H790" stroke="#fff" strokeOpacity={0.75} strokeWidth={9} strokeLinecap="round" />
      <rect x={28} y={540} width={844} height={34} rx={10} fill="#7D0506" />
      <rect x={42} y={570} width={816} height={30} rx={6} fill="#2A0306" />
    </svg>
  </div>
);

const Gotas: React.FC<{p: number}> = ({p}) => (
  <svg width={1080} height={700} viewBox="-540 -350 1080 700" style={{position: 'absolute', left: 0, top: 780, overflow: 'visible'}}>
    {Array.from({length: 18}).map((_, i) => {
      const a = (i / 18) * Math.PI * 2 + 0.2;
      const r = 1 + 0.35 * p + 0.1 * Math.sin(i * 5);
      const t = (9 + (i % 4) * 6) * (1 - p);
      return <ellipse key={i} cx={Math.cos(a) * 430 * r} cy={Math.sin(a) * 170 * (r + 0.5 * p)} rx={t * 1.5} ry={t} transform={`rotate(${(a * 180) / Math.PI} ${Math.cos(a) * 430 * r} ${Math.sin(a) * 170 * (r + 0.5 * p)})`} fill={i % 3 ? C.red : C.white} />;
    })}
  </svg>
);

const Melhor: React.FC<{f: number}> = ({f}) => {
  const t = f - CUT.s6;
  const desce = pop(f, CUT.s6 - 7, {damping: 14, stiffness: 150, mass: 0.9});
  const bal = 6 * Math.exp(-t / 26) * Math.cos(t * 0.16) + 0.8 * Math.sin(f * 0.05);
  const baque = f >= W('preco') ? 7 * Math.exp(-(f - W('preco')) / 5) * Math.sin((f - W('preco')) * 1.2) : 0;
  const l = luz(f);
  return (
    <AbsoluteFill>
      <FundoVermelho f={f} />
      <Raios f={f} cor="#FF4A3E" op={0.2} y={860} />
      <Clarao cor="ciano" x={1080} y={300} size={1500} opacity={0.3 * l.ciano} />
      <Clarao cor="branco" x={540} y={860} size={1700} opacity={0.35} />
      <div style={{position: 'absolute', inset: 0, transformOrigin: '540px -300px', transform: `translateY(${(1 - desce) * -1250 + baque}px) rotate(${bal}deg)`}}>
        <svg width={1080} height={500} style={{position: 'absolute', overflow: 'visible'}}>
          <path d="M540 -700V470" stroke="#7D0506" strokeWidth={16} transform="translate(6 4)" />
          <path d="M540 -700V470" stroke="#fff" strokeWidth={13} />
          <path d="M540 -700V470" stroke="#C9CCD5" strokeWidth={13} strokeDasharray="7 14" />
        </svg>
        <div style={{position: 'absolute', left: 60, top: 420}}>
          <Etiqueta brilho={prog(f, W('preco') + 4, W('preco') + 40, EASE.soft)} faixa={prog(f, W('da') - 7, W('da') + 7, EASE.snap)}>
            <Center y={186}>
              <Slam f={f} at={W('melhor') - 4} from={1.25}>
                <Txt size={178} color={C.red} extrude={C.redDeep}>MELHOR</Txt>
              </Slam>
              <Slam f={f} at={W('preco') - 3} from={1.35} style={{marginTop: 34}}>
                <Txt size={226} color={C.red} extrude={C.redDeep}>PREÇO</Txt>
              </Slam>
            </Center>
            <Center y={780}>
              <Slam f={f} at={W('da') - 1} from={1.2}>
                <Txt size={128} color={C.redMid}>DA CIDADE!</Txt>
              </Slam>
            </Center>
          </Etiqueta>
        </div>
      </div>
    </AbsoluteFill>
  );
};

const Economizou: React.FC<{f: number}> = ({f}) => {
  const PY = 1215; // centro da marca
  const desce = prog(f, W('quem') - 1, W('quem') + 22, EASE.out);
  const arma = prog(f, BATE - 18, BATE - 6, EASE.soft);
  const cai = prog(f, BATE - 5, BATE, EASE.in);
  const sai = prog(f, BATE + 1, BATE + 9, EASE.in);
  const alt = -130 - 18 * arma * (1 - cai) + 130 * cai;
  const amassa = f >= BATE ? Math.exp(-(f - BATE) / 3) * 0.08 : 0;
  const treme = f >= BATE ? 16 * Math.exp(-(f - BATE) / 5) * Math.sin((f - BATE) * 1.7) : 0;
  const marca = pop(f, BATE + 3, {damping: 11, stiffness: 190, mass: 0.8});
  const sobe = prog(f, BATE + 6, BATE + 22, EASE.inOut);
  const lustro = prog(f, BATE + 20, BATE + 44, EASE.soft);
  const onda = prog(f, BATE, BATE + 24);
  const l = luz(f);
  return (
    <AbsoluteFill style={{background: `radial-gradient(circle at 50% 46%, #FFE765 0%, ${C.yellow} 60%, ${AMBAR} 100%)`}}>
      <Raios f={f} cor="#fff" op={0.2} y={PY - 150 * sobe} />
      <Clarao cor="vermelho" x={0} y={1700} size={1300} opacity={0.18 * l.vermelho} />
      <div style={{position: 'absolute', inset: 0, transform: `translateY(${treme}px)`}}>
        <Center y={300}>
          <Slam f={f} at={W('quem') - 4}>
            <Txt size={156} color={C.redMid}>QUEM</Txt>
          </Slam>
          <Slam f={f} at={W('comparou') - 3} from={1.2} style={{marginTop: 12}}>
            <Txt size={138} color={C.redMid}>COMPAROU,</Txt>
          </Slam>
        </Center>
        {/* sombra do carimbo no papel */}
        <div style={{position: 'absolute', left: 90, top: PY - 70, width: 900, height: 230, borderRadius: '50%', background: 'radial-gradient(closest-side, rgba(110,40,0,0.5), rgba(110,40,0,0))', opacity: desce * (1 - sai) * lerp(0.55, 1, cai), transform: `scale(${lerp(0.75, 1.1, cai)})`}} />
        {f >= BATE && (
          <>
            <div style={{position: 'absolute', left: 540 - 620, top: PY - 330, width: 1240, height: 660, borderRadius: '50%', border: `${16 * (1 - onda)}px solid ${C.white}`, transform: `scale(${lerp(0.55, 1.35, onda)})`, opacity: 1 - onda}} />
            <Gotas p={onda} />
            <div style={{position: 'absolute', left: 50, top: PY - 140, width: 980, height: 280, transform: `translateY(${-150 * sobe}px) rotate(-5deg) scale(${lerp(0.92, 1, marca) * (1 + tw(f, BATE + 14, CUT.s7, 0, 0.02, EASE.soft))})`, overflow: 'hidden', borderRadius: 34, background: `linear-gradient(180deg, ${C.redHi}, ${C.redMid})`, boxShadow: '0 12px 0 #7D0506, 0 34px 44px rgba(110,30,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
              <div style={{position: 'absolute', inset: 16, borderRadius: 22, border: `7px solid ${C.white}`}} />
              <Txt size={114} extrude={C.redDeep}>ECONOMIZOU!</Txt>
              <div style={{position: 'absolute', top: -40, height: 380, width: 130, left: lerp(-260, 1100, lustro), transform: 'skewX(-18deg)', background: 'linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,0.4), rgba(255,255,255,0))'}} />
            </div>
          </>
        )}
        {sai < 1 && (
          <div style={{position: 'absolute', left: 90, top: PY + 130 - 600 + alt - sai * 60, transformOrigin: '50% 100%', transform: `translateX(${(1 - desce) * 1150 + sai * 1250}px) rotate(${-5 + (1 - desce) * 18 + sai * 26}deg) scale(${1.04 + amassa}, ${1.04 - amassa})`}}>
            <Carimbo />
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};

export const S6: Cena = ({f}) => {
  // cortina inclinada amarela entre as duas composições
  const w = prog(f, TROCA - 4, TROCA + 10, EASE.inOut);
  const x = lerp(1500, -420, w);
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: C.redMid}}>
      {w < 1 && <Melhor f={f} />}
      {w > 0 && (
        <AbsoluteFill style={{clipPath: w < 1 ? `polygon(${x + 420}px 0, 1600px 0, 1600px 1920px, ${x}px 1920px)` : undefined}}>
          <Economizou f={f} />
        </AbsoluteFill>
      )}
      {w > 0 && w < 1 && (
        <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
          <path d={`M${x + 420} 0h-46L${x - 46} 1920h46Z`} fill="#fff" />
        </svg>
      )}
    </AbsoluteFill>
  );
};
