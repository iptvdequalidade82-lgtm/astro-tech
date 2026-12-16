import React from 'react';
import {AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {BANDEIRAS, C, DURATION, FECHA, INFO, N0, SANS, SERIF, s, VOZ_FILE, W} from './config';
import {EASE, clamp01, lerp, pop, prog, settle} from './lib/motion';

/* Conceito "O cartão que você já tem": os cartões de benefício são o herói.
   Tipografia grande, uma ideia por vez; a câmera nunca para; transições por "zoom através"
   e um corte casado (laço do presente -> caixa aberta). Azul da marca + ciano; dourado só de Natal. */

/* ---------- tipo: palavras sobem por trás de uma máscara ---------- */
const Sobe: React.FC<{
  f: number;
  text: string;
  at: number | number[];
  size: number;
  top: number;
  color?: string;
  font?: string;
  peso?: number;
  italic?: boolean;
  track?: string;
  align?: 'center' | 'left';
  cores?: Record<number, string>;
}> = ({f, text, at, size, top, color = C.white, font = SANS, peso = 800, italic = false, track = '-0.03em', align = 'center', cores = {}}) => {
  const words = text.split(' ');
  return (
    <div
      style={{
        position: 'absolute',
        left: align === 'center' ? 0 : 90,
        right: align === 'center' ? 0 : undefined,
        top,
        display: 'flex',
        justifyContent: align === 'center' ? 'center' : 'flex-start',
        gap: '0 0.24em',
        fontFamily: font,
        fontWeight: peso,
        fontStyle: italic ? 'italic' : 'normal',
        fontSize: size,
        letterSpacing: track,
        lineHeight: 1.02,
        color,
        whiteSpace: 'nowrap',
      }}
    >
      {words.map((w, i) => {
        const a = Array.isArray(at) ? at[Math.min(i, at.length - 1)] : at + i * 4;
        const p = prog(f, a - 3, a + 16, EASE.snap);
        return (
          <span key={i} style={{display: 'inline-block', overflow: 'hidden', padding: '0.08em 0.06em 0.14em', margin: '-0.08em -0.06em -0.14em'}}>
            <span
              style={{
                display: 'inline-block',
                color: cores[i] ?? color,
                transform: `translateY(${(1 - p) * 105}%) rotate(${(1 - p) * 6}deg)`,
                transformOrigin: '0 100%',
                opacity: f < a - 3 ? 0 : 1,
              }}
            >
              {w}
            </span>
          </span>
        );
      })}
    </div>
  );
};

const Olho: React.FC<{f: number; at: number; text: string; top: number; color?: string}> = ({f, at, text, top, color = C.cyan}) => {
  const p = prog(f, at - 3, at + 18);
  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        top,
        textAlign: 'center',
        fontFamily: SANS,
        fontWeight: 700,
        fontSize: 44,
        letterSpacing: `${0.3 - p * 0.12}em`,
        color,
        opacity: p,
      }}
    >
      {text}
    </div>
  );
};

/* ---------- luzes de Natal desfocadas (bokeh) ---------- */
const Bokeh: React.FC<{f: number; n?: number; cor?: string; op?: number}> = ({f, n = 16, cor = C.gold, op = 1}) => (
  <AbsoluteFill style={{overflow: 'hidden', opacity: op}}>
    {Array.from({length: n}).map((_, i) => {
      const seed = (i * 7919) % 101;
      const r = 10 + (seed % 7) * 9;
      const x = (i * 211 + seed * 13) % 1080;
      const y = 1920 - (((f * (0.5 + (seed % 5) * 0.25) + seed * 37) % 2200) - 140);
      const tw = 0.5 + 0.5 * Math.sin(f * 0.05 + seed);
      return (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: x + Math.sin(f * 0.01 + i) * 30,
            top: y,
            width: r * 2,
            height: r * 2,
            borderRadius: '50%',
            background: `radial-gradient(circle, ${cor} 0%, ${cor}55 45%, transparent 70%)`,
            opacity: (0.18 + 0.3 * tw) * (r > 50 ? 0.5 : 1),
            filter: `blur(${r > 40 ? 6 : 2}px)`,
          }}
        />
      );
    })}
  </AbsoluteFill>
);

/* ---------- cartão da bandeira: peça chapada na cor da marca, só com o nome ---------- */
const Cartao: React.FC<{b: (typeof BANDEIRAS)[number]; w?: number; brilho?: number}> = ({b, w = 600, brilho = 0}) => {
  const h = w * 0.63;
  return (
    <div
      style={{
        width: w,
        height: h,
        borderRadius: w * 0.06,
        background: `linear-gradient(140deg, ${b.cor} 0%, ${b.cor} 55%, rgba(0,0,0,0.18) 140%), ${b.cor}`,
        boxShadow: '0 40px 70px rgba(3,14,45,0.35), 0 8px 18px rgba(3,14,45,0.25), inset 0 0 0 2px rgba(255,255,255,0.18)',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: `linear-gradient(115deg, transparent ${lerp(-40, 120, brilho) - 18}%, rgba(255,255,255,0.35) ${lerp(-40, 120, brilho)}%, transparent ${lerp(-40, 120, brilho) + 18}%)`,
        }}
      />
      <div style={{position: 'absolute', right: -w * 0.18, top: -w * 0.22, width: w * 0.7, height: w * 0.7, borderRadius: '50%', background: 'rgba(255,255,255,0.09)'}} />
      <div
        style={{
          position: 'absolute',
          left: w * 0.08,
          bottom: w * 0.07,
          fontFamily: SANS,
          fontWeight: 800,
          fontSize: w * 0.11,
          letterSpacing: '-0.02em',
          color: b.tinta,
        }}
      >
        {b.nome}
      </div>
    </div>
  );
};

/* ---------- cenas ---------- */
type Cena = React.FC<{f: number}>;

const Pin: React.FC<{size: number; cor?: string}> = ({size, cor = C.cyan}) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <path d="M 50 96 C 50 96 16 58 16 36 A 34 34 0 0 1 84 36 C 84 58 50 96 50 96 Z" fill={cor} />
    <circle cx={50} cy={36} r={13} fill={C.deep} />
  </svg>
);

const S1: Cena = ({f}) => {
  const pinAt = W('Getulio') - 14;
  const pin = pop(f, pinAt, {damping: 10, stiffness: 190});
  const cai = prog(f, pinAt - 2, pinAt + 12, EASE.in);
  return (
    <AbsoluteFill style={{background: `radial-gradient(120% 70% at 50% 45%, ${C.royal} 0%, ${C.deep} 70%)`}}>
      <Bokeh f={f} />
      <AbsoluteFill style={{transform: `scale(${lerp(1, 1.07, clamp01(f / W('sabia')))})`}}>
        <Olho f={f} at={W('Voce')} text="VOCÊ QUE MORA EM" top={640} />
        <Sobe f={f} text="PRESIDENTE" at={W('Presidente')} size={158} top={720} />
        <Sobe f={f} text="GETÚLIO," at={W('Getulio')} size={214} top={890} color={C.white} />
        {/* pin cai e marca o lugar */}
        {f >= pinAt - 2 && (
          <div style={{position: 'absolute', left: 540 - 60, top: 1170 - 420 * (1 - cai), opacity: cai}}>
            <div style={{transform: `scaleY(${lerp(1.15, 1, pin)}) scaleX(${lerp(0.9, 1, pin)})`, transformOrigin: '50% 100%'}}>
              <Pin size={120} />
            </div>
          </div>
        )}
        {[0, 1, 2].map((i) => {
          const t = clamp01((f - pinAt - 10 - i * 14) / 50);
          return t > 0 && t < 1 ? (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: 540 - 140,
                top: 1286 - 40,
                width: 280,
                height: 80,
                borderRadius: '50%',
                border: `4px solid ${C.cyan}`,
                transform: `scale(${0.3 + t * 1.4})`,
                opacity: (1 - t) * 0.8,
              }}
            />
          ) : null;
        })}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const S2: Cena = ({f}) => {
  const de = W('sabia') - 8 - 14;
  const troca = prog(f, W('aqui') - 8, W('aqui') + 6, EASE.in);
  const lg = settle(f, W('Farmacia') - 2, 140);
  return (
    <AbsoluteFill style={{background: C.deep}}>
      <Sequence from={de} layout="none">
        <AbsoluteFill style={{transform: `scale(${lerp(1.04, 1.12, clamp01((f - de) / 300))})`}}>
          <OffthreadVideo src={staticFile('flow/pagamento.mp4')} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
        </AbsoluteFill>
      </Sequence>
      <AbsoluteFill style={{background: `linear-gradient(180deg, ${C.deep}F2 0%, ${C.deep}C0 30%, ${C.deep}00 52%)`}} />
      {troca < 1 && (
        <AbsoluteFill style={{transform: `translateY(${-troca * 140}px)`, opacity: 1 - troca}}>
          <Olho f={f} at={W('sabia')} text="SABIA QUE PODE UTILIZAR" top={210} />
          <Sobe f={f} text="SEUS CARTÕES" at={[W('seus'), W('cartoes')]} size={124} top={285} />
          <Sobe f={f} text="DE BENEFÍCIOS" at={[W('de'), W('beneficios')]} size={124} top={425} color={C.cyan} />
        </AbsoluteFill>
      )}
      {f >= W('aqui') - 8 && (
        <>
          <Olho f={f} at={W('aqui')} text="AQUI NA" top={230} color={C.white} />
          <div style={{position: 'absolute', left: 0, right: 0, top: 310, display: 'flex', justifyContent: 'center'}}>
            <Img
              src={staticFile('img/logo-niteroi.png')}
              style={{
                width: 840,
                opacity: Math.min(1, lg * 1.4),
                transform: `translateY(${(1 - lg) * 50}px) scale(${lerp(0.94, 1, lg)})`,
                clipPath: `inset(0 ${(1 - prog(f, W('Farmacia') - 2, W('Niteroi') + 6, EASE.inOut)) * 100}% 0 0)`,
              }}
            />
          </div>
        </>
      )}
    </AbsoluteFill>
  );
};

/* posições dos cartões no maço e no leque */
const MACO = [
  {r: -9, x: -26, y: 26},
  {r: -3, x: -8, y: 9},
  {r: 3, x: 10, y: -8},
  {r: 8, x: 28, y: -24},
];
const LEQUE = [
  {r: -6, x: -178, y: -120},
  {r: 4, x: 178, y: -136},
  {r: 5, x: -170, y: 112},
  {r: -5, x: 186, y: 96},
];

const S3: Cena = ({f}) => {
  const abre = prog(f, W('diversos') - 6, W('diversos') + 26, EASE.inOut);
  const ativo = BANDEIRAS.reduce((acc, b, i) => (f >= W(b.key as 'Alelo') - 4 ? i : acc), -1);
  const nomeSai = prog(f, W('e') - 6, W('e') + 8, EASE.in);
  return (
    <AbsoluteFill style={{background: C.ice}}>
      <AbsoluteFill
        style={{
          backgroundImage: `radial-gradient(${C.blue}22 2px, transparent 2.5px)`,
          backgroundSize: '44px 44px',
          backgroundPosition: `${(f * 0.4) % 44}px 0`,
        }}
      />
      <Sobe f={f} text="ACEITAMOS" at={W('Aceitamos')} size={150} top={300} color={C.royal} />
      {/* maço de cartões */}
      <div style={{position: 'absolute', left: 540, top: 900}}>
        {BANDEIRAS.map((b, i) => {
          const at = W(b.key as 'Alelo') - 6;
          const k = pop(f, at, {damping: 15, stiffness: 150});
          if (f < at) return null;
          const m = MACO[i];
          const l = LEQUE[i];
          const x = lerp(m.x, l.x, abre);
          const y = lerp(m.y, l.y, abre) + (1 - k) * 900;
          const r = lerp(m.r, l.r, abre) + (1 - k) * (i % 2 ? 25 : -25);
          const sc = lerp(1, 0.56, abre);
          return (
            <div key={b.nome} style={{position: 'absolute', left: -300, top: -189, transform: `translate(${x}px, ${y}px) rotate(${r}deg) scale(${sc})`, zIndex: i}}>
              <Cartao b={b} brilho={prog(f, at + 6, at + 40)} />
            </div>
          );
        })}
      </div>
      {/* nome da bandeira troca no mesmo lugar */}
      {ativo >= 0 && nomeSai < 1 && (
        <div style={{position: 'absolute', left: 0, right: 0, top: 1240, textAlign: 'center', opacity: 1 - nomeSai, transform: `translateY(${-nomeSai * 40}px)`}}>
          {BANDEIRAS.map((b, i) =>
            i === ativo ? (
              <Sobe key={b.nome} f={f} text={b.nome.toUpperCase()} at={W(b.key as 'Alelo') - 2} size={b.nome.length > 9 ? 116 : 140} top={0} color={b.cor} />
            ) : null,
          )}
        </div>
      )}
      <Sobe f={f} text="E DIVERSOS OUTROS" at={[W('e'), W('diversos'), W('outros')]} size={92} top={1230} color={C.royal} />
      <Sobe f={f} text="CARTÕES!" at={W('cartoes2')} size={150} top={1340} color={C.blue} />
    </AbsoluteFill>
  );
};

const S4: Cena = ({f}) => {
  const de = W('Aproveite') - 8;
  const t = clamp01((f - de) / (W('comprar') - de));
  const mergulho = prog(f, W('Natal') + 18, W('comprar') - 6, EASE.in);
  const sc = lerp(1.0, 1.1, t) * lerp(1, 2.2, mergulho);
  return (
    <AbsoluteFill style={{background: '#04122A', overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `translateY(${170 * (1 - mergulho)}px) scale(${sc})`, transformOrigin: '50% 40%'}}>
        <Img src={staticFile('flow/presente-b.jpg')} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
      </AbsoluteFill>
      <Bokeh f={f} n={12} op={0.8} />
      <AbsoluteFill style={{opacity: 1 - mergulho}}>
        <Olho f={f} at={W('Aproveite')} text="APROVEITE PARA GARANTIR" top={230} color={C.white} />
        <Sobe f={f} text="SEUS PRESENTES" at={[W('seus2'), W('presentes')]} size={112} top={300} />
        <Sobe f={f} text="de Natal," at={[W('de2'), W('Natal')]} size={230} top={430} color={C.gold} font={SERIF} peso={700} italic track="-0.01em" />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const S5: Cena = ({f}) => {
  const de = W('comprar') - 10;
  const abre = settle(f, de, 60);
  const swap = prog(f, W('e2') - 6, W('e2') + 8, EASE.in);
  return (
    <AbsoluteFill style={{background: C.royal, overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `scale(${lerp(1.35, 1.04, abre) + clamp01((f - de) / 400) * 0.05}) rotate(${lerp(-3, 0, abre)}deg)`, transformOrigin: '50% 62%'}}>
        <Img src={staticFile('flow/caixa-aberta.jpg')} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
      </AbsoluteFill>
      <AbsoluteFill style={{background: `linear-gradient(180deg, ${C.deep}D0 0%, ${C.deep}60 26%, ${C.deep}00 40%)`}} />
      {swap < 1 && (
        <AbsoluteFill style={{opacity: 1 - swap, transform: `translateY(${-swap * 60}px)`}}>
          <Olho f={f} at={W('produtos')} text="SEUS PRODUTOS DE" top={200} color={C.white} />
          <Sobe f={f} text="BELEZA," at={W('beleza')} size={170} top={262} />
          <Sobe f={f} text="CUIDADOS PESSOAIS" at={[W('cuidados'), W('pessoais')]} size={96} top={452} color={C.cyan} />
        </AbsoluteFill>
      )}
      {f >= W('e2') - 6 && (
        <>
          <Sobe f={f} text="TUDO O QUE VOCÊ PRECISA" at={[W('tudo'), W('o'), W('que3'), W('voce'), W('precisa')]} size={68} top={236} />
          <Sobe f={f} text="PARA O DIA A DIA." at={[W('para2'), W('o2'), W('dia'), W('a'), W('dia2')]} size={118} top={340} color={C.cyan} />
        </>
      )}
    </AbsoluteFill>
  );
};

/* palavra gigante + cartão que passa na frente dela */
const S6: Cena = ({f}) => {
  const palavras = [
    {t: 'VARIEDADE.', at: W('variedade'), ate: W('economia'), b: 0},
    {t: 'ECONOMIA.', at: W('economia'), ate: W('facilidade'), b: 2},
    {t: 'FACILIDADE.', at: W('facilidade'), ate: W('Venha'), b: 1},
  ];
  return (
    <AbsoluteFill style={{background: `radial-gradient(110% 60% at 50% 46%, ${C.blue} 0%, ${C.royal} 45%, ${C.deep} 100%)`}}>
      <Bokeh f={f} n={12} op={0.6} />
      {/* "Aqui você encontra" entra grande e encolhe para virar o sobretítulo */}
      {(() => {
        const enc = prog(f, W('variedade') - 14, W('variedade') + 2, EASE.inOut);
        return (
          <div style={{position: 'absolute', inset: 0, transform: `translateY(${lerp(330, 0, enc)}px) scale(${lerp(1, 0.45, enc)})`, transformOrigin: '50% 480px'}}>
            <Sobe f={f} text="AQUI VOCÊ ENCONTRA" at={[W('Aqui'), W('voce2'), W('encontra')]} size={86} top={440} color={enc > 0.5 ? C.cyan : C.white} />
          </div>
        );
      })()}
      {palavras.map((p, i) => {
        if (f < p.at - 4 || f >= p.ate - 4) return null;
        const sai = prog(f, p.ate - 10, p.ate - 4, EASE.in);
        const entra = prog(f, p.at - 8, p.at + 26, EASE.out);
        const vai = prog(f, p.ate - 22, p.ate - 2, EASE.in);
        const passa = entra * 0.5 + vai * 0.5;
        return (
          <React.Fragment key={p.t}>
            <div
              style={{
                position: 'absolute',
                left: lerp(1150, 240 + (i - 1) * 40, entra) - 1200 * vai,
                top: 492 + Math.sin(f * 0.04) * 8,
                transform: `rotate(${lerp(-18, i % 2 ? 6 : -6, entra) + vai * 14}deg) scale(0.6)`,
                transformOrigin: '50% 50%',
                filter: `blur(${(1 - entra) * 8 + vai * 10}px)`,
              }}
            >
              <Cartao b={BANDEIRAS[p.b]} brilho={passa} />
            </div>
            <div style={{opacity: 1 - sai, transform: `scale(${1 + sai * 0.15})`, position: 'absolute', inset: 0}}>
              <Sobe f={f} text={p.t} at={p.at} size={150} top={790} />
            </div>
          </React.Fragment>
        );
      })}
      <Sobe f={f} text="NA HORA DE PAGAR!" at={[W('na2'), W('hora'), W('de4'), W('pagar')]} size={92} top={1030} color={C.cyan} />
    </AbsoluteFill>
  );
};

const IgIcone: React.FC<{size: number; cor: string}> = ({size, cor}) => (
  <svg width={size} height={size} viewBox="0 0 24 24">
    <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" fill="none" stroke={cor} strokeWidth="2.2" />
    <circle cx="12" cy="12" r="4.4" fill="none" stroke={cor} strokeWidth="2.2" />
    <circle cx="17.4" cy="6.6" r="1.4" fill={cor} />
  </svg>
);

const S7: Cena = ({f}) => {
  const lg = settle(f, W('Farmacia2') - 4, 120);
  const aSai = prog(f, W('Estamos') - 8, W('Estamos') + 4, EASE.in);
  const fim = prog(f, FECHA, FECHA + 20, EASE.inOut);
  const insta = pop(f, FECHA + 10, {damping: 14});
  return (
    <AbsoluteFill style={{background: `radial-gradient(110% 65% at 50% 40%, ${C.blue} 0%, ${C.royal} 50%, ${C.deep} 100%)`}}>
      <Bokeh f={f} n={18} />
      <AbsoluteFill style={{transform: `translateY(${-fim * 90}px)`}}>
        <Olho f={f} at={W('Venha')} text="VENHA PARA A" top={470} color={C.white} />
        <div style={{position: 'absolute', left: 0, right: 0, top: 545, display: 'flex', justifyContent: 'center'}}>
          <Img
            src={staticFile('img/logo-niteroi.png')}
            style={{
              width: 900,
              opacity: Math.min(1, lg * 1.4),
              transform: `scale(${lerp(0.9, 1, lg)})`,
              clipPath: `inset(0 ${(1 - prog(f, W('Farmacia2') - 4, W('Niteroi2') + 8, EASE.inOut)) * 100}% 0 0)`,
            }}
          />
        </div>
        {aSai < 1 && (
          <AbsoluteFill style={{opacity: 1 - aSai, transform: `translateY(${-aSai * 50}px)`}}>
            <Sobe f={f} text="E APROVEITE OS BENEFÍCIOS" at={[W('e4'), W('aproveite'), W('os'), W('beneficios2')]} size={64} top={900} peso={700} />
            <Sobe f={f} text="DO SEU CARTÃO." at={[W('do'), W('seu'), W('cartao')]} size={118} top={985} color={C.cyan} />
          </AbsoluteFill>
        )}
        {f >= W('Estamos') - 8 && (
          <>
            <Sobe f={f} text="ESTAMOS ESPERANDO" at={[W('Estamos'), W('esperando')]} size={86} top={905} />
            <Sobe f={f} text="por você!" at={[W('por'), W('voce3')]} size={170} top={985} color={C.gold} font={SERIF} peso={700} italic track="-0.01em" />
          </>
        )}
      </AbsoluteFill>
      {f >= FECHA + 6 && (
        <>
          <div style={{position: 'absolute', left: 0, right: 0, top: 1260, display: 'flex', justifyContent: 'center'}}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 18,
                padding: '20px 44px 20px 26px',
                borderRadius: 999,
                background: C.white,
                transform: `scale(${insta})`,
                boxShadow: '0 18px 40px rgba(3,14,45,0.35)',
              }}
            >
              <IgIcone size={58} cor={C.royal} />
              <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 52, color: C.royal, letterSpacing: '-0.01em'}}>{INFO.insta}</div>
            </div>
          </div>
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: 1395,
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              gap: 12,
              fontFamily: SANS,
              fontWeight: 700,
              fontSize: 40,
              letterSpacing: '0.06em',
              color: C.white,
              opacity: prog(f, FECHA + 24, FECHA + 40),
            }}
          >
            <Pin size={46} />
            {INFO.cidade.toUpperCase()}
          </div>
        </>
      )}
    </AbsoluteFill>
  );
};

/* ---------- montagem: "zoom através" + flash no corte casado ---------- */
const CORTES = [W('sabia') - 8, W('Aceitamos') - 8, W('Aproveite') - 8, W('comprar') - 10, W('Aqui') - 8, W('Venha') - 8];
const FLASH = 3; // índice do corte com flash (laço -> caixa aberta)
const CENAS: Cena[] = [S1, S2, S3, S4, S5, S6, S7];
const T = 10;

const Palco: React.FC = () => {
  const f = useCurrentFrame();
  const lim = [0, ...CORTES, DURATION + 1];
  return (
    <AbsoluteFill style={{background: C.deep}}>
      {CENAS.map((Comp, i) => {
        const de = lim[i];
        const ate = lim[i + 1];
        if (f < de - T || f >= ate + T) return null;
        let sc = 1;
        let op = 1;
        let blur = 0;
        if (i > 0 && f < de + T) {
          const p = prog(f, de - T, de + T, EASE.out);
          sc = lerp(0.86, 1, p);
          op = clamp01((f - (de - T)) / (T * 0.9));
          blur = (1 - p) * 16;
        }
        if (i < CENAS.length - 1 && f >= ate - T) {
          const p = prog(f, ate - T, ate + T, EASE.in);
          sc = lerp(1, 1.3, p);
          op = 1 - clamp01((f - ate) / T);
          blur = p * 18;
        }
        return (
          <AbsoluteFill key={i} style={{transform: `scale(${sc})`, opacity: op, filter: blur > 0.3 ? `blur(${blur}px)` : undefined, zIndex: i}}>
            <Comp f={f} />
          </AbsoluteFill>
        );
      })}
      {/* feixe de luz ciano atravessa nos cortes */}
      {CORTES.map((c, i) => {
        const p = clamp01((f - (c - 12)) / 24);
        if (p <= 0 || p >= 1 || i === FLASH) return null;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: -600,
              top: lerp(2300, -700, p),
              width: 2300,
              height: 260,
              transform: 'rotate(-24deg)',
              background: `linear-gradient(180deg, transparent, ${C.cyan}55 40%, #FFFFFFAA 50%, ${C.cyan}55 60%, transparent)`,
              filter: 'blur(14px)',
              zIndex: 20,
            }}
          />
        );
      })}
      {/* flash do corte casado */}
      <AbsoluteFill
        style={{
          background: '#FFF8E8',
          zIndex: 21,
          opacity: Math.max(0, 1 - Math.abs(f - CORTES[FLASH]) / 9) * 0.95,
        }}
      />
    </AbsoluteFill>
  );
};

export const Main: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: C.deep}}>
      <Palco />
      <AbsoluteFill
        style={{
          backgroundImage: `url(${staticFile('img/grain.png')})`,
          backgroundPosition: `${(f * 37) % 300}px ${(f * 53) % 300}px`,
          opacity: 0.045,
          mixBlendMode: 'overlay',
        }}
      />
      <Sequence from={s(N0)}>
        <Audio src={staticFile(VOZ_FILE)} />
      </Sequence>
    </AbsoluteFill>
  );
};
