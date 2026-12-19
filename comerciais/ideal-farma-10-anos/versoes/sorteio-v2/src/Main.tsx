import React from 'react';
import {AbsoluteFill, Audio, Img, staticFile, useCurrentFrame} from 'remotion';
import {TYPE} from '../config';
import {EASE, clamp01, lerp, prog, settle} from '../lib/motion';
import {f, T} from '../sorteio/cues';
import {ALT, Car, CONTATO, Estudio, Feixes, Gigante, Grain, Moto, Palavra, Poeira, Tema, TEMAS, Vista} from './kit';

/* ======================================================================
 * IDEAL FARMA 10 ANOS — peça 2 "Sorteio 30/12" · v2
 * Linguagem das referências (Zuno / Nomad): a moto é o herói o tempo todo,
 * muda de ângulo a cada batida (chicote com motion blur), números gigantes
 * atrás dela, uma ideia por vez em cima/embaixo, viradas de cor no corte.
 * Nada de objeto improvisado: só recortes reais da moto, logo, tipografia e luz.
 * ==================================================================== */

const s = (x: number) => f(x);

/* ---------- cor do estúdio (viradas no corte) ---------- */
const TEMA_SEG: {a: number; t: Tema}[] = [
  {a: 0, t: 'navy'},
  {a: T.facil, t: 'branco'},
  {a: T.super, t: 'navy'},
  {a: T.participe, t: 'vermelho'},
  {a: T.prepare, t: 'navy'},
];
const temaEm = (sec: number): Tema => {
  let t: Tema = 'navy';
  TEMA_SEG.forEach((g) => {
    if (sec >= g.a) t = g.t;
  });
  return t;
};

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
  } else if (pl.tipo === 'mergulho') {
    const e = prog(F, A, A + 16, EASE.out);
    esc *= lerp(1.5, 1, e);
    dof = (1 - e) * 16;
  } else if (pl.tipo === 'flash') {
    esc *= lerp(1.14, 1, prog(F, A, A + 20, EASE.out));
    luz = lerp(-0.2, 1.2, prog(F, A + 4, A + 50, EASE.inOut));
    brilho = lerp(1.6, 1, prog(F, A, A + 14));
  } else if (pl.tipo === 'corrida') {
    // aparece no centro, arranca para a esquerda, some; volta da direita e freia
    const arranca = prog(F, s(8.82), s(9.3), EASE.in);
    const volta = prog(F, s(T.moto) - 6, s(T.moto) + 26, EASE.snap);
    if (F < s(T.moto) - 6) {
      cx += -1500 * arranca;
      bx = arranca * 70 + (1 - ent) * 40;
      cx += (1 - ent) * 200 * dir;
      if (arranca >= 1) op = 0;
    } else {
      cx += 1400 * (1 - volta);
      bx = (1 - volta) * 70;
      const t0 = s(T.moto) + 18;
      const frei = F > t0 ? Math.exp(-(F - t0) / 12) * Math.sin((F - t0) / 5) : 0;
      rot += -2.2 * frei;
    }
  } else {
    bx = (1 - ent) * 46;
    cx += (1 - ent) * 230 * dir;
    escX = lerp(0.9, 1, ent);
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
    }
  }

  // momento do logo: herói recua em profundidade
  const logoM = prog(F, s(T.idealF) - 4, s(T.idealF) + 10) * (1 - prog(F, s(23.4), s(23.62)));
  dof += logoM * 10;
  brilho *= lerp(1, 0.55, logoM);

  // luz extra no presentão
  if (F > s(T.presentao) + 30 && F < s(34.6)) luz = lerp(-0.2, 1.2, prog(F, s(33.2), s(34.4), EASE.inOut));

  return <Moto vista={pl.v} cx={cx} h={h} tema={tema} bx={bx} esc={esc} escX={escX} rot={rot} brilho={brilho} luzFaixa={luz} dof={dof} op={op} />;
};

/* ---------- estúdio com virada de cor ---------- */
const Fundo: React.FC<{F: number}> = ({F}) => {
  let k = 0;
  TEMA_SEG.forEach((g, j) => {
    if (F >= s(g.a) - 5) k = j;
  });
  const atual = TEMA_SEG[k];
  const ant = k > 0 ? TEMA_SEG[k - 1] : atual;
  const p = prog(F, s(atual.a) - 5, s(atual.a) + 7, EASE.inOut);
  const luzIn = prog(F, 0, s(0.9), EASE.soft);
  // cortina diagonal da direita para a esquerda, com borda luminosa
  const x = lerp(1400, -500, p);
  return (
    <AbsoluteFill>
      <Estudio tema={ant.t} f={F} luz={k === 0 ? luzIn : 1} />
      {p > 0 && k > 0 && (
        <>
          <AbsoluteFill style={{clipPath: `polygon(${x}px 0, 1080px 0, 1080px 1920px, ${x - 420}px 1920px)`}}>
            <Estudio tema={atual.t} f={F} />
          </AbsoluteFill>
          {p < 1 && <div style={{position: 'absolute', left: x - 210 - 40, top: -100, width: 80, height: 2200, transform: 'skewX(-12.3deg)', background: 'linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,0.7), rgba(255,255,255,0))', filter: 'blur(10px)'}} />}
        </>
      )}
    </AbsoluteFill>
  );
};

/* ---------- textos ---------- */
const KY = 188; // kicker
const TY = 250; // palavra de cima
const BY = 1425; // palavra de baixo

type W = {txt: string; a: number; out: number; y: number; max?: number; fs?: number; label?: boolean; acento?: string; cor?: string; dir?: 1 | -1};
const PALAVRAS: W[] = [
  {txt: 'TÁ CHEGANDO', a: 0.05, out: 1.42, y: TY, max: 168},
  {txt: 'A HORA!', a: 0.74, out: 1.42, y: BY, max: 230, dir: -1},
  {txt: 'NO DIA', a: 1.5, out: 3.0, y: KY, label: true, max: 46},
  {txt: 'DE DEZEMBRO', a: T.dezembro - 0.02, out: 3.05, y: BY, max: 180, dir: -1},
  {txt: 'ANOS DE HISTÓRIA', a: T.anos - 0.02, out: 5.74, y: BY, max: 150},
  {txt: 'QUEM PODE GANHAR', a: T.quem - 0.02, out: 8.3, y: KY, label: true, max: 44},
  {txt: 'O PRESENTE', a: T.presente - 0.06, out: 8.3, y: TY, max: 190},
  {txt: 'É VOCÊ!', a: T.voce - 0.02, out: 8.32, y: BY - 20, max: 260, acento: '!', dir: -1},
  {txt: 'JÁ IMAGINOU COMEÇAR', a: T.ja, out: 12.3, y: KY, label: true, max: 42},
  {txt: 'DE MOTO ELÉTRICA', a: T.moto, out: 11.38, y: BY, max: 150},
  {txt: 'NOVINHA?', a: T.novinha - 0.02, out: 12.32, y: BY - 10, max: 240, dir: -1},
  {txt: 'É MUITO FÁCIL', a: T.facil + 0.04, out: 13.98, y: TY, max: 160},
  {txt: 'PARTICIPAR.', a: T.participar - 0.02, out: 14.0, y: BY - 10, max: 230, acento: '.', dir: -1},
  {txt: 'A CADA', a: T.cada, out: 16.38, y: KY, label: true, max: 46},
  {txt: 'EM COMPRAS', a: T.compras - 0.02, out: 16.38, y: BY, max: 190},
  {txt: 'VOCÊ GANHA', a: T.cupom - 0.3, out: 16.78, y: KY, label: true, max: 46},
  {txt: 'CUPOM', a: T.cupom, out: 17.9, y: BY - 10, max: 250, dir: -1},
  {txt: 'PARA CONCORRER A ESSA', a: T.concorrer, out: 17.9, y: KY, label: true, max: 40},
  {txt: 'SUPER', a: T.super - 0.02, out: 19.1, y: TY - 10, max: 210},
  {txt: 'PREMIAÇÃO!', a: 18.22, out: 19.1, y: BY - 10, max: 230, acento: '!', dir: -1},
  {txt: 'ANOTE NA AGENDA:', a: T.anote, out: 21.38, y: KY, label: true, max: 46},
  {txt: 'VENHA FAZER', a: T.venha, out: 22.74, y: TY, max: 175},
  {txt: 'SUAS COMPRAS', a: 21.86, out: 22.74, y: BY, max: 175, dir: -1},
  {txt: 'NA IDEAL FARMA', a: T.idealF, out: 23.58, y: BY + 30, label: true, max: 50},
  {txt: 'PREPARE-SE PARA', a: T.prepare, out: 25.66, y: TY, max: 140},
  {txt: 'CELEBRAR', a: T.celebrar - 0.04, out: 25.66, y: BY - 10, max: 240, dir: -1},
  {txt: 'ESSE MOMENTO ESPECIAL', a: T.momento, out: 27.74, y: TY, max: 110},
  {txt: 'COM A GENTE!', a: T.gente - 0.04, out: 27.74, y: BY - 10, max: 200, acento: '!', dir: -1},
  {txt: 'ANOS DE HISTÓRIA', a: 28.14, out: 29.2, y: BY, max: 150},
  {txt: 'MUITOS MOTIVOS', a: T.motivos - 0.02, out: 30.24, y: BY, max: 170, dir: -1},
  {txt: 'PARA COMEMORAR', a: T.comemorar - 0.02, out: 31.0, y: BY, max: 170},
  {txt: 'UM PRESENTÃO', a: T.um, out: 99, y: 330, max: 160},
  {txt: 'ESPERANDO POR VOCÊ!', a: T.esperando - 0.04, out: 99, y: 520, max: 80, cor: '#9FD0F2'},
];
/** Palavra que fica ATRÁS da moto (camadas, estilo Nomad). */
const ATRAS: W[] = [{txt: 'PARTICIPE.', a: T.participe - 0.02, out: 24.55, y: 1250, max: 260, acento: '.', cor: '#FFFFFF'}];

const Textos: React.FC<{F: number; lista: W[]}> = ({F, lista}) => (
  <>
    {lista.map((w, i) => {
      const tema = temaEm(w.a + 0.06);
      const t = TEMAS[tema];
      return (
        <Palavra
          key={i}
          f={F}
          a={s(w.a)}
          out={s(w.out)}
          txt={w.txt}
          y={w.y}
          max={w.max}
          fs={w.fs}
          label={w.label}
          cor={w.cor ?? (w.label ? t.kicker : t.texto)}
          rgb={t.rgb}
          dir={w.dir}
          acento={w.acento}
          acentoCor={tema === 'vermelho' ? '#FFFFFF' : '#FF2E33'}
        />
      );
    })}
  </>
);

/* ---------- números gigantes atrás do herói ---------- */
const d = (x: string): Car => ({c: [x]});
const Gigantes: React.FC<{F: number}> = ({F}) => {
  const cresce = prog(F, s(3.25), s(3.75), EASE.inOut);
  return (
    <>
      {/* 30/12 → 30 → 10 */}
      <div style={{position: 'absolute', inset: 0, transform: `scale(${lerp(1, 1.42, cresce)})`, transformOrigin: '540px 540px'}}>
        <Gigante
          f={F}
          a={s(T.trinta) - 8}
          out={s(5.74)}
          y={290}
          fs={420}
          tema="navy"
          chars={[{c: ['3', '1'], rolls: [s(T.dez) - 6]}, d('0'), {c: ['/'], sai: s(3.1)}, {c: ['1'], sai: s(3.14)}, {c: ['2'], sai: s(3.18)}]}
        />
      </div>
      {/* 2026 → 2027 */}
      <Gigante f={F} a={s(T.ano) - 8} out={s(12.33)} y={300} fs={440} tema="navy" chars={[d('2'), d('0'), d('2'), {c: ['6', '7'], rolls: [s(T.sete) - 6], acento: true}]} />
      {/* R$50 → 1 */}
      <Gigante f={F} a={s(T.cinquenta) - 6} out={s(T.cupom) - 6} y={300} fs={420} tema="branco" chars={[d('R'), d('$'), d('5'), d('0')]} />
      <Gigante f={F} a={s(T.cupom) - 2} out={s(17.9)} y={180} fs={640} tema="branco" chars={[{c: ['1'], acento: true}]} />
      {/* 30/12 (agenda) */}
      <Gigante f={F} a={s(T.trintaDoze) - 8} out={s(21.38)} y={300} fs={400} tema="navy" solido chars={[d('3'), d('0'), {c: ['/'], acento: true}, d('1'), d('2')]} />
      {/* 10 */}
      <Gigante f={F} a={s(T.dezAnos) - 4} out={s(30.98)} y={175} fs={620} tema="navy" chars={[d('1'), d('0')]} />
    </>
  );
};

/* ---------- logo ---------- */
const Logo: React.FC<{F: number; a: number; out?: number; x: number; y: number; size: number}> = ({F, a, out, x, y, size}) => {
  const p = F < a ? 0 : settle(F, a, 170);
  const o = out === undefined ? 0 : prog(F, out, out + 10, EASE.in);
  if (p <= 0.001 || o >= 1) return null;
  const sep = (1 - p) * 16;
  return (
    <div style={{position: 'absolute', left: x - size / 2, top: y, width: size, height: size, transform: `scale(${lerp(0.7, 1, p) * lerp(1, 1.15, o)})`, opacity: Math.min(1, p * 1.5) * (1 - o), filter: `blur(${o * 8}px)`}}>
      {sep > 0.5 && <Img src={staticFile('brand/logo-ideal-farma.png')} style={{position: 'absolute', width: size, height: size, transform: `translateX(${sep}px)`, opacity: 0.5, filter: 'hue-rotate(-40deg) saturate(3)', mixBlendMode: 'screen'}} />}
      <Img src={staticFile('brand/logo-ideal-farma.png')} style={{position: 'absolute', width: size, height: size, filter: 'drop-shadow(0 22px 34px rgba(0,6,24,0.55))'}} />
    </div>
  );
};

/* ---------- rodapé da assinatura ---------- */
const Rodape: React.FC<{F: number}> = ({F}) => {
  const p = prog(F, s(32.2), s(32.75), EASE.snap);
  if (p <= 0) return null;
  return (
    <div style={{position: 'absolute', left: 70, right: 70, top: 1445 + (1 - p) * 40, height: 150, opacity: p, display: 'flex', alignItems: 'center', borderTop: '2px solid rgba(140,196,236,0.35)'}}>
      <div style={{width: 340, textAlign: 'left', ...TYPE.display, fontSize: 128, color: '#FFFFFF', lineHeight: 1, letterSpacing: -2}}>
        30<span style={{color: '#FF2E33'}}>/</span>12
      </div>
      <div style={{flex: 1, ...TYPE.text, fontWeight: 700, fontSize: 36, lineHeight: '46px', color: '#CFE6F7'}}>
        A cada <span style={{color: '#FFFFFF', fontWeight: 900}}>R$ 50,00</span> em compras,
        <br />
        <span style={{color: '#FFFFFF', fontWeight: 900}}>1 cupom</span> para concorrer.
      </div>
    </div>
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
  const sc = 1 + 0.012 * Math.sin(F / 80) + tranco * 0.018;
  const r = 0.25 * Math.sin(F / 110);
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
        <Gigantes F={F} />
        <Feixes f={F} a={s(T.celebrar)} out={s(27.7)} />
        <Textos F={F} lista={ATRAS} />
        <Heroi F={F} />
      </AbsoluteFill>
      <Textos F={F} lista={PALAVRAS} />
      <Logo F={F} a={s(T.ideal)} out={s(5.72)} x={540} y={150} size={190} />
      <Logo F={F} a={s(T.idealF) - 2} out={s(23.56)} x={540} y={640} size={400} />
      <Logo F={F} a={s(T.um) - 4} x={540} y={120} size={180} />
      <Rodape F={F} />
      {flash > 0 && <AbsoluteFill style={{background: '#FFFFFF', opacity: flash}} />}
      <AbsoluteFill style={{pointerEvents: 'none', background: 'radial-gradient(ellipse 80% 64% at 50% 50%, rgba(0,6,24,0) 58%, rgba(0,6,24,0.42) 100%)', opacity: tema === 'branco' ? 0.35 : 1}} />
      <Grain f={F} />
      <Audio src={staticFile('audio/narracao-sorteio.mp3')} />
    </AbsoluteFill>
  );
};
