import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {C, HEAVY} from '../config';
import {EASE, clamp01, lerp, prog, tw} from '../lib/motion';

/** Ciclo do giroflex: 80 frames (vermelho e ciano alternados, 1,5 pulso/s no total). Não acelerar: acima de 3 clarões por segundo a luz vira risco para quem tem fotossensibilidade. */
export const CICLO = 80;
const pulso = (f: number, fase: number) => Math.pow(Math.max(0, Math.sin(((f / CICLO) * 2 + fase) * Math.PI)), 1.7);
/** Intensidade 0..1 de cada lado no frame f. Vermelho no pico em f=20 (mod 80), ciano em f=60. */
export const luz = (f: number) => ({vermelho: pulso(f, 0), ciano: pulso(f, 1)});

type Cor = 'vermelho' | 'ciano' | 'branco';
const Luz: React.FC<{img: string; x: number; y: number; w: number; h?: number; ang?: number; opacity: number}> = ({img, x, y, w, h = w, ang = 0, opacity}) =>
  opacity < 0.004 ? null : (
    <Img src={staticFile(`img/${img}.png`)} style={{position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, maxWidth: 'none', transform: ang ? `rotate(${ang}deg)` : undefined, opacity, mixBlendMode: 'screen'}} />
  );
/** Mancha de luz pré-renderizada. */
export const Clarao: React.FC<{cor: Cor; x: number; y: number; size: number; opacity: number}> = ({cor, x, y, size, opacity}) => <Luz img={`clarao-${cor}`} x={x} y={y} w={size} opacity={opacity} />;
/** Feixe girando a partir de (x, y), com raios por dentro. */
export const Feixe: React.FC<{cor: Cor; x: number; y: number; size: number; ang: number; opacity: number}> = ({cor, x, y, size, ang, opacity}) => <Luz img={`sirene-feixe-${cor}`} x={x} y={y} w={size} ang={ang} opacity={opacity} />;
/** Risco horizontal de lente. */
export const Risco: React.FC<{cor: Cor; x?: number; y: number; w?: number; opacity: number}> = ({cor, x = 540, y, w = 1700, opacity}) => <Luz img={`sirene-risco-${cor}`} x={x} y={y} w={w} h={w / 10} opacity={opacity} />;

/**
 * O giroflex inteiro: feixes varrendo + névoa iluminada + as duas metades da tela acendendo alternadas. on = 0..1.
 * O feixe cruza a tela no mesmo instante em que o lado da cor dele acende.
 */
export const LuzSirene: React.FC<{f: number; on?: number; y?: number; feixes?: number}> = ({f, on = 1, y = -160, feixes = 1}) => {
  if (on <= 0) return null;
  const l = luz(f);
  const a = ((f - 20) / CICLO) * 360 + 104;
  return (
    <AbsoluteFill style={{pointerEvents: 'none', overflow: 'hidden'}}>
      <Clarao cor="vermelho" x={-60} y={860} size={2500} opacity={l.vermelho * on * 0.95} />
      <Clarao cor="ciano" x={1140} y={860} size={2400} opacity={l.ciano * on * 0.8} />
      <Luz img="sirene-nevoa-vermelho" x={420 + Math.sin(f / 70) * 60} y={960} w={1700} h={2300} opacity={l.vermelho * on * 0.5} />
      <Luz img="sirene-nevoa-ciano" x={660 + Math.cos(f / 60) * 60} y={960} w={1700} h={2300} opacity={l.ciano * on * 0.38} />
      {feixes > 0 && (
        <>
          <Feixe cor="vermelho" x={540} y={y} size={5000} ang={a} opacity={0.9 * on * feixes} />
          <Feixe cor="ciano" x={540} y={y} size={5000} ang={a + 180} opacity={0.75 * on * feixes} />
        </>
      )}
    </AbsoluteFill>
  );
};

/** Anéis de alerta: ondas que nascem em (x, y) a cada `cada` frames. */
export const Aneis: React.FC<{f: number; at: number; x?: number; y?: number; cada?: number; r0?: number; r1?: number; opacity?: number}> = ({f, at, x = 540, y = 860, cada = 40, r0 = 180, r1 = 1150, opacity = 0.6}) => {
  const vida = 84;
  const n = Math.floor((f - at) / cada);
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', left: 0, top: 0, pointerEvents: 'none'}}>
      {[0, 1, 2, 3].map((k) => {
        const i = n - k;
        const t = (f - at - i * cada) / vida;
        if (i < 0 || t < 0 || t > 1) return null;
        const p = EASE.soft(t) * 0.5 + (1 - Math.pow(1 - t, 2)) * 0.5;
        return <circle key={i} cx={x} cy={y} r={lerp(r0, r1, p)} fill="none" stroke={i % 2 ? C.cyan : C.redHi} strokeWidth={lerp(9, 1.5, p)} opacity={Math.sin(Math.PI * Math.min(1, t * 0.86 + 0.14)) * opacity} />;
      })}
    </svg>
  );
};

/** Riscos que saltam para fora no impacto. rx/ry = meia largura e meia altura do que bateu. */
export const Impacto: React.FC<{f: number; at: number; x?: number; y: number; rx: number; ry: number; n?: number; alcance?: number}> = ({f, at, x = 540, y, rx, ry, n = 22, alcance = 170}) => {
  const d = 20;
  if (f < at || f > at + d) return null;
  const a = prog(f, at, at + d, EASE.out);
  const b = prog(f, at + 3, at + d, EASE.out);
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', left: 0, top: 0, pointerEvents: 'none'}}>
      {Array.from({length: n}).map((_, i) => {
        const g = ((i + 0.5 * Math.sin(i * 7.3)) / n) * Math.PI * 2;
        const k = 0.6 + 0.4 * Math.abs(Math.sin(i * 12.9));
        const c = Math.cos(g);
        const se = Math.sin(g);
        const pt = (q: number) => [x + c * (rx + q * alcance * k), y + se * (ry + q * alcance * k)];
        const [x1, y1] = pt(b);
        const [x2, y2] = pt(a);
        return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={i % 3 === 1 ? C.cyan : C.white} strokeWidth={9 * (1 - b) + 1} strokeLinecap="round" opacity={clamp01((0.96 - b) / 0.12)} />;
      })}
    </svg>
  );
};

/**
 * Letra de grito com volume: rosto em degradê, extrusão, sombra e a cor da sirene nas quinas.
 * A linha de base fica a 0,86 em do topo da caixa e a maiúscula tem 0,70 em de altura.
 */
export const Grito: React.FC<{children: React.ReactNode; size: number; cor?: 'branco' | 'ciano' | 'vermelho'; f?: number; on?: number; fundo?: string; prof?: number}> = ({children, size, cor = 'branco', f = 0, on = 0, fundo, prof = 0.075}) => {
  const d = Math.max(4, Math.round(size * prof));
  const l = luz(f);
  const face = {
    branco: `linear-gradient(180deg, #FFFFFF 16%, #FFFFFF 52%, #FFD9D4 86%)`,
    ciano: `linear-gradient(180deg, #7DF6FF 16%, ${C.cyanHi} 40%, ${C.cyan} 62%, #0AA6DB 88%)`,
    vermelho: `linear-gradient(180deg, ${C.redHi} 16%, ${C.red} 55%, ${C.redMid} 88%)`,
  }[cor];
  const lado = fundo ?? {branco: '#A30406', ciano: '#0B4F78', vermelho: '#6A0304'}[cor];
  const sh: string[] = [];
  if (on > 0) {
    const e = Math.max(2, size * 0.014);
    sh.push(`${-e}px ${-e * 0.4}px 0 rgba(255,60,50,${(l.vermelho * on * 0.95).toFixed(3)})`, `${e}px ${-e * 0.4}px 0 rgba(6,238,248,${(l.ciano * on * 0.95).toFixed(3)})`);
  }
  for (let i = 1; i <= d; i++) sh.push(`${(i * 0.5).toFixed(1)}px ${i}px 0 ${lado}`);
  sh.push(`${d * 0.5 + 2}px ${d + 3}px 0 rgba(20,0,1,0.85)`, `${d}px ${d * 2.4}px ${Math.round(size * 0.16)}px rgba(10,0,0,0.6)`);
  const base: React.CSSProperties = {fontFamily: HEAVY, fontSize: size, fontWeight: 900, fontStyle: 'italic', letterSpacing: '-0.035em', lineHeight: 1, whiteSpace: 'nowrap', padding: '0.28em 0.2em', margin: '-0.28em -0.2em'};
  return (
    <div style={{position: 'relative', width: 'max-content', display: 'flow-root'}}>
      <div style={{...base, color: lado, textShadow: sh.join(',')}}>{children}</div>
      <div style={{...base, position: 'absolute', left: 0, top: 0, color: 'transparent', backgroundImage: face, backgroundOrigin: 'content-box', backgroundClip: 'text', WebkitBackgroundClip: 'text'}}>{children}</div>
    </div>
  );
};

/** Carimbo: aparece 4 f antes, desce acelerando, bate no frame `at` + 2 e dá um repique curto. */
export const Carimbo: React.FC<{f: number; at: number; de?: number; rot?: number; children: React.ReactNode; style?: React.CSSProperties}> = ({f, at, de = 2.1, rot = -5, children, style}) => {
  const a = at - 4;
  const hit = at + 2;
  if (f < a) return <div style={{visibility: 'hidden', ...style}}>{children}</div>;
  const q = clamp01((f - a) / (hit - a));
  const cai = q * q;
  const t = f - hit;
  const rep = t > 0 ? -0.055 * Math.exp(-t / 5) * Math.cos(t * 0.62) : 0;
  return (
    <div style={{opacity: clamp01(0.35 + q), transform: `scale(${lerp(de, 1, cai) + rep}) rotate(${lerp(rot, 0, cai)}deg)`, filter: q < 1 ? `blur(${(1 - q) * 7}px)` : undefined, ...style}}>{children}</div>
  );
};
/** Tremor de câmera depois de uma batida em `at` + 2. */
export const tremor = (f: number, at: number, k = 1) => {
  const t = f - at - 2;
  if (t < 0 || t > 16) return {x: 0, y: 0};
  const e = Math.pow(1 - t / 16, 2) * k;
  return {x: Math.sin(t * 2.3 + 1) * 11 * e, y: Math.cos(t * 1.9) * 17 * e};
};

/** Fita de aviso com listras correndo. Com `texto`, vira fita impressa (palavra repetida entre blocos de listra). */
export const Fita: React.FC<{f: number; y: number; h: number; dir?: number; enter: number; rot?: number; c1?: string; c2?: string; texto?: string; corTexto?: string}> = ({f, y, h, dir = 1, enter, rot = 0, c1 = C.white, c2 = C.redMid, texto, corTexto = C.white}) => {
  const p = 92;
  const listras = `repeating-linear-gradient(-45deg, ${c1} 0 ${p / 2}px, ${c2} ${p / 2}px ${p}px)`;
  const passo = p * Math.SQRT2;
  const mod = (v: number, m: number) => ((v % m) + m) % m;
  const bloco = texto ? Math.round(h * 0.62 * 0.72 * texto.length + passo * 1.5 + h * 0.6) : 0;
  return (
    <div style={{position: 'absolute', left: -220, width: 1520, top: y, height: h, transform: `translateX(${(1 - enter) * 1600 * dir}px) rotate(${rot}deg)`, boxShadow: '0 16px 34px rgba(0,0,0,0.5)'}}>
      <div style={{position: 'absolute', inset: 0, overflow: 'hidden', background: c2}}>
        {texto ? (
          <div style={{position: 'absolute', left: -bloco, top: 0, height: h, display: 'flex', transform: `translateX(${mod(f * 1.6 * dir, bloco)}px)`}}>
            {Array.from({length: Math.ceil(1520 / bloco) + 2}).map((_, i) => (
              <div key={i} style={{width: bloco, height: h, display: 'flex', flexShrink: 0}}>
                <div style={{width: passo * 1.5, height: h, background: listras, flexShrink: 0}} />
                <div style={{flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: HEAVY, fontWeight: 900, fontStyle: 'italic', fontSize: h * 0.62, lineHeight: 1, letterSpacing: '-0.01em', color: corTexto}}>{texto}</div>
              </div>
            ))}
          </div>
        ) : (
          <div style={{position: 'absolute', left: -400, right: -400, top: 0, bottom: 0, background: listras, transform: `translateX(${(f * 1.6 * dir) % passo}px)`}} />
        )}
        {/* volume da fita: brilho em cima, sombra embaixo, reflexo passando */}
        <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(255,255,255,0.32) 0, rgba(255,255,255,0.05) 16%, rgba(40,0,2,0) 55%, rgba(40,0,2,0.38) 100%)'}} />
        <div style={{position: 'absolute', top: 0, bottom: 0, left: mod(f * 14 * dir, 2600) - 540, width: 300, background: 'linear-gradient(100deg, rgba(255,255,255,0), rgba(255,255,255,0.4) 50%, rgba(255,255,255,0))'}} />
      </div>
    </div>
  );
};

/** Escurecido nas bordas, para a luz aparecer. */
export const Vinheta: React.FC<{k?: number}> = ({k = 0.6}) => <AbsoluteFill style={{pointerEvents: 'none', background: `radial-gradient(120% 85% at 50% 46%, rgba(10,0,1,0) 52%, rgba(10,0,1,${k}) 100%)`}} />;

/** Liga da lâmpada: acende, falha uma vez e firma (0..1). */
export const acende = (f: number, at: number) => {
  if (f < at) return 0;
  if (f < at + 4) return 1;
  if (f < at + 8) return 0.12;
  return tw(f, at + 8, at + 12, 0.5, 1);
};
