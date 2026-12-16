import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {BANDEIRAS, C, DURATION, FECHA, INFO, N0, SANS, s, VOZ_FILE, W} from './config';
import {EASE, clamp01, lerp, pop, prog} from './lib/motion';
import {Cartao3D} from './lib/cartao';

/* v5 — linguagem chapada de varejo (referência de estilo: iFood / Havaianas):
   fundo de cor sólida, poucos elementos por cena, letra arredondada pesada (Nunito,
   da mesma família visual do logo), selos em pílula, produto recortado,
   tudo entrando com mola. Transições: círculo de cor e empurrão. */

type Cena = React.FC<{f: number; de: number; ate: number}>;

const BG = {blue: C.blue, royal: C.royal, ice: C.ice, white: '#FFFFFF', cyan: C.cyan};

/* ---------- palavra que salta ---------- */
const Pal: React.FC<{f: number; at: number; out?: number; children: React.ReactNode}> = ({f, at, out, children}) => {
  if (f < at - 2) return null;
  const p = pop(f, at - 2, {damping: 12, stiffness: 190});
  const o = out != null ? prog(f, out - 6, out, EASE.in) : 0;
  if (o >= 1) return null;
  return (
    <span style={{display: 'inline-block', transform: `translateY(${(1 - p) * 60 + o * -30}px) scale(${lerp(0.55, 1, p) * (1 - o * 0.4)})`, opacity: clamp01(p * 3) * (1 - o), transformOrigin: '50% 80%'}}>
      {children}
    </span>
  );
};

type Ln = [string, number][];
const Frase: React.FC<{f: number; linha: Ln; out?: number; top: number; size: number; cor: string; peso?: number}> = ({f, linha, out, top, size, cor, peso = 900}) => (
  <div
    style={{
      position: 'absolute',
      left: 60,
      right: 60,
      top,
      display: 'flex',
      justifyContent: 'center',
      gap: `0 ${size * 0.24}px`,
      fontFamily: SANS,
      fontWeight: peso,
      fontSize: size,
      lineHeight: 1,
      letterSpacing: '-0.02em',
      color: cor,
      whiteSpace: 'nowrap',
    }}
  >
    {linha.map(([w, at], i) => (
      <Pal key={i} f={f} at={at} out={out}>
        {w}
      </Pal>
    ))}
  </div>
);

/* ---------- selo em pílula ---------- */
const Pilula: React.FC<{f: number; at: number; out?: number; top: number; text: string; bg: string; cor: string; size?: number; rot?: number; icone?: React.ReactNode}> = ({
  f,
  at,
  out,
  top,
  text,
  bg,
  cor,
  size = 50,
  rot = -2,
  icone,
}) => {
  if (f < at - 4) return null;
  const p = pop(f, at - 4, {damping: 11, stiffness: 200});
  const o = out != null ? prog(f, out - 6, out, EASE.in) : 0;
  if (o >= 1) return null;
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top, display: 'flex', justifyContent: 'center'}}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: size * 0.3,
          padding: `${size * 0.36}px ${size * 0.8}px`,
          borderRadius: 999,
          background: bg,
          color: cor,
          fontFamily: SANS,
          fontWeight: 900,
          fontSize: size,
          lineHeight: 1,
          whiteSpace: 'nowrap',
          transform: `scale(${p * (1 - o)}) rotate(${rot * p}deg)`,
          boxShadow: '0 10px 0 rgba(0,10,40,0.12)',
        }}
      >
        {icone}
        {text}
      </div>
    </div>
  );
};

/* ---------- produto recortado: entra com mola e flutua ---------- */
const Recorte: React.FC<{f: number; at: number; src: string; w: number; left: number; top: number; de?: 'baixo' | 'direita' | 'esquerda'; rot?: number}> = ({f, at, src, w, left, top, de = 'baixo', rot = 0}) => {
  if (f < at - 4) return null;
  const p = pop(f, at - 4, {damping: 13, stiffness: 120});
  const dx = de === 'direita' ? (1 - p) * 900 : de === 'esquerda' ? (p - 1) * 900 : 0;
  const dy = de === 'baixo' ? (1 - p) * 1100 : 0;
  const fl = Math.sin((f - at) * 0.045);
  return (
    <div style={{position: 'absolute', left, top, width: w, transform: `translate(${dx}px, ${dy + fl * 10}px) rotate(${rot + fl * 1.2 + (1 - p) * 8}deg)`}}>
      <Img src={staticFile(src)} style={{width: w, display: 'block', filter: 'drop-shadow(0 30px 30px rgba(0,15,50,0.28))'}} />
    </div>
  );
};

const Logo: React.FC<{f: number; at: number; w: number; top: number}> = ({f, at, w, top}) => {
  if (f < at - 4) return null;
  const p = pop(f, at - 4, {damping: 10, stiffness: 160});
  return (
    <div style={{position: 'absolute', left: 540 - w / 2, top, width: w, transform: `scale(${p}) rotate(${(1 - p) * -6}deg)`}}>
      <Img src={staticFile('img/logo-niteroi.png')} style={{width: w, display: 'block'}} />
    </div>
  );
};

const Pin: React.FC<{size: number; cor: string}> = ({size, cor}) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <path d="M 50 97 C 50 97 15 58 15 35 A 35 35 0 0 1 85 35 C 85 58 50 97 50 97 Z" fill={cor} />
    <circle cx={50} cy={35} r={13} fill="#FFFFFF" />
  </svg>
);

const Estrela: React.FC<{f: number; at: number; x: number; y: number; s: number; cor?: string}> = ({f, at, x, y, s: sz, cor = C.gold}) => {
  if (f < at) return null;
  const p = pop(f, at, {damping: 9, stiffness: 220});
  return (
    <svg width={sz} height={sz} viewBox="-50 -50 100 100" style={{position: 'absolute', left: x - sz / 2, top: y - sz / 2, transform: `scale(${p}) rotate(${(f - at) * 0.8}deg)`}}>
      <path d="M0 -50 C 6 -8 8 -6 50 0 C 8 6 6 8 0 50 C -6 8 -8 6 -50 0 C -8 -6 -6 -8 0 -50 Z" fill={cor} />
    </svg>
  );
};


/* ---------- enchimento discreto: cápsulas, cruzes e anéis da marca flutuando ---------- */
const hs = (n: number) => {
  const x = Math.sin(n * 12.9898) * 43758.5453;
  return x - Math.floor(x);
};
const Padrao: React.FC<{f: number; de: number; cor?: string; op?: number; seed?: number; n?: number}> = ({f, de, cor = '#FFFFFF', op = 0.12, seed = 1, n = 14}) => (
  <AbsoluteFill style={{pointerEvents: 'none'}}>
    {Array.from({length: n}, (_, i) => {
      const a = hs(i * 3.1 + seed * 7.7);
      const b = hs(i * 5.3 + seed * 2.9);
      const tipo = i % 3;
      const sz = 46 + hs(i * 9.1 + seed) * 50;
      const p = pop(f, de + 4 + i * 2, {damping: 12, stiffness: 140});
      const x = a * 1000 + 40;
      const y = (((b * 2000 - (f - de) * (0.4 + a * 0.6)) % 2000) + 2000) % 2000 - 40;
      const rot = (f - de) * (a - 0.5) * 0.8 + b * 180;
      return (
        <div key={i} style={{position: 'absolute', left: x - sz / 2, top: y - sz / 2, width: sz, height: sz, opacity: op, transform: `scale(${p}) rotate(${rot}deg)`}}>
          {tipo === 0 && <div style={{position: 'absolute', left: 0, top: sz * 0.3, width: sz, height: sz * 0.4, borderRadius: sz, background: cor}} />}
          {tipo === 1 && (
            <>
              <div style={{position: 'absolute', left: sz * 0.36, top: 0, width: sz * 0.28, height: sz, borderRadius: sz * 0.08, background: cor}} />
              <div style={{position: 'absolute', top: sz * 0.36, left: 0, height: sz * 0.28, width: sz, borderRadius: sz * 0.08, background: cor}} />
            </>
          )}
          {tipo === 2 && <div style={{position: 'absolute', inset: sz * 0.12, borderRadius: '50%', border: `${sz * 0.12}px solid ${cor}`}} />}
        </div>
      );
    })}
  </AbsoluteFill>
);

/* raios chapados girando devagar atrás de um elemento */
const Raios: React.FC<{f: number; at: number; cx: number; cy: number; cor: string; op?: number}> = ({f, at, cx, cy, cor, op = 1}) => {
  const p = prog(f, at - 4, at + 24, EASE.out);
  const n = 18;
  return (
    <svg width={2400} height={2400} viewBox="-1200 -1200 2400 2400" style={{position: 'absolute', left: cx - 1200, top: cy - 1200, opacity: op * p, transform: `rotate(${f * 0.15}deg) scale(${lerp(0.5, 1, p)})`}}>
      {Array.from({length: n}, (_, i) => {
        const a0 = (i / n) * Math.PI * 2;
        const a1 = a0 + Math.PI / n;
        return <path key={i} d={`M0 0 L ${Math.cos(a0) * 1200} ${Math.sin(a0) * 1200} L ${Math.cos(a1) * 1200} ${Math.sin(a1) * 1200} Z`} fill={cor} />;
      })}
    </svg>
  );
};

/* destaque: barra arredondada que se desenha atrás da palavra */
const Destaque: React.FC<{f: number; at: number; left: number; top: number; w: number; h?: number; cor: string; rot?: number}> = ({f, at, left, top, w, h = 34, cor, rot = -2}) => {
  const p = prog(f, at, at + 16, EASE.out);
  if (p <= 0) return null;
  return <div style={{position: 'absolute', left, top, width: w * p, height: h, borderRadius: h, background: cor, transform: `rotate(${rot}deg)`, transformOrigin: '0 50%'}} />;
};

/* foto em moldura arredondada, inclinada, entrando com mola */
const Moldura: React.FC<{f: number; at: number; src: string; size: number; left: number; top: number; rot?: number}> = ({f, at, src, size, left, top, rot = -4}) => {
  if (f < at - 4) return null;
  const p = pop(f, at - 4, {damping: 12, stiffness: 120});
  const fl = Math.sin((f - at) * 0.045);
  const t = clamp01((f - at) / 200);
  return (
    <div
      style={{
        position: 'absolute',
        left,
        top,
        width: size,
        height: size,
        borderRadius: 64,
        overflow: 'hidden',
        border: '14px solid #FFFFFF',
        boxShadow: '0 30px 60px rgba(0,15,50,0.25)',
        transform: `translateX(${(1 - p) * 1000}px) translateY(${fl * 8}px) rotate(${rot + (1 - p) * 12 + fl}deg)`,
      }}
    >
      <Img src={staticFile(src)} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${1.04 + t * 0.08})`}} />
    </div>
  );
};

/* esteira de produtos passando (variedade) */
const ESTEIRA = ['perfume-azul', 'colgate', 'serum', 'hidratante', 'nivea-facial', 'listerine', 'body-splash', 'clear-men', 'curativo', 'cadiveu', 'termometro'];
const ASP: Record<string, number> = {'perfume-azul': 818 / 1100, colgate: 395 / 1100, serum: 296 / 918, hidratante: 394 / 1100, 'nivea-facial': 1108 / 1096, listerine: 471 / 1100, 'body-splash': 590 / 1100, 'clear-men': 356 / 1100, curativo: 663 / 714, cadiveu: 273 / 815, termometro: 692 / 760};
const Esteira: React.FC<{f: number; at: number; base: number; h: number}> = ({f, at, base, h}) => {
  if (f < at - 6) return null;
  const ent = pop(f, at - 6, {damping: 14, stiffness: 120});
  const gap = 50;
  const ws = ESTEIRA.map((k) => ASP[k] * h * (k === 'nivea-facial' || k === 'curativo' || k === 'termometro' ? 0.62 : 1));
  const total = ws.reduce((a, b) => a + b + gap, 0);
  const off = ((f - at) * 4.2) % total;
  const linha = (rep: number) => {
    let x = rep * total - off;
    return ESTEIRA.map((k, i) => {
      const w = ws[i];
      const left = x;
      x += w + gap;
      if (left > 1100 || left + w < -50) return null;
      const hh = w / ASP[k];
      return <Img key={`${rep}${k}`} src={staticFile(`produtos/${k}.png`)} style={{position: 'absolute', left, top: base - hh, width: w, height: hh, filter: 'drop-shadow(0 18px 16px rgba(0,15,50,0.25))'}} />;
    });
  };
  return <div style={{position: 'absolute', inset: 0, transform: `translateY(${(1 - ent) * 700}px)`}}>{[0, 1, 2].map((r) => linha(r))}</div>;
};

/* ================= cenas ================= */
const S1: Cena = ({f, de}) => (
  <AbsoluteFill style={{background: BG.blue}}>
    <Padrao f={f} de={de - 20} seed={1} />
    <Pilula f={f} at={W('Voce')} top={690} text="Você que mora em" bg={C.white} cor={C.blue} icone={<Pin size={44} cor={C.cyan} />} />
    <Frase f={f} linha={[['Presidente', W('Presidente')]]} top={830} size={160} cor={C.white} />
    <Frase f={f} linha={[['Getúlio,', W('Getulio')]]} top={1000} size={160} cor={C.cyan} />
  </AbsoluteFill>
);

const S2: Cena = ({f, de}) => (
  <AbsoluteFill style={{background: BG.ice}}>
    <Padrao f={f} de={de} cor={C.blue} op={0.07} seed={2} />
    <Moldura f={f} at={W('sabia')} src="foto/pagamento-quadrado.jpg" size={820} left={130} top={230} rot={-4} />
    <Destaque f={f} at={W('beneficios') + 6} left={330} top={1568} w={560} h={22} cor={C.cyan} />
    <Pilula f={f} at={W('sabia')} top={1150} text="Sabia que pode utilizar" bg={C.blue} cor={C.white} />
    <Frase f={f} linha={[['seus', W('seus')], ['cartões', W('cartoes')]]} top={1290} size={128} cor={C.royal} />
    <Frase f={f} linha={[['de', W('de')], ['benefícios', W('beneficios')]]} top={1430} size={128} cor={C.blue} />
  </AbsoluteFill>
);

const S3: Cena = ({f}) => (
  <AbsoluteFill style={{background: BG.royal}}>
    <Raios f={f} at={W('Farmacia')} cx={540} cy={980} cor="#FFFFFF" op={0.05} />
    <Pilula f={f} at={W('aqui')} top={700} text="aqui na" bg={C.cyan} cor={C.royal} size={50} />
    <Logo f={f} at={W('Farmacia')} w={880} top={850} />
  </AbsoluteFill>
);

/* cartões das bandeiras: cada um chega no seu nome e encaixa numa grade 2x2 (todos legíveis) */
const S4: Cena = ({f, de}) => {
  const cw = 450;
  const ch = cw * 0.63;
  const SLOT = [
    [300, 640, -4],
    [780, 640, 3],
    [300, 960, 3],
    [780, 960, -4],
  ];
  return (
    <AbsoluteFill style={{background: BG.white}}>
      <Padrao f={f} de={de} cor={C.blue} op={0.06} seed={4} />
      <Pilula f={f} at={W('Aceitamos')} top={330} text="Aceitamos" bg={C.royal} cor={C.white} size={56} />
      {BANDEIRAS.map((b, i) => {
        const at = W(b.key as 'Alelo') - 6;
        if (f < at) return null;
        const p = pop(f, at, {damping: 12, stiffness: 150});
        const [cx, cy, rz] = SLOT[i];
        const lado = cx < 540 ? -1 : 1;
        const onda = Math.sin(clamp01((f - W('e') - i * 5) / 24) * Math.PI) * -26;
        const fl = Math.sin(f * 0.05 + i * 1.3);
        return (
          <div
            key={b.key}
            style={{
              position: 'absolute',
              left: cx - cw / 2 + (1 - p) * 900 * lado,
              top: cy - ch / 2 + onda + fl * 5,
              filter: 'drop-shadow(0 22px 20px rgba(0,15,50,0.22))',
            }}
          >
            <Cartao3D w={cw} cor={b.cor} nome={b.nome} ry={(1 - p) * 70 * lado + fl * 5} rx={6} rz={rz + (1 - p) * 25 * lado} luz={fl * 0.4} />
          </div>
        );
      })}
      <Frase f={f} linha={[['e', W('e')], ['diversos', W('diversos')], ['outros', W('outros')]]} top={1220} size={92} cor={C.royal} />
      <Destaque f={f} at={W('cartoes2') + 6} left={310} top={1490} w={460} h={24} cor={C.cyan} />
      <Frase f={f} linha={[['cartões!', W('cartoes2')]]} top={1320} size={180} cor={C.blue} />
    </AbsoluteFill>
  );
};

/* produtos que saltam em fila, alinhados pela base; trocam no tempo da fala */
type Item = {src: string; w: number; h: number};
const Grupo: React.FC<{f: number; at: number; out?: number; itens: Item[]; base: number; gap?: number}> = ({f, at, out, itens, base, gap = 34}) => {
  if (f < at - 6) return null;
  const o = out != null ? prog(f, out - 10, out, EASE.in) : 0;
  if (o >= 1) return null;
  const total = itens.reduce((a, it) => a + it.w, 0) + gap * (itens.length - 1);
  let x = 540 - total / 2;
  return (
    <>
      {itens.map((it, i) => {
        const p = pop(f, at - 6 + i * 5, {damping: 11, stiffness: 160});
        const left = x;
        x += it.w + gap;
        const fl = Math.sin(f * 0.05 + i * 1.7);
        return (
          <div
            key={it.src}
            style={{
              position: 'absolute',
              left,
              top: base - it.h,
              width: it.w,
              transformOrigin: '50% 100%',
              transform: `translateY(${(1 - p) * 700 + o * 900 + fl * 6}px) rotate(${(1 - p) * (i % 2 ? 10 : -10) + fl * 1.2}deg) scale(${1 - o * 0.3})`,
            }}
          >
            <Img src={staticFile(it.src)} style={{width: it.w, height: it.h, display: 'block', filter: 'drop-shadow(0 26px 22px rgba(0,15,50,0.25))'}} />
          </div>
        );
      })}
    </>
  );
};

const S5: Cena = ({f, de}) => (
  <AbsoluteFill style={{background: BG.royal}}>
    <Padrao f={f} de={de} seed={5} op={0.09} />
    <Pilula f={f} at={W('Aproveite')} top={210} text="Aproveite para garantir" bg={C.cyan} cor={C.royal} />
    <Frase f={f} linha={[['seus', W('seus2')], ['presentes', W('presentes')]]} top={350} size={124} cor={C.white} />
    <Frase f={f} linha={[['de', W('de2')], ['Natal,', W('Natal')]]} top={490} size={160} cor={C.gold} />
    <Recorte f={f} at={W('Aproveite') + 6} src="recorte/presente.png" w={760} left={160} top={760} de="baixo" rot={3} />
    <Recorte f={f} at={W('presentes')} src="produtos/perfume-azul.png" w={330} left={10} top={1330} de="esquerda" rot={-6} />
    <Recorte f={f} at={W('Natal')} src="produtos/body-splash.png" w={280} left={780} top={1290} de="direita" rot={5} />
    <Estrela f={f} at={W('Natal') + 2} x={180} y={560} s={70} />
    <Estrela f={f} at={W('Natal') + 8} x={905} y={470} s={54} />
    <Estrela f={f} at={W('Natal') + 14} x={930} y={760} s={36} cor={C.white} />
  </AbsoluteFill>
);

const BELEZA: Item[] = [
  {src: 'produtos/serum.png', w: 181, h: 560},
  {src: 'produtos/nivea-facial.png', w: 420, h: 415},
  {src: 'produtos/cadiveu.png', w: 174, h: 520},
];
const CUIDADOS: Item[] = [
  {src: 'produtos/hidratante.png', w: 258, h: 720},
  {src: 'produtos/clear-men.png', w: 233, h: 720},
];
const DIA: Item[] = [
  {src: 'produtos/colgate.png', w: 201, h: 560},
  {src: 'produtos/listerine.png', w: 257, h: 600},
  {src: 'produtos/curativo.png', w: 306, h: 330},
];

const S6: Cena = ({f, de}) => {
  const troca = W('e2') - 2;
  return (
    <AbsoluteFill style={{background: BG.ice}}>
      <Padrao f={f} de={de} cor={C.blue} op={0.07} seed={6} />
      <Grupo f={f} at={W('beleza')} out={W('cuidados') + 2} itens={BELEZA} base={1080} />
      <Grupo f={f} at={W('cuidados') + 6} out={troca + 4} itens={CUIDADOS} base={1080} gap={60} />
      <Grupo f={f} at={W('tudo')} itens={DIA} base={1080} />
      <Pilula f={f} at={W('comprar')} out={troca} top={1170} text="comprar seus produtos de" bg={C.blue} cor={C.white} />
      <Frase f={f} linha={[['beleza,', W('beleza')]]} out={troca} top={1300} size={150} cor={C.blue} />
      <Frase f={f} linha={[['cuidados', W('cuidados')], ['pessoais', W('pessoais')]]} out={troca} top={1470} size={104} cor={C.royal} />
      <Pilula f={f} at={W('e2')} top={1170} text="e tudo o que você precisa" bg={C.royal} cor={C.white} rot={2} />
      <Frase f={f} linha={[['para', W('para2')], ['o', W('o2')]]} top={1300} size={150} cor={C.royal} />
      <Frase f={f} linha={[['dia', W('dia')], ['a', W('a')], ['dia.', W('dia2')]]} top={1460} size={150} cor={C.blue} />
    </AbsoluteFill>
  );
};

const S7: Cena = ({f, de}) => (
  <AbsoluteFill style={{background: BG.cyan}}>
    <Padrao f={f} de={de} seed={7} op={0.16} />
    <Pilula f={f} at={W('Aqui')} top={230} text="Aqui você encontra" bg={C.royal} cor={C.white} />
    <Frase f={f} linha={[['variedade,', W('variedade')]]} top={370} size={150} cor={C.royal} />
    <Frase f={f} linha={[['economia', W('economia')]]} top={540} size={150} cor={C.white} />
    <Frase f={f} linha={[['e', W('e3')], ['facilidade', W('facilidade')]]} top={710} size={150} cor={C.royal} />
    <Pilula f={f} at={W('na2')} top={930} text="na hora de pagar!" bg={C.white} cor={C.blue} size={72} rot={-3} />
    <div style={{position: 'absolute', left: 0, right: 0, top: 1720, height: 200, background: '#FFFFFF33', transform: `translateY(${(1 - prog(f, W('variedade') - 6, W('variedade') + 20, EASE.out)) * 300}px)`}} />
    <Esteira f={f} at={W('variedade')} base={1730} h={560} />
  </AbsoluteFill>
);

const IgIcone: React.FC<{size: number; cor: string}> = ({size, cor}) => (
  <svg width={size} height={size} viewBox="0 0 24 24">
    <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" fill="none" stroke={cor} strokeWidth="2.4" />
    <circle cx="12" cy="12" r="4.4" fill="none" stroke={cor} strokeWidth="2.4" />
    <circle cx="17.4" cy="6.6" r="1.4" fill={cor} />
  </svg>
);

const S8: Cena = ({f, de}) => {
  const troca = W('Estamos') - 2;
  const sobe = prog(f, FECHA, FECHA + 26, EASE.inOut);
  return (
    <AbsoluteFill style={{background: BG.royal}}>
      <Padrao f={f} de={de} seed={8} op={0.08} />
      <Estrela f={f} at={W('voce3') + 2} x={150} y={1010 - sobe * 170} s={80} />
      <Estrela f={f} at={W('voce3') + 8} x={935} y={1040 - sobe * 170} s={60} />
      <Estrela f={f} at={W('voce3') + 14} x={880} y={1260 - sobe * 170} s={40} cor={C.white} />
      <AbsoluteFill style={{transform: `translateY(${-sobe * 170}px)`}}>
        <Pilula f={f} at={W('Venha')} top={470} text="Venha para a" bg={C.cyan} cor={C.royal} />
        <Logo f={f} at={W('Farmacia2')} w={840} top={600} />
        <Frase f={f} linha={[['e', W('e4')], ['aproveite', W('aproveite')], ['os', W('os')], ['benefícios', W('beneficios2')]]} out={troca} top={960} size={72} cor={C.white} peso={800} />
        <Frase f={f} linha={[['do', W('do')], ['seu', W('seu')], ['cartão.', W('cartao')]]} out={troca} top={1060} size={120} cor={C.cyan} />
        <Frase f={f} linha={[['Estamos', W('Estamos')], ['esperando', W('esperando')]]} top={960} size={92} cor={C.white} />
        <Frase f={f} linha={[['por', W('por')], ['você!', W('voce3')]]} top={1080} size={170} cor={C.gold} />
      </AbsoluteFill>
      <Pilula f={f} at={FECHA + 12} top={1300} text={INFO.insta} bg={C.white} cor={C.royal} size={50} rot={0} icone={<IgIcone size={52} cor={C.royal} />} />
      <Pilula f={f} at={FECHA + 22} top={1430} text={INFO.cidade} bg="transparent" cor={C.white} size={36} rot={0} icone={<Pin size={36} cor={C.cyan} />} />
    </AbsoluteFill>
  );
};

/* ================= montagem: círculo de cor e empurrão ================= */
type Tipo = 'circulo' | 'empurraX' | 'empurraY';
const CORTES: {at: number; tipo: Tipo; x?: number; y?: number}[] = [
  {at: W('sabia') - 4, tipo: 'circulo', x: 540, y: 1700},
  {at: W('aqui') - 6, tipo: 'empurraX'},
  {at: W('Aceitamos') - 6, tipo: 'circulo', x: 540, y: 960},
  {at: W('Aproveite') - 6, tipo: 'empurraY'},
  {at: W('comprar') - 6, tipo: 'circulo', x: 200, y: 400},
  {at: W('Aqui') - 6, tipo: 'empurraX'},
  {at: W('Venha') - 6, tipo: 'circulo', x: 880, y: 1500},
];
const CENAS: Cena[] = [S1, S2, S3, S4, S5, S6, S7, S8];
const D = 18;

const Palco: React.FC = () => {
  const f = useCurrentFrame();
  const lim = [0, ...CORTES.map((c) => c.at), DURATION + 1];
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: C.royal}}>
      {CENAS.map((Comp, i) => {
        const de = lim[i];
        const ate = lim[i + 1];
        const cin = i > 0 ? CORTES[i - 1] : null;
        const cout = i < CORTES.length ? CORTES[i] : null;
        if (f < de - (cin ? D : 0) || f >= ate + 1) return null;
        const st: React.CSSProperties = {zIndex: i};
        let tf = '';
        if (cin && f < de) {
          const p = prog(f, de - D, de, EASE.inOut);
          if (cin.tipo === 'circulo') st.clipPath = `circle(${p * 2300}px at ${cin.x}px ${cin.y}px)`;
          if (cin.tipo === 'empurraX') tf = `translateX(${(1 - p) * 1080}px)`;
          if (cin.tipo === 'empurraY') tf = `translateY(${(1 - p) * 1920}px)`;
        }
        if (cout && cout.tipo !== 'circulo' && f >= ate - D) {
          const p = prog(f, ate - D, ate, EASE.inOut);
          tf = cout.tipo === 'empurraX' ? `translateX(${-p * 1080}px)` : `translateY(${-p * 1920}px)`;
        }
        if (tf) st.transform = tf;
        return (
          <AbsoluteFill key={i} style={st}>
            <Comp f={f} de={de} ate={ate} />
          </AbsoluteFill>
        );
      })}
    </AbsoluteFill>
  );
};

export const Main: React.FC = () => (
  <AbsoluteFill style={{background: C.royal}}>
    <Palco />
    <Sequence from={s(N0)}>
      <Audio src={staticFile(VOZ_FILE)} />
    </Sequence>
  </AbsoluteFill>
);
