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
  navy: {topo: '#000A24', parede: '#00256B', piso: '#000E2C', pisoLonge: '#001C52', luz: 'rgba(80,160,235,0.55)', sombra: 'rgba(0,3,14,0.85)', refl: 0.2, texto: '#FFFFFF', kicker: '#8CC4EC', gig: ['#3D8BE0', '#1050A8', '#06307A'], rgb: 'screen'},
  branco: {topo: '#C9D8E8', parede: '#F6F9FC', piso: '#D5E0EC', pisoLonge: '#EDF2F8', luz: 'rgba(255,255,255,0.95)', sombra: 'rgba(0,22,70,0.42)', refl: 0.13, texto: '#002060', kicker: '#0060A0', gig: ['#2A62B8', '#0B3584', '#001C52'], rgb: 'multiply'},
  vermelho: {topo: '#6E030B', parede: '#D50E14', piso: '#7A040C', pisoLonge: '#B00A12', luz: 'rgba(255,120,110,0.5)', sombra: 'rgba(50,0,4,0.75)', refl: 0.16, texto: '#FFFFFF', kicker: '#FFD0CC', gig: ['#FF5A5A', '#C40A12', '#8A040C'], rgb: 'screen'},
};

export const CONTATO = 1365; // linha onde as rodas tocam o piso
export const HORIZONTE = 1160;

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

/* ---------------- tipografia ---------------- */

export const ajusta = (txt: string, larg: number, max: number, k = 0.5) => Math.min(max, larg / (txt.length * k));

/**
 * Palavra grande: entra com separação RGB + motion blur + leve escala; sai em chicote lateral.
 */
export type Modo = 'rgb' | 'letras' | 'slam' | 'mascara';
export const Palavra: React.FC<{
  f: number; a: number; out?: number; txt: string; y: number; fs?: number; max?: number; cor: string; rgb: 'screen' | 'multiply';
  dir?: 1 | -1; acento?: string; acentoCor?: string; label?: boolean; ls?: number; modo?: Modo; eco?: number; barra?: string;
}> = ({f, a, out, txt, y, fs, max = 220, cor, rgb, dir = 1, acento, acentoCor = '#FF2E33', label, ls, modo = 'rgb', eco = 0, barra = '#DE1011'}) => {
  const dur = modo === 'slam' ? 10 : modo === 'letras' ? 13 + txt.length * 1.6 : modo === 'mascara' ? 20 : 13;
  const p = prog(f, a, a + dur, modo === 'slam' ? EASE.out : EASE.snap);
  const o = out === undefined ? 0 : prog(f, out, out + 9, EASE.in);
  if (p <= 0 || o >= 1) return null;
  const size = fs ?? ajusta(txt, 980, max, label ? 0.82 : 0.5);
  const base = label ? TYPE.label : TYPE.display;
  const pe = modo === 'rgb' ? p : modo === 'slam' ? clamp01(p * 1.2) : 1;
  let sep = (1 - pe) * 22 + o * 30;
  let x = (1 - pe) * 70 * dir - o * 160 * dir;
  let yy = 0;
  let bx = (1 - pe) * 26 + o * 40;
  let esc = modo === 'rgb' ? lerp(1.14, 1, p) : 1;
  if (modo === 'slam') {
    esc = lerp(2.5, 1, p);
    sep = (1 - p) * 40 + o * 30;
    x = -o * 160 * dir;
    bx = (1 - p) * 10 + o * 40;
    const t = f - (a + dur);
    if (t > 0 && t < 24) {
      const k = Math.exp(-t / 6);
      x += Math.sin(t * 1.9) * 12 * k;
      yy += Math.cos(t * 2.3) * 7 * k;
    }
  }
  if (modo === 'letras' || modo === 'mascara') {
    sep = o * 30;
    x = -o * 160 * dir;
    bx = o * 40;
  }
  const spacing = label ? lerp(size * 0.55, size * 0.24, p) : (ls ?? -size * 0.012);
  const pinta = (trecho: string, ini: number, c?: string) => {
    if (modo !== 'letras') return trecho;
    return trecho.split('').map((ch, k) => {
      const i = ini + k;
      const pc = prog(f, a + i * 1.6, a + i * 1.6 + 14, EASE.snap);
      return (
        <span key={i} style={{display: 'inline-block', transform: `translateY(${(1 - pc) * size * 0.95}px) rotate(${(1 - pc) * 8 * dir}deg)`, opacity: Math.min(1, pc * 2), filter: pc < 0.98 ? `blur(${(1 - pc) * 10}px)` : undefined, whiteSpace: 'pre', color: c}}>
          {ch}
        </span>
      );
    });
  };
  const conteudo = (c?: string) => {
    if (!acento || c) return pinta(txt, 0, c);
    const i = txt.lastIndexOf(acento);
    if (i < 0) return pinta(txt, 0);
    return (
      <>
        {pinta(txt.slice(0, i), 0)}
        <span style={{color: acentoCor}}>{pinta(acento, i)}</span>
        {pinta(txt.slice(i + acento.length), i + acento.length)}
      </>
    );
  };
  // máscara: barra de cor varre e a palavra sobe por trás dela
  const barraA = modo === 'mascara' ? prog(f, a, a + 9, EASE.inOut) : 0;
  const barraB = modo === 'mascara' ? prog(f, a + 9, a + 20, EASE.inOut) : 0;
  const sobe = modo === 'mascara' ? prog(f, a + 7, a + 20, EASE.snap) : 1;
  const larg = Math.min(1040, txt.length * size * (label ? 0.9 : 0.5) + 40);
  const camada = (c: string | undefined, dx: number, op: number, blend?: string) => (
    <div
      style={{
        position: 'absolute',
        left: 0,
        width: 1080,
        top: 0,
        textAlign: 'center',
        ...base,
        fontSize: size,
        lineHeight: `${size * 1.1}px`,
        letterSpacing: spacing,
        color: c ?? cor,
        whiteSpace: 'nowrap',
        transform: `translateX(${dx}px)`,
        opacity: op,
        mixBlendMode: blend as React.CSSProperties['mixBlendMode'],
      }}
    >
      {conteudo(c)}
    </div>
  );
  const opBase = modo === 'rgb' || modo === 'slam' ? Math.min(1, p * (modo === 'slam' ? 3 : 1.6)) : 1;
  const ecoP = prog(f, a + 4, a + 30, EASE.out);
  return (
    <>
      {eco > 0 &&
        new Array(eco).fill(0).map((_, j) => {
          const k = j + 1;
          const s = y < 960 ? -1 : 1; // eco cresce para fora do herói
          return (
            <div
              key={`e${j}`}
              style={{
                position: 'absolute',
                left: 0,
                width: 1080,
                top: y + s * k * size * 0.9 * lerp(0.2, 1, ecoP) + yy,
                textAlign: 'center',
                ...base,
                fontSize: size,
                lineHeight: `${size * 1.1}px`,
                letterSpacing: spacing,
                whiteSpace: 'nowrap',
                color: 'transparent',
                WebkitTextStroke: `2px ${cor}`,
                opacity: (0.5 / k) * ecoP * (1 - o),
                transform: `translateX(${x + s * k * 26 * (1 - ecoP)}px) scale(${esc})`,
              }}
            >
              {txt}
            </div>
          );
        })}
      <div style={{position: 'absolute', left: 0, top: y + yy, width: 1080, height: size * 1.1, transform: `translateX(${x}px) scale(${esc})`, transformOrigin: '50% 50%', opacity: opBase * (1 - o), overflow: modo === 'letras' || modo === 'mascara' ? 'hidden' : undefined}}>
        <div style={{position: 'absolute', inset: 0, transform: `translateY(${(1 - sobe) * size * 1.1}px)`}}>
          <Blur bx={bx} style={{position: 'absolute', inset: 0}}>
            {sep > 0.6 && camada('#FF2B35', sep, 0.85 * (1 - pe + o), rgb)}
            {sep > 0.6 && camada('#00C2FF', -sep, 0.85 * (1 - pe + o), rgb)}
            {camada(undefined, 0, 1)}
          </Blur>
        </div>
        {modo === 'mascara' && barraB < 1 && (
          <div style={{position: 'absolute', top: size * 0.12, height: size * 0.86, left: 540 - larg / 2 + larg * barraB, width: larg * (barraA - barraB), background: barra}} />
        )}
      </div>
    </>
  );
};

/**
 * Número gigante atrás do herói. Cada caractere pode "rolar" (odômetro) ou sair encolhendo.
 */
export type Car = {c: string[]; rolls?: number[]; sai?: number; acento?: boolean; corre?: [number, number]};
export const Gigante: React.FC<{f: number; a: number; out?: number; chars: Car[]; y: number; fs: number; tema: Tema; solido?: boolean}> = ({f, a, out, chars, y, fs, tema, solido}) => {
  const ent = prog(f, a, a + 18, EASE.snap);
  const o = out === undefined ? 0 : prog(f, out, out + 10, EASE.in);
  if (ent <= 0 || o >= 1) return null;
  const g = TEMAS[tema].gig;
  const fill = (ac?: boolean): React.CSSProperties =>
    solido
      ? {color: ac ? '#FF2E33' : TEMAS[tema].texto}
      : {
          backgroundImage: ac ? 'linear-gradient(180deg, #FF6A6A 0%, #E0121A 55%, #A0060E 100%)' : `linear-gradient(180deg, ${g[0]} 0%, ${g[1]} 55%, ${g[2]} 100%)`,
          WebkitBackgroundClip: 'text',
          backgroundClip: 'text',
          color: 'transparent',
        };
  return (
    <div style={{position: 'absolute', left: 0, width: 1080, top: y, display: 'flex', justifyContent: 'center', transform: `scale(${lerp(1.22, 1, ent) * lerp(1, 0.92, o)})`, opacity: ent * (1 - o), transformOrigin: '50% 60%'}}>
      {chars.map((ch, i) => {
        const pe = prog(f, a + i * 2, a + 16 + i * 2, EASE.snap);
        let idx = 0;
        let rolar = 0;
        (ch.rolls ?? []).forEach((r, k) => {
          const pr = prog(f, r, r + 14, EASE.snap);
          if (pr >= 1) idx = k + 1;
          else if (pr > 0) {
            idx = k;
            rolar = pr;
          }
        });
        let velC = 0;
        if (ch.corre) {
          const pos = (ff: number) => prog(ff, ch.corre![0], ch.corre![1], EASE.inOut) * (ch.c.length - 1);
          const pz = pos(f);
          idx = Math.floor(pz);
          rolar = pz - idx;
          if (idx >= ch.c.length - 1) {
            idx = ch.c.length - 1;
            rolar = 0;
          }
          velC = Math.min(34, Math.abs(pos(f + 1) - pz) * fs * 0.25);
        }
        const sai = ch.sai === undefined ? 0 : prog(f, ch.sai, ch.sai + 14, EASE.inOut);
        const vel = (ch.corre ? velC : Math.sin(rolar * Math.PI) * 16) + (1 - pe) * 18 + sai * 20;
        return (
          <div key={i} style={{height: fs * 0.98, overflow: 'hidden', maxWidth: `${(1 - sai) * 0.75}em`, fontSize: fs, opacity: 1 - sai}}>
            <Blur by={vel} bx={sai * 24}>
              <div style={{transform: `translateY(${(1 - pe) * 40 - (idx + rolar) * fs * 0.98}px)`}}>
                {ch.c.map((cc, k) => (
                  <div key={k} style={{...TYPE.display, fontSize: fs, lineHeight: `${fs * 0.98}px`, height: fs * 0.98, letterSpacing: -fs * 0.03, ...fill(!!ch.acento && k === ch.c.length - 1)}}>
                    {cc}
                  </div>
                ))}
              </div>
            </Blur>
          </div>
        );
      })}
    </div>
  );
};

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
export const ALT: Record<Vista, number> = {frente: 1010, tq: 975, tras: 820, pd: 820, pe: 800};

/** Pontos de reflexo (farol, retrovisores) em fração da imagem de cada vista. */
const BRILHOS: Record<Vista, [number, number][]> = {
  frente: [[0.5, 0.53], [0.33, 0.115], [0.68, 0.1], [0.08, 0.01]],
  tq: [[0.82, 0.54], [0.72, 0.27], [0.1, 0.02], [0.44, 0.4]],
  tras: [[0.3, 0.32], [0.62, 0.1], [0.8, 0.5]],
  pd: [[0.86, 0.36], [0.7, 0.05], [0.3, 0.42]],
  pe: [[0.14, 0.36], [0.3, 0.05], [0.7, 0.42]],
};

/** Moto com sombra de contato, reflexo no piso e faixa de luz que percorre a carroceria. */
export const Moto: React.FC<{
  vista: Vista; cx: number; h: number; tema: Tema; bx?: number; esc?: number; escX?: number; rot?: number; brilho?: number; luzFaixa?: number; dof?: number; op?: number;
  rastro?: number; f?: number; estrelas?: number[];
}> = ({vista, cx, h, tema, bx = 0, esc = 1, escX = 1, rot = 0, brilho = 1, luzFaixa, dof = 0, op = 1, rastro = 0, f = 0, estrelas = []}) => {
  const v = VISTAS[vista];
  const w = (h * v.w) / v.h;
  const t = TEMAS[tema];
  const mask: React.CSSProperties = {maskImage: `url(${staticFile(v.src)})`, WebkitMaskImage: `url(${staticFile(v.src)})`, maskSize: '100% 100%', WebkitMaskSize: '100% 100%'};
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, opacity: op, transformOrigin: `${cx}px ${CONTATO}px`, transform: `scale(${esc})`}}>
      {/* sombra de contato */}
      <div style={{position: 'absolute', left: cx - w * 0.48, top: CONTATO - 22, width: w * 0.96, height: 44, borderRadius: '50%', background: `radial-gradient(ellipse at center, ${t.sombra} 0%, rgba(0,0,0,0) 70%)`, filter: 'blur(4px)'}} />
      {/* reflexo */}
      <div style={{position: 'absolute', left: cx - w / 2, top: CONTATO - 6, width: w, height: h * 0.42, overflow: 'hidden', opacity: t.refl, maskImage: 'linear-gradient(180deg, rgba(0,0,0,1), rgba(0,0,0,0) 85%)', WebkitMaskImage: 'linear-gradient(180deg, rgba(0,0,0,1), rgba(0,0,0,0) 85%)'}}>
        <Blur bx={bx} by={3} style={{position: 'absolute', left: 0, top: 0, width: w, height: h, transform: `scaleY(-1) scaleX(${escX})`, transformOrigin: '50% 0%'}}>
          <Img src={staticFile(v.src)} style={{width: w, height: h, position: 'absolute', left: 0, bottom: -h}} />
        </Blur>
      </div>
      <Blur bx={bx + dof} by={dof} style={{position: 'absolute', left: cx - w / 2, top: CONTATO - h, width: w, height: h, transform: `rotate(${rot}deg) scaleX(${escX})`, transformOrigin: '50% 98%'}}>
        {Math.abs(rastro) > 4 &&
          [3, 2, 1].map((k) => <Img key={k} src={staticFile(v.src)} style={{position: 'absolute', left: 0, top: 0, width: w, height: h, transform: `translateX(${-rastro * k * 0.5}px)`, opacity: 0.22 / k, filter: `brightness(${brilho * 1.3})`}} />)}
        <Img src={staticFile(v.src)} style={{position: 'relative', width: w, height: h, filter: `brightness(${brilho}) drop-shadow(0 0 26px ${tema === 'branco' ? 'rgba(0,40,100,0.10)' : 'rgba(0,128,192,0.28)'})`}} />
        {luzFaixa !== undefined && luzFaixa > -0.3 && luzFaixa < 1.3 && (
          <div style={{position: 'absolute', inset: 0, ...mask, background: `linear-gradient(105deg, rgba(255,255,255,0) ${luzFaixa * 100 - 14}%, rgba(255,255,255,0.55) ${luzFaixa * 100}%, rgba(255,255,255,0) ${luzFaixa * 100 + 14}%)`, mixBlendMode: 'screen'}} />
        )}
        {estrelas.map((a, k) => {
          const pt = BRILHOS[vista][k % BRILHOS[vista].length];
          return <Estrela key={k} f={f} a={a} x={pt[0] * w} y={pt[1] * h} s={h * 0.2} />;
        })}
        {/* luz de recorte (rim) vinda da direita */}
        <div style={{position: 'absolute', inset: 0, ...mask, background: `linear-gradient(270deg, ${tema === 'branco' ? 'rgba(255,255,255,0.25)' : 'rgba(120,190,255,0.28)'} 0%, rgba(0,0,0,0) 26%)`, mixBlendMode: 'screen'}} />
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
