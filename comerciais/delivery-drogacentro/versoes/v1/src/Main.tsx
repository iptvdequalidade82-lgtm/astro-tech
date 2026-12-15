import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {C, DURATION, HEAVY, INFO, N0, s, VOZ_FILE, W} from './config';
import {EASE, lerp, pop, prog, settle} from './lib/motion';

/* ================= tipografia ================= */
const Linha: React.FC<{
  f: number;
  text: string;
  at: number | number[];
  size: number;
  color?: string;
  peso?: 900 | 800 | 700;
  colors?: Record<number, string>;
}> = ({f, text, at, size, color = C.ink, peso = 900, colors = {}}) => {
  const words = text.split(' ');
  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'center',
        gap: `0 ${peso === 900 ? 0.22 : 0.26}em`,
        fontFamily: HEAVY,
        fontWeight: peso,
        fontSize: size,
        letterSpacing: peso === 900 ? '-0.04em' : '-0.015em',
        lineHeight: 1,
        color,
        whiteSpace: 'nowrap',
      }}
    >
      {words.map((w, i) => {
        const a = Array.isArray(at) ? at[Math.min(i, at.length - 1)] : at + i * 3;
        if (f < a - 1) return <span key={i} style={{opacity: 0}}>{w}</span>;
        const p = settle(f, a, 230);
        return (
          <span key={i} style={{display: 'inline-block', overflow: 'hidden', padding: '0.1em 0.06em 0.18em', margin: '-0.1em -0.06em -0.18em'}}>
            <span style={{display: 'inline-block', color: colors[i] ?? color, transform: `translateY(${(1 - p) * 115}%)`}}>{w}</span>
          </span>
        );
      })}
    </div>
  );
};

const L: React.FC<{top: number; children: React.ReactNode}> = ({top, children}) => (
  <div style={{position: 'absolute', left: 0, width: 1080, top}}>{children}</div>
);
const Centro: React.FC<{top: number; children: React.ReactNode; style?: React.CSSProperties}> = ({top, children, style}) => (
  <div style={{position: 'absolute', left: 0, width: 1080, top, display: 'flex', justifyContent: 'center', ...style}}>{children}</div>
);

/** Marca-texto amarelo que corre por trás de uma palavra. */
const Marca: React.FC<{f: number; at: number; top: number; w: number; h: number; cor?: string}> = ({f, at, top, w, h, cor = C.yellow}) => {
  const p = prog(f, at, at + 16, EASE.inOut);
  return <div style={{position: 'absolute', left: (1080 - w) / 2, top, width: w * p, height: h, background: cor, transform: 'skewX(-12deg)'}} />;
};

/* ================= ilustração em traço ================= */
type Traco = {d: string; fill?: string};
/** Desenha o traço preto e, depois, a cor entra deslocada por trás (impressão fora de registro). */
const Desenho: React.FC<{f: number; at: number; tracos: Traco[]; vb: string; w: number; stroke?: number; dur?: number}> = ({
  f,
  at,
  tracos,
  vb,
  w,
  stroke = 7,
  dur = 26,
}) => {
  const [, , vw, vh] = vb.split(' ').map(Number);
  const h = (w * vh) / vw;
  return (
    <svg width={w} height={h} viewBox={vb} style={{overflow: 'visible', display: 'block'}}>
      {tracos.map((t, i) =>
        t.fill ? (
          <path
            key={`c${i}`}
            d={t.d}
            fill={t.fill}
            transform={`translate(${lerp(0, 7, prog(f, at + 10 + i * 3, at + 26 + i * 3))} ${lerp(0, 7, prog(f, at + 10 + i * 3, at + 26 + i * 3))})`}
            opacity={prog(f, at + 8 + i * 3, at + 18 + i * 3)}
          />
        ) : null,
      )}
      {tracos.map((t, i) => {
        const p = prog(f, at + i * 3, at + dur + i * 3, EASE.inOut);
        return (
          <path
            key={i}
            d={t.d}
            pathLength={1}
            fill="none"
            stroke={C.ink}
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray={`${p} 1`}
            opacity={p > 0.001 ? 1 : 0}
          />
        );
      })}
    </svg>
  );
};

const PILULA: Traco[] = [
  {d: 'M24 78 L70 32 A23 23 0 0 1 102 64 L56 110 A23 23 0 0 1 24 78 Z', fill: C.yellow},
  {d: 'M24 78 L47 55 L79 87 L56 110 A23 23 0 0 1 24 78 Z', fill: C.red},
];
const PERFUME: Traco[] = [
  {d: 'M26 52 H94 Q102 52 102 60 V104 Q102 112 94 112 H26 Q18 112 18 104 V60 Q18 52 26 52 Z', fill: C.yellow},
  {d: 'M48 52 V38 H72 V52'},
  {d: 'M42 38 V18 H78 V38 Z', fill: C.red},
];
const CRUZ: Traco[] = [{d: 'M44 12 H76 V44 H108 V76 H76 V108 H44 V76 H12 V44 H44 Z', fill: C.red}];
const SOFA: Traco[] = [
  {d: 'M64 30 Q64 14 80 14 H320 Q336 14 336 30 V118 H64 Z', fill: C.yellow},
  {d: 'M200 18 V118'},
  {d: 'M60 118 H340 V168 H60 Z', fill: C.red},
  {d: 'M18 98 Q18 80 36 80 H60 V196 H18 Z', fill: C.red},
  {d: 'M340 80 H364 Q382 80 382 98 V196 H340 Z', fill: C.red},
  {d: 'M18 196 H382'},
  {d: 'M46 196 V226'},
  {d: 'M354 196 V226'},
];
const BALAO: Traco[] = [{d: 'M30 10 H350 Q370 10 370 30 V170 Q370 190 350 190 H120 L64 228 L78 190 H30 Q10 190 10 170 V30 Q10 10 30 10 Z'}];
const CASA: Traco[] = [
  {d: 'M14 60 L60 20 L106 60'},
  {d: 'M26 52 V108 H94 V52', fill: C.yellow},
  {d: 'M50 108 V80 H70 V108 Z', fill: C.red},
];
const MOTO: Traco[] = [
  {d: 'M42 112 m-22 0 a22 22 0 1 0 44 0 a22 22 0 1 0 -44 0'},
  {d: 'M160 112 m-22 0 a22 22 0 1 0 44 0 a22 22 0 1 0 -44 0'},
  {d: 'M42 112 H118 L146 62 H168'},
  {d: 'M64 84 H112'},
  {d: 'M146 62 L156 40 H176'},
  {d: 'M14 36 H76 V82 H14 Z', fill: C.red},
];

/* ================= transição: o risco do símbolo ================= */
const CORTES = [W('Calma') - 6, W('E') - 4, W('Faca') - 4, W('Precisou2') - 4, W('Nosso') - 4];
const RISCO = 'M -500 2500 C 100 1700, 700 600, 1700 -500';
const Risco: React.FC<{f: number}> = ({f}) => {
  const T = CORTES.find((t) => f >= t - 11 && f <= t + 12);
  if (T === undefined) return null;
  const cobre = prog(f, T - 11, T, EASE.in);
  const descobre = prog(f, T, T + 12, EASE.out);
  const seg = (a: number, b: number) => `0 ${a} ${Math.max(0, b - a)} 2`;
  const am = prog(f, T - 13, T - 2, EASE.in);
  const amD = prog(f, T + 2, T + 12, EASE.out);
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <path d={RISCO} fill="none" stroke={C.red} strokeWidth={2600} pathLength={1} strokeDasharray={seg(descobre, cobre)} />
        <path d={RISCO} fill="none" stroke={C.yellow} strokeWidth={260} pathLength={1} strokeDasharray={seg(amD, am)} transform="translate(-60 60)" />
      </svg>
    </AbsoluteFill>
  );
};

/* ================= cenas ================= */
const Cena: React.FC<{f: number; de: number; ate: number; children: React.ReactNode}> = ({f, de, ate, children}) =>
  f >= de && f < ate ? <AbsoluteFill style={{transform: 'translateY(90px)'}}>{children}</AbsoluteFill> : null;

// 1 · Precisou de medicamento, perfumaria ou produtos para a saúde?
const C1: React.FC<{f: number}> = ({f}) => {
  const itens: [Traco[], number][] = [
    [PILULA, W('medicamento')],
    [PERFUME, W('perfumaria')],
    [CRUZ, W('produtos')],
  ];
  return (
    <>
      <L top={420}>
        <Linha f={f} text="Precisou de" at={[W('Precisou'), W('de')]} size={70} peso={800} />
      </L>
      <div style={{position: 'absolute', left: 0, width: 1080, top: 560, display: 'flex', justifyContent: 'center', gap: 60}}>
        {itens.map(([t, at], i) => (
          <div key={i} style={{transform: `scale(${f < at - 6 ? 0 : pop(f, at - 6, {damping: 14})})`}}>
            <Desenho f={f} at={at - 4} tracos={t} vb="0 0 120 120" w={220} stroke={7} />
          </div>
        ))}
      </div>
      <L top={880}>
        <Linha f={f} text="medicamento," at={W('medicamento')} size={110} />
      </L>
      <L top={1010}>
        <Linha f={f} text="perfumaria" at={W('perfumaria')} size={110} color={C.red} />
      </L>
      <L top={1140}>
        <Linha f={f} text="ou produtos" at={[W('ou'), W('produtos')]} size={90} peso={800} />
      </L>
      <L top={1250}>
        <Linha f={f} text="para a saúde?" at={[W('para'), W('a'), W('saude')]} size={110} />
      </L>
    </>
  );
};

// 2 · Calma! Você não precisa nem sair do sofá!
const C2: React.FC<{f: number}> = ({f}) => (
  <>
    <Marca f={f} at={W('Calma') + 2} top={430} w={760} h={150} />
    <L top={400}>
      <Linha f={f} text="Calma!" at={W('Calma')} size={210} />
    </L>
    <Centro top={700}>
      <Desenho f={f} at={W('Voce') - 10} tracos={SOFA} vb="0 0 400 240" w={820} stroke={6} dur={30} />
    </Centro>
    <L top={1260}>
      <Linha f={f} text="Você não precisa" at={[W('Voce'), W('nao'), W('precisa')]} size={66} peso={800} />
    </L>
    <L top={1350}>
      <Linha f={f} text="nem sair do sofá!" at={[W('nem'), W('sair'), W('do'), W('sofa')]} size={110} colors={{3: C.red}} />
    </L>
  </>
);

// 3 · É só chamar a Drogacentro pelo WhatsApp!
const C3: React.FC<{f: number}> = ({f}) => {
  const lg = settle(f, W('Drogacentro') - 4, 170);
  const zap = pop(f, W('WhatsApp') - 6, {damping: 12});
  return (
    <>
      <L top={400}>
        <Linha f={f} text="É só chamar a" at={[W('E'), W('so'), W('chamar'), W('a2')]} size={110} />
      </L>
      <Centro top={600}>
        <Desenho f={f} at={W('E')} tracos={BALAO} vb="0 0 380 240" w={860} stroke={4} dur={30} />
      </Centro>
      <Centro top={770} style={{opacity: Math.min(1, lg * 1.4)}}>
        <Img src={staticFile('img/logo.png')} style={{width: 700, transform: `translateY(${(1 - lg) * 50}px) scale(${lerp(0.9, 1, lg)})`}} />
      </Centro>
      <Centro top={1250}>
        <div style={{display: 'flex', alignItems: 'center', gap: 26}}>
          {f >= W('WhatsApp') - 6 && (
            <svg width={96} height={96} viewBox="0 0 100 100" style={{transform: `scale(${zap})`}}>
              <circle cx={50} cy={50} r={46} fill={C.green} />
              <path d="M30 70 L34 58 A22 22 0 1 1 42 66 Z" fill="none" stroke="#fff" strokeWidth={6} strokeLinejoin="round" />
            </svg>
          )}
          <Linha f={f} text="pelo WhatsApp!" at={[W('pelo'), W('WhatsApp')]} size={96} />
        </div>
      </Centro>
    </>
  );
};

// 4 · Faça seu pedido e receba no conforto da sua casa.
const ROTA = 'M 250 960 Q 540 780 830 960';
const C4: React.FC<{f: number}> = ({f}) => {
  const lin = prog(f, W('pedido'), W('receba') + 10, EASE.inOut);
  const viaj = prog(f, W('receba'), W('casa'), EASE.inOut);
  // posição da moto sobre a curva quadrática
  const t = lerp(0.28, 0.62, viaj);
  const x = (1 - t) * (1 - t) * 250 + 2 * (1 - t) * t * 540 + t * t * 830;
  const y = (1 - t) * (1 - t) * 960 + 2 * (1 - t) * t * 780 + t * t * 960;
  const ang = Math.atan2(2 * (1 - t) * (780 - 960) + 2 * t * (960 - 780), 2 * (1 - t) * (540 - 250) + 2 * t * (830 - 540)) * (180 / Math.PI);
  const loja = pop(f, W('Faca') - 2, {damping: 14});
  return (
    <>
      <L top={400}>
        <Linha f={f} text="Faça seu pedido" at={[W('Faca'), W('seu'), W('pedido')]} size={100} />
      </L>
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <path d={ROTA} fill="none" stroke={C.ink} strokeWidth={8} strokeLinecap="round" strokeDasharray="2 26" opacity={0.35} />
        <path d={ROTA} fill="none" stroke={C.red} strokeWidth={8} strokeLinecap="round" pathLength={1} strokeDasharray={`${Math.max(lin * 0.28, t * prog(f, W('receba') - 6, W('receba'))) + 0.0001} 1`} />
      </svg>
      <div style={{position: 'absolute', left: 250 - 95, top: 960 - 210, transform: `scale(${loja})`, transformOrigin: '50% 100%'}}>
        <Img src={staticFile('img/simbolo.png')} style={{width: 190}} />
      </div>
      <div style={{position: 'absolute', left: 830 - 110, top: 960 - 230}}>
        <Desenho f={f} at={W('pedido')} tracos={CASA} vb="0 0 120 120" w={220} stroke={6} />
      </div>
      {f >= W('receba') - 8 && (
        <div style={{position: 'absolute', left: x - 90, top: y - 150, transform: `rotate(${ang * 0.6}deg) translateY(${Math.sin(f / 3) * 2}px)`, opacity: prog(f, W('receba') - 8, W('receba'))}}>
          <Desenho f={f} at={W('receba') - 30} tracos={MOTO} vb="0 0 200 140" w={180} stroke={7} dur={20} />
        </div>
      )}
      <L top={1110}>
        <Linha f={f} text="e receba no" at={[W('e'), W('receba'), W('no')]} size={80} peso={800} />
      </L>
      <Marca f={f} at={W('conforto') + 4} top={1240} w={720} h={140} />
      <L top={1210}>
        <Linha f={f} text="conforto" at={W('conforto')} size={190} color={C.red} />
      </L>
      <L top={1420}>
        <Linha f={f} text="da sua casa." at={[W('da'), W('sua'), W('casa')]} size={110} />
      </L>
    </>
  );
};

// 5 · Precisou? Chama a Drogacentro!  (fundo amarelo)
const C5: React.FC<{f: number}> = ({f}) => (
  <>
    <L top={650}>
      <Linha f={f} text="Precisou?" at={W('Precisou2')} size={170} />
    </L>
    <L top={860}>
      <Linha f={f} text="Chama a" at={[W('Chama'), W('a3')]} size={120} peso={800} />
    </L>
    <L top={1010}>
      <Linha f={f} text="Drogacentro!" at={W('Drogacentro2')} size={124} color={C.red} />
    </L>
  </>
);

// 6 · Nosso delivery facilita a sua vida!  + assinatura
const C6: React.FC<{f: number}> = ({f}) => {
  const fecha = W('vida') + 40;
  const sobe = prog(f, fecha - 10, fecha + 10, EASE.in);
  const lg = settle(f, fecha + 10, 150);
  const zap = pop(f, fecha + 24, {damping: 14});
  const info = prog(f, fecha + 36, fecha + 52);
  return (
    <>
      <div style={{transform: `translateY(${-sobe * 260}px)`, opacity: 1 - sobe}}>
        <L top={560}>
          <Linha f={f} text="Nosso delivery" at={[W('Nosso'), W('delivery')]} size={104} />
        </L>
        <Marca f={f} at={W('facilita') + 4} top={740} w={860} h={170} />
        <L top={700}>
          <Linha f={f} text="facilita" at={W('facilita')} size={230} color={C.red} />
        </L>
        <L top={960}>
          <Linha f={f} text="a sua vida!" at={[W('a4'), W('sua2'), W('vida')]} size={150} />
        </L>
      </div>
      {f >= fecha + 10 && (
        <>
          <Centro top={560} style={{opacity: Math.min(1, lg * 1.5)}}>
            <Img src={staticFile('img/logo.png')} style={{width: 820, transform: `translateY(${(1 - lg) * 60}px)`}} />
          </Centro>
          <Centro top={900}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 22,
                background: C.red,
                borderRadius: 999,
                padding: '22px 44px 22px 26px',
                transform: `scale(${zap})`,
              }}
            >
              <svg width={84} height={84} viewBox="0 0 100 100">
                <circle cx={50} cy={50} r={48} fill={C.green} />
                <path d="M30 70 L34 58 A22 22 0 1 1 42 66 Z" fill="none" stroke="#fff" strokeWidth={6} strokeLinejoin="round" />
              </svg>
              <div style={{fontFamily: HEAVY, fontWeight: 900, fontSize: 72, color: C.paper, letterSpacing: '-0.02em', lineHeight: 1}}>{INFO.whats}</div>
            </div>
          </Centro>
          <div style={{position: 'absolute', left: 0, width: 1080, top: 1090, textAlign: 'center', fontFamily: HEAVY, opacity: info, transform: `translateY(${(1 - info) * 20}px)`}}>
            <div style={{fontWeight: 800, fontSize: 40, color: C.ink}}>{INFO.endereco}</div>
            <div style={{fontWeight: 700, fontSize: 36, color: C.red, marginTop: 18}}>{INFO.insta}</div>
          </div>
        </>
      )}
    </>
  );
};

/* ================= montagem ================= */
export const Main: React.FC = () => {
  const f = useCurrentFrame();
  const [c2, c3, c4, c5, c6] = CORTES;
  return (
    <AbsoluteFill style={{background: C.paper}}>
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
      {f >= c5 && f < c6 && <AbsoluteFill style={{background: C.yellow}} />}
      <Cena f={f} de={c5} ate={c6}>
        <C5 f={f} />
      </Cena>
      <Cena f={f} de={c6} ate={DURATION + 1}>
        <C6 f={f} />
      </Cena>
      <Risco f={f} />
      <AbsoluteFill
        style={{
          backgroundImage: `url(${staticFile('img/grain.png')})`,
          backgroundPosition: `${(f * 37) % 300}px ${(f * 53) % 300}px`,
          opacity: 0.05,
          mixBlendMode: 'multiply',
        }}
      />
      <Sequence from={s(N0)}>
        <Audio src={staticFile(VOZ_FILE)} />
      </Sequence>
    </AbsoluteFill>
  );
};
