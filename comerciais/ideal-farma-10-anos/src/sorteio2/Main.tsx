import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {EASE, clamp01, lerp, prog} from '../lib/motion';
import {f, T} from '../sorteio/cues';
import {ALT, CONTATO, Estudio, Feixes, Grain, HORIZONTE, Moto, Poeira, Tema, Vista} from './kit';
import {Assinaturas} from './assinatura';
import {Apoio, FitasParticipe, Flares, Frente, Impactos} from './cenas';
import {ATRAS, Gigantes, PALAVRAS, Textos} from './textos';
import {s, TEMA_SEG, temaEm} from './tema';

/** Fim do filme: a moto recua para a marca assumir (end card). */
const RECUO = 33.25;

/* ======================================================================
 * IDEAL FARMA 10 ANOS — peça 2 "Sorteio 30/12" · v2
 * Linguagem das referências (Zuno / Nomad): a moto é o herói o tempo todo,
 * muda de ângulo a cada batida (chicote com motion blur), números gigantes
 * atrás dela, uma ideia por vez em cima/embaixo, viradas de cor no corte.
 * Nada de objeto improvisado: só recortes reais da moto, logo, tipografia e luz.
 * ==================================================================== */


/* ---------- planos do herói ---------- */
type Tipo = 'chicote' | 'revela' | 'mergulho' | 'corrida' | 'flash';
const PLANOS: {a: number; v: Vista; h?: number; tipo?: Tipo}[] = [
  {a: 0, v: 'frente', tipo: 'revela'},
  {a: 1.48, v: 'tq', h: 828},
  {a: 3.08, v: 'tras', h: 681},
  {a: 5.82, v: 'frente', h: 940, tipo: 'mergulho'}, // 994 batia os retrovisores no kicker (KY 262)
  {a: 8.38, v: 'pe', tipo: 'corrida'},
  {a: T.facil, v: 'tq'},
  {a: T.cada, v: 'tras'},
  {a: T.cupom, v: 'pd'},
  {a: T.super, v: 'frente', tipo: 'flash'},
  {a: T.anote, v: 'tq', h: 790},
  {a: T.venha, v: 'pd'},
  {a: T.participe, v: 'tq'},
  {a: T.prepare, v: 'tras'},
  {a: T.momento, v: 'frente'},
  {a: T.dezAnos, v: 'tq', h: 810},
  {a: T.um, v: 'frente', h: 730, tipo: 'flash'},
];

const Heroi: React.FC<{F: number}> = ({F}) => {
  let i = 0;
  PLANOS.forEach((p, k) => {
    if (F >= s(p.a)) i = k;
  });
  const pl = PLANOS[i];
  const A = s(pl.a);
  const fim = i < PLANOS.length - 1 ? s(PLANOS[i + 1].a) : s(T.fim);
  const prox = PLANOS[i + 1];
  const dir = i % 2 === 0 ? 1 : -1;
  const tema = temaEm(F / 60);
  let h = pl.h ?? ALT[pl.v];
  let cx = 540;
  let bx = 0;
  let esc = 1;
  let escX = 1;
  let rot = 0;
  let brilho = 1;
  let luz: number | undefined;
  let dof = 0;
  let op = 1;
  let rastro = 0;
  const estrelas: number[] = [];

  // respiração da câmera dentro do plano
  const ultimo = i === PLANOS.length - 1;
  const dentro = prog(ultimo ? Math.min(F, s(RECUO)) : F, A, fim, EASE.soft);
  esc *= 1 + 0.045 * dentro;
  cx += dir * lerp(-14, 14, dentro);
  rot += dir * 0.4 * Math.sin(dentro * Math.PI);

  // entrada
  const ent = prog(F, A, A + 11, EASE.snap);
  if (pl.tipo === 'revela') {
    // o quadro 0 já lê a moto; a faixa de luz atravessa até o "hora"
    brilho = lerp(0.45, 1, prog(F, 0, s(0.8), EASE.soft));
    luz = lerp(0.1, 1.2, prog(F, 0, s(0.74), EASE.inOut));
    esc *= lerp(1.08, 1, prog(F, 0, s(1.4), EASE.out));
    estrelas.push(s(0.62), s(0.8));
  } else if (pl.tipo === 'mergulho') {
    const e = prog(F, A, A + 16, EASE.out);
    esc *= lerp(1.5, 1, e);
    dof = (1 - e) * 16;
  } else if (pl.tipo === 'flash') {
    esc *= lerp(1.14, 1, prog(F, A, A + 20, EASE.out));
    luz = lerp(-0.2, 1.2, prog(F, A + 4, A + 50, EASE.inOut));
    brilho = lerp(1.6, 1, prog(F, A, A + 14));
    estrelas.push(A + 8, A + 16, A + 24);
  } else if (pl.tipo === 'corrida') {
    // aparece no centro, arranca para a esquerda, some; volta da direita e freia
    // volta da direita e assenta junto com o "7" do 2027 (≈10,2 s); desfoque proporcional à velocidade
    const arranca = prog(F, s(8.82), s(9.3), EASE.in);
    const V0 = s(T.sete) - 8; // com EASE.snap, ~90% do caminho feito em s(T.sete)+2
    const volta = prog(F, V0, V0 + 32, EASE.snap);
    if (F < V0) {
      cx += -1500 * arranca;
      rastro = -arranca * 180;
      bx = Math.max(Math.min(24, Math.abs(rastro) * 0.25), (1 - ent) * 24);
      cx += (1 - ent) * 200 * dir;
      if (arranca >= 1) op = 0;
    } else {
      cx += 1400 * (1 - volta);
      rastro = -(1 - volta) * 200;
      bx = Math.min(24, Math.abs(rastro) * 0.25);
      const t0 = s(T.sete) + 26;
      const frei = F > t0 ? Math.exp(-(F - t0) / 12) * Math.sin((F - t0) / 5) : 0;
      rot += -2.2 * frei;
    }
  } else {
    bx = (1 - ent) * 46;
    cx += (1 - ent) * 230 * dir;
    escX = lerp(0.9, 1, ent);
    rastro = -dir * (1 - ent) * 150;
  }

  // saída (antes do próximo corte)
  if (prox) {
    const B = s(prox.a);
    const sai = prog(F, B - 6, B, EASE.in);
    if (prox.tipo === 'mergulho') {
      const m = prog(F, B - 10, B, EASE.in);
      esc *= lerp(1, 2.3, m);
      dof += m * 18;
      brilho *= lerp(1, 1.5, m);
    } else if (pl.tipo !== 'corrida' || F > s(T.moto) + 40) {
      bx += sai * 46;
      cx += sai * 230 * dir;
      escX *= lerp(1, 0.92, sai);
      if (sai > 0) rastro = dir * sai * 150;
    }
  }

  // momento do logo: herói recua em profundidade
  const logoM = prog(F, s(T.idealF) - 4, s(T.idealF) + 10) * (1 - prog(F, s(23.4), s(23.62)));
  dof += logoM * 6;
  brilho *= lerp(1, 0.7, logoM);

  // end card: a moto recua, escurece e desfoca para não competir com a marca; fica parada até o fim
  if (ultimo) {
    const r = prog(F, s(RECUO), s(RECUO) + 20, EASE.inOut);
    esc *= lerp(1, 0.62, r);
    brilho = lerp(brilho, 0.45, r);
    dof = lerp(dof, 8, r);
    op *= lerp(1, 0, prog(F, s(RECUO) + 4, s(RECUO) + 22, EASE.inOut)); // some atrás da marca: quadro final limpo
  }

  // reflexos nos momentos de brilho (nenhum depois do recuo final)
  [s(T.dez), s(T.dez) + 10, s(T.presente), s(T.novinha) + 4, s(T.novinha) + 14, s(T.celebrar) + 6, s(T.celebrar) + 14, s(T.gente)].forEach((a) => {
    if (a >= A && a < fim) estrelas.push(a);
  });

  return <Moto vista={pl.v} cx={cx} h={h} tema={tema} bx={bx} esc={esc} escX={escX} rot={rot} brilho={brilho} luzFaixa={luz} dof={dof} op={op} rastro={rastro} f={F} estrelas={estrelas} />;
};

/* ---------- estúdio com virada de cor: uma família só (faixas diagonais) ---------- */
/** Ângulo das faixas (graus sobre a horizontal), o mesmo da barra do 30/12. */
const FAIXA_ANG = 72;
const FAIXA_DUR = 18; // quadros
const FAIXA_PRE = 2; // começa 2 quadros antes da fala
/** Faixas que puxam o novo estúdio: [líder, segunda]; a terceira é o próprio estúdio novo. */
const FAIXA_COR: Record<Tema, [string, string]> = {
  branco: ['#DE1011', '#0080C0'],
  navy: ['#DE1011', '#0080C0'],
  vermelho: ['#FFFFFF', '#002060'],
};
const inicioTrans = (g: (typeof TEMA_SEG)[number]) => s(g.a) - (g.tr === 'cortina' ? 5 : FAIXA_PRE);

const Fundo: React.FC<{F: number}> = ({F}) => {
  let k = 0;
  TEMA_SEG.forEach((g, j) => {
    if (F >= inicioTrans(g)) k = j;
  });
  const atual = TEMA_SEG[k];
  const ant = k > 0 ? TEMA_SEG[k - 1] : atual;
  const ini = inicioTrans(atual);
  const p = atual.tr === 'cortina' ? prog(F, ini, s(atual.a) + 9, EASE.inOut) : clamp01((F - ini) / FAIXA_DUR);
  const luzIn = prog(F, 0, s(0.9), EASE.soft);
  if (k === 0) return <Estudio tema="navy" f={F} luz={luzIn} />;
  if (p >= 1) return <Estudio tema={atual.t} f={F} />;
  const novo = <Estudio tema={atual.t} f={F} />;
  let camada: React.ReactNode = null;
  if (atual.tr === 'faixas') {
    // 3 faixas paralelas à barra do 30/12 entram pela direita; a última já é o estúdio novo
    const desl = 2120 / Math.tan((FAIXA_ANG * Math.PI) / 180); // deslocamento horizontal da borda inclinada
    const x0 = 1080 + desl + 20;
    const x1 = -20;
    const borda = (i: number) => lerp(x0, x1, EASE.inOut(clamp01((p - i * 0.09) / 0.82)));
    const poly = (x: number) => `polygon(${x}px -100px, 1800px -100px, 1800px 2020px, ${x - desl}px 2020px)`;
    const [c0, c1] = FAIXA_COR[atual.t];
    camada = (
      <>
        <AbsoluteFill style={{clipPath: poly(borda(0)), background: c0}} />
        <AbsoluteFill style={{clipPath: poly(borda(1)), background: c1}} />
        <AbsoluteFill style={{clipPath: poly(borda(2))}}>{novo}</AbsoluteFill>
      </>
    );
  } else if (atual.tr === 'iris') {
    // (sem uso: as viradas agora são todas em faixas)
    const r = lerp(0, 1350, p);
    camada = (
      <>
        <AbsoluteFill style={{clipPath: `circle(${r}px at 540px 860px)`}}>{novo}</AbsoluteFill>
        <div style={{position: 'absolute', left: 540 - r, top: 860 - r, width: r * 2, height: r * 2, borderRadius: '50%', border: '6px solid rgba(160,215,255,0.9)', boxShadow: '0 0 40px rgba(120,190,255,0.9), inset 0 0 40px rgba(120,190,255,0.6)'}} />
      </>
    );
  } else if (atual.tr === 'fatias') {
    // (sem uso)
    camada = new Array(8).fill(0).map((_, i) => {
      const t = clamp01(p * 1.5 - i * 0.07);
      const dir = i % 2 ? 1 : -1;
      return (
        <div key={i} style={{position: 'absolute', left: 0, top: i * 240, width: 1080, height: 241, overflow: 'hidden', transform: `translateX(${(1 - EASE.out(t)) * 1180 * dir}px)`}}>
          <div style={{position: 'absolute', left: 0, top: -i * 240, width: 1080, height: 1920}}>{novo}</div>
        </div>
      );
    });
  } else {
    // cortina: só na virada do "prepare-se"
    const x = lerp(1400, -500, p);
    camada = (
      <>
        <AbsoluteFill style={{clipPath: `polygon(${x}px 0, 1080px 0, 1080px 1920px, ${x - 420}px 1920px)`}}>{novo}</AbsoluteFill>
        <div style={{position: 'absolute', left: x - 210 - 40, top: -100, width: 80, height: 2200, transform: 'skewX(-12.3deg)', background: 'linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,0.7), rgba(255,255,255,0))', filter: 'blur(10px)'}} />
      </>
    );
  }
  return (
    <AbsoluteFill>
      <Estudio tema={ant.t} f={F} />
      {camada}
    </AbsoluteFill>
  );
};

/* ---------- câmera 2.5D: a mesma câmera, com profundidade por camada ---------- */
type Cam = {sc: number; dx: number; dy: number; rot: number};
const cameraBase = (F: number): Cam => {
  // pequeno solavanco a cada corte de plano
  let tranco = 0;
  let i = 0;
  PLANOS.forEach((p, k) => {
    const A = s(p.a);
    if (F >= A) i = k;
    if (F >= A && F < A + 14) tranco = Math.max(tranco, 1 - (F - A) / 14);
  });
  // soco de câmera quando uma palavra "slam" bate
  let soco = 0;
  PALAVRAS.concat(ATRAS).forEach((w) => {
    if (w.m !== 'slam') return;
    const A = s(w.a) + 9;
    if (F >= A && F < A + 18) soco = Math.max(soco, Math.exp(-(F - A) / 5));
  });
  // push-in contínuo (linear) dentro de cada plano; no end card para quando a moto recua
  const A = s(PLANOS[i].a);
  const ultimo = i === PLANOS.length - 1;
  const fim = ultimo ? s(RECUO) : s(PLANOS[i + 1].a);
  const push = lerp(1, 1.03, clamp01((F - A) / Math.max(1, fim - A)));
  // inclinação holandesa na corrida
  const holandes = prog(F, s(8.8), s(9.3), EASE.inOut) * (1 - prog(F, s(T.moto) + 10, s(T.moto) + 50, EASE.inOut));
  return {
    sc: push * (1 + 0.012 * Math.sin(F / 80) + tranco * 0.018 + soco * 0.035),
    dx: 10 * Math.sin(F / 150) - holandes * 18,
    dy: 6 * Math.sin(F / 190 + 1.3),
    rot: 0.25 * Math.sin(F / 110) - holandes * 2.2,
  };
};
/** Transform da câmera para um plano de profundidade z (0 = parado, 1 = herói). */
const cameraPlano = (c: Cam, z: number) => `translate(${(z * c.dx).toFixed(2)}px, ${(z * c.dy).toFixed(2)}px) rotate(${(z * c.rot).toFixed(3)}deg) scale(${(1 + z * (c.sc - 1)).toFixed(4)})`;

/* ---------- key light do end card: cone de luz de cima sobre a moto ---------- */
const KeyLight: React.FC<{F: number}> = ({F}) => {
  const p = prog(F, s(31), s(31) + 40, EASE.soft);
  if (p <= 0) return null;
  return (
    <AbsoluteFill style={{pointerEvents: 'none', opacity: 0.25 * p, mixBlendMode: 'screen'}}>
      <div style={{position: 'absolute', inset: 0, filter: 'blur(28px)'}}>
        <div style={{position: 'absolute', left: 0, top: -60, width: 1080, height: CONTATO + 120, clipPath: 'polygon(43% 0, 57% 0, 88% 100%, 12% 100%)', background: 'linear-gradient(180deg, rgba(255,255,255,1) 0%, rgba(255,255,255,0.55) 55%, rgba(255,255,255,0.1) 100%)'}} />
      </div>
      <div style={{position: 'absolute', left: 540 - 400, top: CONTATO - 70, width: 800, height: 140, borderRadius: '50%', background: 'radial-gradient(closest-side, rgba(255,255,255,0.9), rgba(255,255,255,0))'}} />
    </AbsoluteFill>
  );
};

export const SorteioV2: React.FC = () => {
  const F = useCurrentFrame();
  const tema = temaEm(F / 60);
  const cam = cameraBase(F);
  const flashIn = (a: number) => clamp01(1 - Math.abs(F - s(a)) / 7);
  const flash = Math.max(flashIn(T.super), flashIn(T.um) * 0.6, flashIn(5.82) * 0.5) * 0.55;
  return (
    <AbsoluteFill style={{background: '#000A24', overflow: 'hidden'}}>
      {/* z 0.4: estúdio (6% de sobra para a paralaxe não mostrar borda) e luz de palco */}
      <AbsoluteFill style={{transform: cameraPlano(cam, 0.4)}}>
        <AbsoluteFill style={{transform: 'scale(1.06)', transformOrigin: `540px ${HORIZONTE}px`}}>
          <Fundo F={F} />
        </AbsoluteFill>
        <Feixes f={F} a={s(T.celebrar)} out={s(27.7)} />
      </AbsoluteFill>
      {tema !== 'branco' && (
        <AbsoluteFill style={{transform: cameraPlano(cam, 0.55)}}>
          <Poeira f={F} />
        </AbsoluteFill>
      )}
      {/* z 0.7: apoio, números gigantes e palavras atrás da moto */}
      <AbsoluteFill style={{transform: cameraPlano(cam, 0.7)}}>
        <Apoio F={F} />
        <Gigantes F={F} />
        <FitasParticipe F={F} />
        <Textos F={F} lista={ATRAS} />
      </AbsoluteFill>
      {/* z 1: herói */}
      <AbsoluteFill style={{transform: cameraPlano(cam, 1)}}>
        <KeyLight F={F} />
        <Heroi F={F} />
      </AbsoluteFill>
      {/* z 1.15: o que fica na frente da moto */}
      <AbsoluteFill style={{transform: cameraPlano(cam, 1.15)}}>
        <Frente F={F} />
        <Textos F={F} lista={PALAVRAS} />
        <Impactos F={F} />
        <Flares F={F} />
      </AbsoluteFill>
      {/* marca fora da câmera */}
      <Assinaturas F={F} />
      {flash > 0 && <AbsoluteFill style={{background: '#FFFFFF', opacity: flash}} />}
      <AbsoluteFill style={{pointerEvents: 'none', background: 'radial-gradient(ellipse 80% 64% at 50% 50%, rgba(0,6,24,0) 58%, rgba(0,6,24,0.42) 100%)', opacity: tema === 'branco' ? 0.35 : 1}} />
      <Grain f={F} />
      <Audio src={staticFile('audio/narracao-sorteio.mp3')} />
    </AbsoluteFill>
  );
};
