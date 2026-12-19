import React from 'react';
import {AbsoluteFill, Audio, Img, staticFile, useCurrentFrame} from 'remotion';
import {TYPE} from '../config';
import {EASE, clamp01, lerp, prog, settle} from '../lib/motion';
import {f, T} from '../sorteio/cues';
import {ALT, Car, CONTATO, Estudio, Feixes, Gigante, Grain, Modo, Moto, Palavra, Poeira, Tema, TEMAS, Vista} from './kit';
import {AnelHUD, Faiscas, Fitas, Flare, Fogos, Grade, Letreiro, Marcador, Onda, Raios, Selo, Velocidade} from './extras';

/* ======================================================================
 * IDEAL FARMA 10 ANOS — peça 2 "Sorteio 30/12" · v2
 * Linguagem das referências (Zuno / Nomad): a moto é o herói o tempo todo,
 * muda de ângulo a cada batida (chicote com motion blur), números gigantes
 * atrás dela, uma ideia por vez em cima/embaixo, viradas de cor no corte.
 * Nada de objeto improvisado: só recortes reais da moto, logo, tipografia e luz.
 * ==================================================================== */

const s = (x: number) => f(x);

/* ---------- cor do estúdio (viradas no corte) ---------- */
type Trans = 'cortina' | 'faixas' | 'iris' | 'fatias';
const TEMA_SEG: {a: number; t: Tema; tr?: Trans}[] = [
  {a: 0, t: 'navy'},
  {a: T.facil, t: 'branco', tr: 'faixas'},
  {a: T.super, t: 'navy', tr: 'iris'},
  {a: T.participe, t: 'vermelho', tr: 'fatias'},
  {a: T.prepare, t: 'navy', tr: 'cortina'},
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

/* ---------- textos ---------- */
const KY = 188; // kicker
const TY = 250; // palavra de cima
const BY = 1425; // palavra de baixo

type W = {txt: string; a: number; out: number; y: number; max?: number; fs?: number; label?: boolean; acento?: string; cor?: string; dir?: 1 | -1; m?: Modo; eco?: number};
const PALAVRAS: W[] = [
  {m: 'letras', txt: 'TÁ CHEGANDO', a: 0.05, out: 1.42, y: TY, max: 168},
  {m: 'slam', eco: 2, txt: 'A HORA!', a: 0.74, out: 1.42, y: BY, max: 230, dir: -1},
  {txt: 'NO DIA', a: 1.5, out: 3.0, y: KY, label: true, max: 46},
  {m: 'mascara', txt: 'DE DEZEMBRO', a: T.dezembro - 0.02, out: 3.05, y: BY, max: 180, dir: -1},
  {m: 'letras', txt: 'ANOS DE HISTÓRIA', a: T.anos - 0.02, out: 5.74, y: BY, max: 150},
  {txt: 'QUEM PODE GANHAR', a: T.quem - 0.02, out: 8.3, y: KY, label: true, max: 44},
  {m: 'mascara', txt: 'O PRESENTE', a: T.presente - 0.06, out: 8.3, y: TY, max: 190},
  {m: 'slam', eco: 2, txt: 'É VOCÊ!', a: T.voce - 0.02, out: 8.32, y: BY - 20, max: 260, acento: '!', dir: -1},
  {txt: 'JÁ IMAGINOU COMEÇAR', a: T.ja, out: 12.3, y: KY, label: true, max: 42},
  {txt: 'DE MOTO ELÉTRICA', a: T.moto, out: 11.38, y: BY, max: 150},
  {m: 'slam', txt: 'NOVINHA?', a: T.novinha - 0.02, out: 12.32, y: BY - 10, max: 240, dir: -1},
  {m: 'letras', txt: 'É MUITO FÁCIL', a: T.facil + 0.04, out: 13.98, y: TY, max: 160},
  {m: 'mascara', txt: 'PARTICIPAR.', a: T.participar - 0.02, out: 14.0, y: BY - 10, max: 230, acento: '.', dir: -1},
  {txt: 'A CADA', a: T.cada, out: 16.38, y: KY, label: true, max: 46},
  {m: 'mascara', txt: 'EM COMPRAS', a: T.compras - 0.02, out: 16.38, y: BY, max: 190},
  {txt: 'VOCÊ GANHA', a: T.cupom - 0.3, out: 16.78, y: KY, label: true, max: 46},
  {m: 'slam', eco: 2, txt: 'CUPOM', a: T.cupom, out: 17.9, y: BY - 10, max: 250, dir: -1},
  {txt: 'PARA CONCORRER A ESSA', a: T.concorrer, out: 17.9, y: KY, label: true, max: 40},
  {m: 'slam', eco: 2, txt: 'SUPER', a: T.super - 0.02, out: 19.1, y: TY - 10, max: 210},
  {m: 'mascara', txt: 'PREMIAÇÃO!', a: 18.22, out: 19.1, y: BY - 10, max: 230, acento: '!', dir: -1},
  {txt: 'ANOTE NA AGENDA:', a: T.anote, out: 21.38, y: KY, label: true, max: 46},
  {m: 'letras', txt: 'VENHA FAZER', a: T.venha, out: 22.74, y: TY, max: 175},
  {m: 'mascara', txt: 'SUAS COMPRAS', a: 21.86, out: 22.74, y: BY, max: 175, dir: -1},
  {txt: 'NA IDEAL FARMA', a: T.idealF, out: 23.58, y: BY + 30, label: true, max: 50},
  {m: 'letras', txt: 'PREPARE-SE PARA', a: T.prepare, out: 25.66, y: TY, max: 140},
  {m: 'slam', eco: 2, txt: 'CELEBRAR', a: T.celebrar - 0.04, out: 25.66, y: BY - 10, max: 240, dir: -1},
  {m: 'mascara', txt: 'ESSE MOMENTO ESPECIAL', a: T.momento, out: 27.74, y: TY, max: 110},
  {m: 'slam', txt: 'COM A GENTE!', a: T.gente - 0.04, out: 27.74, y: BY - 10, max: 200, acento: '!', dir: -1},
  {m: 'letras', txt: 'ANOS DE HISTÓRIA', a: 28.14, out: 29.2, y: BY, max: 150},
  {m: 'mascara', txt: 'MUITOS MOTIVOS', a: T.motivos - 0.02, out: 30.24, y: BY, max: 170, dir: -1},
  {m: 'slam', txt: 'PARA COMEMORAR', a: T.comemorar - 0.02, out: 31.0, y: BY, max: 170},
  {m: 'slam', txt: 'UM PRESENTÃO', a: T.um, out: 99, y: 330, max: 160},
  {m: 'letras', txt: 'ESPERANDO POR VOCÊ!', a: T.esperando - 0.04, out: 99, y: 520, max: 80, cor: '#9FD0F2'},
];
/** Palavra que fica ATRÁS da moto (camadas, estilo Nomad). */
const ATRAS: W[] = [{m: 'slam', txt: 'PARTICIPE.', a: T.participe - 0.02, out: 24.55, y: 1250, max: 260, acento: '.', cor: '#FFFFFF'}];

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
          modo={w.m}
          eco={w.eco}
          barra={tema === 'vermelho' ? '#002060' : '#DE1011'}
        />
      );
    })}
  </>
);

/* ---------- números gigantes atrás do herói ---------- */
const d = (x: string): Car => ({c: [x]});
const Gigantes: React.FC<{F: number}> = ({F}) => {
  const cresce = prog(F, s(3.25), s(3.75), EASE.inOut);
  // câmera atravessa o "0" do 10 na virada para "quem pode ganhar"
  const atravessa = prog(F, s(5.5), s(5.84), EASE.in);
  return (
    <>
      {/* 30/12 → 30 → 10 */}
      <div style={{position: 'absolute', inset: 0, transform: `scale(${lerp(1, 18, atravessa)})`, transformOrigin: `${ZERO.x}px ${ZERO.y}px`}}>
      <div style={{position: 'absolute', inset: 0, transform: `scale(${lerp(1, 1.42, cresce)})`, transformOrigin: '540px 540px'}}>
        <Gigante
          f={F}
          a={s(T.trinta) - 8}
          out={s(5.8)}
          y={290}
          fs={420}
          tema="navy"
          chars={[{c: ['3', '1'], rolls: [s(T.dez) - 6]}, d('0'), {c: ['/'], sai: s(3.1)}, {c: ['1'], sai: s(3.14)}, {c: ['2'], sai: s(3.18)}]}
        />
      </div>
      </div>
      {/* 2026 → 2027 */}
      <Gigante f={F} a={s(T.ano) - 8} out={s(12.33)} y={300} fs={440} tema="navy" chars={[d('2'), d('0'), d('2'), {c: ['6', '7'], rolls: [s(T.sete) - 6], acento: true}]} />
      {/* R$50 → 1 */}
      <Gigante f={F} a={s(T.cinquenta) - 10} out={s(T.cupom) - 6} y={300} fs={420} tema="branco" chars={[d('R'), d('$'), {c: ['0', '1', '2', '3', '4', '5'], corre: [s(T.cinquenta) - 4, s(T.cinquenta) + 34]}, d('0')]} />
      <Gigante f={F} a={s(T.cupom) - 2} out={s(17.9)} y={180} fs={640} tema="branco" chars={[{c: ['1'], acento: true}]} />
      {/* 30/12 (agenda) */}
      <Gigante f={F} a={s(T.trintaDoze) - 8} out={s(21.38)} y={300} fs={400} tema="navy" solido chars={[d('3'), d('0'), {c: ['/'], acento: true}, d('1'), d('2')]} />
      {/* 10 */}
      <Gigante f={F} a={s(T.dezAnos) - 4} out={s(30.98)} y={175} fs={620} tema="navy" chars={[d('1'), d('0')]} />
    </>
  );
};

/** Centro do "0" do 10 (medido no still) — ponto por onde a câmera atravessa. */
const ZERO = {x: 664, y: 490};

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

/* ---------- elementos de apoio atrás do herói (um por batida) ---------- */
const Apoio: React.FC<{F: number}> = ({F}) => (
  <>
    {/* "tá chegando a hora": anel de relógio com marcas acendendo */}
    <AnelHUD f={F} a={2} out={s(1.42)} cx={540} cy={860} r={400} cor="#8CC4EC" acento="#FF2E33" varre={[s(0.1), s(1.35)]} />
    {/* "o presente é você": leque de raios */}
    <Raios f={F} a={s(T.presente) - 6} out={s(8.28)} cx={540} cy={880} cor="rgba(110,180,255,0.55)" />
    {/* "é muito fácil": prancheta + visor */}
    <Grade f={F} a={s(T.facil)} out={s(17.9)} cor="#0B3584" caixa={{x: 250, y: 380, w: 580, h: 1000}} cantosAte={s(T.cada) - 8} />
    {/* "superpremiação": raios + fogos */}
    <Raios f={F} a={s(T.super)} out={s(19.1)} cx={540} cy={860} cor="rgba(140,200,255,0.6)" n={22} />
    {/* "venha fazer suas compras": letreiro em contorno */}
    <Letreiro f={F} a={s(T.venha)} out={s(22.72)} txt="IDEAL FARMA" y={600} fs={330} cor="rgba(140,196,236,0.34)" vel={11} />
    {/* "10 anos de história": selo girando em volta do 10 */}
    <Selo f={F} a={s(T.dezAnos) + 6} out={s(30.98)} cx={540} cy={478} r={400} txt="10 ANOS DE HISTÓRIA • MUITOS MOTIVOS PARA COMEMORAR • " cor="#8CC4EC" fs={30} />
    {/* final: raios suaves */}
    <Raios f={F} a={s(T.um)} out={s(40)} cx={540} cy={900} cor="rgba(100,170,255,0.35)" n={20} forca={0.8} />
  </>
);

/** Elementos na frente do herói (luz e linhas). */
const Frente: React.FC<{F: number}> = ({F}) => (
  <>
    {/* corrida: linhas de velocidade na saída e na volta */}
    <Velocidade f={F} a={s(8.8)} out={s(9.32)} dir={-1} />
    <Velocidade f={F} a={s(T.moto) - 8} out={s(T.moto) + 20} dir={-1} />
    {/* "elétrica": faíscas no piso e em volta da palavra */}
    <Faiscas f={F} a={s(T.moto) + 14} out={s(11.4)} zonas={[{x: 90, y: 1410, w: 900, h: 150}, {x: 230, y: 1300, w: 620, h: 90}]} />
    {/* fogos de luz */}
    <Fogos f={F} a={s(T.super) + 4} cx={250} cy={620} cores={['#FFFFFF', '#8CC4EC', '#FF2E33']} seed="s1" />
    <Fogos f={F} a={s(T.super) + 16} cx={830} cy={520} cores={['#FFFFFF', '#FF2E33', '#8CC4EC']} seed="s2" />
    <Fogos f={F} a={s(18.5)} cx={540} cy={330} cores={['#FFFFFF', '#8CC4EC']} raio={360} seed="s3" />
    <Fogos f={F} a={s(T.celebrar) + 6} cx={240} cy={560} cores={['#FFFFFF', '#8CC4EC', '#FF2E33']} seed="c1" />
    <Fogos f={F} a={s(T.celebrar) + 20} cx={850} cy={640} cores={['#FFFFFF', '#FF2E33']} seed="c2" />
    <Fogos f={F} a={s(T.gente)} cx={540} cy={420} cores={['#FFFFFF', '#8CC4EC', '#FF2E33']} raio={380} seed="c3" />
    <Fogos f={F} a={s(T.comemorar) + 4} cx={200} cy={980} cores={['#FFFFFF', '#8CC4EC']} raio={320} seed="m1" />
    <Fogos f={F} a={s(T.comemorar) + 14} cx={880} cy={940} cores={['#FFFFFF', '#FF2E33']} raio={320} seed="m2" />
  </>
);

/** Impactos sobre tudo: ondas de choque e o círculo da agenda. */
const Impactos: React.FC<{F: number}> = ({F}) => (
  <>
    <Onda f={F} a={s(T.dez) + 4} cx={ZERO.x - 80} cy={ZERO.y} cor="#8CC4EC" r={560} />
    <Onda f={F} a={s(T.voce) + 8} cx={540} cy={BY + 110} cor="#FFFFFF" r={520} />
    <Onda f={F} a={s(T.cupom) + 4} cx={540} cy={490} cor="#DE1011" r={600} />
    <Onda f={F} a={s(T.super) + 8} cx={540} cy={TY + 100} cor="#FFFFFF" r={560} />
    <Marcador f={F} a={s(T.trintaDoze) + 16} out={s(21.36)} cx={540} cy={498} rx={455} ry={215} cor="#FF2E33" />
    <Selo f={F} a={s(T.idealF)} out={s(23.5)} cx={540} cy={840} r={262} txt="IDEAL FARMA • 10 ANOS DE HISTÓRIA • " cor="#FFFFFF" fs={30} vel={0.9} />
  </>
);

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
        <Fitas
          f={F}
          a={s(T.participe) - 2}
          out={s(24.5)}
          itens={[
            {y: 860, ang: -9, txt: 'PARTICIPE • ', fundo: '#FFFFFF', cor: '#DE1011', vel: 9},
            {y: 1060, ang: 7, txt: '30/12 • IDEAL FARMA • 10 ANOS • ', fundo: '#002060', cor: '#FFFFFF', vel: -7},
          ]}
        />
        <Textos F={F} lista={ATRAS} />
        <Heroi F={F} />
        <Frente F={F} />
      </AbsoluteFill>
      <Textos F={F} lista={PALAVRAS} />
      <Impactos F={F} />
      <Logo F={F} a={s(T.ideal)} out={s(5.72)} x={540} y={150} size={190} />
      <Logo F={F} a={s(T.idealF) - 2} out={s(23.56)} x={540} y={640} size={400} />
      <Logo F={F} a={s(T.um) - 4} x={540} y={120} size={180} />
      <Rodape F={F} />
      <Flare f={F} a={s(0.15)} y={860} dur={60} />
      <Flare f={F} a={s(T.trinta) - 6} y={500} dur={36} dir={-1} />
      <Flare f={F} a={s(T.sete) - 4} y={520} dur={34} />
      <Flare f={F} a={s(T.um) - 2} y={900} dur={50} dir={-1} />
      {flash > 0 && <AbsoluteFill style={{background: '#FFFFFF', opacity: flash}} />}
      <AbsoluteFill style={{pointerEvents: 'none', background: 'radial-gradient(ellipse 80% 64% at 50% 50%, rgba(0,6,24,0) 58%, rgba(0,6,24,0.42) 100%)', opacity: tema === 'branco' ? 0.35 : 1}} />
      <Grain f={F} />
      <Audio src={staticFile('audio/narracao-sorteio.mp3')} />
    </AbsoluteFill>
  );
};
