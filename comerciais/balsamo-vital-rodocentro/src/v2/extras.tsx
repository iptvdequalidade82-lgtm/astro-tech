import React from 'react';
import {AbsoluteFill, Easing, Img, random, staticFile, useCurrentFrame} from 'remotion';
import {EASE, clamp01, lerp, prog} from '../lib/motion';
import {poseEm} from './heroi';
import {ATO, BEN, CARTELA, q} from './tempo';

/* v3 — elementos extras: paleta viva por trecho, varreduras de faixas, letreiros, folhas, brilhos, bokeh e linhas de impacto. */

const EXPO = Easing.bezier(0.16, 1, 0.3, 1);
const centro = (f: number) => {
  const p = poseEm(f);
  return {x: p.x, y: p.base - p.h * 0.55, h: p.h, base: p.base};
};

/* ================================================================== paleta */
/** [centro, meio, borda] de cada trecho. Uma cor dominante viva por trecho. */
export const PAL = {
  dor: ['#C42A4A', '#6E0F2C', '#24040F'],
  esmeralda: ['#4CEB95', '#14A858', '#044F29'],
  graviola: ['#CDF56E', '#5FBE2C', '#1B5A0E'],
  salsa: ['#FFBE66', '#D4711E', '#5A2805'],
  hibisco: ['#FF82B6', '#DA236C', '#5A042E'],
  chicoria: ['#AE9EFF', '#5B48E0', '#1D136C'],
  cranberry: ['#FF7474', '#D81B35', '#5A0411'],
  sol: ['#FFF8CC', '#FFD640', '#FFA200'],
  marca: ['#6198FF', '#1F50C4', '#0A236E'],
} as const;
export type Pal = keyof typeof PAL;

/** Trocas de cor por varredura de faixas (a cor nova entra por trás da última faixa). */
type Troca = {t: number; para: Pal; faixas: string[]; dir?: 1 | -1};
export const TROCAS: Troca[] = [
  {t: q('graviola') - 4, para: 'graviola', faixas: ['#FFE14D', '#FFFFFF']},
  {t: q('salsa') - 4, para: 'salsa', faixas: ['#FFFFFF', '#FF9A3D'], dir: -1},
  {t: q('hibisco') - 4, para: 'hibisco', faixas: ['#FFE14D', '#FF5C9A']},
  {t: q('chicoria') - 4, para: 'chicoria', faixas: ['#FFFFFF', '#8C7BFF'], dir: -1},
  {t: q('cranberry') - 4, para: 'cranberry', faixas: ['#FFE14D', '#FF4A5E']},
  {t: q('essa') - 2, para: 'esmeralda', faixas: ['#FFFFFF', '#FFE14D', '#2BD27A'], dir: -1},
  {t: ATO.creme - 6, para: 'sol', faixas: ['#F47A10', '#FFFFFF', '#FFE14D']},
];
const DUR_TROCA = 20;

/** Paleta de base (antes de qualquer troca em andamento). */
const baseEm = (f: number): Pal => {
  if (f < ATO.luz) return 'dor';
  if (f >= ATO.marca) return 'marca';
  let p: Pal = 'esmeralda';
  for (const tr of TROCAS) if (f >= tr.t + DUR_TROCA) p = tr.para;
  return p;
};

const grad = (p: Pal, cyPct: number) => {
  const [a, b, c] = PAL[p];
  return `radial-gradient(ellipse 88% 58% at 50% ${cyPct}%, ${a} 0%, ${b} 46%, ${c} 100%)`;
};
export const bordaEm = (f: number) => PAL[baseEm(f)][2];

/** Fundo vivo: gradiente do trecho + varreduras de faixas diagonais na troca. */
export const FundoVivo: React.FC = () => {
  const f = useCurrentFrame();
  const c = centro(f);
  const cyPct = (c.y / 1920) * 100;
  const base = baseEm(f);
  const ativa = TROCAS.find((t) => f >= t.t && f < t.t + DUR_TROCA);
  // dor -> esmeralda: dissolve com o flash da revelação
  const revela = prog(f, ATO.luz - 2, ATO.luz + 20, EASE.inOut);
  // azul Rodocentro abre em círculo a partir do frasco
  const marca = prog(f, ATO.marca, ATO.marca + 26, EASE.inOut);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: grad(f < ATO.luz + 20 ? 'dor' : base === 'marca' ? 'sol' : base, cyPct)}} />
      {f >= ATO.luz - 2 && f < ATO.luz + 20 && <AbsoluteFill style={{background: grad('esmeralda', cyPct), opacity: revela}} />}
      {ativa && <Varredura tr={ativa} cyPct={cyPct} />}
      {marca > 0 && (
        <AbsoluteFill style={{clipPath: `circle(${lerp(0, 1500, marca)}px at 540px ${c.y}px)`, background: grad('marca', cyPct)}} />
      )}
      {marca > 0 && marca < 1 && (
        <div style={{position: 'absolute', left: 540 - lerp(0, 1500, marca), top: c.y - lerp(0, 1500, marca), width: lerp(0, 3000, marca), height: lerp(0, 3000, marca), borderRadius: '50%', border: `${lerp(60, 10, marca)}px solid #F47A10`, boxSizing: 'border-box'}} />
      )}
      {/* luz de estúdio atrás do frasco: deixa o centro sempre aceso */}
      <div style={{position: 'absolute', left: c.x - 480, top: c.y - 560, width: 960, height: 1000, borderRadius: '50%', background: 'radial-gradient(closest-side, rgba(255,255,255,0.22), rgba(255,255,255,0))', mixBlendMode: 'screen'}} />
    </AbsoluteFill>
  );
};

/** Diagonais: cada faixa atravessa a tela; a cor nova fica atrás da última. */
const Varredura: React.FC<{tr: Troca; cyPct: number}> = ({tr, cyPct}) => {
  const f = useCurrentFrame();
  const dir = tr.dir ?? 1;
  const n = tr.faixas.length;
  const borda = (k: number) => {
    // posição (em % da largura) da borda de ataque da faixa k
    const p = prog(f, tr.t + k * 2.5, tr.t + k * 2.5 + DUR_TROCA - n * 2, EXPO);
    return lerp(-60, 170, p);
  };
  const poly = (x: number) => {
    // polígono que cobre do lado de entrada até a borda x, com inclinação de 22%
    const a = dir === 1 ? x : 100 - x;
    return dir === 1
      ? `polygon(-80% 0%, ${a + 22}% 0%, ${a}% 100%, -80% 100%)`
      : `polygon(${a - 22}% 0%, 180% 0%, 180% 100%, ${a}% 100%)`;
  };
  return (
    <>
      {tr.faixas.map((cor, k) => (
        <AbsoluteFill key={k} style={{clipPath: poly(borda(k)), background: cor}} />
      ))}
      <AbsoluteFill style={{clipPath: poly(borda(n) - 2), background: grad(tr.para, cyPct)}} />
    </>
  );
};

/* ================================================================== letreiros */
type Seg = [number, number, string];
/** Palavra-chave de cada batida, repetida em fileiras vazadas correndo atrás do frasco. */
const LETREIROS: Seg[] = [
  [0, q('corpo'), 'CANSAÇO'],
  [q('corpo'), q('dores'), 'PESADO'],
  [q('dores'), q('isso'), 'DORES'],
  [q('acumulo'), ATO.luz, 'TOXINAS'],
  [ATO.luz, q('vital'), 'BÁLSAMO VITAL'],
  [BEN[0], BEN[1], 'LIMPEZA'],
  [BEN[2], BEN[3], 'INTESTINO'],
  [BEN[3], BEN[4], 'INFLAMATÓRIOS'],
  [q('essa'), q('novo'), 'PODEROSA'],
  [q('novo'), ATO.creme, 'NOVO DE NOVO'],
  [ATO.creme, q('menos'), 'DISPOSIÇÃO'],
  [q('menos'), q('qualidade'), 'MENOS DESCONFORTO'],
  [q('qualidade'), q('voce'), 'QUALIDADE DE VIDA'],
  [q('voce'), ATO.marca, 'BÁLSAMO VITAL'],
  [ATO.marca, CARTELA, 'RODOCENTRO'],
];
export const Letreiro: React.FC = () => {
  const f = useCurrentFrame();
  const seg = LETREIROS.find(([a, b]) => f >= a && f < b);
  if (!seg) return null;
  const [a, b, txt] = seg;
  const op = prog(f, a, a + 8) * (1 - prog(f, b - 6, b));
  const claro = f >= ATO.creme && f < ATO.marca;
  const cor = claro ? 'rgba(11,77,42,0.16)' : 'rgba(255,255,255,0.18)';
  const linha = (y: number, dir: number, k: number) => {
    const rep = `${txt}  ✦  `.repeat(8);
    const x = -((f * 3.2 + k * 400) % 1600) * dir - (dir < 0 ? 1600 : 0);
    return (
      <div key={k} style={{position: 'absolute', left: x, top: y - 80, whiteSpace: 'nowrap', fontFamily: 'Mona', fontWeight: 900, fontStyle: 'italic', fontVariationSettings: "'wdth' 125", fontSize: 150, lineHeight: '160px', color: 'transparent', WebkitTextStroke: `2.5px ${cor}`, transform: `translateY(${(1 - op) * 30 * dir}px)`}}>
        {rep}
      </div>
    );
  };
  return <AbsoluteFill style={{opacity: op}}>{[linha(600, 1, 0), linha(1070, -1, 1)]}</AbsoluteFill>;
};

/* ================================================================== folhas reais */
const FOLHA = staticFile('ingred/folha.png');
type Folha = {t: number; x0: number; y0: number; x1: number; y1: number; w: number; rot0: number; rot1: number; dur: number; frente: boolean; blur: number};
const FOLHAS: Folha[] = (() => {
  const out: Folha[] = [];
  // explosão de folhas na revelação (saem de trás do frasco)
  for (let i = 0; i < 9; i++) {
    const ang = -Math.PI / 2 + (i - 4) * 0.36 + (random(`fa${i}`) - 0.5) * 0.2;
    const d = 700 + random(`fd${i}`) * 500;
    const frente = i % 3 === 0;
    out.push({t: ATO.luz + 2, x0: 540, y0: 800, x1: 540 + Math.cos(ang) * d * 1.3, y1: 800 + Math.sin(ang) * d, w: frente ? 260 : 110 + random(`fw${i}`) * 90, rot0: random(`fr${i}`) * 360, rot1: random(`fr${i}`) * 360 + (i % 2 ? 260 : -260), dur: 70, frente, blur: frente ? 7 : 1.2});
  }
  // folhas atravessando o quadro durante os benefícios e o resultado
  const faixa = [BEN[0], q('com'), q('essa'), CARTELA - 30];
  let k = 0;
  for (let s = 0; s < faixa.length; s += 2) {
    for (let t = faixa[s]; t < faixa[s + 1]; t += 44) {
      const frente = k % 3 === 1;
      const esq = random(`fl${k}`) < 0.5;
      const y0 = 300 + random(`fy${k}`) * 1300;
      out.push({t, x0: esq ? -260 : 1340, y0, x1: esq ? 1340 : -260, y1: y0 + (random(`fz${k}`) - 0.6) * 700, w: frente ? 230 + random(`fw2${k}`) * 90 : 70 + random(`fw3${k}`) * 70, rot0: random(`fq${k}`) * 360, rot1: random(`fq${k}`) * 360 + (esq ? 200 : -200), dur: frente ? 80 : 150, frente, blur: frente ? 6 : 0.8});
      k++;
    }
  }
  return out;
})();
export const Folhas: React.FC<{camada: 'tras' | 'frente'}> = ({camada}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      {FOLHAS.filter((l) => l.frente === (camada === 'frente') && f >= l.t && f < l.t + l.dur).map((l, i) => {
        const p = (f - l.t) / l.dur;
        const e = l.dur === 70 ? EXPO(p) : p;
        const x = lerp(l.x0, l.x1, e);
        const y = lerp(l.y0, l.y1, e) + Math.sin(p * Math.PI * 2 + i) * 30;
        const rot = lerp(l.rot0, l.rot1, e);
        const flip = Math.cos(p * Math.PI * 3 + i);
        const op = Math.min(1, p * 8) * (l.dur === 70 ? 1 - prog(p, 0.75, 1) : 1);
        return (
          <Img key={i} src={FOLHA} style={{position: 'absolute', left: x - l.w / 2, top: y - l.w, width: l.w, height: l.w * 1.87, transform: `rotate(${rot}deg) scaleX(${flip})`, filter: `blur(${l.blur}px) drop-shadow(0 12px 14px rgba(0,0,0,0.3)) saturate(1.15)`, opacity: op}} />
        );
      })}
    </AbsoluteFill>
  );
};

/* ================================================================== brilhos no vidro */
const BRILHOS = [q('balsamo'), q('vital'), ...BEN.map((b) => b + 4), q('poderosa'), q('novo'), q('novo2'), q('mais'), q('qualidade'), q('balsamo2'), q('rodocentro'), CARTELA + 30];
const Estrela: React.FC<{x: number; y: number; s: number; cor?: string}> = ({x, y, s, cor = '#FFFFFF'}) => (
  <svg width={s * 2} height={s * 2} viewBox="-1 -1 2 2" style={{position: 'absolute', left: x - s, top: y - s, overflow: 'visible', filter: `drop-shadow(0 0 ${s * 0.25}px ${cor})`}}>
    <path d="M0 -1 C0.08 -0.08 0.08 -0.08 1 0 C0.08 0.08 0.08 0.08 0 1 C-0.08 0.08 -0.08 0.08 -1 0 C-0.08 -0.08 -0.08 -0.08 0 -1Z" fill={cor} />
  </svg>
);
export const Brilhos: React.FC = () => {
  const f = useCurrentFrame();
  const c = centro(f);
  const w = c.h * 0.42;
  return (
    <AbsoluteFill style={{mixBlendMode: 'screen'}}>
      {BRILHOS.flatMap((t, i) => {
        const d = f - t;
        if (d < 0 || d > 26) return [];
        return [0, 1, 2].map((k) => {
          const dd = d - k * 4;
          if (dd < 0) return null;
          const p = clamp01(dd / 18);
          const s = Math.sin(p * Math.PI) * (k === 0 ? 70 : 40);
          const px = c.x + (random(`bx${i}${k}`) - 0.5) * w * 1.1;
          const py = c.base - c.h * (0.2 + random(`by${i}${k}`) * 0.75);
          return <Estrela key={`${i}${k}`} x={px} y={py} s={s} />;
        });
      })}
    </AbsoluteFill>
  );
};

/* ================================================================== bokeh */
export const Bokeh: React.FC = () => {
  const f = useCurrentFrame();
  const claro = f >= ATO.creme && f < ATO.marca;
  const cores = f < ATO.luz ? ['255,120,90', '255,180,120'] : claro ? ['255,255,255', '255,170,60'] : ['255,236,140', '255,255,255'];
  return (
    <AbsoluteFill style={{mixBlendMode: claro ? 'normal' : 'screen'}}>
      {new Array(18).fill(0).map((_, i) => {
        const z = random(`bk${i}`);
        const r = 30 + z * 110;
        const x = ((random(`bkx${i}`) * 1300 + f * (0.25 + z * 0.6) * (i % 2 ? 1 : -1)) % 1400 + 1400) % 1400 - 160;
        const y = ((random(`bky${i}`) * 2100 - f * (0.35 + z * 0.5)) % 2100 + 2100) % 2100 - 90;
        const cor = cores[i % 2];
        const pulso = 0.6 + 0.4 * Math.sin(f / 30 + i);
        return <div key={i} style={{position: 'absolute', left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: '50%', background: `radial-gradient(closest-side, rgba(${cor},${0.32 * pulso}) 0%, rgba(${cor},${0.18 * pulso}) 70%, rgba(${cor},0) 100%)`, filter: `blur(${z * 4}px)`}} />;
      })}
    </AbsoluteFill>
  );
};

/* ================================================================== linhas de impacto */
const IMPACTOS = [q('pesado') + 13, q('vital'), q('poderosa'), q('novo'), q('novo2'), q('rodocentro')];
export const Impacto: React.FC = () => {
  const f = useCurrentFrame();
  const c = centro(f);
  const t = IMPACTOS.find((t) => f >= t && f < t + 22);
  if (t === undefined) return null;
  const p = (f - t) / 22;
  const claro = f >= ATO.creme && f < ATO.marca;
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        {new Array(36).fill(0).map((_, i) => {
          const ang = (i / 36) * Math.PI * 2 + random(`ia${t}${i}`) * 0.1;
          const r0 = lerp(260, 900, EXPO(p)) * (0.85 + random(`ir${t}${i}`) * 0.3);
          const len = (1 - p) * (220 + random(`il${t}${i}`) * 260);
          return <line key={i} x1={c.x + Math.cos(ang) * r0} y1={c.y + Math.sin(ang) * r0} x2={c.x + Math.cos(ang) * (r0 + len)} y2={c.y + Math.sin(ang) * (r0 + len)} stroke={claro ? '#F47A10' : i % 3 ? '#FFFFFF' : '#FFE14D'} strokeWidth={i % 4 ? 4 : 9} strokeLinecap="round" opacity={(1 - p) * 0.9} />;
        })}
      </svg>
    </AbsoluteFill>
  );
};
