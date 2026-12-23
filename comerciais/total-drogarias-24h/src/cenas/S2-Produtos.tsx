import React from 'react';
import {AbsoluteFill, staticFile} from 'remotion';
import {C, CUT, W} from '../config';
import {Center, Letras, Slam, Txt, type Cena} from '../kit/base';
import {FundoClaro, FundoVermelho} from '../kit/fundos';
import {Foto} from '../kit/real';
import {S1} from './S1-Abertura';
import {SombraChao} from '../kit/produtos';
import {CICLO, Feixe, LuzSirene} from '../kit/sirene';
import {EASE, clamp01, lerp, pop, prog} from '../lib/motion';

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
  if (t < 12) return 1 - 0.022 * Math.sin((t / 12) * Math.PI);
  if (t < 19) return 1 - 0.005 * Math.sin(((t - 12) / 7) * Math.PI);
  return 1;
};
/** Balanço de inércia depois da freada: começa em "at" e morre sozinho. */
const inercia = (f: number, at: number, graus: number) => (f <= at ? 0 : Math.sin((f - at) / 4.6) * Math.exp(-(f - at) / 11) * graus);
/** Vida contínua, quase imperceptível, com fase própria por objeto. */
const vida = (f: number, fase: number, graus = 0.45) => Math.sin(f / 19 + fase) * graus;
/** Sombra que um objeto joga no que está atrás dele. */
const atras = (cor = '40,0,2', a = 0.42): React.CSSProperties => ({filter: `drop-shadow(0 14px 16px rgba(${cor},${a}))`});

/** Reflexo de luz que varre o objeto uma vez, recortado pela própria foto. h/w iguais aos da Foto. */
const Brilho: React.FC<{f: number; at: number; dur?: number; src: string; x: number; y: number; w: number; h: number; rot?: number; forca?: number}> = ({f, at, dur = 26, src, x, y, w, h, rot = 0, forca = 0.6}) => {
  const p = prog(f, at, at + dur, EASE.soft);
  if (p <= 0 || p >= 1) return null;
  const url = `url(${staticFile(`real/${src}.png`)})`;
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: y - h, width: w, height: h, overflow: 'hidden', transformOrigin: '50% 100%', transform: `rotate(${rot}deg)`, WebkitMaskImage: url, maskImage: url, WebkitMaskSize: '100% 100%', maskSize: '100% 100%'}}>
      <div style={{position: 'absolute', top: '-20%', left: 0, width: w * 0.34, height: '140%', transform: `translateX(${lerp(-w * 0.7, w * 1.3, p)}px) skewX(-18deg)`, opacity: forca, background: 'linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,0.9) 55%, rgba(255,255,255,0))'}} />
    </div>
  );
};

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
  // O frasco freia vindo da esquerda, as cartelas (herói) assentam na palavra e a pilha encosta por trás.
  const FR = T1 + 1;
  const HE = T1 + 1;
  const PI = T1 + 9;
  const fr = prog(f, FR - 12, FR, EASE.soft);
  const he = queda(f, HE, 13);
  const pi = prog(f, PI - 14, PI + 4, EASE.out);
  const abalo = f >= HE ? Math.exp(-(f - HE) / 6) * Math.sin((f - HE) / 1.9) * 5 : 0; // o chão sente a batida
  const vem = prog(f, HE - 14, HE, EASE.soft); // entra pela direita, por baixo do texto, e assenta
  const heRot = -4 + (1 - vem) * 34 + inercia(f, HE, 1.6) + vida(f, 1, 0.5);
  const heY = lerp(CHAO - 130, CHAO + 34, he);
  return (
    <>
      <SombraChao w={900} h={150} opacity={0.62 * fr} style={{position: 'absolute', left: 90, top: CHAO - 84}} />
      {f >= PI - 14 && <Foto src="pilha-cartelas" x={lerp(1440, 776, pi)} y={CHAO - 74 + abalo * 0.5} h={326} rot={inercia(f, PI, 1) + vida(f, 4, 0.3)} sombra={0.6} sombraW={1.5} />}
      <Foto src="frasco-capsulas" x={lerp(-420, 400, fr)} y={CHAO - 60 + abalo * 0.6} h={672} rot={(1 - fr) * -9 + inercia(f, FR - 2, 3) + vida(f, 0)} sombra={0.7} sombraW={0.66} style={atras()} />
      <Impacto f={f} at={HE} y={CHAO - 20} cor="#FFFFFF" r={430} />
      <Foto src="cartelas-capsulas" x={lerp(1780, 560, vem)} y={heY} h={530} rot={heRot} escala={1 + (1 - vem) * 0.2} sombra={0} style={atras('40,0,2', 0.55)} />
      <Brilho f={f} at={HE + 12} src="cartelas-capsulas" x={560} y={CHAO + 34} w={874} h={530} rot={heRot} forca={0.5} />
      <Center y={1254}>
        <Txt size={102} track={-0.012} color={C.white} extrude={C.redDeep}>
          <Letras f={f} at={T1 - 2} text="MEDICAMENTOS" step={1.5} />
        </Txt>
      </Center>
    </>
  );
};

const PERF = W('perfumaria');
const Perfumaria: React.FC<{f: number}> = ({f}) => {
  // O perfume entra com o painel e freia; na palavra, os outros abrem de trás dele.
  const e = pop(f, V2 + 2, {damping: 17, stiffness: 150, mass: 0.9});
  const x = (1 - e) * 1000;
  const giro = inercia(f, V2 + 8, 5);
  const abre = (at: number) => pop(f, at, {damping: 15, stiffness: 170, mass: 0.8});
  const ho = abre(PERF - 5);
  const ni = abre(PERF - 1);
  const se = abre(PERF + 6);
  const cor = '70,20,24';
  return (
    <>
      <SombraChao w={lerp(620, 940, clamp01(ho))} h={135} opacity={0.42 * clamp01(e)} style={{position: 'absolute', left: 540 - lerp(620, 940, clamp01(ho)) / 2 + x, top: CHAO - 76}} />
      {f >= PERF - 5 && <Foto src="perfume-hola" x={lerp(520, 334, ho)} y={CHAO - 52} h={432} escala={lerp(0.8, 1, ho)} rot={(1 - ho) * 8 + vida(f, 2, 0.35)} sombra={0.4} sombraW={1.2} style={atras(cor, 0.25)} />}
      {f >= PERF - 1 && <Foto src="nivea-milk" x={lerp(620, 868, ni)} y={CHAO - 46} h={596} escala={lerp(0.8, 1, ni)} rot={(1 - ni) * -10 + vida(f, 3.6)} sombra={0.45} sombraW={0.44} style={atras(cor, 0.25)} />}
      <Foto src="perfume-azul" x={540 + x} y={CHAO - 6} h={700} rot={giro + vida(f, 0, 0.35)} sombra={0.6} sombraW={0.84} style={atras(cor, 0.38)} />
      <Brilho f={f} at={f < PERF ? V2 + 14 : PERF + 2} src="perfume-azul" x={540} y={CHAO - 6} w={521} h={700} rot={giro + vida(f, 0, 0.35)} forca={0.42} />
      {f >= PERF + 6 && <Foto src="serum" x={lerp(690, 776, se)} y={CHAO + 16} h={352} escala={lerp(0.72, 1, se)} rot={(1 - se) * -14 + vida(f, 5, 0.5)} sombra={0.6} sombraW={0.42} style={atras(cor, 0.42)} />}
      <Center y={1236}>
        <Slam f={f} at={W('produtos') - 3} from={1.35}>
          <Txt size={66} color={C.redMid}>PRODUTOS DE</Txt>
        </Slam>
        <div style={{height: 8}} />
        <Txt size={126} track={-0.012} color={C.red} extrude="#8E0406">
          <Letras f={f} at={PERF - 3} text="PERFUMARIA" step={1.5} />
        </Txt>
      </Center>
    </>
  );
};

const Itens: React.FC<{f: number}> = ({f}) => {
  // A caixa cai na palavra; os outros sobem por trás dela e o termômetro pousa na frente em "farmácia".
  const at = W('itens') - 1;
  const q = queda(f, at, 12);
  const FARM = W('farmacia');
  const li = pop(f, at + 4, {damping: 15, stiffness: 170, mass: 0.85});
  const te = pop(f, at + 9, {damping: 14, stiffness: 165, mass: 0.9});
  const di = queda(f, FARM - 1, 11);
  const abalo = f >= at ? Math.exp(-(f - at) / 6) * Math.sin((f - at) / 1.9) * 4 : 0;
  const cor = '3,32,52';
  return (
    <>
      <SombraChao w={920} h={145} cor={cor} opacity={0.6 * q} style={{position: 'absolute', left: 80, top: CHAO - 84}} />
      {f >= at + 4 && <Foto src="listerine" x={lerp(400, 206, li)} y={CHAO - 54} h={640} escala={lerp(0.8, 1, li)} rot={(1 - li) * 10 + vida(f, 2.4, 0.4)} sombra={0.5} sombraW={0.5} style={atras(cor, 0.35)} />}
      {f >= at + 9 && <Foto src="termometro-infra-limpo" x={lerp(600, 800, te)} y={CHAO - 44} h={664} escala={lerp(0.78, 1, te)} rot={lerp(-16, 4, te) + vida(f, 4.2)} sombra={0.55} sombraW={0.5} style={atras(cor, 0.35)} />}
      <Impacto f={f} at={at} y={CHAO - 20} cor="#FFFFFF" r={410} />
      <Foto src="band-aid-limpo" x={486} y={lerp(-160, CHAO + abalo * 0.4, q)} h={540} rot={(1 - q) * 14 + inercia(f, at, 1.8) + vida(f, 0, 0.3)} sombra={0.65 * q} sombraW={1.1} style={atras(cor, 0.45)} />
      <Brilho f={f} at={at + 14} src="band-aid-limpo" x={486} y={CHAO} w={501} h={540} rot={vida(f, 0, 0.3)} forca={0.4} />
      <SombraChao w={420} h={46} cor={cor} opacity={0.55 * di} style={{position: 'absolute', left: 610, top: CHAO - 6}} />
      {f >= FARM - 12 && <Foto src="termometro-digital-limpo" x={lerp(1420, 728, di)} y={lerp(700, CHAO + 80, di)} h={330} rot={lerp(-50, 34, di) + inercia(f, FARM - 1, 3) + vida(f, 1.2, 0.4)} sombra={0} style={atras(cor, 0.5)} />}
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
