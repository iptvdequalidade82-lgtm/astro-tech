import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, CUT, W} from '../config';
import {Center, Slam, Txt, type Cena} from '../kit/base';
import {FundoVermelho} from '../kit/fundos';
import {Foto} from '../kit/real';
import {Clarao, luz} from '../kit/sirene';
import {EASE, lerp, pop, prog, tw} from '../lib/motion';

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

const PY = 1010; // centro da placa ECONOMIZOU!

/** Produtos reais, alturas na proporção dos frascos de verdade (cerca de 25 px por cm). Os de trás vêm primeiro. */
const GRUPO1: Item[] = [
  {src: 'huggies', x: 522, y: 1812, h: 560, at: CUT.s6 + 1, sw: 1},
  {src: 'protetor-solar', x: 168, y: 1826, h: 400, at: CUT.s6 + 10, sw: 0.42},
  {src: 'nivea-milk', x: 316, y: 1852, h: 468, at: CUT.s6 + 5, sw: 0.5},
  {src: 'listerine', x: 750, y: 1856, h: 492, at: CUT.s6 + 8, sw: 0.58},
  {src: 'oleo-johnsons', x: 936, y: 1838, h: 375, at: CUT.s6 + 13, sw: 0.58},
];
const GRUPO2: Item[] = [
  {src: 'espuma-barbear', x: 388, y: 1816, h: 455, at: TROCA - 6, sw: 0.5},
  {src: 'creme-dental-colgate', x: 712, y: 1822, h: 480, at: TROCA - 3, sw: 0.4},
  {src: 'shampoo-clear', x: 552, y: 1842, h: 580, at: TROCA - 9, sw: 0.44},
  {src: 'nivea-facial', x: 258, y: 1858, h: 255, at: TROCA, sw: 1},
  {src: 'sabonete-nivea', x: 842, y: 1856, h: 345, at: TROCA + 2, sw: 0.8},
];

type Item = {src: string; x: number; y: number; h: number; at: number; rot?: number; sw: number};
/** Altura de um salto que nasce fora do quadro (de > 0) ou do chão (de = 0) e termina batendo no chão. */
const salto = (f: number, at: number, de: number, alto: number, dur: number) => {
  if (f >= at + dur) return 0;
  const meio = at + dur * 0.56;
  return f < meio ? lerp(de, -alto, prog(f, at, meio, EASE.out)) : -alto * (1 - prog(f, meio, at + dur, EASE.in));
};
/** Achatamento curto depois de tocar o chão. */
const peso = (f: number, chao: number, k = 0.045) => (f < chao ? 0 : k * Math.exp(-(f - chao) / 4) * Math.cos((f - chao) * 0.55));

/** Produto real que sobe de fora do quadro, passa do ponto e assenta com peso; pulo = salto extra depois. */
const Produto: React.FC<Item & {f: number; pulo?: number; pulos?: number[]; luz?: 'nenhuma' | 'ciano'}> = ({f, src, x, y, h, at, rot = 0, sw, pulo = 34, pulos = [], luz: borda = 'nenhuma'}) => {
  const D1 = 18;
  const D2 = 15;
  let dy = salto(f, at, 1920 - y + h * 1.1, 46, D1);
  let am = peso(f, at + D1);
  let gira = (1 - prog(f, at, at + D1, EASE.out)) * (x < 540 ? -14 : 14);
  pulos.forEach((q, i) => {
    if (f < q) return;
    dy += salto(f, q, 0, pulo, D2);
    am += peso(f, q + D2, 0.03);
    gira += (i % 2 ? -1 : 1) * (x < 540 ? -2.5 : 2.5) * Math.sin(Math.PI * prog(f, q, q + D2));
  });
  const ar = Math.min(1, Math.abs(dy) / 120);
  return (
    <>
      <div style={{position: 'absolute', left: x - (h * sw) / 2, top: y - h * 0.045, width: h * sw, height: h * 0.09, opacity: 0.75 * (1 - ar), transform: `scale(${1 - 0.25 * ar})`, background: 'radial-gradient(closest-side, rgba(45,0,2,0.9), rgba(45,0,2,0.4) 55%, rgba(45,0,2,0))'}} />
      <Foto src={src} x={x} y={y + dy} h={h} rot={rot + gira} sombra={0} luz={borda} style={{transform: `scale(${1 + am}, ${1 - am})`}} />
    </>
  );
};

const Gotas: React.FC<{p: number}> = ({p}) => (
  <svg width={1080} height={700} viewBox="-540 -350 1080 700" style={{position: 'absolute', left: 0, top: PY - 350, overflow: 'visible'}}>
    {Array.from({length: 18}).map((_, i) => {
      const a = (i / 18) * Math.PI * 2 + 0.2;
      const r = 1 + 0.35 * p + 0.1 * Math.sin(i * 5);
      const t = (9 + (i % 4) * 6) * (1 - p);
      return <ellipse key={i} cx={Math.cos(a) * 430 * r} cy={Math.sin(a) * 170 * (r + 0.5 * p)} rx={t * 1.5} ry={t} transform={`rotate(${(a * 180) / Math.PI} ${Math.cos(a) * 430 * r} ${Math.sin(a) * 170 * (r + 0.5 * p)})`} fill={i % 3 ? C.red : C.white} />;
    })}
  </svg>
);

/** Sombra larga que assenta o grupo no chão. */
const Chao: React.FC<{cor?: string}> = ({cor = '60,0,2'}) => (
  <div style={{position: 'absolute', left: -160, top: 1690, width: 1400, height: 330, background: `radial-gradient(closest-side, rgba(${cor},0.62), rgba(${cor},0.3) 55%, rgba(${cor},0))`}} />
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
          <path d="M540 -700V392" stroke="#7D0506" strokeWidth={16} transform="translate(6 4)" />
          <path d="M540 -700V392" stroke="#fff" strokeWidth={13} />
          <path d="M540 -700V392" stroke="#C9CCD5" strokeWidth={13} strokeDasharray="7 14" />
        </svg>
        <div style={{position: 'absolute', left: 60, top: 306, transform: 'scale(0.9)', transformOrigin: '480px 0'}}>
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
      <Chao />
      <div style={{position: 'absolute', inset: 0, transformOrigin: '540px 1850px', transform: `translateY(${baque * 0.5}px) scale(${tw(f, CUT.s6, TROCA + 10, 1, 1.03, EASE.soft)})`}}>
        {GRUPO1.map((p, i) => (
          <Produto key={p.src} {...p} f={f} pulo={20} pulos={[W('cidade') + i * 2 - 2]} luz="ciano" />
        ))}
      </div>
    </AbsoluteFill>
  );
};

const Economizou: React.FC<{f: number}> = ({f}) => {
  const bate = BATE + 1;
  const cai = prog(f, BATE - 4, bate, EASE.in);
  const d = f - bate;
  const treme = d >= 0 ? 16 * Math.exp(-d / 5) * Math.sin(d * 1.7) : 0;
  const mola = d >= 0 ? -0.07 * Math.exp(-d / 5) * Math.cos(d * 0.6) : 0;
  const lustro = prog(f, BATE + 20, BATE + 44, EASE.soft);
  const onda = prog(f, bate, bate + 24);
  // antes do baque a câmera está perto dos produtos; o baque a joga para trás
  const perto = 1 - prog(f, BATE - 5, BATE + 8, EASE.inOut);
  const cam = 1 + perto * tw(f, TROCA, BATE, 0.17, 0.2, EASE.soft) + tw(f, BATE + 8, CUT.s7, 0, 0.025, EASE.soft);
  const l = luz(f);
  return (
    <AbsoluteFill style={{background: `radial-gradient(circle at 50% 46%, #FFE765 0%, ${C.yellow} 60%, ${AMBAR} 100%)`}}>
      <Raios f={f} cor="#fff" op={0.2} y={PY} />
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
        <div style={{position: 'absolute', inset: 0, transformOrigin: '540px 1850px', transform: `translateY(${-190 * perto}px) scale(${cam})`}}>
          <Chao cor="150,60,0" />
          {GRUPO2.map((p, i) => (
            <Produto key={p.src} {...p} f={f} pulo={40} pulos={[W('comparou') + 4 + i * 3, bate + Math.abs(i - 2)]} />
          ))}
        </div>
        {f >= bate && (
          <>
            <div style={{position: 'absolute', left: 540 - 620, top: PY - 330, width: 1240, height: 660, borderRadius: '50%', border: `${16 * (1 - onda)}px solid ${C.white}`, transform: `scale(${lerp(0.55, 1.35, onda)})`, opacity: 1 - onda}} />
            <Gotas p={onda} />
          </>
        )}
        {f >= BATE - 4 && (
          <div style={{position: 'absolute', left: 50, top: PY - 140, width: 980, height: 280, opacity: Math.min(1, 0.4 + 0.3 * (f - BATE + 4)), transform: `translateY(${(1 - cai) * -120}px) rotate(${lerp(4, -5, cai)}deg) scale(${lerp(1.7, 1, cai) + mola + tw(f, BATE + 14, CUT.s7, 0, 0.02, EASE.soft)})`, overflow: 'hidden', borderRadius: 34, background: `linear-gradient(180deg, ${C.redHi}, ${C.redMid})`, boxShadow: `0 12px 0 #7D0506, 0 ${lerp(120, 34, cai)}px ${lerp(90, 44, cai)}px rgba(110,30,0,0.4)`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
            <div style={{position: 'absolute', inset: 16, borderRadius: 22, border: `7px solid ${C.white}`}} />
            <Txt size={114} extrude={C.redDeep}>ECONOMIZOU!</Txt>
            <div style={{position: 'absolute', top: -40, height: 380, width: 130, left: lerp(-260, 1100, lustro), transform: 'skewX(-18deg)', background: 'linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,0.4), rgba(255,255,255,0))'}} />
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
