/**
 * Objetos 3D da peça: renders reais (three.js, PBR, estúdio com a luz da DIRECAO-3D.md) em PNG com alfa.
 * Os PNGs estão em public/obj3d/ e saem de `node scripts/obj3d/render.mjs` (não editar à mão).
 *
 * Todos os componentes seguem o mesmo contrato:
 *  - (x, y) = centro do OBJETO na tela (não da imagem); `size` = largura do objeto em px
 *    (no Pin3D e no celular, a altura);
 *  - entra com mola em `a` (pop), sai em `b` (encolhe rápido);
 *  - flutua de leve; a sombra de contato fica no "chão" e encolhe quando o objeto sobe;
 *  - a sombra projetada vem do CSS (pilha em tinta do fundo, caindo para baixo-direita, x = 0,36·y),
 *    porque o PNG não tem sombra assada;
 *  - `foco` (px) desfoca para dar profundidade em elementos de trás.
 */
import React from 'react';
import {Img, staticFile, useCurrentFrame} from 'remotion';
import meta from '../public/obj3d/meta.json';
import {EASE, clamp01, lerp, pop, prog} from './lib/motion';
import {Contato, TINTA} from './luz';

export type Fundo3D = keyof typeof TINTA; // 'papel' | 'vermelho' | 'escuro'
type Nome = keyof typeof meta;
type Meta = {w: number; h: number; bbox: number[]; cantos?: number[][]; telaPx?: {w: number; h: number}};
const M = (n: Nome) => meta[n] as Meta;
const src = (n: string) => staticFile(`obj3d/${n}.png`);

/** Fator de alfa da sombra por fundo (DIRECAO-3D §2). */
const KF: Record<Fundo3D, number> = {papel: 1, vermelho: 1.5, escuro: 2.4};

/** Sombra projetada (drop-shadow em camadas, tinta do fundo, para baixo-direita). k = escala pelo tamanho. */
export const sombra3D = (fundo: Fundo3D, k: number, alto = 1) => {
  const t = TINTA[fundo], m = KF[fundo];
  const L: [number, number, number][] = [[1.4, 4, 0.16], [4.5, 13, 0.13], [9, 26, 0.1], [16, 46, 0.07]];
  return L.map(([x, y, a]) => `drop-shadow(${(x * k * alto).toFixed(1)}px ${(y * k * alto).toFixed(1)}px ${(y * 1.4 * k * alto).toFixed(1)}px rgba(${t},${Math.min(1, a * m).toFixed(3)}))`).join(' ');
};

/** Caixa da imagem para que o objeto (bbox do alfa) fique centrado em (x, y) com a medida pedida. */
const caixa = (n: Nome, x: number, y: number, size: number, por: 'w' | 'h' = 'w') => {
  const m = M(n);
  const [x0, y0, x1, y1] = m.bbox;
  const objW = (x1 - x0) * m.w, objH = (y1 - y0) * m.h;
  const k = por === 'w' ? size / objW : size / objH; // px de tela por px da imagem
  const W = m.w * k, H = m.h * k;
  const cx = ((x0 + x1) / 2) * W, cy = ((y0 + y1) / 2) * H;
  return {left: x - cx, top: y - cy, W, H, objW: objW * k, objH: objH * k, k};
};

type Base = {
  a: number; x: number; y: number; size: number; b?: number;
  fundo?: Fundo3D; flutua?: number; foco?: number; cinza?: number; giroEntrada?: number; semSombra?: boolean; chao?: number;
};

/** Motor comum: entrada com mola, saída, flutuação, sombra projetada + contato. */
const Obj: React.FC<Base & {n: Nome; por?: 'w' | 'h'; children?: (f: number) => React.ReactNode; img?: (f: number) => string}> = (p) => {
  const {a, x, y, size, b, fundo = 'papel', flutua = 1, foco = 0, cinza = 0, giroEntrada = -14, semSombra, chao = 0.1, n, por = 'w'} = p;
  const f = useCurrentFrame();
  if (f < a) return null;
  const s = pop(f, a, {damping: 11, stiffness: 190});
  const o = b === undefined ? 0 : prog(f, b, b + 10, EASE.in);
  if (o >= 1) return null;
  const c = caixa(n, x, y, size, por);
  const fl = Math.sin((f - a) / 34) * size * 0.025 * flutua; // + = desce
  const sub = clamp01((-fl) / (size * 0.05) * 0.5 + 0.5); // 0 (baixo) .. 1 (alto)
  const esc = s * (1 - o);
  const rot = (1 - Math.min(1, s)) * giroEntrada;
  const k = size / 260;
  const base = y + c.objH / 2 + size * chao; // "chão"
  const cw = c.objW * lerp(0.92, 0.74, sub) * Math.min(1, s);
  return (
    <>
      {!semSombra && (
        <div style={{opacity: (1 - o) * clamp01(s) * (foco ? 0.6 : 1), filter: foco ? `blur(${foco}px)` : undefined}}>
          <Contato w={cw} h={Math.max(18, size * 0.13)} left={x - cw / 2 + size * 0.07} top={base - size * 0.065} t={TINTA[fundo]} op={lerp(0.34, 0.2, sub) * Math.min(1, KF[fundo] * 0.85)} />
        </div>
      )}
      <div style={{position: 'absolute', left: c.left, top: c.top + fl, width: c.W, height: c.H, transform: `scale(${esc}) rotate(${rot}deg)`, transformOrigin: `${x - c.left}px ${y - c.top}px`,
        filter: [semSombra ? '' : sombra3D(fundo, k, lerp(1, 1.25, sub)), cinza > 0 ? `grayscale(${cinza})` : '', foco ? `blur(${foco}px)` : ''].join(' ').trim() || undefined}}>
        <Img src={p.img ? p.img(f) : src(n)} style={{width: '100%', height: '100%'}} />
        {p.children?.(f)}
      </div>
    </>
  );
};

/* ---------------- WhatsApp ---------------- */
const GIRO_N = 48;
export const waGiroSrc = (i: number) => staticFile(`obj3d/wa-giro/${String(((i % GIRO_N) + GIRO_N) % GIRO_N).padStart(2, '0')}.png`);

/**
 * Ícone do WhatsApp em 3D (marca registrada, uso nominativo; geometria do glifo oficial).
 * Mesmo API do `Wa`: size = largura do ícone. `angulo`: frente | esq | dir (3/4, ±20°).
 * `giro`: entra girando (sequência de 48 quadros) e assenta de frente; `voltas` = quantas voltas (padrão 1).
 */
export const Wa3D: React.FC<Base & {angulo?: 'frente' | 'esq' | 'dir'; giro?: boolean; voltas?: number; durGiro?: number}> = ({angulo = 'frente', giro, voltas = 1, durGiro = 42, ...p}) => {
  const n: Nome = angulo === 'esq' ? 'wa-34-esq' : angulo === 'dir' ? 'wa-34-dir' : 'wa-frente';
  // todas as vistas do WA têm o mesmo enquadramento: posiciona pela vista de frente
  const img = (f: number) => {
    if (!giro || f >= p.a + durGiro) return src(n);
    const t = prog(f, p.a, p.a + durGiro, EASE.inOut);
    const ang = -360 * voltas * (1 - t);
    let i = ((Math.round((ang / 360) * GIRO_N) % GIRO_N) + GIRO_N) % GIRO_N;
    // quadros com reflexo estourado/ciano no clearcoat (QC): usa o vizinho limpo
    const RUIM: Record<number, number> = {5: 4, 6: 4, 7: 8, 10: 9, 29: 28, 30: 28, 31: 32, 34: 33};
    i = RUIM[i] ?? i;
    return waGiroSrc(i);
  };
  return <Obj {...p} n="wa-frente" giroEntrada={giro ? 0 : p.giroEntrada} img={img} />;
};

/** Imagem estática do WA 3D (sem animação), p.ex. dentro de pílulas/selos. size = largura do ícone. */
export const Wa3DImg: React.FC<{size: number; angulo?: 'frente' | 'esq' | 'dir'; style?: React.CSSProperties}> = ({size, angulo = 'frente', style}) => {
  const n: Nome = angulo === 'esq' ? 'wa-34-esq' : angulo === 'dir' ? 'wa-34-dir' : 'wa-frente';
  const c = caixa('wa-frente', size / 2, size / 2, size);
  return (
    <div style={{position: 'relative', width: size, height: size, ...style}}>
      <Img src={src(n)} style={{position: 'absolute', left: c.left, top: c.top, width: c.W, height: c.H}} />
    </div>
  );
};

/* ---------------- Pin ---------------- */
/** Pin de localização 3D (vermelho da marca, pérola branca). size = ALTURA do pin. `frente` = vista de frente. */
export const Pin3D: React.FC<Base & {frente?: boolean}> = ({frente, ...p}) => (
  <Obj {...p} n={frente ? 'pin-frente' : 'pin'} por="h" chao={p.chao ?? 0.04} giroEntrada={p.giroEntrada ?? 0} />
);

/* ---------------- Balões ---------------- */
export type TipoBolha = 'digitando' | 'check' | 'wa';
/** Balão de conversa 3D. size = largura do balão. */
export const Bolha3D: React.FC<Base & {tipo?: TipoBolha}> = ({tipo = 'wa', ...p}) => <Obj {...p} n={`bolha-${tipo}` as Nome} />;

/** Substituto direto do `Bolhas` do Main: seis balões 3D saem do centro e se espalham. */
export const Bolhas3D: React.FC<{a: number; y: number; x?: number; fundo?: Fundo3D; size?: number}> = ({a, y, x = 540, fundo = 'vermelho', size = 150}) => {
  const f = useCurrentFrame();
  if (f < a) return null;
  const alvos: [number, number, TipoBolha, number][] = [[-370, -60, 'wa', 1], [-250, 110, 'check', 0.85], [340, -80, 'digitando', 0.95], [390, 90, 'wa', 0.8], [-170, -130, 'digitando', 0.7], [200, 130, 'check', 0.75]];
  return (
    <>
      {alvos.map(([dx, dy, tipo, esc], i) => {
        const p = prog(f, a + i * 5, a + i * 5 + 26, EASE.snap);
        return <Bolha3D key={i} tipo={tipo} a={a + i * 5} x={x + dx * p} y={y + dy * p} size={size * esc} fundo={fundo} foco={esc < 0.8 ? 2.5 : 0} flutua={0.8} chao={0.35} />;
      })}
    </>
  );
};

/* ---------------- Celular ---------------- */
/** Celular 3D com o cartão de contato da loja (os dois números, "Salvar contato", "Compartilhar contato"). size = ALTURA. */
export const CelularContato3D: React.FC<Base> = (p) => <Obj {...p} n="phone-contato" por="h" flutua={p.flutua ?? 0.6} chao={p.chao ?? 0.05} giroEntrada={p.giroEntrada ?? -6} />;

/**
 * Substituto da seta "compartilhar": o celular com o contato da Masterfarma e balões do WhatsApp
 * saindo dele em arco para os lados (a ideia de "mandar para amigos e família", sem rostos).
 * (x, y) = centro do celular; size = altura do celular.
 */
export const Compartilhar3D: React.FC<{a: number; x?: number; y: number; size?: number; b?: number; fundo?: Fundo3D}> = ({a, x = 540, y, size = 620, b, fundo = 'vermelho'}) => {
  const f = useCurrentFrame();
  if (f < a) return null;
  const voo: [number, number, TipoBolha, number, number][] = [
    // dx, dy (em fração da altura do celular), tipo, escala, atraso
    [-0.5, -0.26, 'wa', 0.3, 14], [0.5, -0.16, 'check', 0.27, 20], [-0.47, 0.2, 'digitando', 0.25, 26], [0.5, 0.3, 'wa', 0.23, 32], [-0.28, -0.52, 'check', 0.19, 38], [0.32, -0.5, 'digitando', 0.18, 44],
  ];
  const bolhas = (atras: boolean) => voo.filter((_, i) => (i >= 4) === atras).map(([dx, dy, tipo, esc, at], i) => {
    const t0 = a + at;
    if (f < t0) return null;
    const p = prog(f, t0, t0 + 30, EASE.snap);
    const arco = Math.sin(p * Math.PI) * -size * 0.08; // sobe em arco no caminho
    return <Bolha3D key={`${atras}${i}`} tipo={tipo} a={t0} b={b} x={x + dx * size * p} y={y + dy * size * p + arco} size={size * esc} fundo={fundo} foco={atras ? 3 : 0} flutua={0.9} chao={0.3} semSombra={atras} />;
  });
  return (
    <>
      {bolhas(true)}
      <CelularContato3D a={a} b={b} x={x} y={y} size={size} fundo={fundo} />
      {bolhas(false)}
    </>
  );
};

/* ---- celular com a tela vazada: qualquer conteúdo React vai na tela (perspectiva exata via matrix3d) ---- */
const homografia = (w: number, h: number, d: number[][]) => {
  const s = [[0, 0], [w, 0], [w, h], [0, h]];
  const A: number[][] = [], B: number[] = [];
  for (let i = 0; i < 4; i++) {
    const [x, y] = s[i], [u, v] = d[i];
    A.push([x, y, 1, 0, 0, 0, -u * x, -u * y]); B.push(u);
    A.push([0, 0, 0, x, y, 1, -v * x, -v * y]); B.push(v);
  }
  for (let c = 0; c < 8; c++) { // Gauss com pivô
    let p = c;
    for (let r = c + 1; r < 8; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r;
    [A[c], A[p]] = [A[p], A[c]]; [B[c], B[p]] = [B[p], B[c]];
    for (let r = 0; r < 8; r++) {
      if (r === c) continue;
      const m = A[r][c] / A[c][c];
      for (let k = c; k < 8; k++) A[r][k] -= m * A[c][k];
      B[r] -= m * B[c];
    }
  }
  const h8 = B.map((v, i) => v / A[i][i]);
  const [a0, a1, a2, a3, a4, a5, a6, a7] = h8;
  return `matrix3d(${a0},${a3},0,${a6},${a1},${a4},0,${a7},0,0,1,0,${a2},${a5},0,1)`;
};

/** Tamanho (px) do quadro de conteúdo da tela: desenhe o children nesse espaço (1000 × 2134). */
export const TELA = M('phone-vazio').telaPx as {w: number; h: number};
const TELA_RAIO = (meta['phone-vazio'] as {telaRaio?: number}).telaRaio ?? 151;

/**
 * Celular 3D genérico com a tela vazada. O `children` é desenhado num quadro de TELA.w × TELA.h px
 * e projetado nos cantos exatos da tela do render (fica por baixo do vidro/moldura). size = ALTURA.
 */
export const CelularTela3D: React.FC<Base & {children: React.ReactNode; fundoTela?: string}> = ({children, fundoTela = '#fff', ...p}) => {
  const m = M('phone-vazio');
  return (
    <Obj {...p} n="phone-vazio" por="h" flutua={p.flutua ?? 0.6} chao={p.chao ?? 0.05} giroEntrada={p.giroEntrada ?? -6}>
      {() => {
        const c = caixa('phone-vazio', 0, 0, p.size, 'h');
        const cantos = (m.cantos as number[][]).map(([u, v]) => [u * c.k, v * c.k]);
        return (
          <div style={{position: 'absolute', inset: 0, zIndex: -1}}>
            <div style={{position: 'absolute', left: 0, top: 0, width: TELA.w, height: TELA.h, background: fundoTela, overflow: 'hidden', borderRadius: TELA_RAIO, transformOrigin: '0 0', transform: homografia(TELA.w, TELA.h, cantos)}}>
              {children}
            </div>
          </div>
        );
      }}
    </Obj>
  );
};
