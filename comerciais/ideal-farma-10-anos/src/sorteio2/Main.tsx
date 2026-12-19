import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {EASE, clamp01, lerp, prog} from '../lib/motion';
import {f, T} from '../sorteio/cues';
import {ALT, CONTATO, Estudio, Feixes, Grain, Moto, Poeira, Vista} from './kit';
import {Assinaturas} from './assinatura';
import {Apoio, FitasParticipe, Flares, Frente, Impactos} from './cenas';
import {ATRAS, Gigantes, PALAVRAS, Textos} from './textos';
import {s, TEMA_SEG, temaEm} from './tema';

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
  {a: 1.48, v: 'tq', h: 900},
  {a: 3.08, v: 'tras', h: 740},
  {a: 5.82, v: 'frente', h: 1080, tipo: 'mergulho'},
  {a: 8.38, v: 'pe', tipo: 'corrida'},
  {a: T.facil, v: 'tq'},
  {a: T.cada, v: 'tras'},
  {a: T.cupom, v: 'pd'},
  {a: T.super, v: 'frente', tipo: 'flash'},
  {a: T.anote, v: 'tq', h: 860},
  {a: T.venha, v: 'pd'},
  {a: T.participe, v: 'tq'},
  {a: T.prepare, v: 'tras'},
  {a: T.momento, v: 'frente'},
  {a: T.dezAnos, v: 'tq', h: 880},
  {a: T.um, v: 'frente', h: 860, tipo: 'flash'},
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
  const dentro = prog(F, A, fim, EASE.soft);
  esc *= 1 + 0.045 * dentro;
  cx += dir * lerp(-14, 14, dentro);
  rot += dir * 0.4 * Math.sin(dentro * Math.PI);

  // entrada
  const ent = prog(F, A, A + 11, EASE.snap);
  if (pl.tipo === 'revela') {
    brilho = lerp(0.12, 1, prog(F, 0, s(0.8), EASE.soft));
    luz = lerp(-0.2, 1.2, prog(F, s(0.2), s(1.3), EASE.inOut));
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
    const arranca = prog(F, s(8.82), s(9.3), EASE.in);
    const volta = prog(F, s(T.moto) - 6, s(T.moto) + 26, EASE.snap);
    if (F < s(T.moto) - 6) {
      cx += -1500 * arranca;
      bx = arranca * 70 + (1 - ent) * 40;
      rastro = -arranca * 180;
      cx += (1 - ent) * 200 * dir;
      if (arranca >= 1) op = 0;
    } else {
      cx += 1400 * (1 - volta);
      bx = (1 - volta) * 70;
      rastro = -(1 - volta) * 200;
      const t0 = s(T.moto) + 18;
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
  dof += logoM * 10;
  brilho *= lerp(1, 0.55, logoM);

  // luz extra no presentão
  if (F > s(T.presentao) + 30 && F < s(34.6)) luz = lerp(-0.2, 1.2, prog(F, s(33.2), s(34.4), EASE.inOut));
  // reflexos nos momentos de brilho
  [s(T.dez), s(T.dez) + 10, s(T.presente), s(T.novinha) + 4, s(T.novinha) + 14, s(T.celebrar) + 6, s(T.celebrar) + 14, s(T.gente), s(33.5), s(33.7)].forEach((a) => {
    if (a >= A && a < fim) estrelas.push(a);
  });

  return <Moto vista={pl.v} cx={cx} h={h} tema={tema} bx={bx} esc={esc} escX={escX} rot={rot} brilho={brilho} luzFaixa={luz} dof={dof} op={op} rastro={rastro} f={F} estrelas={estrelas} />;
};

/* ---------- estúdio com virada de cor (cada virada com uma transição) ---------- */
const Fundo: React.FC<{F: number}> = ({F}) => {
  let k = 0;
  TEMA_SEG.forEach((g, j) => {
    if (F >= s(g.a) - 5) k = j;
  });
  const atual = TEMA_SEG[k];
  const ant = k > 0 ? TEMA_SEG[k - 1] : atual;
  const p = prog(F, s(atual.a) - 5, s(atual.a) + 9, EASE.inOut);
  const luzIn = prog(F, 0, s(0.9), EASE.soft);
  if (k === 0) return <Estudio tema="navy" f={F} luz={luzIn} />;
  if (p >= 1) return <Estudio tema={atual.t} f={F} />;
  const novo = <Estudio tema={atual.t} f={F} />;
  let camada: React.ReactNode = null;
  if (atual.tr === 'faixas') {
    // duas faixas de cor da marca puxam o novo estúdio
    const e = (t: number) => lerp(1500, -620, clamp01(t));
    const e0 = e(p * 1.3);
    const e1 = e(p * 1.3 - 0.15);
    const e2 = e(p * 1.3 - 0.3);
    const poly = (x: number) => `polygon(${x}px 0, 1600px 0, 1600px 1920px, ${x - 420}px 1920px)`;
    camada = (
      <>
        <AbsoluteFill style={{clipPath: poly(e0), background: '#0080C0'}} />
        <AbsoluteFill style={{clipPath: poly(e1), background: '#DE1011'}} />
        <AbsoluteFill style={{clipPath: poly(e2)}}>{novo}</AbsoluteFill>
      </>
    );
  } else if (atual.tr === 'iris') {
    const r = lerp(0, 1350, p);
    camada = (
      <>
        <AbsoluteFill style={{clipPath: `circle(${r}px at 540px 860px)`}}>{novo}</AbsoluteFill>
        <div style={{position: 'absolute', left: 540 - r, top: 860 - r, width: r * 2, height: r * 2, borderRadius: '50%', border: '6px solid rgba(160,215,255,0.9)', boxShadow: '0 0 40px rgba(120,190,255,0.9), inset 0 0 40px rgba(120,190,255,0.6)'}} />
      </>
    );
  } else if (atual.tr === 'fatias') {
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

/* ---------- câmera global ---------- */
const camera = (F: number) => {
  // pequeno solavanco a cada corte de plano
  let tranco = 0;
  PLANOS.forEach((p) => {
    const A = s(p.a);
    if (F >= A && F < A + 14) tranco = Math.max(tranco, 1 - (F - A) / 14);
  });
  // soco de câmera quando uma palavra "slam" bate
  let soco = 0;
  PALAVRAS.concat(ATRAS).forEach((w) => {
    if (w.m !== 'slam') return;
    const A = s(w.a) + 9;
    if (F >= A && F < A + 18) soco = Math.max(soco, Math.exp(-(F - A) / 5));
  });
  // inclinação holandesa na corrida
  const holandes = prog(F, s(8.8), s(9.3), EASE.inOut) * (1 - prog(F, s(T.moto) + 10, s(T.moto) + 50, EASE.inOut));
  const sc = 1 + 0.012 * Math.sin(F / 80) + tranco * 0.018 + soco * 0.035;
  const r = 0.25 * Math.sin(F / 110) - holandes * 2.2;
  return `scale(${sc}) rotate(${r}deg)`;
};

export const SorteioV2: React.FC = () => {
  const F = useCurrentFrame();
  const tema = temaEm(F / 60);
  const flashIn = (a: number) => clamp01(1 - Math.abs(F - s(a)) / 7);
  const flash = Math.max(flashIn(T.super), flashIn(T.um) * 0.6, flashIn(5.82) * 0.5) * 0.55;
  return (
    <AbsoluteFill style={{background: '#000A24', overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: camera(F)}}>
        <Fundo F={F} />
        {tema !== 'branco' && <Poeira f={F} />}
        <Apoio F={F} />
        <Gigantes F={F} />
        <Feixes f={F} a={s(T.celebrar)} out={s(27.7)} />
        <FitasParticipe F={F} />
        <Textos F={F} lista={ATRAS} />
        <Heroi F={F} />
        <Frente F={F} />
      </AbsoluteFill>
      <Textos F={F} lista={PALAVRAS} />
      <Impactos F={F} />
      <Assinaturas F={F} />
      <Flares F={F} />
      {flash > 0 && <AbsoluteFill style={{background: '#FFFFFF', opacity: flash}} />}
      <AbsoluteFill style={{pointerEvents: 'none', background: 'radial-gradient(ellipse 80% 64% at 50% 50%, rgba(0,6,24,0) 58%, rgba(0,6,24,0.42) 100%)', opacity: tema === 'branco' ? 0.35 : 1}} />
      <Grain f={F} />
      <Audio src={staticFile('audio/narracao-sorteio.mp3')} />
    </AbsoluteFill>
  );
};
