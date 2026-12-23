import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, CUT, W} from '../config';
import {Center, Letras, Slam, Txt, type Cena} from '../kit/base';
import {Capsula, FundoClaro, FundoVermelho} from '../kit/fundos';
import {S1} from './S1-Abertura';
import {CaixaCurativo, Creme, Curativo, Perfume, SombraChao, Termometro, Xampu} from '../kit/produtos';
import {CICLO, Feixe, LuzSirene} from '../kit/sirene';
import {EASE, clamp01, lerp, pop, prog, tw} from '../lib/motion';

/** Chão onde todo objeto pousa. */
const CHAO = 1160;
const T1 = W('medicamentos');
/** Cada painel empurra o anterior; a varredura começa antes da palavra e termina nela. */
const V0 = CUT.s2;
const V2 = W('produtos') - 8;
const V3 = W('itens') - 10;
const VD = 16;

/** Queda com quique: 0 = no alto, 1 = no chão, pousa exatamente em "at". */
const queda = (f: number, at: number, dur = 13) => {
  if (f < at) return Math.pow(clamp01((f - at + dur) / dur), 2);
  const t = f - at;
  if (t < 14) return 1 - 0.075 * Math.sin((t / 14) * Math.PI);
  if (t < 23) return 1 - 0.018 * Math.sin(((t - 14) / 9) * Math.PI);
  return 1;
};
/** Amassado curto no impacto. */
const amassa = (f: number, at: number, k = 0.1) => (f >= at && f < at + 10 ? k * Math.sin(((f - at) / 10) * Math.PI) : 0);

/** Painel que entra em diagonal pela direita. p = 0 fora, 1 cobre tudo. */
const painel = (p: number) => {
  const x = lerp(1080, -340, p);
  return p >= 1 ? undefined : `polygon(${x + 340}px 0, 1080px 0, 1080px 1920px, ${x}px 1920px)`;
};
/** Fio de luz na borda do painel. */
const Borda: React.FC<{p: number; cor: string}> = ({p, cor}) => {
  if (p <= 0 || p >= 1) return null;
  const x = lerp(1080, -340, p);
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      <path d={`M${x + 340} 0L${x} 1920`} stroke={cor} strokeWidth={26} />
    </svg>
  );
};

const Precisou: React.FC<{f: number; color: string; extrude: string | null}> = ({f, color, extrude}) => {
  // Abre grande no meio da tela e sobe quando as cápsulas caem.
  const p = prog(f, T1 - 15, T1 - 1, EASE.inOut);
  return (
    <Center y={lerp(770, 252, p)}>
      <div style={{transform: `scale(${lerp(1, 0.74, p)})`, display: 'flex', gap: 36}}>
        <Slam f={f} at={W('precisou') - 3} from={1.3}>
          <Txt size={130} color={color} extrude={extrude}>PRECISOU</Txt>
        </Slam>
        <Slam f={f} at={W('de') - 3} from={1.15} style={{transformOrigin: '0% 50%'}}>
          <Txt size={130} color={color} extrude={extrude}>DE</Txt>
        </Slam>
      </div>
    </Center>
  );
};

/** Raios de impacto rente ao chão. */
const Impacto: React.FC<{f: number; at: number; y: number; cor: string; r?: number}> = ({f, at, y, cor, r = 330}) => {
  const t = prog(f, at, at + 18);
  if (f < at || t >= 1) return null;
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      {[-1, 1].map((d) =>
        [4, 17, 32].map((g, i) => {
          const a = (g * Math.PI) / 180;
          const r0 = r * (0.85 + t * 0.4);
          const r1 = r * (0.95 + t * (0.75 - i * 0.1));
          return <line key={`${d}${g}`} x1={540 + d * Math.cos(a) * r0} y1={y - Math.sin(a) * r0} x2={540 + d * Math.cos(a) * r1} y2={y - Math.sin(a) * r1} stroke={cor} strokeWidth={14 * (1 - t) + 2} strokeLinecap="round" />;
        }),
      )}
    </svg>
  );
};

const Medicamentos: React.FC<{f: number}> = ({f}) => {
  // Uma vem rolando da esquerda, a outra salta da direita e assenta em cima dela, na pose do logo.
  const A1 = T1 - 1;
  const B1 = T1 + 6;
  const ta = prog(f, A1 - 13, A1, EASE.soft);
  const tb = prog(f, B1 - 16, B1, EASE.soft);
  const salto = tb < 1 ? -260 * Math.sin(tb * Math.PI) * (1 - tb * 0.35) : 0;
  const batida = f >= B1 ? Math.exp(-(f - B1) / 9) * Math.sin((f - B1) / 3.2) : 0;
  const respira = Math.sin(f / 16) * 1.2;
  const w = 520;
  return (
    <>
      <SombraChao w={780} h={150} opacity={0.6 * ta} style={{position: 'absolute', left: 150, top: CHAO - 88}} />
      <div style={{position: 'absolute', left: 104 - (1 - ta) * 760 - batida * 14, top: CHAO - 266}}>
        <Capsula w={w} rot={-17 - (1 - ta) * 200 - batida * 5 + respira * 0.4} sombra={false} />
      </div>
      <div style={{position: 'absolute', left: 404 + (1 - tb) * 860, top: CHAO - 388 + salto - Math.abs(batida) * 16}}>
        <Capsula w={w + 40} rot={56 + (1 - tb) * 250 + batida * 7 + respira} sombra={false} />
      </div>
      <Impacto f={f} at={T1 + 6} y={CHAO - 20} cor="#FFFFFF" r={400} />
      <Center y={1254}>
        <Txt size={102} track={-0.012} color={C.white} extrude={C.redDeep}>
          <Letras f={f} at={T1 - 2} text="MEDICAMENTOS" step={1.5} />
        </Txt>
      </Center>
    </>
  );
};

const SPRAY = W('perfumaria');
const Nevoa: React.FC<{f: number; x: number; y: number}> = ({f, x, y}) => (
  <>
    {Array.from({length: 34}).map((_, i) => {
      const r = (n: number) => (Math.sin((i + 1) * 78.233 + n * 37.7) * 43758.5453) % 1;
      const a = (n: number) => Math.abs(r(n));
      const nasce = SPRAY + a(1) * 11;
      const t = (f - nasce) / (26 + a(2) * 22);
      if (t <= 0 || t >= 1) return null;
      const d = EASE.out(t) * (170 + a(3) * 270);
      const ang = Math.PI + (a(4) - 0.5) * 0.95 + 0.12;
      const s = 10 + a(5) * 34 + t * 34;
      return <div key={i} style={{position: 'absolute', left: x + Math.cos(ang) * d - s / 2, top: y + Math.sin(ang) * d - s / 2 + t * 24, width: s, height: s, borderRadius: '50%', background: `radial-gradient(circle at 35% 30%, #FFFFFF, ${C.cyan} 75%)`, opacity: 0.75 * (1 - t)}} />;
    })}
  </>
);

const Perfumaria: React.FC<{f: number}> = ({f}) => {
  // Entra deslizando com o painel, freia e balança por inércia; o líquido acompanha.
  const e = pop(f, V2 + 2, {damping: 15, stiffness: 150, mass: 0.9});
  const x = (1 - e) * 1000;
  const freio = f > V2 + 8 ? Math.exp(-(f - V2 - 8) / 13) : 0;
  const inclina = Math.sin((f - V2 - 8) / 5) * 11 * freio;
  const press = tw(f, SPRAY - 5, SPRAY, 0, 1, EASE.in) * tw(f, SPRAY + 10, SPRAY + 18, 1, 0);
  const lado = (at: number) => pop(f, at, {damping: 13, stiffness: 190, mass: 0.8});
  const xa = lado(SPRAY - 2);
  const cr = lado(SPRAY + 5);
  return (
    <>
      <SombraChao w={760} h={130} opacity={0.4 * clamp01(e)} style={{position: 'absolute', left: 160 + x, top: CHAO - 72}} />
      {f >= SPRAY - 2 && (
        <div style={{position: 'absolute', left: lerp(560, 706, xa), top: CHAO - 510, transformOrigin: '0% 100%', transform: `rotate(${lerp(-10, 5, xa)}deg) scale(${lerp(0.7, 1, xa)})`}}>
          <Xampu w={258} />
        </div>
      )}
      <div style={{position: 'absolute', left: 296 + x, top: CHAO - 664, transformOrigin: '50% 100%', transform: `rotate(${inclina * 0.6}deg)`}}>
        <Perfume w={472} press={press} nivel={-inclina * 1.3 + Math.sin(f / 14) * 1.2} />
      </div>
      {f >= SPRAY + 5 && (
        <div style={{position: 'absolute', left: lerp(300, 116, cr), top: CHAO - 196, transformOrigin: '50% 100%', transform: `scale(${lerp(0.5, 1, cr)})`}}>
          <Creme w={270} />
        </div>
      )}
      <Nevoa f={f} x={462} y={CHAO - 562} />
      <Center y={1236}>
        <Slam f={f} at={W('produtos') - 3} from={1.35}>
          <Txt size={66} color={C.redMid}>PRODUTOS DE</Txt>
        </Slam>
        <div style={{height: 8}} />
        <Txt size={126} track={-0.012} color={C.red} extrude="#8E0406">
          <Letras f={f} at={SPRAY - 3} text="PERFUMARIA" step={1.5} />
        </Txt>
      </Center>
    </>
  );
};

const Itens: React.FC<{f: number}> = ({f}) => {
  const at = W('itens') - 1;
  const q = queda(f, at, 12);
  const sq = amassa(f, at, 0.09);
  const FARM = W('farmacia');
  const sai = clamp01(pop(f, at + 3, {damping: 11, stiffness: 180}) * 0.94);
  const te = pop(f, at + 8, {damping: 13, stiffness: 170, mass: 0.9});
  const cu = f >= FARM - 2;
  return (
    <>
      <SombraChao w={800} h={140} cor="3,32,52" opacity={0.6 * q} style={{position: 'absolute', left: 130, top: CHAO - 80}} />
      {f >= at + 8 && (
        <div style={{position: 'absolute', left: lerp(560, 760, te), top: CHAO - 632, transformOrigin: '50% 100%', transform: `rotate(${lerp(-24, 13, te)}deg) scale(${lerp(0.7, 1, te)})`}}>
          <Termometro w={148} on={prog(f, FARM - 6, FARM + 22, EASE.soft)} />
        </div>
      )}
      <div style={{position: 'absolute', left: 170, top: lerp(-700, CHAO - 638, q), transformOrigin: '45% 100%', transform: `rotate(${(1 - q) * 16}deg) scale(${1 + sq}, ${1 - sq})`}}>
        <CaixaCurativo w={610} sai={sai} />
      </div>
      <Impacto f={f} at={at} y={CHAO - 20} cor="#FFFFFF" r={410} />
      {cu && (
        <Slam f={f} at={FARM - 2} from={2.2} style={{position: 'absolute', left: 96, top: CHAO - 128}}>
          <div style={{transform: 'rotate(-14deg)', filter: 'drop-shadow(0 14px 12px rgba(3,32,52,0.45))'}}>
            <Curativo w={360} />
          </div>
        </Slam>
      )}
      <Center y={1236}>
        <Slam f={f} at={W('itens') - 3} from={1.35}>
          <Txt size={66} color={C.white}>ITENS DE</Txt>
        </Slam>
        <div style={{height: 30}} />
        <Txt size={142} track={-0.012} color={C.white} extrude="#0B4468">
          <Letras f={f} at={FARM - 3} text="FARMÁCIA?" step={1.5} />
        </Txt>
      </Center>
    </>
  );
};

export const S2: Cena = ({f}) => {
  const p1 = prog(f, V0 - 5, V0 + 12, EASE.inOut);
  const p2 = prog(f, V2, V2 + VD, EASE.inOut);
  const p3 = prog(f, V3, V3 + VD, EASE.inOut);
  // O painel novo empurra o antigo.
  const empurra = (p: number, de: number) => `translateX(${-420 * p}px) scale(${1 + Math.max(0, f - de) * 0.0004})`; // avanço lento e contínuo de câmera
  const push = 1 + Math.max(0, f - V3) * 0.0004;
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: C.night}}>
      {p1 < 1 && (
        <AbsoluteFill>
          {/* a abertura continua viva até o painel cobrir a tela */}
          <S1 f={f} />
        </AbsoluteFill>
      )}
      {p2 < 1 && (
        <AbsoluteFill style={{clipPath: painel(p1)}}>
          <FundoVermelho f={f} />
          <LuzSirene f={f} on={0.28} feixes={0.8} />
          <AbsoluteFill style={{transform: empurra(p2, T1)}}>
            <Medicamentos f={f} />
          </AbsoluteFill>
          <Precisou f={f} color={C.white} extrude={C.redDeep} />
        </AbsoluteFill>
      )}
      <Borda p={p1} cor={C.white} />
      {p2 > 0 && p3 < 1 && (
        <AbsoluteFill style={{clipPath: painel(p2)}}>
          <FundoClaro f={f} />
          <AbsoluteFill style={{transform: empurra(p3, V2)}}>
            <Perfumaria f={f} />
          </AbsoluteFill>
          <Precisou f={f} color={C.red} extrude={null} />
        </AbsoluteFill>
      )}
      <Borda p={p2} cor={C.cyan} />
      {p3 > 0 && (
        <AbsoluteFill style={{clipPath: painel(p3)}}>
          <AbsoluteFill style={{background: `radial-gradient(90% 60% at 50% 42%, #37B4EE 0%, ${C.capsula} 42%, ${C.capsulaDeep} 100%)`}} />
          <Feixe cor="branco" x={540} y={-160} size={4600} ang={(f / CICLO) * 180} opacity={0.22} />
          <AbsoluteFill style={{transform: `scale(${push})`, transformOrigin: '50% 50%'}}>
            <Itens f={f} />
          </AbsoluteFill>
          <Precisou f={f} color={C.white} extrude="#0B4468" />
        </AbsoluteFill>
      )}
      <Borda p={p3} cor={C.white} />
    </AbsoluteFill>
  );
};
