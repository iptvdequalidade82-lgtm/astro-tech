import React from 'react';
import {AbsoluteFill, Img, random, staticFile} from 'remotion';
import {TYPE} from '../config';
import {EASE, clamp01, lerp, prog} from '../lib/motion';
import {Estrela} from './extras';

/* ======================================================================
 * Kit visual da peça 2 (v2). Regra: nenhum objeto improvisado em CSS.
 * Herói = moto (recortes reais). Apoio = tipografia, luz e cor.
 * ==================================================================== */

export const P = {
  navy: '#002060',
  navyDeep: '#00143F',
  blue: '#0080C0',
  blueMid: '#0060A0',
  red: '#DE1011',
  white: '#FFFFFF',
};

export type Tema = 'navy' | 'branco' | 'vermelho';
export const TEMAS: Record<Tema, {topo: string; parede: string; piso: string; pisoLonge: string; luz: string; sombra: string; refl: number; texto: string; kicker: string; gig: [string, string, string]; rgb: 'screen' | 'multiply'}> = {
  navy: {topo: '#000A24', parede: '#00256B', piso: '#000E2C', pisoLonge: '#001C52', luz: 'rgba(80,160,235,0.55)', sombra: 'rgba(0,3,14,0.85)', refl: 0.2, texto: '#FFFFFF', kicker: '#A9D4F2', gig: ['#8FCBFF', '#3A8FEA', '#1659C2'], rgb: 'screen'},
  branco: {topo: '#C9D8E8', parede: '#F6F9FC', piso: '#D5E0EC', pisoLonge: '#EDF2F8', luz: 'rgba(255,255,255,0.95)', sombra: 'rgba(0,22,70,0.42)', refl: 0.13, texto: '#002060', kicker: '#0060A0', gig: ['#2A62B8', '#0B3584', '#001C52'], rgb: 'multiply'},
  vermelho: {topo: '#6E030B', parede: '#D50E14', piso: '#7A040C', pisoLonge: '#B00A12', luz: 'rgba(255,120,110,0.5)', sombra: 'rgba(50,0,4,0.75)', refl: 0.16, texto: '#FFFFFF', kicker: '#FFD0CC', gig: ['#FF5A5A', '#C40A12', '#8A040C'], rgb: 'screen'},
};

export const CONTATO = 1275; // linha onde as rodas tocam o piso (palco dentro da zona segura)
export const HORIZONTE = 1075;

let uid = 0;
const novoId = (p: string) => `${p}${uid++}`;

/** Desfoque direcional real (motion blur) via SVG. */
export const Blur: React.FC<{bx?: number; by?: number; style?: React.CSSProperties; children: React.ReactNode}> = ({bx = 0, by = 0, style, children}) => {
  const id = React.useMemo(() => novoId('mb'), []);
  const ativo = bx > 0.05 || by > 0.05;
  return (
    <div style={{...style, filter: ativo ? `url(#${id})` : style?.filter}}>
      {ativo && (
        <svg width={0} height={0} style={{position: 'absolute'}}>
          <filter id={id} x="-50%" y="-60%" width="200%" height="220%">
            <feGaussianBlur stdDeviation={`${bx.toFixed(2)} ${by.toFixed(2)}`} />
          </filter>
        </svg>
      )}
      {children}
    </div>
  );
};

export const Grain: React.FC<{f: number; op?: number}> = ({f, op = 0.06}) => {
  const seed = Math.floor(f / 2) % 40;
  return (
    <AbsoluteFill style={{pointerEvents: 'none', mixBlendMode: 'overlay', opacity: op}}>
      <svg width="100%" height="100%">
        <filter id={`g2${seed}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={seed} stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter={`url(#g2${seed})`} />
      </svg>
    </AbsoluteFill>
  );
};

/** Estúdio: parede com luz de recorte atrás do herói, piso com horizonte e brilho. */
export const Estudio: React.FC<{tema: Tema; f: number; luz?: number}> = ({tema, f, luz = 1}) => {
  const t = TEMAS[tema];
  const resp = 1 + Math.sin(f / 50) * 0.03;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: `linear-gradient(180deg, ${t.topo} 0%, ${t.parede} 58%, ${t.parede} 100%)`}} />
      {/* coluna de luz atrás do herói */}
      <AbsoluteFill style={{background: `radial-gradient(ellipse ${46 * resp}% 34% at 50% 52%, ${t.luz} 0%, rgba(0,0,0,0) 70%)`, opacity: luz}} />
      {/* piso */}
      <div style={{position: 'absolute', left: 0, right: 0, top: HORIZONTE, bottom: 0, background: `linear-gradient(180deg, ${t.pisoLonge} 0%, ${t.piso} 55%, ${t.topo} 100%)`}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: HORIZONTE - 1, height: 2, background: `linear-gradient(90deg, rgba(255,255,255,0), ${tema === 'branco' ? 'rgba(0,40,100,0.10)' : 'rgba(170,215,255,0.22)'}, rgba(255,255,255,0))`}} />
      <div style={{position: 'absolute', left: 540 - 520, top: CONTATO - 150, width: 1040, height: 300, borderRadius: '50%', background: `radial-gradient(ellipse at center, ${t.luz} 0%, rgba(0,0,0,0) 70%)`, opacity: 0.55 * luz}} />
    </AbsoluteFill>
  );
};

/** Poeira na luz (profundidade sutil). */
export const Poeira: React.FC<{f: number; cor?: string; n?: number}> = ({f, cor = 'rgba(190,225,255,0.55)', n = 28}) => (
  <AbsoluteFill style={{pointerEvents: 'none'}}>
    {new Array(n).fill(0).map((_, i) => {
      const r = (k: string) => random(`po${i}${k}`);
      const z = r('z');
      const x = 140 + r('x') * 800 + Math.sin((f + r('p') * 600) / (90 + r('q') * 60)) * 40;
      const y = 300 + ((r('y') * 1000 - f * (0.15 + z * 0.35)) % 1000 + 1000) % 1000;
      const s = 2 + z * 5;
      return <div key={i} style={{position: 'absolute', left: x, top: y, width: s, height: s, borderRadius: s, background: cor, opacity: 0.25 + z * 0.5, filter: z > 0.75 ? 'blur(2px)' : undefined}} />;
    })}
  </AbsoluteFill>
);

/* ---------------- herói (moto) ---------------- */

export type Vista = 'frente' | 'tq' | 'tras' | 'pd' | 'pe';
export const VISTAS: Record<Vista, {src: string; w: number; h: number}> = {
  frente: {src: 'moto/frente.png', w: 662, h: 1307},
  tq: {src: 'moto/tres-quartos-frente-b.png', w: 667, h: 1153},
  tras: {src: 'moto/tres-quartos-tras.png', w: 1297, h: 1120},
  pd: {src: 'moto/perfil-dir.png', w: 1383, h: 1146},
  pe: {src: 'moto/perfil-esq.png', w: 1544, h: 1243},
};
/** Altura de exibição padrão de cada vista (as de lado são limitadas pela largura). */
export const ALT: Record<Vista, number> = {frente: 930, tq: 897, tras: 754, pd: 754, pe: 736};

/**
 * Rodas de cada vista: [x, altura acima da base] em fração da imagem (medido no alfa dos recortes).
 * A roda de trás nas vistas 3/4 toca o piso mais acima no quadro (perspectiva), por isso a altura.
 */
const RODAS: Record<Vista, [number, number][]> = {
  frente: [[0.5, 0]],
  tq: [[0.18, 0.138], [0.82, 0]],
  tras: [[0.115, 0.106], [0.815, 0]],
  pd: [[0.143, 0], [0.88, 0]],
  pe: [[0.12, 0], [0.86, 0]],
};

/** Cor do rim (luz de recorte) por tema. */
const RIM: Record<Tema, {cor: string; op: number}> = {
  navy: {cor: '#BFE2FF', op: 1},
  branco: {cor: '#FFFFFF', op: 0.7},
  vermelho: {cor: '#FFC2BC', op: 1},
};
/** Gradiente vertical que tira o rim das rodas (a luz de recorte fica na carroceria). */
const RIM_ALTURA = `data:image/svg+xml;utf8,${encodeURIComponent(
  "<svg xmlns='http://www.w3.org/2000/svg' width='10' height='100' viewBox='0 0 10 100' preserveAspectRatio='none'><defs><linearGradient id='g' x1='0' y1='0' x2='0' y2='1'><stop offset='0.58' stop-color='#fff'/><stop offset='0.8' stop-color='#fff' stop-opacity='0'/></linearGradient></defs><rect width='10' height='100' fill='url(#g)'/></svg>",
)}`;
/** Opacidade da camada de base (pé da moto afunda na cor do estúdio). */
const BASE: Record<Tema, number> = {navy: 0.35, branco: 0.12, vermelho: 0.3};

/** Pontos de reflexo (farol, retrovisores) em fração da imagem de cada vista. */
const BRILHOS: Record<Vista, [number, number][]> = {
  frente: [[0.5, 0.53], [0.33, 0.115], [0.68, 0.1], [0.08, 0.01]],
  tq: [[0.82, 0.54], [0.72, 0.27], [0.1, 0.02], [0.44, 0.4]],
  tras: [[0.3, 0.32], [0.62, 0.1], [0.8, 0.5]],
  pd: [[0.86, 0.36], [0.7, 0.05], [0.3, 0.42]],
  pe: [[0.14, 0.36], [0.3, 0.05], [0.7, 0.42]],
};

/**
 * Moto com look de estúdio: sombra de contato por roda + sombra ambiente, reflexo no piso,
 * rim direcional (filtro SVG no recorte), base que afunda na cor do estúdio e faixa de luz.
 * `rastro` = velocidade lateral: estica a sombra ambiente (o desfoque vem de `bx`).
 */
export const Moto: React.FC<{
  vista: Vista; cx: number; h: number; tema: Tema; bx?: number; esc?: number; escX?: number; rot?: number; brilho?: number; luzFaixa?: number; dof?: number; op?: number;
  rastro?: number; f?: number; estrelas?: number[];
}> = ({vista, cx, h, tema, bx = 0, esc = 1, escX = 1, rot = 0, brilho = 1, luzFaixa, dof = 0, op = 1, rastro = 0, f = 0, estrelas = []}) => {
  const rimId = React.useMemo(() => novoId('rim'), []);
  const v = VISTAS[vista];
  const w = (h * v.w) / v.h;
  const t = TEMAS[tema];
  const rim = RIM[tema];
  const mask: React.CSSProperties = {maskImage: `url(${staticFile(v.src)})`, WebkitMaskImage: `url(${staticFile(v.src)})`, maskSize: '100% 100%', WebkitMaskSize: '100% 100%'};
  const estica = 1 + Math.abs(rastro) / 400;
  // luz principal vem de cima à direita; na vista 'pe' (foto espelhada) o rim troca de lado
  const rimDx = vista === 'pe' ? 7 : -7;
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, opacity: op, transformOrigin: `${cx}px ${CONTATO}px`, transform: `scale(${esc})`}}>
      <svg width={0} height={0} style={{position: 'absolute'}}>
        <filter id={rimId} x="-4%" y="-4%" width="108%" height="108%" colorInterpolationFilters="sRGB">
          <feOffset in="SourceAlpha" dx={rimDx} dy={3} result="desloc" />
          <feComposite in="SourceAlpha" in2="desloc" operator="out" result="borda" />
          <feGaussianBlur in="borda" stdDeviation={1.6} result="bordaSuave" />
          <feFlood floodColor={rim.cor} floodOpacity={rim.op} result="corRim" />
          <feComposite in="corRim" in2="bordaSuave" operator="in" result="rimSolto" />
          <feComposite in="rimSolto" in2="SourceAlpha" operator="in" result="rimTodo" />
          <feImage href={RIM_ALTURA} x={0} y={0} width={w} height={h} preserveAspectRatio="none" result="altura" />
          <feComposite in="rimTodo" in2="altura" operator="in" result="rim" />
          <feMerge>
            <feMergeNode in="SourceGraphic" />
            <feMergeNode in="rim" />
          </feMerge>
        </filter>
      </svg>
      {/* sombra ambiente (oclusão larga e suave; estica com a velocidade) */}
      <div style={{position: 'absolute', left: cx - w * 0.625, top: CONTATO - 30, width: w * 1.25, height: 90, borderRadius: '50%', background: `radial-gradient(closest-side, ${t.sombra} 0%, rgba(0,0,0,0) 100%)`, opacity: 0.5, filter: 'blur(18px)', transform: `scaleX(${estica})`}} />
      {/* sombra de contato: uma elipse curta e densa por roda */}
      {RODAS[vista].map(([rx, ry], k) => {
        const ew = w * 0.11 * (ry > 0 ? 0.8 : 1);
        const x = cx + (rx - 0.5) * w * escX;
        const y = CONTATO - ry * h;
        return <div key={k} style={{position: 'absolute', left: x - ew / 2, top: y - 6, width: ew, height: 12, borderRadius: '50%', background: `radial-gradient(closest-side, ${t.sombra} 0%, ${t.sombra} 45%, rgba(0,0,0,0) 100%)`, opacity: tema === 'branco' ? 0.6 : 0.95, filter: 'blur(2px)'}} />;
      })}
      {/* reflexo */}
      <div style={{position: 'absolute', left: cx - w / 2, top: CONTATO - 6, width: w, height: h * 0.42, overflow: 'hidden', opacity: t.refl, maskImage: 'linear-gradient(180deg, rgba(0,0,0,1), rgba(0,0,0,0) 85%)', WebkitMaskImage: 'linear-gradient(180deg, rgba(0,0,0,1), rgba(0,0,0,0) 85%)'}}>
        <Blur bx={bx} by={3} style={{position: 'absolute', left: 0, top: 0, width: w, height: h, transform: `scaleY(-1) scaleX(${escX})`, transformOrigin: '50% 0%'}}>
          <Img src={staticFile(v.src)} style={{width: w, height: h, position: 'absolute', left: 0, bottom: -h}} />
        </Blur>
      </div>
      <Blur bx={bx + dof} by={dof} style={{position: 'absolute', left: cx - w / 2, top: CONTATO - h, width: w, height: h, transform: `rotate(${rot}deg) scaleX(${escX})`, transformOrigin: '50% 98%'}}>
        <Img src={staticFile(v.src)} style={{position: 'relative', width: w, height: h, filter: `url(#${rimId}) brightness(${brilho}) contrast(1.05) saturate(0.92)`}} />
        {/* base: o pé da moto afunda na cor do estúdio (pneu mais escuro que o piso, no mesmo tom) */}
        <div style={{position: 'absolute', inset: 0, ...mask, background: `linear-gradient(180deg, rgba(0,0,0,0) 45%, ${t.topo} 100%)`, mixBlendMode: 'multiply', opacity: BASE[tema]}} />
        {luzFaixa !== undefined && luzFaixa > -0.3 && luzFaixa < 1.3 && (
          <div style={{position: 'absolute', inset: 0, ...mask, background: `linear-gradient(105deg, rgba(255,255,255,0) ${luzFaixa * 100 - 14}%, rgba(255,255,255,0.55) ${luzFaixa * 100}%, rgba(255,255,255,0) ${luzFaixa * 100 + 14}%)`, mixBlendMode: 'screen'}} />
        )}
        {estrelas.map((a, k) => {
          const pt = BRILHOS[vista][k % BRILHOS[vista].length];
          return <Estrela key={k} f={f} a={a} x={pt[0] * w} y={pt[1] * h} s={h * 0.2} />;
        })}
        {/* luz ambiente do estúdio envolvendo o lado da luz (suave, dentro da silhueta) */}
        <div style={{position: 'absolute', inset: 0, ...mask, background: `linear-gradient(${vista === 'pe' ? 90 : 270}deg, ${tema === 'branco' ? 'rgba(255,255,255,0.18)' : 'rgba(150,205,255,0.14)'} 0%, rgba(0,0,0,0) 24%)`, mixBlendMode: 'screen'}} />
      </Blur>
    </div>
  );
};

/** Feixes de palco (comemoração) — luz, não objeto. */
export const Feixes: React.FC<{f: number; a: number; out: number}> = ({f, a, out}) => {
  const p = prog(f, a, a + 20) * (1 - prog(f, out, out + 14));
  if (p <= 0) return null;
  return (
    <AbsoluteFill style={{pointerEvents: 'none', mixBlendMode: 'screen', opacity: p}}>
      {[
        {x: 80, ang: 28, ph: 0},
        {x: 1000, ang: -28, ph: 1.7},
        {x: 540, ang: 0, ph: 3.1},
      ].map((b, i) => {
        const sw = Math.sin((f - a) / 26 + b.ph) * 16;
        return <div key={i} style={{position: 'absolute', left: b.x - 90, top: -200, width: 180, height: 1900, transformOrigin: '50% 0%', transform: `rotate(${b.ang + sw}deg)`, background: 'linear-gradient(180deg, rgba(200,230,255,0.5), rgba(200,230,255,0) 85%)', filter: 'blur(26px)'}} />;
      })}
    </AbsoluteFill>
  );
};

export {clamp01};
