import React from 'react';
import {AbsoluteFill, Img, interpolate, random, staticFile, useCurrentFrame} from 'remotion';
import {C, DURATION, S, SANS, SERIF, T} from './config';
import {Blur, Flash, Frasco, Fenda, Grain, Kicker, Poeira, Raios, Vinheta, caber} from './lib/fx';
import {EASE, clamp01, pop, prog, settle, tw} from './lib/motion';

type E = (t: number) => number;
/** Interpolação por chaves com curva em cada trecho. */
const kf = (f: number, fr: number[], v: number[], ease: E = EASE.inOut) =>
  interpolate(f, fr, v, {easing: ease, extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

// ---------------------------------------------------------------- marcos (frames)
const M = {
  aFim: S(6.62),
  bIni: S(6.62), bImpl: S(T.orgFim), bFim: S(13.86),
  cIni: S(13.8), frascoSobe: S(14.25),
  dIni: S(16.95), dZoom: S(29.32), dFim: S(29.95),
  eIni: S(29.8), eOrbs: S(37.3), frasco2: S(37.55), eFim: S(39.25),
  fIni: S(39.2), fFim: S(43.0),
  gWipe: S(42.72), gIni: S(42.95),
  hIni: S(50.2), hWipe: S(53.12),
};

// ================================================================ A — DOR
/** Palavra que cai com peso: ganha peso (wght 250->900) ao aterrissar. */
const Pesada: React.FC<{txt: string; a: number; b: number; y: number; size: number; afunda?: number; eco?: boolean; italic?: boolean}> = ({txt, a, b, y, size, afunda = 0, eco = false, italic = false}) => {
  const f = useCurrentFrame();
  if (f < a - 1 || f > b + 30) return null;
  const s = pop(f, a, {damping: 15, stiffness: 230, mass: 1.25});
  const queda = (1 - s) * -320;
  const vel = Math.abs(1 - s) * 22;
  const pouso = clamp01(1 - Math.abs(f - (a + 9)) / 7); // impacto
  const peso = tw(f, a, a + 16, 260, 900, EASE.out);
  const sai = prog(f, b, b + 22, EASE.arcoOut);
  const ty = queda + sai * 520 + afunda * prog(f, a + 12, b, EASE.soft);
  const blur = vel + sai * 26;
  return (
    <>
      {eco && [1, 2, 3].map((k) => {
        const pe = prog(f, a + 14 + k * 5, a + 34 + k * 5, EASE.out);
        return (
          <div key={k} style={{position: 'absolute', left: 0, right: 0, top: y - size * 0.6 + ty + pe * k * size * 0.42, textAlign: 'center', fontFamily: SERIF, fontWeight: 900, fontSize: size, lineHeight: 1.2, color: 'transparent', WebkitTextStroke: `1.6px rgba(216,210,198,${0.32 - k * 0.08})`, opacity: pe * (1 - sai), whiteSpace: 'nowrap', fontStyle: italic ? 'italic' : 'normal'}}>
            {txt}
          </div>
        );
      })}
      <Blur by={blur} style={{position: 'absolute', left: 0, right: 0, top: y - size * 0.6 + ty, textAlign: 'center', opacity: 1 - sai * 0.6}}>
        <div style={{fontFamily: SERIF, fontWeight: peso, fontStyle: italic ? 'italic' : 'normal', fontSize: size, lineHeight: 1.2, color: C.osso, whiteSpace: 'nowrap', transform: `scaleY(${1 - pouso * 0.07}) scaleX(${1 + pouso * 0.03})`, transformOrigin: '50% 85%', fontVariationSettings: `'opsz' 144, 'SOFT' 0`, textShadow: '0 10px 40px rgba(0,0,0,0.45)'}}>
          {txt}
        </div>
      </Blur>
    </>
  );
};

const CenaDor: React.FC = () => {
  const f = useCurrentFrame();
  if (f > M.aFim + 30) return null;
  const cam = tw(f, 0, M.aFim, 0, 46, EASE.soft);
  const ang = tw(f, 0, M.aFim, -1.2, 0.6, EASE.soft);
  const L = (t: string) => caber(t, 230, 960, 0.74);
  return (
    <AbsoluteFill style={{transform: `translateY(${cam}px) rotate(${ang}deg) scale(${1 + f / 6000})`}}>
      <Pesada txt="CANSAÇO" a={2} b={S(2.12)} y={800} size={L('CANSAÇO')} />
      <Pesada txt="CONSTANTE?" a={S(T.constante)} b={S(2.12)} y={1010} size={L('CONSTANTE?')} />
      <Pesada txt="CORPO" a={S(T.corpo)} b={S(3.9)} y={800} size={L('CORPO') * 0.95} />
      <Pesada txt="PESADO?" a={S(T.pesado)} b={S(3.9)} y={1010} size={L('PESADO?')} afunda={60} />
      <Pesada txt="DORES QUE" a={S(T.dores)} b={M.aFim - 8} y={780} size={L('DORES QUE')} />
      <Pesada txt="NÃO PASSAM?" a={S(T.nao)} b={M.aFim - 8} y={990} size={L('NÃO PASSAM?')} eco />
    </AbsoluteFill>
  );
};

// ================================================================ B — CAUSA
const batida = (t: number) => {
  const m = ((t % 0.95) + 0.95) % 0.95;
  return Math.exp(-((m - 0.06) ** 2) / 0.0018) + 0.55 * Math.exp(-((m - 0.27) ** 2) / 0.0018);
};

const Acumulo: React.FC = () => {
  const f = useCurrentFrame();
  const a0 = S(T.acumulo);
  if (f < a0 - 2 || f > M.bFim) return null;
  const imp = prog(f, M.bImpl, M.bFim - 4, EASE.arcoIn);
  return (
    <AbsoluteFill>
      {new Array(170).fill(0).map((_, i) => {
        const x0 = random(`ax${i}`) * 1300 - 110;
        const y0 = random(`ay${i}`) * 2100 - 90;
        const ang = random(`aa${i}`) * Math.PI * 2;
        const rr = Math.sqrt(random(`ar${i}`)) * 360 + 40;
        const tx = 540 + Math.cos(ang) * rr * 1.25;
        const ty = 900 + Math.sin(ang) * rr * 0.9;
        const p = prog(f, a0 + (i % 24), S(12.3) + (i % 12), EASE.inOut);
        let x = x0 + (tx - x0) * p + Math.sin(f / 30 + i) * 6;
        let y = y0 + (ty - y0) * p + Math.cos(f / 34 + i) * 6;
        x += (540 - x) * imp;
        y += (900 - y) * imp;
        const z = random(`az${i}`);
        const r = (3 + z * 9) * (1 - imp * 0.7);
        return <div key={i} style={{position: 'absolute', left: x - r / 2, top: y - r / 2, width: r, height: r, borderRadius: '50%', background: `rgba(${z > 0.6 ? '150,112,84' : '96,100,96'},${0.35 + z * 0.5})`, filter: z < 0.3 ? 'blur(2px)' : undefined, opacity: tw(f, a0, a0 + 20, 0, 1)}} />;
      })}
    </AbsoluteFill>
  );
};

const CenaCausa: React.FC = () => {
  const f = useCurrentFrame();
  if (f < M.bIni - 2 || f > M.bFim + 2) return null;
  const imp = prog(f, M.bImpl, M.bFim, EASE.arcoIn);
  const t = (f - M.bIni) / 60;
  const pulso = batida(t) * prog(f, S(T.inflamacao), S(T.inflamacao) + 20) * (1 - prog(f, S(10.1), S(10.6)));
  const tamI = caber('INFLAMAÇÃO', 210, 960, 0.74);
  return (
    <AbsoluteFill>
      {/* brasa pulsando: inflamação silenciosa */}
      <AbsoluteFill style={{background: `radial-gradient(ellipse 48% 30% at 50% 47%, rgba(217,87,46,${0.1 + pulso * 0.2}) 0%, rgba(217,87,46,0) 100%)`, transform: `scale(${1 + pulso * 0.05})`}} />
      <Acumulo />
      <AbsoluteFill style={{transform: `scale(${1 - imp * 0.85}) rotate(${imp * 10}deg)`, opacity: 1 - imp, filter: imp > 0.02 ? `blur(${imp * 14}px)` : undefined}}>
        <Kicker txt="ISSO PODE SER" a={S(T.isso)} b={S(9.95)} y={690} cor={C.osso} size={42} />
        <Fenda txt="INFLAMAÇÃO" a={S(T.inflamacao)} b={S(10.0)} y={880} size={tamI} cor={C.osso} sombra={`0 0 ${30 + pulso * 50}px rgba(217,87,46,${0.25 + pulso * 0.45})`} />
        <Fenda txt="silenciosa" a={S(T.silenciosa)} b={S(10.05)} y={1060} size={150} peso={300} italic cor="rgba(216,210,198,0.72)" dur={30} />
        <Kicker txt="ACÚMULO DE" a={S(T.acumulo)} y={700} cor={C.osso} size={42} />
        <Fenda txt="TOXINAS" a={S(T.toxinas)} y={880} size={caber('TOXINAS', 250, 960, 0.74)} cor={C.osso} />
        <Kicker txt="NO SEU ORGANISMO" a={S(T.organismo)} y={1060} cor="rgba(216,210,198,0.8)" size={38} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ================================================================ FRASCO (herói contínuo C → H)
const BEATS = [S(T.auxilia), S(T.limpa), S(T.regula), S(T.combate), S(T.ainda)];
const VARREDURAS = [S(15.75), ...BEATS.map((b) => b + 6), S(T.novo), S(T.mais), S(T.balsamo2), S(T.rodocentro)];

const FrascoHeroi: React.FC = () => {
  const f = useCurrentFrame();
  if (f < M.frascoSobe - 2) return null;
  // trecho E: some no zoom e volta subindo
  const noE = f > M.dFim && f < M.frasco2 - 1;
  if (noE) return null;

  const sobe1 = settle(f, M.frascoSobe, 95);
  const sobe2 = settle(f, M.frasco2, 110);
  let bottom = 1640 + (1 - sobe1) * 1000;
  let h = 900;
  let cx = 540;
  if (f >= M.frasco2) {
    bottom = 1660 + (1 - sobe2) * 1000;
    h = 860;
  }
  // G: menor, apoiado no piso creme
  const g = prog(f, M.gWipe, M.gWipe + 40, EASE.troca);
  bottom += (1600 - bottom) * g;
  h += (700 - h) * g;
  // H2: vai para a esquerda na cartela laranja
  const hh = prog(f, M.hWipe + 4, M.hWipe + 44, EASE.troca);
  cx += (285 - cx) * hh;
  bottom += (1555 - bottom) * hh;
  h += (600 - h) * hh;

  // inclinação por batida (D)
  const rots = [-2.6, 2.4, -2.2, 2.6, -2.0];
  let rot = 0;
  BEATS.forEach((b, i) => {
    const prev = i === 0 ? 0 : rots[i - 1];
    if (f >= b) rot = prev + (rots[i] - prev) * prog(f, b, b + 26, EASE.troca);
  });
  if (f > M.dZoom) rot *= 1 - prog(f, M.dZoom, M.dZoom + 20);
  if (f > M.frasco2) rot = Math.sin((f - M.frasco2) / 55) * 1.6;
  const giro = Math.sin(f / 80) * 0.6;
  const respira = 1 + Math.sin(f / 45) * 0.004;

  // varredura de luz
  let luz = -1;
  VARREDURAS.forEach((v) => {
    if (f >= v && f <= v + 46) luz = tw(f, v, v + 46, -0.25, 1.25, EASE.soft);
  });
  // batida: pequeno impulso
  let imp = 0;
  BEATS.forEach((b) => {
    imp = Math.max(imp, clamp01(1 - Math.abs(f - (b + 4)) / 10));
  });

  // D -> E: mergulho no rótulo
  const z = f < M.frasco2 ? prog(f, M.dZoom, M.dFim, EASE.arcoIn) : 0;
  const zoom = 1 + z * 3.6;
  const blur = z * 18;
  const brilho = 1 + z * 0.6 + clamp01(1 - Math.abs(f - S(39.2)) / 12) * 0.35;
  const escuro = f < M.gWipe + 20;
  const labelY = bottom - h * 0.4;

  return (
    <AbsoluteFill style={{transform: `scale(${zoom * respira * (1 + imp * 0.018)})`, transformOrigin: `${cx}px ${labelY}px`, opacity: f < M.frasco2 ? 1 - prog(f, M.dFim - 8, M.dFim) : 1}}>
      {/* luz de piso */}
      <div style={{position: 'absolute', left: cx - h * 0.55, width: h * 1.1, top: bottom - h * 0.16, height: h * 0.3, borderRadius: '50%', background: escuro ? 'radial-gradient(closest-side, rgba(241,212,147,0.22), rgba(241,212,147,0))' : 'radial-gradient(closest-side, rgba(255,255,255,0.5), rgba(255,255,255,0))'}} />
      <Frasco cx={cx} bottom={bottom} h={h} rot={rot} giro={giro} luz={luz} blur={blur} brilho={brilho} sombra={escuro ? 0.7 : 0.38} reflexo={escuro ? 0.16 : 0.22} />
    </AbsoluteFill>
  );
};

// ================================================================ C — REVELAÇÃO   +   D — BENEFÍCIOS
const Aneis: React.FC = () => {
  const f = useCurrentFrame();
  if (f < M.dIni - 4 || f > M.dFim) return null;
  const d = prog(f, M.dIni, M.dIni + 50, EASE.expo);
  const out = prog(f, M.dZoom, M.dFim, EASE.arcoIn);
  const cy = 1200;
  const aneis = [
    {r: 330, w: 2, dash: '4 10', v: 0.06, op: 0.55},
    {r: 410, w: 1.4, dash: '1 0', v: -0.03, op: 0.35},
    {r: 480, w: 2.4, dash: '60 18 6 18', v: 0.02, op: 0.45},
  ];
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: 1 - out}}>
      {aneis.map((a, i) => {
        const circ = 2 * Math.PI * a.r;
        return (
          <g key={i} transform={`rotate(${f * a.v * 6 - 90} 540 ${cy})`}>
            <circle cx={540} cy={cy} r={a.r} fill="none" stroke={C.ouro} strokeWidth={a.w} strokeDasharray={a.dash === '1 0' ? `${circ * d} ${circ}` : a.dash} opacity={a.op * (a.dash === '1 0' ? 1 : d)} />
          </g>
        );
      })}
      {/* marcadores que pulsam na batida */}
      {BEATS.map((b, i) => {
        const ang = (-90 + i * 18 - 36) * (Math.PI / 180);
        const ativo = f >= b;
        const p = pop(f, b);
        return <circle key={i} cx={540 + Math.cos(ang) * 480} cy={cy + Math.sin(ang) * 480} r={ativo ? 7 + (1 - Math.min(1, p)) * 6 : 5} fill={ativo ? C.ouroClaro : 'none'} stroke={C.ouro} strokeWidth={2} opacity={d} />;
      })}
    </svg>
  );
};

const FundoProduto: React.FC = () => {
  const f = useCurrentFrame();
  if (f < M.cIni - 4 || f > M.gIni + 10) return null;
  const ent = prog(f, M.cIni, M.cIni + 20);
  return (
    <AbsoluteFill style={{opacity: ent}}>
      <AbsoluteFill style={{background: `radial-gradient(ellipse 85% 55% at 50% 60%, ${C.verdeLuz} 0%, ${C.verde} 38%, ${C.floresta} 82%)`}} />
      <Raios cx={540} cy={1150} op={0.16} />
      <Poeira n={46} cor="241,212,147" op={0.45} queda={-0.55} seed="ouro" />
    </AbsoluteFill>
  );
};

const VitalFundo: React.FC = () => {
  const f = useCurrentFrame();
  const a = S(T.vital);
  if (f < a - 1 || f > M.dIni + 30) return null;
  const p = prog(f, a, a + 40, EASE.expo);
  const out = prog(f, M.dIni, M.dIni + 24);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 960, textAlign: 'center', fontFamily: SERIF, fontWeight: 900, fontSize: 420, lineHeight: 1, color: 'transparent', WebkitTextStroke: `2px rgba(241,212,147,${0.22 * p * (1 - out)})`, transform: `scale(${1.25 - p * 0.25})`, letterSpacing: 6}}>
      VITAL
    </div>
  );
};

const CenaRevela: React.FC = () => {
  const f = useCurrentFrame();
  if (f < M.cIni || f > M.dIni + 30) return null;
  const b = M.dIni - 4;
  return (
    <>
      <Kicker txt="CONHEÇA O" a={S(T.conheca)} b={b} y={330} />
      <Fenda txt="BÁLSAMO" a={S(T.balsamo)} b={b} y={480} size={caber('BÁLSAMO', 220, 960, 0.74)} />
      <Fenda txt="VITAL" a={S(T.vital)} b={b} y={660} size={caber('BÁLSAMO', 220, 960, 0.74)} cor={C.ouroClaro} />
    </>
  );
};

type Beat = {k: string; ka: number; l1: string; a1: number; l2?: string; a2?: number; k2?: string; k2a?: number; fim: number};
const BENEF: Beat[] = [
  {k: 'AUXILIA NA', ka: S(T.auxilia), l1: 'LIMPEZA', a1: S(T.limpeza), l2: 'DO SANGUE', a2: S(T.sangue) - 6, fim: S(19.47)},
  {k: 'LIMPA O', ka: S(T.limpa), l1: 'FÍGADO', a1: S(T.figado), fim: S(21.08)},
  {k: 'REGULA O', ka: S(T.regula), l1: 'INTESTINO', a1: S(T.intestino), fim: S(23.12)},
  {k: 'COMBATE PROCESSOS', ka: S(T.combate), l1: 'INFLAMATÓRIOS', a1: S(T.inflamatorios), k2: 'NO SEU CORPO', k2a: S(25.797), fim: S(26.92)},
  {k: 'E AINDA CUIDA DA', ka: S(T.ainda), l1: 'PRÓSTATA', a1: S(T.prostata), fim: S(29.28)},
];

const Indice: React.FC<{i: number; a: number; fim: number}> = ({i, a, fim}) => {
  const f = useCurrentFrame();
  if (f < a - 1 || f > fim + 24) return null;
  const p = prog(f, a, a + 24, EASE.expo);
  const o = prog(f, fim, fim + 18, EASE.arcoOut);
  return (
    <div style={{position: 'absolute', left: 92, top: 1420, fontFamily: SERIF, fontStyle: 'italic', fontWeight: 300, fontSize: 120, color: 'transparent', WebkitTextStroke: `1.6px ${C.ouro}`, opacity: p * (1 - o), transform: `translateY(${(1 - p) * 40 - o * 30}px)`}}>
      0{i + 1}
      <span style={{fontFamily: SANS, fontStyle: 'normal', fontWeight: 600, fontSize: 30, letterSpacing: 6, color: C.ouro, WebkitTextStroke: '0px', marginLeft: 14, verticalAlign: 'top', position: 'relative', top: 22}}>/05</span>
    </div>
  );
};

const CenaBeneficios: React.FC = () => {
  const f = useCurrentFrame();
  if (f < M.dIni - 10 || f > M.dFim) return null;
  return (
    <>
      {BENEF.map((b, i) => {
        const dois = !!b.l2;
        const t1 = caber(b.l1, 190, 960, 0.74);
        const t2 = b.l2 ? caber(b.l2, 190, 960, 0.74) : 0;
        const tam = dois ? Math.min(t1, t2) : t1;
        return (
          <React.Fragment key={i}>
            <Kicker txt={b.k} a={b.ka} b={b.fim} y={330} />
            <Fenda txt={b.l1} a={b.a1} b={b.fim} y={dois ? 470 : 500} size={tam} />
            {b.l2 && <Fenda txt={b.l2} a={b.a2!} b={b.fim} y={630} size={tam} cor={C.ouroClaro} />}
            {b.k2 && <Kicker txt={b.k2} a={b.k2a!} b={b.fim} y={640} size={36} cor={C.kraft} />}
            <Indice i={i} a={b.ka} fim={b.fim} />
          </React.Fragment>
        );
      })}
    </>
  );
};

// ================================================================ E — INGREDIENTES
const INGR = [
  {nome: 'Graviola', img: 'fotos/graviola.jpg', a: S(T.graviola)},
  {nome: 'Salsaparrilha', img: '', a: S(T.salsa)},
  {nome: 'Hibisco', img: 'fotos/hibisco.jpg', a: S(T.hibisco)},
  {nome: 'Chicória', img: 'fotos/chicoria.jpg', a: S(T.chicoria)},
  {nome: 'Cranberry', img: 'fotos/cranberry.jpg', a: S(T.cranberry)},
];
const CX = 540;
const CY = 900;
const R = 345;

const Disco: React.FC<{img: string; d: number; cx: number; cy: number; zoomIn?: number}> = ({img, d, cx, cy, zoomIn = 1}) => (
  <div style={{position: 'absolute', left: cx - d / 2, top: cy - d / 2, width: d, height: d, borderRadius: '50%', overflow: 'hidden', boxShadow: '0 30px 70px rgba(0,0,0,0.45)', background: img ? '#000' : `radial-gradient(circle at 35% 30%, ${C.verdeLuz}, ${C.verde} 55%, ${C.floresta})`}}>
    {img ? (
      <Img src={staticFile(img)} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${zoomIn})`}} />
    ) : (
      <svg width={d} height={d} viewBox="0 0 100 100" style={{position: 'absolute', inset: 0, opacity: 0.35}}>
        {new Array(9).fill(0).map((_, i) => (
          <circle key={i} cx={50} cy={50} r={8 + i * 5} fill="none" stroke={C.ouro} strokeWidth={0.25} />
        ))}
      </svg>
    )}
  </div>
);

const CenaIngredientes: React.FC = () => {
  const f = useCurrentFrame();
  if (f < M.eIni - 4 || f > M.eFim + 4) return null;
  const ent = prog(f, M.eIni, M.eIni + 14);
  const encolhe = prog(f, M.eOrbs - 6, M.eOrbs + 16, EASE.arcoIn);
  // índice do ingrediente ativo
  const ring = prog(f, INGR[0].a, INGR[0].a + 40, EASE.expo);
  return (
    <AbsoluteFill style={{opacity: ent}}>
      <AbsoluteFill style={{background: `radial-gradient(ellipse 80% 55% at 50% 47%, ${C.verde} 0%, ${C.floresta} 75%)`}} />
      <Poeira n={36} cor="241,212,147" op={0.4} queda={-0.45} seed="ing" />
      <Kicker txt="COM" a={S(T.com)} b={S(T.essa) - 10} y={330} />
      {/* discos que se abrem do centro, cada um cobrindo o anterior */}
      <div style={{position: 'absolute', inset: 0, transform: `scale(${1 - encolhe})`, transformOrigin: `${CX}px ${CY}px`, opacity: 1 - encolhe}}>
        {INGR.map((g, i) => {
          const prox = i < INGR.length - 1 ? INGR[i + 1].a : M.eOrbs + 20;
          if (f < g.a - 1 || f > prox + 30) return null;
          const p = prog(f, g.a, g.a + 26, EASE.expo);
          const zoomIn = 1.3 - p * 0.22 - prog(f, g.a, prox + 30, EASE.soft) * 0.06;
          return (
            <div key={i} style={{position: 'absolute', inset: 0, clipPath: `circle(${p * (R + 2)}px at ${CX}px ${CY}px)`}}>
              <Disco img={g.img} d={R * 2} cx={CX} cy={CY} zoomIn={zoomIn} />
            </div>
          );
        })}
        <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
          <circle cx={CX} cy={CY} r={R + 14} fill="none" stroke={C.ouro} strokeWidth={2.5} strokeDasharray={`${2 * Math.PI * (R + 14) * ring} 4000`} transform={`rotate(-90 ${CX} ${CY})`} />
          <g transform={`rotate(${f * 0.25} ${CX} ${CY})`}>
            <circle cx={CX} cy={CY} r={R + 46} fill="none" stroke={C.ouro} strokeWidth={1.4} strokeDasharray="3 14" opacity={0.6 * ring} />
          </g>
          {INGR.map((g, i) => {
            const ang = (-90 + i * 72) * (Math.PI / 180);
            const at = f >= g.a;
            return <circle key={i} cx={CX + Math.cos(ang) * (R + 14)} cy={CY + Math.sin(ang) * (R + 14)} r={at ? 9 : 5} fill={at ? C.ouroClaro : C.floresta} stroke={C.ouro} strokeWidth={2} opacity={ring} />;
          })}
        </svg>
      </div>
      {INGR.map((g, i) => {
        const prox = i < INGR.length - 1 ? INGR[i + 1].a - 4 : M.eOrbs - 8;
        return (
          <React.Fragment key={i}>
            <Fenda txt={g.nome} a={g.a} b={prox} y={1395} size={caber(g.nome, 150, 940, 0.52)} peso={500} italic cor={C.creme} />
            <Kicker txt={`${i + 1} / 5`} a={g.a + 4} b={prox} y={1530} size={32} cor={C.ouro} />
          </React.Fragment>
        );
      })}
    </AbsoluteFill>
  );
};

/** Os cinco ingredientes viram esferas e entram no frasco: "essa fórmula poderosa". */
const Orbs: React.FC = () => {
  const f = useCurrentFrame();
  if (f < M.eOrbs - 2 || f > S(39.6)) return null;
  const cx0 = 540;
  const cy0 = 1180;
  return (
    <AbsoluteFill>
      {INGR.map((g, i) => {
        const angD = -150 + i * 30;
        const ang = (angD * Math.PI) / 180;
        const x = cx0 + Math.cos(ang) * 430;
        const y = cy0 + Math.sin(ang) * 400;
        const sp = pop(f, M.eOrbs + i * 4, {damping: 12, stiffness: 190});
        const voa = prog(f, S(38.72) + i * 3, S(38.72) + i * 3 + 20, EASE.arcoIn);
        const tx = x + (540 - x) * voa;
        const ty = y + (1300 - y) * voa;
        const s = Math.max(0, sp) * (1 - voa * 0.85);
        return (
          <div key={i} style={{position: 'absolute', inset: 0, transform: `translate(${tx - 540}px, ${ty - 900}px) scale(${s})`, transformOrigin: '540px 900px', opacity: 1 - prog(f, S(38.72) + i * 3 + 14, S(38.72) + i * 3 + 20)}}>
            <Disco img={g.img} d={150} cx={540} cy={900} />
            <div style={{position: 'absolute', left: 540 - 79, top: 900 - 79, width: 158, height: 158, borderRadius: '50%', border: `2px solid ${C.ouro}`}} />
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

const CenaFormula: React.FC = () => {
  const f = useCurrentFrame();
  if (f < S(T.essa) - 4 || f > M.fIni + 20) return null;
  const b = S(39.05);
  return (
    <>
      <Kicker txt="ESSA FÓRMULA" a={S(T.essa)} b={b} y={330} />
      <Fenda txt="PODEROSA" a={S(T.poderosa)} b={b} y={480} size={caber('PODEROSA', 200, 960, 0.74)} cor={C.ouroClaro} />
    </>
  );
};

// ================================================================ F — NOVO DE NOVO
const Letreiro: React.FC = () => {
  const f = useCurrentFrame();
  if (f < M.fIni - 2 || f > M.fFim + 6) return null;
  const n = S(T.novo);
  const out = prog(f, M.gWipe, M.gWipe + 30);
  const linha = 'NOVO DE NOVO · '.repeat(8);
  return (
    <AbsoluteFill style={{opacity: 1 - out}}>
      {new Array(7).fill(0).map((_, i) => {
        const y = 520 + i * 172;
        const dir = i % 2 === 0 ? -1 : 1;
        const vel = 2.4 + (i % 3) * 0.5;
        const x = dir * ((f - M.fIni) * vel) - 600 + (dir > 0 ? -900 : 0);
        const ent = prog(f, M.fIni + i * 4, M.fIni + i * 4 + 30, EASE.expo);
        const acende = prog(f, n + i * 3, n + i * 3 + 16, EASE.expo);
        const cheio = i % 2 === 0;
        const opBase = 0.12 * ent;
        return (
          <div key={i} style={{position: 'absolute', left: 0, top: y - 95, whiteSpace: 'nowrap', transform: `translateX(${x}px)`, fontFamily: SERIF, fontWeight: 900, fontSize: 150, lineHeight: '190px', letterSpacing: 2, color: cheio ? `rgba(244,236,218,${acende * 0.92})` : 'transparent', WebkitTextStroke: `2px rgba(241,212,147,${opBase + acende * (cheio ? 0.2 : 0.75)})`, fontStyle: cheio ? 'normal' : 'italic'}}>
            {linha}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

const CenaNovo: React.FC = () => {
  const f = useCurrentFrame();
  if (f < M.fIni - 2 || f > M.fFim) return null;
  return <Kicker txt="AJUDA O CORPO A FICAR" a={S(T.ajuda)} b={S(42.55)} y={330} />;
};

// ================================================================ G — RESULTADO (leveza, creme)
const Simbolo: React.FC = () => {
  const f = useCurrentFrame();
  const a = S(T.mais);
  if (f < a - 1 || f > M.hIni + 20) return null;
  const p = prog(f, a, a + 26, EASE.expo);
  const menos = prog(f, S(T.menos), S(T.menos) + 22, EASE.troca);
  const q = prog(f, S(T.verdade), S(T.verdade) + 30, EASE.troca);
  const out = prog(f, M.hIni - 10, M.hIni + 10);
  const cy = 320 + q * (870 - 320);
  const w = 150 + q * 360;
  const esp = 22 - q * 14;
  return (
    <div style={{position: 'absolute', inset: 0, opacity: 1 - out}}>
      <div style={{position: 'absolute', left: 540 - w / 2, top: cy - esp / 2, width: w, height: esp, borderRadius: esp, background: C.tinta, transform: `scaleX(${p}) rotate(${menos * 180}deg)`}} />
      <div style={{position: 'absolute', left: 540 - 11, top: cy - 75, width: 22, height: 150, borderRadius: 22, background: C.tinta, transform: `scaleY(${p * (1 - menos)}) rotate(${menos * 180}deg)`}} />
    </div>
  );
};

const CenaResultado: React.FC = () => {
  const f = useCurrentFrame();
  if (f < M.gWipe - 2 || f > M.hWipe + 40) return null;
  const r = tw(f, M.gWipe, M.gWipe + 34, 0, 2300, EASE.troca);
  return (
    <>
      <AbsoluteFill style={{clipPath: `circle(${r}px at 540px 1250px)`, background: `radial-gradient(ellipse 80% 60% at 50% 55%, #FBF6EA 0%, ${C.creme} 45%, #E6D8B8 100%)`}} />
      <AbsoluteFill style={{clipPath: `circle(${r}px at 540px 1250px)`}}>
        <Poeira n={22} cor="190,150,80" op={0.35} queda={-0.35} seed="cre" />
      </AbsoluteFill>
    </>
  );
};

const TextosResultado: React.FC = () => {
  const f = useCurrentFrame();
  if (f < S(T.mais) - 2 || f > M.hWipe) return null;
  const tam = (s: string) => caber(s, 190, 960, 0.74);
  const qv = Math.min(tam('QUALIDADE'), tam('DE VIDA'));
  return (
    <>
      <Simbolo />
      <Kicker txt="MAIS" a={S(T.mais)} b={S(45.0)} y={500} cor={C.verdeLuz} size={44} />
      <Fenda txt="DISPOSIÇÃO" a={S(T.disposicao)} b={S(45.0)} y={650} size={tam('DISPOSIÇÃO')} cor={C.tinta} />
      <Kicker txt="MENOS" a={S(T.menos)} b={S(47.05)} y={500} cor={C.verdeLuz} size={44} />
      <Fenda txt="DESCONFORTO" a={S(T.desconforto)} b={S(47.05)} y={650} size={tam('DESCONFORTO')} cor={C.tinta} />
      <Fenda txt="QUALIDADE" a={S(T.qualidade)} b={M.hIni - 6} y={470} size={qv} cor={C.tinta} />
      <Fenda txt="DE VIDA" a={S(T.vida)} b={M.hIni - 6} y={640} size={qv} cor={C.tinta} />
      <Fenda txt="de verdade!" a={S(T.verdade)} b={M.hIni - 6} y={790} size={96} peso={500} italic cor="#9A7424" />
    </>
  );
};

// ================================================================ H — CTA
const CenaCTA: React.FC = () => {
  const f = useCurrentFrame();
  if (f < M.hIni - 2) return null;
  const pilula = pop(f, S(T.general) - 30, {damping: 14, stiffness: 180});
  return (
    <>
      {/* parte 1 — ainda no creme */}
      <Kicker txt="VOCÊ ENCONTRA O" a={S(T.voce)} b={M.hWipe - 10} y={390} cor={C.verdeLuz} size={42} />
      <Fenda txt="BÁLSAMO VITAL" a={S(T.balsamo2)} b={M.hWipe - 10} y={540} size={caber('BÁLSAMO VITAL', 150, 960, 0.74)} cor={C.tinta} />
      {f >= M.hWipe && (
        <>
          <div style={{position: 'absolute', left: 470, top: 1135, fontFamily: SANS, fontWeight: 700, fontSize: 36, letterSpacing: 8, color: '#FFF4E4', opacity: clamp01(pilula), transform: `translateY(${(1 - Math.min(1, pilula)) * 20}px)`}}>
            WHATSAPP
          </div>
          <div style={{position: 'absolute', left: 452, top: 1190, width: 570, height: 120, borderRadius: 60, background: C.azul, boxShadow: '0 18px 40px rgba(90,30,0,0.35)', transform: `scale(${Math.max(0, pilula)})`, transformOrigin: '20% 50%', display: 'flex', alignItems: 'center', gap: 18, paddingLeft: 30}}>
            <svg width={56} height={56} viewBox="0 0 24 24">
              <circle cx={12} cy={12} r={12} fill="#FFFFFF" />
              <path d="M8.2 6.6c.3-.3.8-.3 1.1 0l1.5 1.9c.2.3.2.7 0 1l-.8 1c.6 1.2 1.5 2.1 2.7 2.7l1-.8c.3-.2.7-.2 1 0l1.9 1.5c.3.3.3.8 0 1.1l-1 1.1c-.6.6-1.5.8-2.3.5-3-1.1-5.3-3.4-6.4-6.4-.3-.8-.1-1.7.5-2.3z" fill={C.azul} />
            </svg>
            <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 54, color: '#FFFFFF', letterSpacing: 1}}>(42) 99910-9423</div>
          </div>
        </>
      )}
    </>
  );
};

const FundoCTA: React.FC = () => {
  const f = useCurrentFrame();
  if (f < M.hWipe - 2) return null;
  const r = tw(f, M.hWipe, M.hWipe + 34, 0, 2700, EASE.troca);
  const logoS = settle(f, M.hWipe + 14, 120);
  const brilhoLogo = clamp01(1 - Math.abs(f - S(T.general) - 10) / 30);
  return (
    <>
      {/* parte 2 — laranja Rodocentro */}
      <AbsoluteFill style={{clipPath: `circle(${r}px at 540px 2250px)`, background: 'radial-gradient(ellipse 70% 45% at 50% 30%, #FC8A08 0%, #F37508 45%, #DE5A00 100%)'}}>
        <div style={{position: 'absolute', left: 540 - 345, top: 250, width: 690, height: 690, transform: `scale(${0.8 + logoS * 0.2})`, opacity: clamp01(logoS * 1.4), WebkitMaskImage: 'radial-gradient(circle closest-side, black 90%, transparent 100%)', maskImage: 'radial-gradient(circle closest-side, black 90%, transparent 100%)', filter: `brightness(${1 + brilhoLogo * 0.08})`}}>
          <Img src={staticFile('brand/logo-quadrado.jpg')} style={{width: '100%', height: '100%'}} />
        </div>
        <Poeira n={18} cor="255,240,210" op={0.35} queda={-0.4} seed="lar" />
      </AbsoluteFill>
    </>
  );
};

// ================================================================ fundo geral por trecho
const FundoEscuro: React.FC = () => {
  const f = useCurrentFrame();
  if (f > M.bFim + 20) return null;
  return (
    <AbsoluteFill style={{background: `radial-gradient(ellipse 90% 60% at 50% 42%, ${C.grafLuz} 0%, ${C.graf} 70%, #0B0D0F 100%)`}}>
      <Poeira n={50} cor="200,206,210" op={0.32} queda={0.9} seed="dor" />
    </AbsoluteFill>
  );
};

export const Main: React.FC = () => {
  const f = useCurrentFrame();
  const escuro = f < M.gWipe + 20;
  const laranja = f > M.hWipe + 20;
  // câmera: push contínuo, reinicia por bloco
  const blocos = [0, M.bIni, M.cIni, M.eIni, M.fIni, M.gIni, M.hWipe, DURATION];
  let push = 1;
  for (let i = 0; i < blocos.length - 1; i++) {
    if (f >= blocos[i] && f < blocos[i + 1]) push = 1 + 0.03 * prog(f, blocos[i], blocos[i + 1], EASE.soft);
  }
  return (
    <AbsoluteFill style={{background: C.graf, overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `scale(${push})`}}>
        <FundoEscuro />
        <FundoProduto />
        <Aneis />
        <VitalFundo />
        <CenaIngredientes />
        <Letreiro />
        <CenaResultado />
        <FundoCTA />
        <FrascoHeroi />
        <Orbs />
        <CenaDor />
        <CenaCausa />
        <CenaRevela />
        <CenaBeneficios />
        <CenaFormula />
        <CenaNovo />
        <TextosResultado />
        <CenaCTA />
      </AbsoluteFill>
      <Flash a={M.bFim - 6} dur={22} cor={C.ouroClaro} max={0.95} />
      <Flash a={M.dFim - 5} dur={20} cor="#FFF3D6" max={0.9} />
      <Flash a={S(T.novo2)} dur={14} cor="#FFF3D6" max={0.25} />
      <Vinheta op={escuro ? 0.6 : laranja ? 0.28 : 0.2} cor={escuro ? '0,0,0' : laranja ? '120,40,0' : '90,70,30'} />
      <Grain op={escuro ? 0.1 : 0.07} />
    </AbsoluteFill>
  );
};
