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
const CORTES = [W('Calma') - 6, W('E') - 4, W('Faca') - 4, W('Precisou2') - 4, W('Nosso') - 4, W('vida') + 30];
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
/** Cena com empurrão lento de câmera (1 → 1,04). */
const Cena: React.FC<{f: number; de: number; ate: number; children: React.ReactNode}> = ({f, de, ate, children}) =>
  f >= de && f < ate ? (
    <AbsoluteFill style={{transform: `translateY(90px) scale(${lerp(1, 1.04, (f - de) / (ate - de))})`}}>{children}</AbsoluteFill>
  ) : null;

/** Faixa curva do canto, a mesma assinatura dos posts da loja. */
const Canto: React.FC<{f: number; de: number}> = ({f, de}) => {
  const p = prog(f, de + 4, de + 34, EASE.inOut);
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <path d="M 1220 1660 Q 1000 1900 820 2060" fill="none" stroke={C.yellow} strokeWidth={96} pathLength={1} strokeDasharray={`${p} 1`} />
        <path d="M 1220 1530 Q 960 1850 680 2060" fill="none" stroke={C.red} strokeWidth={34} pathLength={1} strokeDasharray={`${prog(f, de + 10, de + 40, EASE.inOut)} 1`} />
      </svg>
    </AbsoluteFill>
  );
};

/* Glifo oficial do WhatsApp (Simple Icons, CC0). */
const WA_PATH =
  'M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z';
const Zap: React.FC<{size: number}> = ({size}) => (
  <div style={{width: size, height: size, borderRadius: 999, background: C.paper, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
    <svg width={size * 0.66} height={size * 0.66} viewBox="0 0 24 24">
      <path d={WA_PATH} fill={C.green} />
    </svg>
  </div>
);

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

// 3 · É só chamar a Drogacentro pelo WhatsApp!  (fundo vermelho, balão branco)
const C3: React.FC<{f: number}> = ({f}) => {
  const bal = pop(f, W('E') + 4, {damping: 15, stiffness: 150});
  const lg = settle(f, W('Drogacentro') - 4, 170);
  const zap = pop(f, W('WhatsApp') - 6, {damping: 12});
  return (
    <>
      <L top={400}>
        <Linha f={f} text="É só chamar a" at={[W('E'), W('so'), W('chamar'), W('a2')]} size={110} color={C.paper} />
      </L>
      <Centro top={590}>
        <svg width={860} height={543} viewBox="0 0 380 240" style={{overflow: 'visible', transform: `scale(${bal})`, transformOrigin: '18% 95%'}}>
          <path d={BALAO[0].d} fill={C.paper} transform="translate(5 6)" opacity={0} />
          <path d={BALAO[0].d} fill={C.yellow} transform="translate(8 9)" />
          <path d={BALAO[0].d} fill={C.paper} />
        </svg>
      </Centro>
      <Centro top={765} style={{opacity: Math.min(1, lg * 1.4)}}>
        <Img src={staticFile('img/logo.png')} style={{width: 700, transform: `translateY(${(1 - lg) * 50}px) scale(${lerp(0.9, 1, lg)})`}} />
      </Centro>
      <Centro top={1240}>
        <div style={{display: 'flex', alignItems: 'center', gap: 26}}>
          <div style={{transform: `scale(${f < W('WhatsApp') - 6 ? 0 : zap})`}}>
            <Zap size={104} />
          </div>
          <Linha f={f} text="pelo WhatsApp!" at={[W('pelo'), W('WhatsApp')]} size={96} color={C.paper} colors={{1: C.yellow}} />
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
  const t = lerp(0.28, 0.62, viaj);
  const x = (1 - t) * (1 - t) * 250 + 2 * (1 - t) * t * 540 + t * t * 830;
  const y = (1 - t) * (1 - t) * 960 + 2 * (1 - t) * t * 780 + t * t * 960;
  const ang = Math.atan2(2 * (1 - t) * (780 - 960) + 2 * t * (960 - 780), 2 * (1 - t) * (540 - 250) + 2 * t * (830 - 540)) * (180 / Math.PI);
  const loja = pop(f, W('Faca') - 2, {damping: 14});
  const vel = Math.sin(viaj * Math.PI); // linhas de velocidade só enquanto anda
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
          {[0, 1, 2].map((k) => (
            <div key={k} style={{position: 'absolute', left: -70 - k * 18, top: 58 + k * 22, width: 90 * vel, height: 7, borderRadius: 4, background: k === 1 ? C.yellow : C.ink, opacity: 0.8 * vel}} />
          ))}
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

// 5 · Precisou? Chama a Drogacentro!  (fundo amarelo, cruz gigante girando ao fundo)
const C5: React.FC<{f: number}> = ({f}) => {
  const de = W('Precisou2') - 4;
  return (
    <>
      <div style={{position: 'absolute', left: 140, top: 380, width: 800, height: 800, transform: `rotate(${(f - de) * 0.25 - 8}deg) scale(${lerp(0.8, 1, prog(f, de, de + 30))})`}}>
        <svg width={800} height={800} viewBox="0 0 120 120">
          <path d={CRUZ[0].d} fill={C.red} opacity={0.1} />
        </svg>
      </div>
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
};

// 6 · Nosso delivery facilita a sua vida!  (fundo vermelho, como os posts da loja)
const C6: React.FC<{f: number}> = ({f}) => (
  <>
    <L top={560}>
      <Linha f={f} text="Nosso delivery" at={[W('Nosso'), W('delivery')]} size={104} color={C.paper} />
    </L>
    <Marca f={f} at={W('facilita') + 4} top={740} w={860} h={170} />
    <L top={700}>
      <Linha f={f} text="facilita" at={W('facilita')} size={230} color={C.red} />
    </L>
    <L top={960}>
      <Linha f={f} text="a sua vida!" at={[W('a4'), W('sua2'), W('vida')]} size={150} color={C.paper} />
    </L>
  </>
);

// 7 · Assinatura
const C7: React.FC<{f: number}> = ({f}) => {
  const de = W('vida') + 30;
  const wipe = prog(f, de + 6, de + 30, EASE.inOut);
  const lg = settle(f, de + 6, 150);
  const tag = pop(f, de + 22, {damping: 14});
  const zap = pop(f, de + 32, {damping: 14});
  const info = prog(f, de + 44, de + 60);
  return (
    <>
      <Centro top={470}>
        <Img src={staticFile('img/logo.png')} style={{width: 820, clipPath: `inset(0 ${(1 - wipe) * 100}% 0 0)`, transform: `translateY(${(1 - lg) * 30}px)`}} />
      </Centro>
      <Centro top={780}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 14,
            background: C.yellow,
            padding: '12px 28px',
            transform: `skewX(-10deg) scale(${tag})`,
            fontFamily: HEAVY,
            fontWeight: 900,
            fontSize: 46,
            color: C.red,
            letterSpacing: '0.01em',
          }}
        >
          <svg width={58} height={41} viewBox="0 0 200 140" style={{overflow: 'visible'}}>
            {MOTO.map((t, i) => (
              <path key={i} d={t.d} fill={t.fill ? C.red : 'none'} stroke={C.red} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" />
            ))}
          </svg>
          {INFO.entrega}
        </div>
      </Centro>
      <Centro top={890}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 22,
            background: C.red,
            borderRadius: 999,
            padding: '20px 46px 20px 22px',
            transform: `scale(${zap})`,
          }}
        >
          <Zap size={92} />
          <div style={{fontFamily: HEAVY, fontWeight: 900, fontSize: 72, color: C.paper, letterSpacing: '-0.02em', lineHeight: 1}}>{INFO.whats}</div>
        </div>
      </Centro>
      <div style={{position: 'absolute', left: 0, width: 1080, top: 1080, textAlign: 'center', fontFamily: HEAVY, opacity: info, transform: `translateY(${(1 - info) * 20}px)`}}>
        <div style={{fontWeight: 800, fontSize: 40, color: C.ink}}>{INFO.endereco}</div>
        <div style={{fontWeight: 800, fontSize: 38, color: C.red, marginTop: 16}}>{INFO.insta}</div>
      </div>
    </>
  );
};

/* ================= montagem ================= */
export const Main: React.FC = () => {
  const f = useCurrentFrame();
  const [c2, c3, c4, c5, c6, c7] = CORTES;
  const fundo = f < c3 ? C.paper : f < c4 ? C.red : f < c5 ? C.paper : f < c6 ? C.yellow : f < c7 ? C.red : C.paper;
  const cantoDe = f < c2 ? -30 : f < c3 ? c2 : f >= c4 && f < c5 ? c4 : f >= c7 ? c7 : null;
  return (
    <AbsoluteFill style={{background: fundo}}>
      {cantoDe !== null && <Canto f={f} de={cantoDe} />}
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
