import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {AR, C, FONT} from './config';
import {Blur} from './lib/fx';
import {EASE, clamp01, lerp, pop, prog} from './lib/motion';
import {SKEW, css} from './texto';
import {TINTA, bisel, elev} from './luz';

/* ---------- Cruz da marca (a do logo, inclinada) ---------- */
const CRUZ_D = 'M34 4 H66 V34 H96 V66 H66 V96 H34 V66 H4 V34 H34 Z';
export const Cruz: React.FC<{size: number; cor?: string; style?: React.CSSProperties}> = ({size, cor = C.red, style}) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={{overflow: 'visible', ...style}}>
    <path d={CRUZ_D} fill={cor} stroke={cor} strokeWidth={7} strokeLinejoin="round" transform="skewX(-12) translate(10 0)" />
  </svg>
);
const CRUZ_URI = `url("data:image/svg+xml;utf8,${encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><path d='${CRUZ_D}' fill='black' stroke='black' stroke-width='7' stroke-linejoin='round' transform='skewX(-12) translate(10 0)'/></svg>`,
)}")`;

/** Ícone do WhatsApp (marca registrada, uso nominativo: indica o canal de atendimento). */
export const WaGlyph: React.FC<{size: number; color?: string}> = ({size, color = '#fff'}) => (
  <svg width={size} height={size} viewBox="0 0 32 32">
    <path fill={color} d="M16.04 3C8.86 3 3.03 8.82 3.03 16c0 2.29.6 4.53 1.74 6.5L3 29l6.68-1.75A12.95 12.95 0 0 0 16.04 29C23.2 29 29.04 23.18 29.04 16S23.2 3 16.04 3Zm0 23.78c-1.97 0-3.9-.53-5.58-1.53l-.4-.24-3.97 1.04 1.06-3.86-.26-.4A10.74 10.74 0 0 1 5.24 16c0-5.95 4.85-10.79 10.8-10.79S26.83 10.05 26.83 16s-4.84 10.78-10.79 10.78Zm5.92-8.07c-.33-.16-1.93-.95-2.23-1.06-.3-.11-.52-.16-.73.16-.22.33-.84 1.06-1.03 1.27-.19.22-.38.25-.7.08-.33-.16-1.38-.51-2.62-1.62-.97-.86-1.62-1.93-1.81-2.26-.19-.33-.02-.5.14-.67.15-.15.33-.38.49-.57.16-.19.22-.33.33-.54.11-.22.05-.41-.03-.57-.08-.16-.73-1.76-1-2.41-.26-.63-.53-.55-.73-.56h-.62c-.22 0-.57.08-.87.41-.3.33-1.14 1.11-1.14 2.71s1.17 3.15 1.33 3.36c.16.22 2.3 3.5 5.57 4.91.78.34 1.39.54 1.86.69.78.25 1.49.21 2.05.13.63-.09 1.93-.79 2.2-1.55.27-.76.27-1.41.19-1.55-.08-.14-.3-.22-.62-.38Z" />
  </svg>
);

/** Selo do WhatsApp: círculo verde com o ícone, entra com mola. */
export const Wa: React.FC<{a: number; x: number; y: number; size: number; b?: number; cinza?: number}> = ({a, x, y, size, b, cinza = 0}) => {
  const f = useCurrentFrame();
  if (f < a) return null;
  const s = pop(f, a, {damping: 11, stiffness: 190});
  const o = b === undefined ? 0 : prog(f, b, b + 10, EASE.in);
  if (o >= 1) return null;
  const fl = Math.sin((f - a) / 34) * 6;
  return (
    <div style={{position: 'absolute', left: x - size / 2, top: y - size / 2 + fl, width: size, height: size, transform: `scale(${s * (1 - o)}) rotate(${(1 - Math.min(1, s)) * -40}deg)`,
      filter: cinza > 0 ? `grayscale(${cinza})` : undefined}}>
      <div style={{position: 'absolute', inset: 0, borderRadius: '50%', background: `radial-gradient(circle at 35% 30%, #4BE683, ${C.wa} 45%, ${C.waDeep})`,
        boxShadow: `0 ${size * 0.08}px ${size * 0.2}px rgba(0,60,25,0.35), inset 0 -${size * 0.05}px ${size * 0.1}px rgba(0,0,0,0.18)`}} />
      <div style={{position: 'absolute', inset: size * 0.2}}><WaGlyph size={size * 0.6} /></div>
    </div>
  );
};

export const Pin: React.FC<{size: number; cor?: string}> = ({size, cor = C.red}) => (
  <svg width={size} height={size} viewBox="0 0 24 24"><path fill={cor} d="M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7Zm0 9.6A2.6 2.6 0 1 1 12 6.4a2.6 2.6 0 0 1 0 5.2Z" /></svg>
);
export const Check: React.FC<{size: number; cor?: string; p?: number}> = ({size, cor = '#fff', p = 1}) => (
  <svg width={size} height={size} viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke={cor} strokeWidth={3.4} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} /></svg>
);
export const Compartilhar: React.FC<{size: number; cor?: string}> = ({size, cor = '#fff'}) => (
  <svg width={size} height={size} viewBox="0 0 24 24"><path fill={cor} d="M14 4l7 7-7 7v-4.1c-5 0-8.3 1.6-11 5.1 1-5 4-10 11-11V4Z" /></svg>
);

/* ---------- Logo ---------- */
export const Logo: React.FC<{a: number; y: number; w: number; cx?: number; branco?: boolean; card?: boolean; b?: number}> = ({a, y, w, cx = 540, branco, card, b}) => {
  const f = useCurrentFrame();
  if (f < a) return null;
  const s = pop(f, a, {damping: 14, stiffness: 150});
  const rev = prog(f, a, a + 26, EASE.snap);
  const o = b === undefined ? 0 : prog(f, b, b + 10, EASE.in);
  if (o >= 1) return null;
  const h = w / AR.logo;
  const brilho = prog(f, a + 14, a + 50, EASE.soft);
  return (
    <div style={{position: 'absolute', left: cx - w / 2, top: y - h / 2, width: w, height: h, transform: `scale(${lerp(0.86, 1, s) * (1 - o * 0.2)})`, opacity: 1 - o}}>
      {card && (
        <div style={{position: 'absolute', left: -w * 0.07, right: -w * 0.07, top: -h * 0.16, bottom: -h * 0.16, background: C.white, borderRadius: h * 0.2,
          transform: `scaleX(${prog(f, a, a + 16, EASE.snap)})`, backgroundImage: 'linear-gradient(155deg, #FFFFFF 0%, #FBF8F6 50%, #EFE8E4 100%)',
          boxShadow: `${elev(3, TINTA.vermelho, 1.6)}, ${bisel(1, 0.08, 0.2)}`}} />
      )}
      <div style={{position: 'absolute', inset: 0, clipPath: `inset(0 ${(1 - rev) * 100}% 0 0)`}}>
        <Img src={staticFile(branco ? 'img/logo-branco.png' : 'img/logo.png')} style={{width: w, height: h}} />
        {brilho > 0 && brilho < 1 && (
          <div style={{position: 'absolute', inset: 0, background: `linear-gradient(105deg, transparent ${brilho * 140 - 30}%, rgba(255,255,255,0.75) ${brilho * 140 - 15}%, transparent ${brilho * 140}%)`,
            WebkitMaskImage: `url(${staticFile(branco ? 'img/logo-branco.png' : 'img/logo.png')})`, WebkitMaskSize: '100% 100%', mixBlendMode: 'screen'}} />
        )}
      </div>
    </div>
  );
};

/** "Jardim Alegre" na letra cursiva do próprio logo, revelado como escrita (máscara da esquerda). */
export const Script: React.FC<{a: number; y: number; w: number; cx?: number; branco?: boolean; b?: number}> = ({a, y, w, cx = 540, branco, b}) => {
  const f = useCurrentFrame();
  if (f < a) return null;
  const p = prog(f, a, a + 34, EASE.soft);
  const o = b === undefined ? 0 : prog(f, b, b + 10, EASE.in);
  if (o >= 1) return null;
  const h = w / AR.script;
  return (
    <div style={{position: 'absolute', left: cx - w / 2, top: y - h / 2, width: w, height: h, clipPath: `inset(-20% ${(1 - p) * 100}% -20% -5%)`,
      transform: `translateX(${-o * 200}px) scale(${1 + 0.03 * clamp01((f - a) / 200)})`, opacity: 1 - o,
      filter: `drop-shadow(0 10px 18px rgba(90,0,12,${branco ? 0.35 : 0.16}))`}}>
      <Img src={staticFile(branco ? 'img/jardim-alegre-branco.png' : 'img/jardim-alegre.png')} style={{width: w, height: h}} />
    </div>
  );
};


/** Cruz grande desfocada, pré-rasterizada (PNG de alfa) e pintada por máscara: sem filtro de blur por quadro. */
const CruzDesf: React.FC<{img: string; w: number; pad: number; cor: string; left: number; top: number; op: number}> = ({img, w, pad, cor, left, top, op}) => (
  <div style={{position: 'absolute', left: left - pad, top: top - pad, width: w, height: w, background: cor, opacity: op,
    WebkitMaskImage: `url(${staticFile(`img/${img}.png`)})`, WebkitMaskSize: '100% 100%'}} />
);
/* ---------- Fundos ---------- */
export type Paleta = 'papel' | 'vermelho' | 'escuro';
/**
 * Fundo em 4 planos (DIRECAO-3D.md):
 *  0 base + poça de luz da key (cima-esquerda) e falloff embaixo-direita;
 *  1 padrão de cruzes (longe: quase nítido, deriva lenta, acompanha 40% do push);
 *  2 cruzes grandes fora de foco (meio: blur 14–22, deriva média);
 *  3 feixe volumétrico diagonal saindo da key (atmosfera).
 * O plano 4 (frente, mais rápido e mais desfocado) é <Frente/>, desenhado por cima do conteúdo.
 */
export const Fundo: React.FC<{p: Paleta; a: number; push?: number}> = ({p, a, push = 1}) => {
  const f = useCurrentFrame();
  const t = f - a;
  const base = p === 'papel'
    ? `radial-gradient(ellipse 80% 60% at 50% 42%, #FFFFFF 0%, ${C.paper} 60%, #E6DED8 100%)`
    : p === 'vermelho'
      ? `radial-gradient(ellipse 85% 65% at 50% 42%, ${C.redHot} 0%, ${C.red} 45%, ${C.redDeep} 85%, ${C.wine} 120%)`
      : `radial-gradient(ellipse 85% 65% at 50% 40%, #3C3C3E 0%, ${C.ink} 60%, #111112 110%)`;
  // poça de luz da key, respirando devagar
  const lx = 20 + Math.sin(t / 150) * 3, ly = 12 + Math.cos(t / 180) * 2;
  const poca = p === 'papel' ? 'rgba(255,255,255,0.95)' : p === 'vermelho' ? 'rgba(255,140,140,0.42)' : 'rgba(150,150,160,0.3)';
  const sombra = p === 'papel' ? 'rgba(110,60,50,0.16)' : p === 'vermelho' ? 'rgba(50,0,8,0.5)' : 'rgba(0,0,0,0.55)';
  const cor = p === 'papel' ? C.red : '#FFFFFF';
  const op = p === 'papel' ? 0.06 : p === 'vermelho' ? 0.08 : 0.04;
  const dx = (t * 0.35) % 150, dy = (t * 0.2) % 150;
  const longe = 1 + (push - 1) * 0.4;
  const meio = 1 + (push - 1) * 0.7;
  const cruzes: React.ReactNode[] = [];
  for (let i = -1; i < 9; i++)
    for (let j = -1; j < 15; j++)
      cruzes.push(<div key={`${i}-${j}`} style={{position: 'absolute', left: i * 150 + (j % 2) * 75 + dx, top: j * 150 + dy}}><Cruz size={34} cor={cor} /></div>);
  const feixe = p === 'papel' ? 0 : p === 'vermelho' ? 0.16 : 0.08;
  return (
    <AbsoluteFill style={{background: base}}>
      <AbsoluteFill style={{background: `radial-gradient(ellipse 62% 40% at ${lx}% ${ly}%, ${poca} 0%, transparent 100%)`}} />
      <AbsoluteFill style={{background: `radial-gradient(ellipse 75% 55% at 88% 96%, ${sombra} 0%, transparent 100%)`}} />
      <AbsoluteFill style={{opacity: op, transform: `scale(${longe})`, WebkitMaskImage: 'radial-gradient(ellipse 70% 60% at 50% 45%, transparent 20%, black 85%)'}}>{cruzes}</AbsoluteFill>
      {/* cruzes grandes fora de foco: plano do meio */}
      <AbsoluteFill style={{transform: `scale(${meio})`}}>
        <CruzDesf img="cruz-620-b14" w={712} pad={46} left={-260 + t * 0.25} top={1380 - t * 0.12} op={p === 'papel' ? 0.15 : 0.13} cor={p === 'papel' ? C.red : '#fff'} />
        <CruzDesf img="cruz-520-b22" w={660} pad={70} left={820 - t * 0.2} top={-180 + t * 0.15} op={p === 'papel' ? 0.07 : 0.1} cor={p === 'papel' ? C.red : '#fff'} />
      </AbsoluteFill>
      {feixe > 0 && (
        <div style={{position: 'absolute', left: -120 + Math.sin(t / 120) * 30, top: -700, width: 460, height: 3400, transform: 'rotate(-35deg)', transformOrigin: '50% 0',
          background: `linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,${feixe}) 50%, rgba(255,255,255,0) 100%)`, mixBlendMode: 'screen',
          WebkitMaskImage: 'linear-gradient(180deg, black 0%, rgba(0,0,0,0.5) 40%, transparent 75%)'}} />
      )}
    </AbsoluteFill>
  );
};

/** Plano da frente: uma cruz enorme e muito desfocada no canto, passando mais rápido que tudo (paralaxe). */
export const Frente: React.FC<{p: Paleta; a: number; push?: number}> = ({p, a, push = 1}) => {
  const f = useCurrentFrame();
  const t = f - a;
  const perto = 1 + (push - 1) * 1.8;
  return (
    <AbsoluteFill style={{pointerEvents: 'none', transform: `scale(${perto})`}}>
      <CruzDesf img="cruz-760-b40" w={1008} pad={124} left={760 - t * 0.7} top={1560 - t * 0.35} op={p === 'papel' ? 0.1 : p === 'vermelho' ? 0.12 : 0.07} cor={p === 'vermelho' ? C.wine : p === 'papel' ? C.red : '#fff'} />
    </AbsoluteFill>
  );
};

/* ---------- Transições ---------- */
export type Entrada = 'cruz' | 'whip' | 'sobe' | 'corte';
/**
 * Cena: entra por cima da anterior.
 *  cruz — a cruz da marca cresce em vermelho e a cena nova abre por dentro dela;
 *  whip — chicote lateral com motion blur;  sobe — câmera desce (a cena vem de baixo).
 * Câmera nunca parada: push contínuo e deriva leve.
 */
export const Cena: React.FC<{a: number; b: number; entrada: Entrada; fundo: Paleta; children: React.ReactNode; saida?: 'sobe'}> = ({a, b, entrada, fundo, children, saida}) => {
  const f = useCurrentFrame();
  if (f < a - 2 || f > b + 26) return null;
  const t = f - a;
  const push = 1 + 0.05 * clamp01(t / Math.max(60, b - a));
  const drift = Math.sin(t / 90) * 6;
  let wrap: React.CSSProperties = {};
  let anel: React.ReactNode = null;
  let bx = 0, by = 0;
  if (entrada === 'cruz') {
    const p = prog(f, a, a + 24, EASE.troca);
    const p2 = prog(f, a - 4, a + 20, EASE.troca);
    const sz = (x: number) => Math.pow(x, 1.6) * 5200;
    wrap = p < 1 ? {WebkitMaskImage: CRUZ_URI, WebkitMaskSize: `${sz(p)}px ${sz(p)}px`, WebkitMaskPosition: 'center 48%', WebkitMaskRepeat: 'no-repeat'} : {};
    if (p2 < 1)
      anel = (
        <AbsoluteFill style={{pointerEvents: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
          <div style={{width: sz(p2), height: sz(p2), marginTop: -77}}><Cruz size={sz(p2)} cor={fundo === 'vermelho' ? C.redDeep : C.red} /></div>
        </AbsoluteFill>
      );
  } else if (entrada === 'whip') {
    const p = prog(f, a, a + 14, EASE.snap);
    wrap = {transform: `translateX(${(1 - p) * 1100}px)`};
    bx = (1 - p) * 40;
  } else if (entrada === 'sobe') {
    const p = prog(f, a, a + 22, EASE.troca);
    wrap = {transform: `translateY(${(1 - p) * 1920}px)`};
    by = Math.sin(p * Math.PI) * 26;
  }
  let sai: React.CSSProperties = {};
  if (saida === 'sobe' && f > b) {
    const p = prog(f, b, b + 22, EASE.troca);
    sai = {transform: `translateY(${-p * 1920}px)`};
    by = Math.max(by, Math.sin(p * Math.PI) * 26);
  }
  return (
    <>
      {anel}
      <AbsoluteFill style={{...wrap}}>
        <AbsoluteFill style={sai}>
          <Blur bx={bx} by={by} style={{position: 'absolute', inset: 0}}>
            <Fundo p={fundo} a={a} push={push} />
            <AbsoluteFill style={{transform: `scale(${push}) translateY(${drift}px)`}}>{children}</AbsoluteFill>
            <Frente p={fundo} a={a} push={push} />
          </Blur>
        </AbsoluteFill>
      </AbsoluteFill>
    </>
  );
};

/** Texto simples (linha de apoio) que sobe de uma fenda. */
export const Linha: React.FC<{a: number; b?: number; txt: string; y: number; size: number; cor?: string; peso?: 'r900' | 'r800' | 'r700' | 'r500'; cx?: number; ls?: number}> =
  ({a, b, txt, y, size, cor = C.gray, peso = 'r800', cx = 540, ls = 0.02}) => {
  const f = useCurrentFrame();
  if (f < a) return null;
  const p = prog(f, a, a + 16, EASE.snap);
  const o = b === undefined ? 0 : prog(f, b, b + 10, EASE.in);
  if (o >= 1) return null;
  const h = size * 1.3;
  return (
    <div style={{position: 'absolute', left: cx - 540, width: 1080, top: y - h / 2, height: h, overflow: 'hidden', opacity: 1 - o}}>
      <div style={{textAlign: 'center', ...css(peso), fontSize: size, lineHeight: `${h}px`, color: cor, letterSpacing: `${ls}em`, whiteSpace: 'nowrap',
        transform: `translateY(${(1 - p) * h}px) skewX(${SKEW}deg) translateX(${-o * 120}px)`, fontFamily: FONT,
        textShadow: cor === C.gray || cor === C.ink ? `${(size * 0.012).toFixed(1)}px ${(size * 0.03).toFixed(1)}px 0 rgba(${TINTA.papel},0.14), ${(size * 0.04).toFixed(1)}px ${(size * 0.1).toFixed(1)}px ${(size * 0.16).toFixed(1)}px rgba(${TINTA.papel},0.12)`
          : `${(size * 0.012).toFixed(1)}px ${(size * 0.035).toFixed(1)}px 0 rgba(${TINTA.vermelho},0.3), ${(size * 0.04).toFixed(1)}px ${(size * 0.11).toFixed(1)}px ${(size * 0.18).toFixed(1)}px rgba(${TINTA.vermelho},0.22)`}}>{txt}</div>
    </div>
  );
};
