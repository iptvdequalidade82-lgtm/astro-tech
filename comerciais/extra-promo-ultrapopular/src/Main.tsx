import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {C, DURATION, HEAVY, N0, s, VOZ_FILE, W} from './config';
import {EASE, lerp, pop, prog, settle} from './lib/motion';

/* ================= sistema ================= */
const TILT = -5; // a peça inteira vive numa diagonal, como o itálico do "Ultra"
const SOMBRA = `0 0.06em 0 ${C.maroon}`;

/** Fundo: vermelho do selo + xadrez grande e quase invisível que desliza. */
const Fundo: React.FC<{f: number; cor?: string}> = ({f, cor = C.red}) => {
  const d = (f * 0.35) % 240;
  return (
    <AbsoluteFill style={{background: cor}}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse 80% 55% at 50% 38%, rgba(255,70,60,0.55) 0%, rgba(255,70,60,0) 70%), linear-gradient(180deg, rgba(0,0,0,0) 55%, rgba(80,0,6,0.45) 100%)`,
        }}
      />
      <AbsoluteFill
        style={{
          backgroundImage: 'conic-gradient(rgba(255,255,255,0.045) 25%, transparent 0 50%, rgba(255,255,255,0.045) 0 75%, transparent 0)',
          backgroundSize: '240px 240px',
          backgroundPosition: `${d}px ${-d}px`,
          transform: `rotate(${TILT}deg) scale(1.2)`,
        }}
      />
    </AbsoluteFill>
  );
};

const Grao: React.FC<{f: number}> = ({f}) => (
  <AbsoluteFill
    style={{
      backgroundImage: `url(${staticFile('img/grain.png')})`,
      backgroundPosition: `${(f * 37) % 300}px ${(f * 53) % 300}px`,
      opacity: 0.04,
      mixBlendMode: 'overlay',
    }}
  />
);

/** Palavras que sobem por trás de uma linha de corte, no tempo da voz. */
const Linha: React.FC<{
  f: number;
  text: string;
  at: number | number[];
  size: number;
  color?: string;
  peso?: 'heavy' | 'apoio';
  out?: number;
  sombra?: boolean;
}> = ({f, text, at, size, color = C.white, peso = 'heavy', out, sombra = true}) => {
  const words = text.split(' ');
  const heavy = peso === 'heavy';
  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'center',
        gap: `0 ${heavy ? 0.2 : 0.24}em`,
        fontFamily: HEAVY,
        fontWeight: heavy ? 900 : 800,
        fontStyle: heavy ? 'italic' : 'normal',
        fontSize: size,
        letterSpacing: heavy ? '-0.035em' : '-0.01em',
        lineHeight: 1,
        color,
        whiteSpace: 'nowrap',
        textShadow: heavy && sombra ? SOMBRA : undefined,
      }}
    >
      {words.map((w, i) => {
        const a = Array.isArray(at) ? at[Math.min(i, at.length - 1)] : at + i * 3;
        if (f < a - 1) return <span key={i} style={{opacity: 0}}>{w}</span>;
        const p = settle(f, a, 240);
        const ex = out === undefined ? 0 : prog(f, out + i * 2, out + 12 + i * 2, EASE.in);
        return (
          <span key={i} style={{display: 'inline-block', overflow: 'hidden', padding: '0.08em 0.14em 0.2em', margin: '-0.08em -0.14em -0.2em'}}>
            <span style={{display: 'inline-block', transform: `translateY(${(1 - p) * 118 - ex * 118}%)`}}>{w}</span>
          </span>
        );
      })}
    </div>
  );
};

/** Batida: a palavra cai grande e assenta, com tremida curta no quadro. */
const Batida: React.FC<{f: number; at: number; text: string; size: number; color?: string}> = ({f, at, text, size, color = C.yellow}) => {
  if (f < at) return null;
  const p = pop(f, at, {damping: 12, stiffness: 260});
  return (
    <div
      style={{
        textAlign: 'center',
        fontFamily: HEAVY,
        fontWeight: 900,
        fontStyle: 'italic',
        fontSize: size,
        lineHeight: 1,
        letterSpacing: '-0.04em',
        color,
        textShadow: `0 0.05em 0 ${C.maroon}`,
        transform: `scale(${lerp(1.9, 1, p)})`,
        opacity: Math.min(1, (f - at + 1) / 3),
        whiteSpace: 'nowrap',
      }}
    >
      {text}
    </div>
  );
};

const tremor = (f: number, ats: number[]) => {
  let x = 0;
  let y = 0;
  for (const a of ats) {
    const k = f - a;
    if (k >= 0 && k < 14) {
      const amp = 14 * (1 - k / 14);
      x += Math.sin(k * 2.7) * amp;
      y += Math.cos(k * 3.3) * amp * 0.7;
    }
  }
  return `translate(${x}px, ${y}px)`;
};

/* A cruz xadrez do logo (5 quadrados), desenhada em vetor. */
const Cruz: React.FC<{size: number; p?: number; cor?: string}> = ({size, p = 1, cor = C.white}) => {
  const q = size / 3;
  const cells = [
    [1, 0],
    [0, 1],
    [2, 1],
    [1, 2],
    [1, 1],
  ];
  return (
    <svg width={size} height={size} style={{overflow: 'visible'}}>
      {cells.map(([cx, cy], i) => {
        const k = Math.max(0, Math.min(1, p * 5 - i));
        const sz = q * 0.92 * k;
        return <rect key={i} x={cx * q + (q - sz) / 2} y={cy * q + (q - sz) / 2} width={sz} height={sz} fill={i === 4 ? C.yellow : cor} />;
      })}
    </svg>
  );
};

/* ================= transição: xadrez amarelo ================= */
const CORTES = [W('Preparese') - 4, W('Vem2') - 4, W('Ja') - 4, W('Serao') - 4, W('Fique') - 4, W('Ultra2') - 6];
const TILE = 135;
const COLS = 8;
const ROWS = 15;
const Xadrez: React.FC<{f: number}> = ({f}) => {
  const T = CORTES.find((t) => f >= t - 12 && f <= t + 14);
  if (T === undefined) return null;
  const tiles: React.ReactNode[] = [];
  for (let j = 0; j < ROWS; j++)
    for (let i = 0; i < COLS; i++) {
      const par = (i + j) % 2;
      const d = ((i + (ROWS - 1 - j)) / (COLS + ROWS - 2)) * 5 + par * 1.5;
      const entra = prog(f, T - 12 + d, T - 12 + d + 6, EASE.out);
      const sai = prog(f, T + 1 + d, T + 7 + d, EASE.in);
      const k = entra * (1 - sai);
      if (k <= 0.001) continue;
      const sz = TILE * k + 1;
      tiles.push(
        <div
          key={`${i}-${j}`}
          style={{
            position: 'absolute',
            left: i * TILE + (TILE - sz) / 2,
            top: j * TILE - 52 + (TILE - sz) / 2,
            width: sz,
            height: sz,
            background: par ? C.yellow : C.yellowHot,
          }}
        />,
      );
    }
  return <AbsoluteFill style={{transform: `rotate(${TILT}deg) scale(1.16)`}}>{tiles}</AbsoluteFill>;
};

/* cena visível só entre dois cortes */
const Cena: React.FC<{f: number; de: number; ate: number; children: React.ReactNode}> = ({f, de, ate, children}) =>
  f >= de && f < ate ? <AbsoluteFill>{children}</AbsoluteFill> : null;

const Diag: React.FC<{children: React.ReactNode; f?: number; shake?: number[]}> = ({children, f = 0, shake = []}) => (
  <AbsoluteFill style={{transform: `${tremor(f, shake)} rotate(${TILT}deg)`}}>{children}</AbsoluteFill>
);

const pos = (top: number): React.CSSProperties => ({position: 'absolute', left: -100, width: 1280, top});

/* ================= cenas ================= */

// 1 · Atenção, Uruana!
const C1: React.FC<{f: number}> = ({f}) => {
  const a = W('Atencao');
  return (
    <Diag f={f} shake={[a, W('Uruana')]}>
      <div style={{...pos(560), display: 'flex', justifyContent: 'center'}}>
        <Cruz size={150} p={prog(f, 0, 22)} />
      </div>
      <div style={pos(780)}>
        <Batida f={f} at={a - 2} text="ATENÇÃO," size={150} color={C.white} />
      </div>
      <div style={pos(950)}>
        <Batida f={f} at={W('Uruana') - 2} text="URUANA!" size={170} />
      </div>
    </Diag>
  );
};

// 2 · Prepare-se, porque vem aí uma oportunidade EXTRA de economizar!
const C2: React.FC<{f: number}> = ({f}) => (
  <Diag f={f} shake={[W('EXTRA')]}>
    <div style={pos(500)}>
      <Linha f={f} text="Prepare-se," at={W('Preparese')} size={120} />
    </div>
    <div style={pos(650)}>
      <Linha f={f} text="porque vem aí uma" at={[W('porque'), W('vem'), W('ai'), W('uma')]} size={62} peso="apoio" />
    </div>
    <div style={pos(735)}>
      <Linha f={f} text="oportunidade" at={W('oportunidade')} size={116} />
    </div>
    <div style={pos(880)}>
      <Batida f={f} at={W('EXTRA') - 2} text="EXTRA" size={270} />
    </div>
    <div style={pos(1180)}>
      <Linha f={f} text="de economizar!" at={[W('de'), W('economizar')]} size={100} />
    </div>
  </Diag>
);

// 3 · Vem aí a EXTRA PROMO da Drogarias Ultra Popular!
const C3: React.FC<{f: number}> = ({f}) => {
  const tL = W('Drogarias') - 6;
  const sobe = prog(f, tL - 4, tL + 18, EASE.inOut);
  const logo = settle(f, tL, 160);
  const faixa = prog(f, W('PROMO') - 4, W('PROMO') + 10, EASE.out);
  return (
    <Diag f={f} shake={[W('EXTRA2'), W('PROMO')]}>
      <div style={{transform: `translateY(${-sobe * 300}px) scale(${lerp(1, 0.82, sobe)})`, transformOrigin: '50% 40%'}}>
        <div style={pos(560)}>
          <Linha f={f} text="Vem aí a" at={[W('Vem2'), W('ai2'), W('a')]} size={84} />
        </div>
        <div style={pos(670)}>
          <Batida f={f} at={W('EXTRA2') - 2} text="EXTRA" size={280} />
        </div>
        {/* faixa branca com PROMO em vermelho */}
        <div style={{position: 'absolute', left: 0, width: 1080, top: 965, display: 'flex', justifyContent: 'center'}}>
          <div style={{background: C.white, padding: '10px 56px 18px', clipPath: `inset(0 ${(1 - faixa) * 100}% 0 0)`, boxShadow: `0 12px 0 ${C.maroon}`}}>
            <div style={{fontFamily: HEAVY, fontWeight: 900, fontStyle: 'italic', fontSize: 190, lineHeight: 1, letterSpacing: '-0.04em', color: C.red}}>PROMO</div>
          </div>
        </div>
      </div>
      <div style={{position: 'absolute', left: 0, width: 1080, top: 1030, display: 'flex', justifyContent: 'center', opacity: Math.min(1, logo * 1.5)}}>
        <div style={{transform: `translateY(${(1 - logo) * 120}px) scale(${lerp(0.8, 1, logo)})`}}>
          <div style={{textAlign: 'center', fontFamily: HEAVY, fontWeight: 800, fontSize: 52, color: C.white, marginBottom: 18, opacity: prog(f, W('da') - 4, W('da') + 6)}}>da</div>
          <Img src={staticFile('img/logo.png')} style={{width: 760, display: 'block'}} />
        </div>
      </div>
    </Diag>
  );
};

// 4 · Já salve essas datas! Dias 17 e 18 de dezembro, quinta e sexta-feira!
const Data: React.FC<{f: number; at: number; n: string; dia: string; diaAt: number; x: number}> = ({f, at, n, dia, diaAt, x}) => {
  if (f < at - 2) return null;
  const p = pop(f, at - 2, {damping: 11, stiffness: 230});
  return (
    <div style={{position: 'absolute', left: x, top: 760, width: 400}}>
      <div
        style={{
          width: 400,
          height: 400,
          background: C.yellow,
          boxShadow: `0 16px 0 ${C.maroon}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transform: `scale(${p}) rotate(${(1 - p) * -18}deg)`,
        }}
      >
        <div style={{fontFamily: HEAVY, fontWeight: 900, fontStyle: 'italic', fontSize: 270, lineHeight: 1, letterSpacing: '-0.06em', color: C.red, marginTop: -10}}>{n}</div>
      </div>
      <div style={{marginTop: 42}}>
        <div style={{display: 'flex', justifyContent: 'center'}}>
          <Linha f={f} text={dia} at={diaAt} size={70} />
        </div>
      </div>
    </div>
  );
};

const C4: React.FC<{f: number}> = ({f}) => (
  <Diag f={f} shake={[W('dezessete'), W('dezoito')]}>
    <div style={pos(420)}>
      <Linha f={f} text="Já salve" at={[W('Ja'), W('salve')]} size={110} />
    </div>
    <div style={pos(540)}>
      <Linha f={f} text="essas datas!" at={[W('essas'), W('datas')]} size={110} color={C.yellow} />
    </div>
    <Data f={f} at={W('dezessete')} n="17" dia="quinta" diaAt={W('quinta')} x={100} />
    <Data f={f} at={W('dezoito')} n="18" dia="sexta-feira" diaAt={W('sexta')} x={580} />
    <div style={pos(1360)}>
      <Linha f={f} text="de dezembro" at={[W('de2'), W('dezembro')]} size={110} />
    </div>
  </Diag>
);

// 5 · Serão dois dias de ofertas imperdíveis e muita economia!
const C5: React.FC<{f: number}> = ({f}) => (
  <Diag f={f} shake={[W('dois')]}>
    <div style={pos(470)}>
      <Linha f={f} text="Serão" at={W('Serao')} size={72} peso="apoio" />
    </div>
    <div style={pos(560)}>
      <Batida f={f} at={W('dois') - 2} text="2 DIAS" size={250} />
    </div>
    <div style={pos(860)}>
      <Linha f={f} text="de ofertas" at={[W('de3'), W('ofertas')]} size={116} />
    </div>
    <div style={pos(990)}>
      <Linha f={f} text="imperdíveis" at={W('imperdiveis')} size={130} color={C.yellow} />
    </div>
    <div style={pos(1170)}>
      <Linha f={f} text="e muita economia!" at={[W('e3'), W('muita'), W('economia')]} size={84} />
    </div>
  </Diag>
);

// 6 · Fique de olho e não perca!  — o olho é um ícone de linha que pisca
const Olho: React.FC<{f: number; at: number}> = ({f, at}) => {
  const d = prog(f, at, at + 22, EASE.inOut);
  const blink = f > at + 40 && f < at + 50 ? 1 - Math.sin(((f - at - 40) / 10) * Math.PI) : 1;
  return (
    <svg width={300} height={180} viewBox="0 0 300 180" style={{overflow: 'visible'}}>
      <path d="M20 90 Q150 -20 280 90 Q150 200 20 90 Z" fill="none" stroke={C.white} strokeWidth={16} strokeLinejoin="round" pathLength={1} strokeDasharray={`${d} 1`} />
      <g transform={`translate(150 90) scale(1 ${blink})`} opacity={prog(f, at + 14, at + 24)}>
        <circle r={44} fill={C.yellow} />
        <circle r={18} fill={C.maroon} />
      </g>
    </svg>
  );
};

const C6: React.FC<{f: number}> = ({f}) => (
  <Diag f={f} shake={[W('perca')]}>
    <div style={{...pos(520), display: 'flex', justifyContent: 'center'}}>
      <Olho f={f} at={W('Fique') - 4} />
    </div>
    <div style={pos(780)}>
      <Linha f={f} text="Fique de olho" at={[W('Fique'), W('de4'), W('olho')]} size={120} />
    </div>
    <div style={pos(930)}>
      <Batida f={f} at={W('e4')} text="e não perca!" size={130} />
    </div>
  </Diag>
);

// 7 · Ultra Popular Uruana. Aqui, a economia é EXTRA!  — selo enviado + batida final
const C7: React.FC<{f: number}> = ({f}) => {
  const a = W('Ultra2') - 4;
  const p = pop(f, a, {damping: 13, stiffness: 150});
  const respira = 1 + 0.012 * Math.sin((f - a) / 22);
  return (
    <AbsoluteFill style={{transform: tremor(f, [W('EXTRA3')])}}>
      <div style={{position: 'absolute', left: 0, width: 1080, top: 300, display: 'flex', justifyContent: 'center'}}>
        <Img
          src={staticFile('img/selo.png')}
          style={{width: 720, transform: `scale(${p * respira}) rotate(${(1 - p) * -200}deg)`, filter: 'drop-shadow(0 24px 30px rgba(60,0,6,0.45))'}}
        />
      </div>
      <AbsoluteFill style={{transform: `rotate(${TILT}deg)`}}>
        <div style={pos(1110)}>
          <Linha f={f} text="Aqui, a economia é" at={[W('Aqui'), W('a2'), W('economia2'), W('e5')]} size={84} />
        </div>
        <div style={pos(1225)}>
          <Batida f={f} at={W('EXTRA3') - 2} text="EXTRA!" size={230} />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ================= montagem ================= */
export const Main: React.FC = () => {
  const f = useCurrentFrame();
  const [c2, c3, c4, c5, c6, c7] = CORTES;
  // fundo alterna: vermelho, vermelho-escuro nas cenas de dado
  const fundo = f >= c4 && f < c5 ? C.redDeep : C.red;
  return (
    <AbsoluteFill style={{background: C.red}}>
      <Fundo f={f} cor={fundo} />
      <Cena f={f} de={0} ate={c2}>
        <C1 f={f} />
      </Cena>
      <Cena f={f} de={c2} ate={c3}>
        <C2 f={f} />
      </Cena>
      <Cena f={f} de={c3} ate={c4}>
        <C3 f={f} />
      </Cena>
      <Cena f={f} de={c4} ate={c5}>
        <C4 f={f} />
      </Cena>
      <Cena f={f} de={c5} ate={c6}>
        <C5 f={f} />
      </Cena>
      <Cena f={f} de={c6} ate={c7}>
        <C6 f={f} />
      </Cena>
      <Cena f={f} de={c7} ate={DURATION + 1}>
        <C7 f={f} />
      </Cena>
      <Xadrez f={f} />
      <Grao f={f} />
      <Sequence from={s(N0)}>
        <Audio src={staticFile(VOZ_FILE)} />
      </Sequence>
    </AbsoluteFill>
  );
};
