import React from 'react';
import {AbsoluteFill, random, useCurrentFrame} from 'remotion';
import {arOf, C, DEST_FIM, DEST_INI, DEST_LEN, DESTAQUES, ESTEIRA, ESTEIRA_FUNDO, KIT, s} from './config';
import {EASE, pop, prog, tw} from './lib/motion';
import {Bola, Faiscas, Item, Logo, Neve} from './lib/pecas';

/* v3 — linguagem das referências enviadas (energético "Zuno" + cartão "Nomad"):
   produto herói no centro com reflexo e sombra, cor chapada (vermelho / preto / amarelo) que vira no corte,
   tipografia gigante 1–2 palavras por batida com entrada glitch + desfoque, texto atrás e na frente do produto,
   preço como tipografia gigante (sem etiqueta), anel HUD / raios / faíscas — um elemento por vez,
   transições: mergulho no produto + flash, chicote com desfoque. */

const TIPO: React.CSSProperties = {fontFamily: 'Montserrat', fontWeight: 900, fontStyle: 'normal', whiteSpace: 'nowrap', lineHeight: 0.9, letterSpacing: '-0.045em'};
const PRETO = '#0E0B0C';
const BG = {red: C.red, black: PRETO, yellow: C.yellow};
type Bg = keyof typeof BG;
const fit = (txt: string, max: number, larg = 990) => Math.min(max, larg / (txt.length * 0.74));

/* ---------- entrada glitch: separação RGB + desfoque + tremida ---------- */
const Glitch: React.FC<{f: number; at: number; out?: number; children: React.ReactNode; style?: React.CSSProperties; dur?: number}> = ({f, at, out, children, style, dur = 12}) => {
  if (f < at) return null;
  const o = out != null ? prog(f, out - 8, out, EASE.in) : 0;
  if (o >= 1) return null;
  const g = Math.max(1 - prog(f, at, at + dur, EASE.out), o);
  const sc = pop(f, at, {damping: 14, stiffness: 260});
  const j = g > 0.02 ? (random(`g${at}-${f}`) - 0.5) * 90 * g : 0;
  const k = 0.82 + 0.18 * sc;
  return (
    <div style={{position: 'relative', ...style, transform: `translateX(${j}px) scale(${k * (1 + o * 0.2)}, ${k * (1 - o * 0.7)})`, filter: g > 0.03 ? `blur(${g * 9}px)` : undefined, opacity: 1 - o * 0.6}}>
      {g > 0.03 ? <div style={{position: 'absolute', inset: 0, color: '#00E1FF', transform: `translateX(${-46 * g}px)`, opacity: 0.85 * g}}>{children}</div> : null}
      {g > 0.03 ? <div style={{position: 'absolute', inset: 0, color: '#FF2BD6', transform: `translateX(${46 * g}px)`, opacity: 0.85 * g}}>{children}</div> : null}
      <div style={{position: 'relative'}}>{children}</div>
    </div>
  );
};

const Palavra: React.FC<{f: number; at: number; out?: number; txt: string; size: number; cor: string; top: number}> = ({f, at, out, txt, size, cor, top}) => (
  <div style={{position: 'absolute', left: 0, right: 0, top, display: 'flex', justifyContent: 'center'}}>
    <Glitch f={f} at={at} out={out} style={{...TIPO, fontSize: size, color: cor}}>
      {txt}
    </Glitch>
  </div>
);

/* ---------- preço como tipografia gigante ---------- */
const PrecoG: React.FC<{f: number; at: number; v: string; cor: string; corRS: string; top: number; max?: number}> = ({f, at, v, cor, corRS, top, max = 380}) => {
  const [i, c] = v.split(',');
  const em = 0.42 + i.length * 0.7 + 0.8;
  const size = Math.min(max, 1000 / em);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top, display: 'flex', justifyContent: 'center'}}>
      <Glitch f={f} at={at} style={{...TIPO, color: cor, fontSize: size}}>
        <div style={{display: 'flex', alignItems: 'flex-start'}}>
          <span style={{fontSize: size * 0.24, marginTop: size * 0.1, marginRight: size * 0.05, color: corRS, letterSpacing: 0}}>R$</span>
          <span>{i}</span>
          <span style={{fontSize: size * 0.42, marginTop: size * 0.04}}>,{c}</span>
        </div>
      </Glitch>
    </div>
  );
};

/* ---------- fundo chapado + halo de estúdio atrás do produto ---------- */
const Solido: React.FC<{bg: Bg; cx?: number; cy?: number}> = ({bg, cx = 540, cy = 900}) => {
  const halo = bg === 'yellow' ? 'rgba(255,255,255,.55)' : bg === 'red' ? 'rgba(255,90,90,.35)' : 'rgba(194,14,26,.42)';
  return (
    <AbsoluteFill style={{background: BG[bg]}}>
      <div style={{position: 'absolute', left: cx - 620, top: cy - 620, width: 1240, height: 1240, borderRadius: '50%', background: `radial-gradient(circle, ${halo} 0%, rgba(0,0,0,0) 62%)`}} />
    </AbsoluteFill>
  );
};

/* ---------- elementos de apoio (um por vez) ---------- */
function arco(r: number, a0: number, a1: number) {
  const p = (a: number) => [Math.cos((a * Math.PI) / 180) * r, Math.sin((a * Math.PI) / 180) * r];
  const [x0, y0] = p(a0);
  const [x1, y1] = p(a1);
  return `M ${x0} ${y0} A ${r} ${r} 0 0 1 ${x1} ${y1}`;
}
const Hud: React.FC<{f: number; at: number; cx: number; cy: number; r: number; cor: string}> = ({f, at, cx, cy, r, cor}) => {
  if (f < at) return null;
  const p = prog(f, at, at + 26, EASE.out);
  const C1 = 2 * Math.PI * r;
  const R = r + 70;
  return (
    <svg width={R * 2} height={R * 2} viewBox={`${-R} ${-R} ${R * 2} ${R * 2}`} style={{position: 'absolute', left: cx - R, top: cy - R, transform: `scale(${0.7 + 0.3 * p})`, opacity: p}}>
      <circle r={r} fill="none" stroke={cor} strokeWidth={4} strokeDasharray={`${C1 * p} ${C1}`} transform={`rotate(${-90 + (f - at) * 0.35})`} />
      <circle r={r * 0.84} fill="none" stroke={cor} strokeOpacity={0.45} strokeWidth={2} strokeDasharray="3 16" transform={`rotate(${-(f - at) * 0.3})`} />
      <g transform={`rotate(${(f - at) * 0.9})`}>
        {[0, 120, 240].map((a) => (
          <path key={a} d={arco(r + 26, a, a + 34)} fill="none" stroke={cor} strokeWidth={10} strokeLinecap="round" />
        ))}
      </g>
      <g transform={`rotate(${-(f - at) * 0.2})`} opacity={0.6}>
        {Array.from({length: 48}, (_, k) => {
          const a = (k / 48) * Math.PI * 2;
          const l = k % 4 === 0 ? 22 : 10;
          return <line key={k} x1={Math.cos(a) * (r + 40)} y1={Math.sin(a) * (r + 40)} x2={Math.cos(a) * (r + 40 + l)} y2={Math.sin(a) * (r + 40 + l)} stroke={cor} strokeWidth={2} />;
        })}
      </g>
    </svg>
  );
};

const Raios: React.FC<{f: number; at: number; cx: number; cy: number; cor: string; op?: number}> = ({f, at, cx, cy, cor, op = 0.16}) => {
  if (f < at) return null;
  const p = prog(f, at, at + 24, EASE.out);
  const n = 16;
  return (
    <svg width={2400} height={2400} viewBox="-1200 -1200 2400 2400" style={{position: 'absolute', left: cx - 1200, top: cy - 1200, opacity: op * p, transform: `rotate(${(f - at) * 0.25}deg) scale(${0.5 + 0.5 * p})`}}>
      {Array.from({length: n}, (_, k) => {
        const a0 = (k / n) * Math.PI * 2;
        const a1 = a0 + Math.PI / n;
        return <path key={k} d={`M0 0 L ${Math.cos(a0) * 1200} ${Math.sin(a0) * 1200} L ${Math.cos(a1) * 1200} ${Math.sin(a1) * 1200} Z`} fill={cor} />;
      })}
    </svg>
  );
};

/* ---------- produto herói: cai, assenta com quique, balança; reflexo no chão ---------- */
const Heroi: React.FC<{f: number; at: number; id: string; h: number; x: number; base: number; de?: 'cima' | 'baixo'; refl?: number}> = ({f, at, id, h, x, base, de = 'cima', refl = 0.28}) => {
  if (f < at) return null;
  const p = pop(f, at, {damping: 12, stiffness: 120, mass: 1});
  const y = base + (1 - p) * (de === 'cima' ? -1400 : 1300);
  const t = f - at;
  const rz = (1 - p) * (de === 'cima' ? -26 : 14) + Math.sin(t / 42) * 1.2;
  const ry = (KIT[id] ? 0 : -12) + Math.sin(t / 55) * 7;
  return <Item id={id} h={h} x={x} y={y} rz={rz} ry={ry} sweep={tw(t, 22, 70, -0.2, 1.25)} reflexo={refl * Math.min(1, p)} sombra={Math.min(1, p)} />;
};
const Pouso: React.FC<{f: number; at: number; x: number; base: number; cor: string}> = ({f, at, x, base, cor}) => {
  const r = prog(f, at, at + 26, EASE.out);
  if (r <= 0 || r >= 1) return null;
  return <div style={{position: 'absolute', left: x - 150 - r * 380, top: base - 30 - r * 60, width: 300 + r * 760, height: 60 + r * 120, borderRadius: '50%', border: `${8 * (1 - r)}px solid ${cor}`, opacity: 1 - r}} />;
};

/* ================= CENAS ================= */
type Cena = React.FC<{f: number; t0: number}>;

/* 0–2,9 s — "NATAL." atrás do produto, "DE OFERTAS." na frente */
const Abertura: Cena = ({f}) => (
  <AbsoluteFill style={{transform: `scale(${1 + f * 0.0006})`}}>
    <Solido bg="red" cy={880} />
    <Palavra f={f} at={31} txt="NATAL." size={fit('NATAL.', 300)} cor={C.white} top={380} />
    <Heroi f={f} at={2} id="21" h={680} x={540} base={1230} />
    <Pouso f={f} at={18} x={540} base={1230} cor="rgba(255,255,255,.8)" />
    <Palavra f={f} at={62} txt="DE OFERTAS." size={fit('DE OFERTAS.', 150)} cor={C.yellow} top={1300} />
    <Faiscas f={f} f0={62} cx={540} cy={1360} n={30} forca={0.8} seed="ab" />
    {f >= 116 ? <Logo w={360} y={110} sc={pop(f, 116, {damping: 11, stiffness: 180})} gorro={prog(f, 124, 142, EASE.out)} balanco={Math.sin(f / 9) * 4 * Math.exp(-(f - 142) / 30)} /> : null}
    <Bola f={f} at={8} x={110} comp={150} r={44} cor="ouro" />
    <Bola f={f} at={14} x={205} comp={70} r={30} cor="branca" fase={1.4} />
    <Bola f={f} at={11} x={970} comp={190} r={50} cor="ouro" fase={2.1} />
    <Bola f={f} at={17} x={870} comp={90} r={32} cor="branca" fase={0.7} />
  </AbsoluteFill>
);

/* fileira de produtos que sobem de baixo, alinhados pela base */
const Linha: React.FC<{f: number; at: number; ids: string[]; base: number; hMax: number; gap0?: number}> = ({f, at, ids, base, hMax, gap0 = 40}) => {
  const soma = ids.reduce((a, id) => a + arOf(id), 0);
  // fileira apertada: produtos se sobrepõem um pouco (o do meio na frente) para não ficarem miúdos
  let gap = gap0;
  let h = Math.min(ids.length === 1 ? 600 : hMax, (980 - gap * (ids.length - 1)) / soma);
  if (h < 380 && ids.length > 1) {
    gap = -70;
    h = Math.min(hMax, (1030 - gap * (ids.length - 1)) / soma);
  }
  let x = 540 - (soma * h + gap * (ids.length - 1)) / 2;
  const pos = ids.map((id, k) => {
    const w = arOf(id) * h;
    const cx = x + w / 2;
    x += w + gap;
    return {id, k, cx};
  });
  const meio = Math.floor(ids.length / 2);
  const ordem = [...pos.filter((p) => p.k !== meio), ...pos.filter((p) => p.k === meio)];
  return (
    <>
      {ordem.map(({id, k, cx}) => (
        <Heroi key={id} f={f} at={at + k * 5} id={id} h={h} x={cx} base={base} de="baixo" refl={0.22} />
      ))}
    </>
  );
};

/* 2,9–7 s — "PERFUMES / A PARTIR DE" + 89,99 gigante */
const APartir: Cena = ({f}) => (
  <AbsoluteFill>
    <Solido bg="yellow" cy={860} />
    <Palavra f={f} at={199} txt="PERFUMES" size={fit('PERFUMES', 190)} cor={C.red} top={170} />
    <Palavra f={f} at={235} txt="A PARTIR DE" size={84} cor={PRETO} top={370} />
    <Linha f={f} at={258} ids={ESTEIRA_FUNDO} base={830} hMax={330} gap0={120} />
    <Linha f={f} at={248} ids={ESTEIRA[0].ids} base={1150} hMax={420} />
    <PrecoG f={f} at={295} v={ESTEIRA[0].preco} cor={C.red} corRS={PRETO} top={1175} />
    <Faiscas f={f} f0={295} cx={540} cy={1320} n={30} forca={0.9} seed="ap" />
  </AbsoluteFill>
);

/* faixas de preço 99,99 → 150,00 */
const TIER_T = [420, 499, 577, 656, 734, 813];
const TIER_BG: Bg[] = ['black', 'red', 'yellow', 'black', 'red'];
const tierAt = (f: number) => {
  for (let k = TIER_T.length - 2; k >= 0; k--) if (f >= TIER_T[k] - 6) return k;
  return 0;
};
const Faixa = (k: number): Cena => {
  const Comp: Cena = ({f, t0}) => {
    const bg = TIER_BG[k];
    const faixa = ESTEIRA[k + 1];
    return (
      <AbsoluteFill>
        <Solido bg={bg} cy={900} />
        {k % 2 === 0 ? (
          <Hud f={f} at={t0 + 2} cx={540} cy={900} r={330} cor={bg === 'yellow' ? C.red : 'rgba(255,255,255,.55)'} />
        ) : (
          <Raios f={f} at={t0} cx={540} cy={900} cor={C.yellow} op={0.07} />
        )}
        <Linha f={f} at={t0 - 4} ids={faixa.ids} base={1150} hMax={500} />
        <PrecoG f={f} at={t0 + 6} v={faixa.preco} cor={bg === 'yellow' ? C.red : C.yellow} corRS={bg === 'yellow' ? PRETO : C.white} top={1175} />
      </AbsoluteFill>
    );
  };
  return Comp;
};

/* frases do roteiro por cima das faixas (cor acompanha o fundo) */
const FRASES: {l1: string; a1: number; l2: string; a2: number; out: number}[] = [
  {l1: 'DIVERSAS', a1: 451, l2: 'OPÇÕES.', a2: 489, out: 518},
  {l1: 'PARA VOCÊ', a1: 518, l2: 'SURPREENDER', a2: 549, out: 590},
  {l1: 'QUEM VOCÊ', a1: 590, l2: 'AMA.', a2: 623, out: 647},
  {l1: 'PAGANDO', a1: 647, l2: 'MUITO MENOS.', a2: 676, out: 813},
];
const Frases: React.FC<{f: number}> = ({f}) => {
  const bg = TIER_BG[tierAt(f)];
  const c1 = bg === 'yellow' ? PRETO : C.white;
  const c2 = bg === 'yellow' ? C.red : C.yellow;
  return (
    <>
      {FRASES.map((fr) => (
        <React.Fragment key={fr.l1}>
          <Palavra f={f} at={fr.a1} out={fr.out} txt={fr.l1} size={fit(fr.l1, 110)} cor={c1} top={170} />
          <Palavra f={f} at={fr.a2} out={fr.out} txt={fr.l2} size={fit(fr.l2, 150)} cor={c2} top={300} />
        </React.Fragment>
      ))}
    </>
  );
};

/* 13,55–16,45 s — quebra: uma palavra por batida, cor vira a cada uma */
const QUEBRA: {w: string; at: number; bg: Bg; cor: string}[] = [
  {w: 'AGORA', at: 816, bg: 'black', cor: C.white},
  {w: 'SEGURA', at: 843, bg: 'yellow', cor: C.red},
  {w: 'ESSAS', at: 870, bg: 'red', cor: C.white},
  {w: 'OFERTAS!', at: 897, bg: 'black', cor: C.yellow},
];
const Quebra: Cena = ({f}) => {
  let k = 0;
  QUEBRA.forEach((q, i) => {
    if (f >= q.at - 1) k = i;
  });
  const q = QUEBRA[k];
  const flash = Math.max(0, 1 - (f - q.at) / 5);
  const d = f - q.at;
  const sh = d >= 0 && d < 12 ? Math.sin(d * 3) * 12 * (1 - d / 12) : 0;
  const push = 1 + (f - 813) * 0.0008;
  return (
    <AbsoluteFill style={{background: BG[q.bg]}}>
      {k === 3 ? <Raios f={f} at={q.at} cx={540} cy={960} cor={C.red} op={0.18} /> : null}
      <AbsoluteFill style={{transform: `translateY(${sh}px) scale(${push})`}}>
        {k < 3 ? <Palavra key={q.w} f={f} at={q.at} txt={q.w} size={fit(q.w, 330, 1010)} cor={q.cor} top={800} /> : null}
        {k === 3 ? (
          <>
            <Palavra f={f} at={924} txt="AGORA SEGURA ESSAS" size={fit('AGORA SEGURA ESSAS', 80, 960)} cor={C.white} top={690} />
            <Palavra f={f} at={q.at} txt={q.w} size={fit(q.w, 330, 1030)} cor={q.cor} top={800} />
          </>
        ) : null}
      </AbsoluteFill>
      {k === 3 ? <Faiscas f={f} f0={q.at} cx={540} cy={960} n={40} forca={1.1} seed="qb" /> : null}
      <AbsoluteFill style={{background: '#FFFFFF', opacity: flash * 0.85}} />
    </AbsoluteFill>
  );
};

/* 16,45–26,6 s — destaques (herói + chamada em cima + preço gigante embaixo) */
const SELOS: string[][] = [['IMPERDÍVEL!'], ['PREÇO DE', 'OPORTUNIDADE!'], ['OLHA ESSE', 'PREÇO!'], ['SUPEROFERTA!'], ['APROVEITE!'], ['É PRA', 'LEVAR!']];
const DEST_BG: Bg[] = ['red', 'black', 'red', 'black', 'red', 'black'];
const Destaque = (i: number): Cena => {
  const Comp: Cena = ({f, t0}) => {
    const d = DESTAQUES[i];
    const bg = DEST_BG[i];
    const base = 1165;
    const linhas = SELOS[i];
    let her: {id: string; h: number; x: number; base: number; at: number}[];
    if (d.ids.length === 1) her = [{id: d.ids[0], h: 600, x: 540, base, at: t0 + 2}];
    else if (KIT[d.ids[0]] && KIT[d.ids[1]])
      her = [
        {id: d.ids[1], h: 420, x: 540 + 222, base: base - 10, at: t0 + 8},
        {id: d.ids[0], h: 470, x: 540 - 222, base: base + 20, at: t0 + 2},
      ];
    else {
      const h = 480;
      const ws = d.ids.map((id) => arOf(id) * h);
      const x0 = 540 - (ws[0] + ws[1] + 40) / 2;
      her = [
        {id: d.ids[0], h, x: x0 + ws[0] / 2, base, at: t0 + 2},
        {id: d.ids[1], h, x: x0 + ws[0] + 40 + ws[1] / 2, base, at: t0 + 8},
      ];
    }
    const corApoio = bg === 'black' ? C.yellow : 'rgba(255,255,255,.6)';
    return (
      <AbsoluteFill style={{transform: `scale(${1 + (f - t0) * 0.0005})`}}>
        <Solido bg={bg} cy={880} />
        {i % 2 === 0 ? (
          <Hud f={f} at={t0 + 4} cx={540} cy={880} r={d.ids.length === 2 ? 400 : 340} cor={corApoio} />
        ) : (
          <Raios f={f} at={t0} cx={540} cy={880} cor={C.red} op={0.14} />
        )}
        {linhas.map((l, k) => (
          <Palavra key={l} f={f} at={t0 + 10 + k * 6} txt={l} size={fit(l, linhas.length === 1 ? 150 : k === 0 ? 100 : 140)} cor={k === linhas.length - 1 ? C.yellow : C.white} top={linhas.length === 1 ? 200 : 140 + k * 105} />
        ))}
        {her.map((h) => (
          <React.Fragment key={h.id}>
            <Heroi f={f} at={h.at} id={h.id} h={h.h} x={h.x} base={h.base} />
            <Pouso f={f} at={h.at + 14} x={h.x} base={h.base} cor={bg === 'black' ? C.yellow : 'rgba(255,255,255,.8)'} />
          </React.Fragment>
        ))}
        <PrecoG f={f} at={t0 + 26} v={d.preco} cor={C.yellow} corRS={C.white} top={1215} max={330} />
        <Faiscas f={f} f0={t0 + 26} cx={540} cy={1360} n={26} forca={0.9} seed={`d${i}`} />
      </AbsoluteFill>
    );
  };
  return Comp;
};

/* "Mas corre, porque é só enquanto durarem os estoques!" — faixa por cima dos destaques 4 e 5 */
const Estoques: React.FC<{f: number}> = ({f}) => {
  const a = s(22.36);
  if (f < a || f >= DEST_FIM) return null;
  const p = pop(f, a, {damping: 14, stiffness: 200});
  const corre = f >= s(22.6);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 1620, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, transform: `translateX(${(1 - p) * -1100}px) rotate(-3deg)`}}>
      {corre ? (
        <Glitch f={f} at={s(22.6)} style={{...TIPO, fontSize: 96, color: C.yellow}}>
          CORRE!
        </Glitch>
      ) : null}
      <div style={{background: C.yellow, padding: '14px 34px'}}>
        <div style={{...TIPO, fontSize: 40, color: C.redInk, letterSpacing: '-0.02em'}}>SÓ ENQUANTO DURAREM OS ESTOQUES!</div>
      </div>
    </div>
  );
};

/* 26,6–30 s — vitrine final */
const VITRINE = [
  {id: '05', h: 300, x: 125, base: 1090, at: 1612},
  {id: '26', h: 300, x: 955, base: 1090, at: 1615},
  {id: '01', h: 340, x: 265, base: 1130, at: 1606},
  {id: '28', h: 330, x: 815, base: 1130, at: 1609},
  {id: '21', h: 520, x: 540, base: 1170, at: 1600},
];
const Final: Cena = ({f}) => (
  <AbsoluteFill style={{transform: `scale(${1 + (f - DEST_FIM) * 0.0004})`}}>
    <Solido bg="red" cy={900} />
    <Raios f={f} at={1600} cx={540} cy={900} cor={C.white} op={0.08} />
    <Bola f={f} at={1600} x={32} comp={600} r={34} cor="ouro" />
    <Bola f={f} at={1604} x={1048} comp={560} r={34} cor="ouro" fase={1.9} />
    <Palavra f={f} at={1606} txt="GARANTA JÁ SEU" size={fit('GARANTA JÁ SEU', 96)} cor={C.white} top={150} />
    <Palavra f={f} at={1616} txt="PRESENTE" size={fit('PRESENTE', 170)} cor={C.yellow} top={250} />
    <Palavra f={f} at={1628} txt="DE NATAL!" size={fit('DE NATAL!', 150)} cor={C.yellow} top={410} />
    {VITRINE.map((v) => (
      <Heroi key={v.id} f={f} at={v.at} id={v.id} h={v.h} x={v.x} base={v.base} de="baixo" refl={0.25} />
    ))}
    {f >= 1700 ? <Logo w={620} y={1330} sc={pop(f, 1700, {damping: 11, stiffness: 170})} gorro={prog(f, 1710, 1730, EASE.out)} balanco={Math.sin(f / 9) * 4 * Math.exp(-(f - 1730) / 30)} /> : null}
    <Faiscas f={f} f0={1700} cx={540} cy={1420} n={36} forca={1} seed="fi" />
  </AbsoluteFill>
);

/* ================= montagem: mergulho no produto, chicote, flash ================= */
type Corte = 'mergulho' | 'chicote' | 'flash' | 'seco';
const CENAS: {de: number; c: Cena; sai: Corte; foco?: [number, number]}[] = [
  {de: 0, c: Abertura, sai: 'mergulho', foco: [540, 900]},
  {de: 174, c: APartir, sai: 'chicote'},
  ...TIER_T.slice(0, 5).map((t, k) => ({de: t, c: Faixa(k), sai: (k === 4 ? 'flash' : 'chicote') as Corte})),
  {de: 813, c: Quebra, sai: 'flash'},
  ...DESTAQUES.map((_, i) => ({de: DEST_INI + i * DEST_LEN, c: Destaque(i), sai: (i === DESTAQUES.length - 1 ? 'flash' : i % 2 === 0 ? 'mergulho' : 'chicote') as Corte, foco: [540, 900] as [number, number]})),
  {de: DEST_FIM, c: Final, sai: 'seco'},
];
const D = 12;

export const Main: React.FC = () => {
  const f = useCurrentFrame();
  const nodes: React.ReactNode[] = [];
  CENAS.forEach((cn, i) => {
    const ate = i < CENAS.length - 1 ? CENAS[i + 1].de : 1801;
    const ant = i > 0 ? CENAS[i - 1].sai : 'seco';
    const entraChicote = ant === 'chicote';
    if (f < cn.de - (entraChicote ? D : 0) || f >= ate) return;
    let tf = '';
    let blur = 0;
    let origem = '50% 50%';
    if (entraChicote && f < cn.de) {
      const p = prog(f, cn.de - D, cn.de, EASE.inOut);
      tf = `translateX(${(1 - p) * 1080}px)`;
      blur = Math.sin(p * Math.PI) * 22;
    }
    if ((ant === 'mergulho' || ant === 'flash') && f < cn.de + 16) {
      const p = prog(f, cn.de, cn.de + 16, EASE.out);
      tf = `scale(${1.25 - 0.25 * p})`;
    }
    if (cn.sai === 'chicote' && f >= ate - D) {
      const p = prog(f, ate - D, ate, EASE.inOut);
      tf = `translateX(${-p * 1080}px)`;
      blur = Math.sin(p * Math.PI) * 22;
    }
    if (cn.sai === 'mergulho' && f >= ate - 14) {
      const p = prog(f, ate - 14, ate, EASE.in);
      const [fx, fy] = cn.foco ?? [540, 960];
      tf = `scale(${1 + p * 2.6})`;
      blur = p * 16;
      origem = `${fx}px ${fy}px`;
    }
    nodes.push(
      <AbsoluteFill key={i} style={{transform: tf || undefined, transformOrigin: origem, filter: blur > 0.5 ? `blur(${blur}px)` : undefined}}>
        <cn.c f={f} t0={cn.de} />
      </AbsoluteFill>,
    );
  });
  let branco = 0;
  CENAS.forEach((cn, i) => {
    if (i === 0) return;
    const ant = CENAS[i - 1].sai;
    if (ant === 'mergulho' || ant === 'flash') branco = Math.max(branco, 1 - Math.abs(f - cn.de) / 7);
  });
  return (
    <AbsoluteFill style={{background: PRETO, overflow: 'hidden'}}>
      {nodes}
      {f >= 420 && f < 813 ? <Frases f={f} /> : null}
      <Neve f={f} op={0.75} />
      <Estoques f={f} />
      <AbsoluteFill style={{background: '#FFFFFF', opacity: Math.max(0, branco)}} />
    </AbsoluteFill>
  );
};
