import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {C, DURATION, FECHA, INFO, N0, s, TYPE, VOZ_FILE, W} from './config';
import {EASE, lerp, pop, prog, settle} from './lib/motion';

/* Conceito "Mais e menos": o + do símbolo Drogamais é o personagem.
   Ele abre cada cena (íris circular com a cruz girando), soma o que é bom
   e o "−" tira o que é ruim. Tipografia redonda, palavras que estufam. */

/* ---------- tipo ---------- */
const Linha: React.FC<{
  f: number;
  text: string;
  at: number | number[];
  size: number;
  top: number;
  color?: string;
  peso?: 900 | 800 | 700;
  colors?: Record<number, string>;
}> = ({f, text, at, size, top, color = C.ink, peso = 800, colors = {}}) => {
  const words = text.split(' ');
  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        width: 1080,
        top,
        display: 'flex',
        justifyContent: 'center',
        gap: '0 0.24em',
        fontFamily: TYPE,
        fontWeight: peso,
        fontSize: size,
        letterSpacing: '-0.03em',
        lineHeight: 1,
        color,
        whiteSpace: 'nowrap',
      }}
    >
      {words.map((w, i) => {
        const a = Array.isArray(at) ? at[Math.min(i, at.length - 1)] : at + i * 3;
        if (f < a - 3) return <span key={i} style={{opacity: 0}}>{w}</span>;
        const p = pop(f, a - 3, {damping: 12, stiffness: 190});
        return (
          <span
            key={i}
            style={{
              display: 'inline-block',
              color: colors[i] ?? color,
              transform: `translateY(${(1 - p) * 0.4}em) scale(${lerp(0.55, 1, p)})`,
              opacity: Math.min(1, (f - a + 3) / 5),
            }}
          >
            {w}
          </span>
        );
      })}
    </div>
  );
};

/* ---------- sinais ---------- */
const Mais: React.FC<{size: number; cor?: string; fundo?: string; giro?: number}> = ({size, cor = C.white, fundo = C.red, giro = 0}) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={{display: 'block'}}>
    <circle cx={50} cy={50} r={48} fill={fundo} />
    <g transform={`rotate(${giro} 50 50)`}>
      <rect x={41} y={20} width={18} height={60} rx={5} fill={cor} />
      <rect x={20} y={41} width={60} height={18} rx={5} fill={cor} />
    </g>
  </svg>
);
const Menos: React.FC<{size: number; cor?: string; fundo?: string}> = ({size, cor = C.white, fundo = C.ink}) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={{display: 'block'}}>
    <circle cx={50} cy={50} r={48} fill={fundo} />
    <rect x={22} y={41} width={56} height={18} rx={5} fill={cor} />
  </svg>
);
const Check: React.FC<{size: number; p: number; cor?: string; fundo?: string}> = ({size, p, cor = C.red, fundo = C.white}) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={{display: 'block'}}>
    <circle cx={50} cy={50} r={48} fill={fundo} />
    <path d="M28 52 L44 67 L73 36" fill="none" stroke={cor} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={`${p} 1`} />
  </svg>
);
/* Glifo oficial do WhatsApp (Simple Icons, CC0). */
const WA_PATH =
  'M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z';
const Zap: React.FC<{size: number}> = ({size}) => (
  <div style={{width: size, height: size, borderRadius: 999, background: C.white, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
    <svg width={size * 0.64} height={size * 0.64} viewBox="0 0 24 24">
      <path d={WA_PATH} fill={C.green} />
    </svg>
  </div>
);

const Pop: React.FC<{f: number; at: number; x: number; y: number; children: React.ReactNode; damping?: number}> = ({f, at, x, y, children, damping = 11}) => {
  if (f < at) return null;
  const p = pop(f, at, {damping, stiffness: 180});
  return <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${p})`}}>{children}</div>;
};

/* Sinais de + soltos no fundo, como confete do símbolo. */
const Confete: React.FC<{f: number; cor: string; de: number}> = ({f, cor, de}) => (
  <AbsoluteFill>
    {[
      [140, 300, 70],
      [930, 380, 50],
      [120, 1560, 54],
      [960, 1480, 80],
      [860, 240, 34],
      [220, 1720, 36],
    ].map(([x, y, sz], i) => {
      const p = pop(f, de + 6 + i * 4, {damping: 14});
      const g = (f - de) * (i % 2 ? 0.6 : -0.5) + i * 20;
      return (
        <svg key={i} width={sz} height={sz} viewBox="0 0 100 100" style={{position: 'absolute', left: x - sz / 2, top: y - sz / 2 + Math.sin((f + i * 30) / 40) * 10, transform: `scale(${p}) rotate(${g}deg)`}}>
          <rect x={38} y={8} width={24} height={84} rx={8} fill={cor} />
          <rect x={8} y={38} width={84} height={24} rx={8} fill={cor} />
        </svg>
      );
    })}
  </AbsoluteFill>
);

/* ---------- cenas ---------- */
type Cena = React.FC<{f: number}>;

// 1 · Uraí, quer pagar menos e receber seu pedido rapidinho?
const C1: Cena = ({f}) => {
  const pin = pop(f, W('Urai') - 2, {damping: 12});
  return (
    <AbsoluteFill style={{background: C.white}}>
      <Confete f={f} cor="rgba(237,27,35,0.12)" de={0} />
      <div style={{position: 'absolute', left: 540 - 60, top: 470, transform: `scale(${pin})`}}>
        <svg width={120} height={150} viewBox="0 0 120 150">
          <path d="M60 146 C60 146 10 86 10 54 A50 50 0 0 1 110 54 C110 86 60 146 60 146 Z" fill={C.red} />
          <rect x={52} y={28} width={16} height={52} rx={4} fill={C.white} />
          <rect x={34} y={46} width={52} height={16} rx={4} fill={C.white} />
        </svg>
      </div>
      <Linha f={f} text="Uraí," at={W('Urai')} size={300} top={640} color={C.red} peso={800} />
      <Linha f={f} text="quer pagar menos" at={[W('quer'), W('pagar'), W('menos')]} size={92} top={1000} colors={{2: C.red}} />
      <Linha f={f} text="e receber seu pedido" at={[W('e'), W('receber'), W('seu'), W('pedido')]} size={80} top={1120} peso={700} />
      <Linha f={f} text="rapidinho?" at={W('rapidinho')} size={158} top={1230} color={C.red} peso={800} />
    </AbsoluteFill>
  );
};

// 2 · Então presta atenção!  (vermelho)
const C2: Cena = ({f}) => {
  const ex = pop(f, W('atencao') - 4, {damping: 9, stiffness: 220});
  const pulso = 1 + Math.max(0, Math.sin((f - W('atencao')) / 7)) * 0.04 * prog(f, W('atencao'), W('atencao') + 10);
  return (
    <AbsoluteFill style={{background: C.red}}>
      <Confete f={f} cor="rgba(255,255,255,0.14)" de={W('Entao') - 6} />
      <div style={{position: 'absolute', left: 540 - 190, top: 470, transform: `scale(${ex * pulso}) rotate(${(1 - ex) * -30}deg)`}}>
        <svg width={380} height={380} viewBox="0 0 100 100">
          <circle cx={50} cy={50} r={48} fill={C.white} />
          <rect x={42} y={18} width={16} height={44} rx={8} fill={C.red} />
          <circle cx={50} cy={75} r={9} fill={C.red} />
        </svg>
      </div>
      <Linha f={f} text="Então" at={W('Entao')} size={150} top={940} color={C.white} peso={700} />
      <Linha f={f} text="presta" at={W('presta')} size={150} top={1090} color={C.white} peso={700} />
      <Linha f={f} text="atenção!" at={W('atencao')} size={196} top={1240} color={C.white} peso={800} />
    </AbsoluteFill>
  );
};

// 3 · Na Drogamais, a economia é grande e a espera é pequena!
const C3: Cena = ({f}) => {
  const lg = settle(f, W('Drogamais') - 4, 170);
  const cresce = lerp(1, 1.12, prog(f, W('grande'), W('pequena') + 30, EASE.soft));
  const encolhe = prog(f, W('pequena') + 2, W('pequena') + 26, EASE.inOut);
  return (
    <AbsoluteFill style={{background: C.white}}>
      <Linha f={f} text="Na" at={W('Na')} size={70} top={420} peso={700} />
      <div style={{position: 'absolute', left: 0, width: 1080, top: 510, display: 'flex', justifyContent: 'center', opacity: Math.min(1, lg * 1.5)}}>
        <Img src={staticFile('img/logo-vermelho.png')} style={{width: 820, transform: `translateY(${(1 - lg) * 40}px) scale(${lerp(0.85, 1, lg)})`}} />
      </div>
      <Linha f={f} text="a economia é" at={[W('a'), W('economia'), W('e2')]} size={92} top={860} peso={700} />
      <div style={{position: 'absolute', left: 0, width: 1080, top: 960, transform: `scale(${cresce})`, transformOrigin: '50% 50%'}}>
        <Linha f={f} text="grande" at={W('grande')} size={250} top={0} color={C.red} peso={800} />
      </div>
      <Linha f={f} text="e a espera é" at={[W('e3'), W('a2'), W('espera'), W('e4')]} size={92} top={1260} peso={700} />
      <div style={{position: 'absolute', left: 0, width: 1080, top: 1370, transform: `scale(${lerp(1, 0.62, encolhe)})`, transformOrigin: '50% 0%'}}>
        <Linha f={f} text="pequena!" at={W('pequena')} size={120} top={0} peso={800} />
      </div>
    </AbsoluteFill>
  );
};

// 4 · O preço mais baixo de Uraí, sem precisar sair de casa!  (vermelho)
const C4: Cena = ({f}) => {
  const cai = pop(f, W('baixo') + 8, {damping: 9, stiffness: 160});
  return (
    <AbsoluteFill style={{background: C.red}}>
      <Confete f={f} cor="rgba(255,255,255,0.12)" de={W('O') - 6} />
      <Linha f={f} text="O preço" at={[W('O'), W('preco')]} size={150} top={430} color={C.white} peso={800} />
      <Linha f={f} text="mais" at={W('mais')} size={150} top={590} color={C.white} peso={700} />
      <div style={{position: 'absolute', left: 0, width: 1080, top: 740, transform: `translateY(${cai * 60}px)`}}>
        <Linha f={f} text="baixo" at={W('baixo')} size={240} top={0} color={C.white} peso={800} />
        <div style={{position: 'absolute', left: 540 - 70, top: 270, opacity: prog(f, W('baixo') + 6, W('baixo') + 14)}}>
          <svg width={140} height={70} viewBox="0 0 140 70">
            <path d="M14 14 L70 56 L126 14" fill="none" stroke={C.white} strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      </div>
      <Linha f={f} text="de Uraí," at={[W('de'), W('Urai2')]} size={130} top={1150} color={C.white} peso={800} />
      <Linha f={f} text="sem precisar" at={[W('sem'), W('precisar')]} size={86} top={1340} color={C.white} peso={700} />
      <Linha f={f} text="sair de casa!" at={[W('sair'), W('de2'), W('casa')]} size={110} top={1440} color={C.white} peso={800} />
    </AbsoluteFill>
  );
};

// 5 · E tem mais: a entrega mais rápida da cidade!
const C5: Cena = ({f}) => {
  const m = pop(f, W('mais2') - 6, {damping: 10, stiffness: 170});
  const giro = lerp(-180, 0, prog(f, W('mais2') - 6, W('mais2') + 20, EASE.out));
  const volta = prog(f, W('rapida') - 2, W('rapida') + 16, EASE.inOut); // uma volta rápida no anel
  return (
    <AbsoluteFill style={{background: C.white}}>
      <Linha f={f} text="E tem mais:" at={[W('E'), W('tem'), W('mais2')]} size={130} top={400} peso={800} colors={{2: C.red}} />
      <div style={{position: 'absolute', left: 540 - 190, top: 600, width: 380, height: 380}}>
        <svg width={380} height={380} viewBox="0 0 100 100" style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
          <circle cx={50} cy={50} r={54} fill="none" stroke="rgba(29,29,31,0.08)" strokeWidth={3} opacity={m} />
          <circle cx={50} cy={50} r={54} fill="none" stroke={C.red} strokeWidth={3} strokeLinecap="round" pathLength={1} strokeDasharray={`${volta} 1`} transform="rotate(-90 50 50)" />
        </svg>
        <div style={{position: 'absolute', inset: 0, transform: `scale(${m})`}}>
          <Mais size={380} giro={giro} />
        </div>
      </div>
      <Linha f={f} text="a entrega" at={[W('a3'), W('entrega')]} size={110} top={1080} peso={700} />
      <Linha f={f} text="mais rápida" at={[W('mais3'), W('rapida')]} size={150} top={1200} color={C.red} peso={800} />
      <Linha f={f} text="da cidade!" at={[W('da'), W('cidade')]} size={130} top={1370} peso={800} />
    </AbsoluteFill>
  );
};

// 6 · Chamou no WhatsApp, fez seu pedido, pronto! É simples assim!  (vermelho)
const Passo: React.FC<{f: number; at: number; top: number; icone: React.ReactNode; text: string; ats: number[]; size: number}> = ({f, at, top, icone, text, ats, size}) => {
  const p = pop(f, at - 4, {damping: 13});
  return (
    <div style={{position: 'absolute', left: 90, top, display: 'flex', alignItems: 'center', gap: 34}}>
      <div style={{transform: `scale(${f < at - 4 ? 0 : p})`}}>{icone}</div>
      <LinhaEsq f={f} text={text} at={ats} size={size} />
    </div>
  );
};
const LinhaEsq: React.FC<{f: number; text: string; at: number[]; size: number}> = ({f, text, at, size}) => (
  <div style={{display: 'flex', gap: '0 0.24em', fontFamily: TYPE, fontWeight: 800, fontSize: size, letterSpacing: '-0.03em', lineHeight: 1, color: C.white, whiteSpace: 'nowrap'}}>
    {text.split(' ').map((w, i) => {
      const a = at[Math.min(i, at.length - 1)];
      if (f < a - 3) return <span key={i} style={{opacity: 0}}>{w}</span>;
      const p = pop(f, a - 3, {damping: 12, stiffness: 190});
      return (
        <span key={i} style={{display: 'inline-block', transform: `translateY(${(1 - p) * 0.4}em) scale(${lerp(0.55, 1, p)})`, transformOrigin: '0 100%'}}>
          {w}
        </span>
      );
    })}
  </div>
);
const C6: Cena = ({f}) => (
  <AbsoluteFill style={{background: C.red}}>
    <Confete f={f} cor="rgba(255,255,255,0.12)" de={W('Chamou') - 6} />
    <Passo f={f} at={W('WhatsApp')} top={500} icone={<Zap size={130} />} text="Chamou no WhatsApp," ats={[W('Chamou'), W('no'), W('WhatsApp')]} size={70} />
    <Passo f={f} at={W('pedido2')} top={720} icone={<Check size={130} p={prog(f, W('pedido2'), W('pedido2') + 14)} />} text="fez seu pedido," ats={[W('fez'), W('seu2'), W('pedido2')]} size={92} />
    <Passo f={f} at={W('pronto')} top={940} icone={<Check size={130} p={prog(f, W('pronto'), W('pronto') + 12)} />} text="pronto!" ats={[W('pronto')]} size={140} />
    <div style={{position: 'absolute', left: 90, top: 1180, width: 900, height: 6, background: 'rgba(255,255,255,0.35)', transform: `scaleX(${prog(f, W('E2') - 6, W('E2') + 10, EASE.inOut)})`, transformOrigin: '0 50%'}} />
    <Linha f={f} text="É simples" at={[W('E2'), W('simples')]} size={130} top={1250} color={C.white} peso={700} />
    <Linha f={f} text="assim!" at={W('assim')} size={190} top={1390} color={C.white} peso={800} />
  </AbsoluteFill>
);

// 7 · Drogamais Uraí! Menos gastos, menos espera e muito mais comodidade!
const Item: React.FC<{f: number; at: number; top: number; sinal: React.ReactNode; children: React.ReactNode}> = ({f, at, top, sinal, children}) => {
  const p = pop(f, at - 4, {damping: 13});
  const t = prog(f, at - 2, at + 12);
  return (
    <div style={{position: 'absolute', left: 120, top, display: 'flex', alignItems: 'center', gap: 34, opacity: f < at - 4 ? 0 : 1}}>
      <div style={{transform: `scale(${p})`}}>{sinal}</div>
      <div style={{fontFamily: TYPE, fontWeight: 800, fontSize: 96, letterSpacing: '-0.03em', color: C.ink, lineHeight: 1, opacity: t, transform: `translateX(${(1 - t) * 40}px)`}}>{children}</div>
    </div>
  );
};
const C7: Cena = ({f}) => {
  const lg = settle(f, W('Drogamais2') - 4, 170);
  const corta = (at: number) => prog(f, at + 4, at + 18, EASE.inOut);
  return (
    <AbsoluteFill style={{background: C.white}}>
      <div style={{position: 'absolute', left: 0, width: 1080, top: 400, display: 'flex', justifyContent: 'center', opacity: Math.min(1, lg * 1.5)}}>
        <Img src={staticFile('img/logo-vermelho.png')} style={{width: 760, transform: `scale(${lerp(0.85, 1, lg)})`}} />
      </div>
      <Linha f={f} text="Uraí!" at={W('Urai3')} size={130} top={650} color={C.red} peso={800} />
      <Item f={f} at={W('Menos')} top={880} sinal={<Menos size={110} />}>
        <span style={{position: 'relative'}}>
          gastos,
          <span style={{position: 'absolute', left: -6, right: -6, top: '52%', height: 10, background: C.red, transform: `scaleX(${corta(W('gastos'))})`, transformOrigin: '0 50%'}} />
        </span>
      </Item>
      <Item f={f} at={W('menos2')} top={1040} sinal={<Menos size={110} />}>
        <span style={{position: 'relative'}}>
          espera
          <span style={{position: 'absolute', left: -6, right: -6, top: '52%', height: 10, background: C.red, transform: `scaleX(${corta(W('espera2'))})`, transformOrigin: '0 50%'}} />
        </span>
      </Item>
      <Item f={f} at={W('mais4') - 10} top={1200} sinal={<Mais size={110} giro={lerp(-90, 0, prog(f, W('mais4') - 10, W('mais4') + 10))} />}>
        <span style={{fontSize: 70, fontWeight: 700}}>e muito mais</span>
      </Item>
      <Linha f={f} text="comodidade!" at={W('comodidade')} size={140} top={1350} color={C.red} peso={800} />
    </AbsoluteFill>
  );
};

// 8 · Assinatura (vermelho)
const C8: Cena = ({f}) => {
  const lg = settle(f, FECHA + 6, 150);
  const zap = pop(f, FECHA + 20, {damping: 14});
  const disk = prog(f, FECHA + 30, FECHA + 46);
  const info = prog(f, FECHA + 40, FECHA + 56);
  return (
    <AbsoluteFill style={{background: C.red}}>
      <Confete f={f} cor="rgba(255,255,255,0.12)" de={FECHA} />
      <div style={{position: 'absolute', left: 0, width: 1080, top: 600, display: 'flex', justifyContent: 'center', opacity: Math.min(1, lg * 1.5)}}>
        <Img src={staticFile('img/logo-branco.png')} style={{width: 880, transform: `scale(${lerp(0.8, 1, lg)})`}} />
      </div>
      <div style={{position: 'absolute', left: 0, width: 1080, top: 940, display: 'flex', justifyContent: 'center'}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 22, background: C.white, borderRadius: 999, padding: '18px 48px 18px 18px', transform: `scale(${zap})`}}>
          <div style={{width: 100, height: 100, borderRadius: 999, background: C.green, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
            <svg width={64} height={64} viewBox="0 0 24 24">
              <path d={WA_PATH} fill={C.white} />
            </svg>
          </div>
          <div style={{fontFamily: TYPE, fontWeight: 800, fontSize: 82, color: C.red, letterSpacing: '-0.02em', lineHeight: 1}}>{INFO.whats}</div>
        </div>
      </div>
      <div style={{position: 'absolute', left: 0, width: 1080, top: 1120, textAlign: 'center', fontFamily: TYPE, color: C.white, opacity: disk, transform: `translateY(${(1 - disk) * 20}px)`}}>
        <span style={{fontWeight: 500, fontSize: 46}}>Disk Entrega </span>
        <span style={{fontWeight: 800, fontSize: 54}}>{INFO.disk}</span>
      </div>
      <div style={{position: 'absolute', left: 0, width: 1080, top: 1210, textAlign: 'center', fontFamily: TYPE, fontWeight: 500, fontSize: 44, color: 'rgba(255,255,255,0.9)', opacity: info}}>
        {INFO.insta} · {INFO.cidade}
      </div>
    </AbsoluteFill>
  );
};

/* ---------- transição: íris do símbolo ---------- */
const CORTES = [W('Entao') - 6, W('Na') - 6, W('O') - 6, W('E') - 6, W('Chamou') - 8, W('Drogamais2') - 8, FECHA];
const CENAS: Cena[] = [C1, C2, C3, C4, C5, C6, C7, C8];
const COBRE = 11;
const ABRE = 13;
const R_MAX = 1150;

const Iris: React.FC<{f: number}> = ({f}) => {
  const T = CORTES.find((t) => f >= t - COBRE && f < t + ABRE);
  if (T === undefined) return null;
  const fechando = f < T;
  const r = fechando ? R_MAX * prog(f, T - COBRE, T, EASE.in) : R_MAX * prog(f, T, T + ABRE, EASE.out);
  const marca = fechando ? prog(f, T - COBRE + 3, T, EASE.out) : 1 - prog(f, T, T + 8, EASE.in);
  const giro = fechando ? lerp(-90, 0, prog(f, T - COBRE, T - 2, EASE.out)) : lerp(0, 90, prog(f, T + 2, T + ABRE, EASE.in)); // nunca para em "x"
  const id = `furo${T}`;
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        {fechando ? (
          <circle cx={540} cy={960} r={r} fill={C.red} />
        ) : (
          <>
            <defs>
              <mask id={id}>
                <rect width={1080} height={1920} fill="white" />
                <circle cx={540} cy={960} r={r} fill="black" />
              </mask>
            </defs>
            <rect width={1080} height={1920} fill={C.redDeep} mask={`url(#${id})`} />
          </>
        )}
        <g transform={`translate(540 960) rotate(${giro}) scale(${marca * 2.2})`}>
          <rect x={-18} y={-60} width={36} height={120} rx={10} fill={C.white} />
          <rect x={-60} y={-18} width={120} height={36} rx={10} fill={C.white} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/* ---------- montagem ---------- */
export const Main: React.FC = () => {
  const f = useCurrentFrame();
  const limites = [0, ...CORTES, DURATION + 1];
  const i = limites.findIndex((l, k) => f >= l && f < limites[k + 1]);
  const Atual = CENAS[i];
  const de = limites[i];
  const ate = limites[i + 1];
  return (
    <AbsoluteFill style={{background: C.white}}>
      <AbsoluteFill style={{transform: `scale(${lerp(1, 1.035, (f - de) / (ate - de))})`}}>
        <Atual f={f} />
      </AbsoluteFill>
      <Iris f={f} />
      <AbsoluteFill
        style={{
          backgroundImage: `url(${staticFile('img/grain.png')})`,
          backgroundPosition: `${(f * 37) % 300}px ${(f * 53) % 300}px`,
          opacity: 0.04,
          mixBlendMode: 'multiply',
        }}
      />
      <Sequence from={s(N0)}>
        <Audio src={staticFile(VOZ_FILE)} />
      </Sequence>
    </AbsoluteFill>
  );
};
