import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {CameraMotionBlur} from '@remotion/motion-blur';
import {C, HEAVY, N0, s, VOZ_FILE, W} from './config';
import {CMark, Fundo, Grao, Icone, Logotipo, Words} from './kit';
import {EASE, lerp, pop, prog} from './lib/motion';

const abs = (top: number, extra: React.CSSProperties = {}): React.CSSProperties => ({position: 'absolute', left: 0, width: 1080, top, ...extra});

/* =====================================================================
 * O "C" herói: atravessa o vídeo inteiro. Começa como fundo, vira o
 * ícone de carregamento, entra no avatar dos Stories e fecha como logo.
 * ===================================================================== */
type KF = [number, number, number, number, number]; // frame, x, y, tamanho, opacidade
const heroKeys = (): KF[] => [
  [W('sabe') - 12, 1010, 980, 1720, 0],
  [W('sabe') + 22, 990, 960, 1660, 0.17],
  [W('No') - 26, 960, 940, 1600, 0.17],
  [W('No') + 10, 540, 740, 560, 1],
  [W('Vem') - 12, 540, 740, 560, 1],
  [W('Vem') + 16, 540, 410, 330, 1],
  [W('Voce') - 10, 540, 410, 330, 1],
  [W('Voce') + 18, 540, 300, 190, 1],
  [W('Fique') - 14, 540, 300, 190, 1],
  [W('Fique') + 16, 540, 690, 290, 1],
  [W('Voce3') - 10, 540, 690, 290, 1],
  [W('Voce3') + 18, 540, 470, 200, 1],
  [W('fim') - 6, 540, 470, 200, 1],
  [W('fim') + 26, 540, 760, 500, 1],
];

const hero = (f: number) => {
  const K = heroKeys();
  if (f <= K[0][0]) return {x: K[0][1], y: K[0][2], size: K[0][3], op: 0};
  for (let i = 0; i < K.length - 1; i++) {
    const [a, ...va] = K[i];
    const [b, ...vb] = K[i + 1];
    if (f <= b) {
      const t = prog(f, a, b, EASE.inOut);
      return {x: lerp(va[0], vb[0], t), y: lerp(va[1], vb[1], t), size: lerp(va[2], vb[2], t), op: lerp(va[3], vb[3], t)};
    }
  }
  const l = K[K.length - 1];
  return {x: l[1], y: l[2], size: l[3], op: l[4]};
};

/** Progresso do "carregamento": anda em degraus, um por frase. */
const carga = (f: number) => {
  const tNo = W('No');
  if (f < tNo - 26) return 1;
  let p = lerp(1, 0.05, prog(f, tNo - 26, tNo + 10, EASE.inOut));
  const passos: [number, number][] = [
    [W('site1') - 4, 0.13],
    [W('ai'), 0.24],
    [W('Certo2'), 0.35],
    [W('exclusivas'), 0.45],
    [W('clientes'), 0.54],
    [W('precos'), 0.63],
    [W('precisa'), 0.72],
    [W('casa'), 0.81],
    [W('Stories'), 0.88],
    [W('ar'), 0.96],
    [W('fim') + 2, 1],
  ];
  for (const [fk, v] of passos) p = lerp(p, v, prog(f, fk, fk + 26, EASE.out));
  return p;
};

/** Giro dos anéis: lento como fundo, rápido como "carregando", trava em 0 no logo final. */
const giro = (f: number): [number, number, number] => {
  const a = W('No') - 26;
  const lento = [0.12, -0.18, 0.26];
  const rapido = [1.3, -2.1, 3.2];
  const trava = 1 - prog(f, W('fim') - 6, W('fim') + 26, EASE.inOut);
  return lento.map((v, i) => {
    const ang = f < a ? v * f : v * a + rapido[i] * (f - a);
    return (ang % 360) * trava;
  }) as [number, number, number];
};

const Heroi: React.FC<{f: number}> = ({f}) => {
  const h = hero(f);
  if (h.op <= 0.001) return null;
  const p = carga(f);
  const pp: [number, number, number] = [p, Math.min(1, p * 1.08), Math.min(1, p * 1.16)];
  const site = pop(f, W('site1'), {damping: 9, stiffness: 220});
  const bump = f >= W('site1') && f < W('site1') + 60 ? 1 + Math.sin(Math.min(1, site) * Math.PI) * 0.06 : 1;
  const noAvatar = prog(f, W('Fique') - 8, W('Fique') + 14) * (1 - prog(f, W('fim') - 6, W('fim') + 14));
  const track = noAvatar > 0.5 ? 'rgba(10,8,114,0.08)' : f >= W('No') - 10 ? 'rgba(255,255,255,0.10)' : undefined;
  const sz = h.size * bump;
  return (
    <div style={{position: 'absolute', left: h.x - sz / 2, top: h.y - sz / 2, width: sz, height: sz, opacity: h.op}}>
      <CMark id="heroi" size={sz} p={pp} spin={giro(f)} track={track} />
    </div>
  );
};

/* ---------- Stories: avatar branco + anel girando (atrás do herói) ---------- */
const Avatar: React.FC<{f: number}> = ({f}) => {
  const a = W('Fique') - 8;
  const z = W('fim') - 6;
  if (f < a || f > z + 20) return null;
  const h = hero(f);
  const inn = pop(f, a, {damping: 14, stiffness: 160});
  const out = prog(f, z, z + 16, EASE.in);
  const d = h.size * 1.5 * Math.min(1.05, inn) * (1 - out * 0.4);
  const ring = h.size * 1.78 * Math.min(1.05, inn) * (1 - out * 0.4);
  const p = carga(f);
  const r = 100;
  const circ = 2 * Math.PI * r;
  return (
    <div style={{opacity: 1 - out}}>
      <svg
        width={ring}
        height={ring}
        viewBox="-110 -110 220 220"
        style={{position: 'absolute', left: h.x - ring / 2, top: h.y - ring / 2, overflow: 'visible'}}
      >
        <defs>
          <linearGradient id="story" x1="0" y1="1" x2="1" y2="0">
            <stop offset="0" stopColor={C.lime} />
            <stop offset="1" stopColor={C.limeHi} />
          </linearGradient>
        </defs>
        {/* trilho tracejado girando, como Stories carregando */}
        <circle r={r} fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth={5} strokeDasharray="10 7" transform={`rotate(${f * 0.9})`} />
        {/* preenchimento: acompanha o carregamento do site */}
        <circle r={r} fill="none" stroke="url(#story)" strokeWidth={6.5} strokeLinecap="round" strokeDasharray={`${circ * p} ${circ}`} transform="rotate(-90)" />
      </svg>
      <div
        style={{
          position: 'absolute',
          left: h.x - d / 2,
          top: h.y - d / 2,
          width: d,
          height: d,
          borderRadius: '50%',
          background: C.white,
          boxShadow: '0 30px 80px rgba(3,2,40,0.45)',
        }}
      />
    </div>
  );
};

/* =====================================================================
 * A — "Ô, vizinho de Santa Mônica": o anel verde orbita o nome do bairro
 * ===================================================================== */
const CY = 1075;
const Orbita: React.FC<{f: number; half: 'back' | 'front'}> = ({f, half}) => {
  const tX = W('sabe') - 16;
  if (f > tX + 26) return null;
  const p = prog(f, 0, 50, EASE.out);
  const k = prog(f, tX, tX + 24, EASE.in);
  const tilt = lerp(lerp(30, 72, prog(f, 0, 60, EASE.out)), 0, k);
  const sc = lerp(0.7, 1, p) * lerp(1, 4.4, k);
  const spin = f * 1.25 - (1 - p) * 220;
  const R1 = 470;
  const R2 = 540;
  const c1 = 2 * Math.PI * R1;
  const c2 = 2 * Math.PI * R2;
  return (
    <AbsoluteFill style={{clipPath: half === 'back' ? `inset(0 0 ${1920 - CY}px 0)` : `inset(${CY}px 0 0 0)`, opacity: 1 - prog(f, tX + 14, tX + 26)}}>
      <div style={{position: 'absolute', left: 540 - 600, top: CY - 600, width: 1200, height: 1200, perspective: 1700}}>
        <svg width={1200} height={1200} viewBox="-600 -600 1200 1200" style={{transform: `rotateX(${tilt}deg) scale(${sc})`, overflow: 'visible'}}>
          <circle r={R2} fill="none" stroke={C.blueHi} strokeWidth={22} strokeDasharray={`${c2 * 0.767 * p} ${c2}`} transform={`rotate(${42 - spin * 0.6})`} />
          <circle r={R1} fill="none" stroke={C.lime} strokeWidth={62} strokeDasharray={`${c1 * 0.767 * p} ${c1}`} transform={`rotate(${42 + spin})`} />
        </svg>
      </div>
    </AbsoluteFill>
  );
};

const CenaA: React.FC<{f: number}> = ({f}) => {
  const tX = W('sabe') - 16;
  if (f > tX + 26) return null;
  const k = prog(f, tX, tX + 22, EASE.in);
  return (
    <AbsoluteFill style={{transform: `translateY(${-k * 260}px) scale(${1 + k * 0.15})`, opacity: 1 - k, filter: k > 0.02 ? `blur(${k * 14}px)` : undefined}}>
      <div style={abs(560)}>
        <Words f={f} text="Ô, vizinho de" at={[W('O'), W('vizinho'), W('de')]} size={112} />
      </div>
      <div style={abs(690)}>
        <Words f={f} text="Santa" at={W('Santa')} size={240} color={C.lime} />
      </div>
      <div style={abs(975)}>
        <Words f={f} text="Mônica," at={W('Monica')} size={196} />
      </div>
    </AbsoluteFill>
  );
};

/* =====================================================================
 * B — a pergunta, numa coluna que rola como uma página
 * ===================================================================== */
const CenaB: React.FC<{f: number}> = ({f}) => {
  const a = W('sabe') - 4;
  const z = W('No') - 22;
  if (f < a || f > z + 30) return null;
  const scroll = 430 * prog(f, W('que') - 12, W('que') + 20, EASE.inOut) + 140 * prog(f, z, z + 26, EASE.in);
  return (
    <div style={{position: 'absolute', left: 92, top: 560 - scroll, width: 960}}>
      <div style={{position: 'absolute', top: 0}}>
        <Words f={f} align="left" heavy={false} text="sabe onde vão" at={[W('sabe'), W('onde'), W('vao')]} size={76} out={z} />
      </div>
      <div style={{position: 'absolute', top: 100}}>
        <Words f={f} align="left" text="aparecer" at={W('aparecer')} size={172} out={z} />
      </div>
      <div style={{position: 'absolute', top: 300}}>
        <Words f={f} align="left" text="as ofertas" at={[W('as'), W('ofertas1')]} size={156} color={C.lime} out={z} />
      </div>
      <div style={{position: 'absolute', top: 535}}>
        <Words f={f} align="left" heavy={false} text="que você só encontra" at={[W('que'), W('voce'), W('so'), W('encontra')]} size={76} out={z} />
      </div>
      <div style={{position: 'absolute', top: 635}}>
        <Words f={f} align="left" text="no delivery" at={[W('no'), W('delivery1')]} size={142} out={z} />
      </div>
      <div style={{position: 'absolute', top: 825}}>
        <Words f={f} align="left" text="da Compre Certo?" at={[W('da'), W('Compre1'), W('Certo1')]} size={92} color={C.lime} out={z} />
      </div>
    </div>
  );
};

/* =====================================================================
 * C — "No nosso novo site!"  (o C vira o ícone de carregar)
 * ===================================================================== */
const CenaC: React.FC<{f: number}> = ({f}) => {
  const a = W('No') - 2;
  const z = W('Vem') - 16;
  if (f < a || f > z + 30) return null;
  return (
    <>
      <div style={abs(1100)}>
        <Words f={f} heavy={false} text="No nosso" at={[W('No'), W('nosso')]} size={80} out={z} />
      </div>
      <div style={abs(1196)}>
        <Words f={f} text="novo site!" at={[W('novo'), W('site1')]} size={160} colors={{1: C.lime}} out={z} />
      </div>
    </>
  );
};

/* =====================================================================
 * D — "Vem aí o site da Compre Certo, com ofertas exclusivas…"
 * ===================================================================== */
const CenaD: React.FC<{f: number}> = ({f}) => {
  const a = W('Vem') - 2;
  const z = W('Voce') - 16;
  if (f < a || f > z + 30) return null;
  const o1 = W('com') - 20;
  const o2 = W('para') - 18;
  return (
    <>
      {f < o1 + 30 && (
        <>
          <div style={abs(660)}>
            <Words f={f} text="Vem aí" at={[W('Vem'), W('ai')]} size={228} out={o1} />
          </div>
          <div style={abs(925)}>
            <Words f={f} heavy={false} text="o site da" at={[W('o'), W('site2'), W('da2')]} size={84} out={o1} />
          </div>
          <div style={abs(1030)}>
            <Words f={f} text="Compre Certo" at={[W('Compre2'), W('Certo2')]} size={114} color={C.lime} out={o1} />
          </div>
        </>
      )}
      {f >= W('com') - 2 && f < o2 + 30 && (
        <>
          <div style={abs(670)}>
            <Words f={f} heavy={false} text="com" at={W('com')} size={84} out={o2} />
          </div>
          <div style={abs(770)}>
            <Words f={f} text="ofertas" at={W('ofertas2')} size={218} out={o2} />
          </div>
          <div style={abs(1010)}>
            <Words f={f} text="exclusivas" at={W('exclusivas')} size={150} color={C.lime} out={o2} />
          </div>
        </>
      )}
      {f >= W('para') - 2 && (
        <>
          <div style={abs(720)}>
            <Words f={f} heavy={false} text="para todos os nossos" at={[W('para'), W('todos'), W('os'), W('nossos')]} size={78} out={z} />
          </div>
          <div style={abs(822)}>
            <Words f={f} text="clientes." at={W('clientes')} size={188} out={z} />
          </div>
        </>
      )}
    </>
  );
};

/* =====================================================================
 * E — "Você vai poder…": três páginas que deslizam como um carrossel
 * ===================================================================== */
const CenaE: React.FC<{f: number}> = ({f}) => {
  const a = W('Voce') - 2;
  const z = W('Fique') - 16;
  if (f < a || f > z + 30) return null;
  const s1 = W('escolher') - 14;
  const s2 = W('pedir') - 14;
  const pg = prog(f, s1, s1 + 20, EASE.inOut) + prog(f, s2, s2 + 20, EASE.inOut);
  const sair = prog(f, z, z + 22, EASE.in);
  const pag = (i: number, children: React.ReactNode, top = 0) => (
    <div style={{position: 'absolute', left: i * 1080, top, width: 1080, height: 1920}}>{children}</div>
  );
  const iconeEm = (nome: 'tag' | 'check' | 'casa', at: number) => (
    <div style={{position: 'absolute', left: 540 - 150, top: 640, width: 300, height: 300, borderRadius: '50%', background: 'rgba(255,255,255,0.06)', boxShadow: 'inset 0 0 0 3px rgba(141,198,63,0.35)', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
      <Icone f={f} at={at} nome={nome} size={170} />
    </div>
  );
  return (
    <AbsoluteFill style={{opacity: 1 - sair, transform: `translateY(${-sair * 120}px)`}}>
      <div style={abs(470)}>
        <Words f={f} heavy={false} text="Você vai poder" at={[W('Voce'), W('vai'), W('poder')]} size={74} out={z} />
      </div>
      <div style={{position: 'absolute', left: -pg * 1080, top: 0, width: 3240, height: 1920}}>
        {pag(
          0,
          <>
            {iconeEm('tag', W('conferir') - 4)}
            <div style={abs(1010)}>
              <Words f={f} heavy={false} text="conferir os" at={[W('conferir'), W('os2')]} size={70} />
            </div>
            <div style={abs(1100)}>
              <Words f={f} text="preços especiais" at={[W('precos'), W('especiais')]} size={94} />
            </div>
            <div style={abs(1215)}>
              <Words f={f} text="do delivery" at={[W('do'), W('delivery2')]} size={94} color={C.lime} />
            </div>
          </>,
        )}
        {pag(
          1,
          <>
            {iconeEm('check', W('escolher') + 2)}
            <div style={abs(1010)}>
              <Words f={f} text="escolher" at={W('escolher')} size={176} />
            </div>
            <div style={abs(1200)}>
              <Words f={f} text="o que precisa" at={[W('o2'), W('que2'), W('precisa')]} size={112} color={C.lime} />
            </div>
          </>,
        )}
        {pag(
          2,
          <>
            {iconeEm('casa', W('pedir') + 2)}
            <div style={abs(1010)}>
              <Words f={f} text="pedir sem" at={[W('pedir'), W('sem')]} size={150} />
            </div>
            <div style={abs(1185)}>
              <Words f={f} text="sair de casa." at={[W('sair'), W('de2'), W('casa')]} size={124} color={C.lime} />
            </div>
          </>,
        )}
      </div>
      {/* paginação */}
      <div style={{position: 'absolute', top: 1440, left: 0, width: 1080, display: 'flex', justifyContent: 'center', gap: 16, opacity: prog(f, W('conferir'), W('conferir') + 20)}}>
        {[0, 1, 2].map((i) => {
          const on = Math.max(0, 1 - Math.abs(pg - i));
          return <div key={i} style={{height: 16, width: 16 + on * 44, borderRadius: 8, background: on > 0.5 ? C.lime : 'rgba(255,255,255,0.3)'}} />;
        })}
      </div>
    </AbsoluteFill>
  );
};

/* =====================================================================
 * F — "Fique de olho nos nossos Stories…"
 * ===================================================================== */
const CenaF: React.FC<{f: number}> = ({f}) => {
  const a = W('Fique') - 2;
  const z = W('Voce3') - 14;
  if (f < a || f > z + 30) return null;
  const o1 = W('quando') - 14;
  return (
    <>
      {f < o1 + 30 && (
        <>
          <div style={abs(1000)}>
            <Words f={f} text="Fique de olho" at={[W('Fique'), W('de3'), W('olho')]} size={118} out={o1} />
          </div>
          <div style={abs(1150)}>
            <Words f={f} heavy={false} text="nos nossos" at={[W('nos'), W('nossos2')]} size={78} out={o1} />
          </div>
          <div style={abs(1240)}>
            <Words f={f} text="Stories" at={W('Stories')} size={226} color={C.lime} out={o1} />
          </div>
        </>
      )}
      {f >= W('quando') - 2 && (
        <>
          <div style={abs(1040)}>
            <Words f={f} heavy={false} text="quando o site" at={[W('quando'), W('o3'), W('site3')]} size={84} out={z} />
          </div>
          <div style={abs(1140)}>
            <Words f={f} text="entrar no ar." at={[W('entrar'), W('no2'), W('ar')]} size={126} out={z} />
          </div>
        </>
      )}
    </>
  );
};

/* =====================================================================
 * G — "Você não vai querer perder as primeiras ofertas!" + assinatura
 * ===================================================================== */
const CenaG: React.FC<{f: number}> = ({f}) => {
  const a = W('Voce3') - 2;
  const z = W('fim') - 10;
  if (f < a) return null;
  const tL = W('fim') + 14;
  const pill = pop(f, tL + 34, {damping: 12, stiffness: 180});
  return (
    <>
      {f < z + 30 && (
        <>
          <div style={abs(745)}>
            <Words f={f} heavy={false} text="Você não vai" at={[W('Voce3'), W('nao'), W('vai2')]} size={80} out={z} />
          </div>
          <div style={abs(840)}>
            <Words f={f} text="querer perder" at={[W('querer'), W('perder')]} size={116} out={z} />
          </div>
          <div style={abs(990)}>
            <Words f={f} text="as primeiras" at={[W('as2'), W('primeiras')]} size={124} color={C.lime} out={z} />
          </div>
          <div style={abs(1125)}>
            <Words f={f} text="ofertas!" at={W('ofertas3')} size={204} out={z} />
          </div>
        </>
      )}
      {f >= tL && (
        <>
          <div style={{position: 'absolute', left: 540 - 360, top: 1060, opacity: prog(f, tL, tL + 10)}}>
            <Logotipo width={720} reveal={prog(f, tL, tL + 30, EASE.inOut)} />
          </div>
          <div style={{position: 'absolute', left: 0, width: 1080, top: 1330, display: 'flex', justifyContent: 'center'}}>
            <div
              style={{
                transform: `scale(${Math.min(1.04, pill)})`,
                opacity: f >= tL + 34 ? 1 : 0,
                background: C.lime,
                color: C.navy,
                fontFamily: HEAVY,
                fontStyle: 'italic',
                fontWeight: 900,
                fontSize: 64,
                letterSpacing: '-0.02em',
                padding: '20px 46px 24px',
                borderRadius: 999,
              }}
            >
              Vem aí o site
            </div>
          </div>
        </>
      )}
    </>
  );
};

/* ===================================================================== */
const Cenas: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Fundo f={f} />
      <Orbita f={f} half="back" />
      <CenaA f={f} />
      <Orbita f={f} half="front" />
      <Avatar f={f} />
      <Heroi f={f} />
      <CenaB f={f} />
      <CenaC f={f} />
      <CenaD f={f} />
      <CenaE f={f} />
      <CenaF f={f} />
      <CenaG f={f} />
      <Grao f={f} />
    </AbsoluteFill>
  );
};

const BLUR: [number, number][] = [
  [W('sabe') - 18, W('sabe') + 12],
  [W('No') - 28, W('No') + 12],
  [W('Vem') - 14, W('Vem') + 18],
  [W('com') - 22, W('com') - 2],
  [W('para') - 20, W('para')],
  [W('Voce') - 12, W('Voce') + 20],
  [W('escolher') - 16, W('escolher') + 8],
  [W('pedir') - 16, W('pedir') + 8],
  [W('Fique') - 16, W('Fique') + 18],
  [W('Voce3') - 14, W('Voce3') + 20],
  [W('fim') - 10, W('fim') + 28],
];

export const Main: React.FC = () => {
  const f = useCurrentFrame();
  const fast = BLUR.some(([a, b]) => f >= a && f <= b);
  return (
    <AbsoluteFill style={{background: C.navy}}>
      {fast ? (
        <CameraMotionBlur samples={6} shutterAngle={180}>
          <Cenas />
        </CameraMotionBlur>
      ) : (
        <Cenas />
      )}
      <Sequence from={s(N0)}>
        <Audio src={staticFile(VOZ_FILE)} />
      </Sequence>
    </AbsoluteFill>
  );
};

