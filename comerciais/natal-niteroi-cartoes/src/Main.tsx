import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {BANDEIRAS, C, DURATION, FECHA, INFO, N0, SANS, s, VOZ_FILE, W} from './config';
import {EASE, clamp01, lerp, pop, prog} from './lib/motion';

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

/* ================= cenas ================= */
const S1: Cena = ({f}) => (
  <AbsoluteFill style={{background: BG.blue}}>
    <Pilula f={f} at={W('Voce')} top={690} text="Você que mora em" bg={C.white} cor={C.blue} icone={<Pin size={44} cor={C.cyan} />} />
    <Frase f={f} linha={[['Presidente', W('Presidente')]]} top={830} size={160} cor={C.white} />
    <Frase f={f} linha={[['Getúlio,', W('Getulio')]]} top={1000} size={160} cor={C.cyan} />
  </AbsoluteFill>
);

const S2: Cena = ({f}) => (
  <AbsoluteFill style={{background: BG.ice}}>
    <Recorte f={f} at={W('sabia')} src="recorte/pagamento.png" w={1060} left={80} top={330} de="direita" rot={-4} />
    <Pilula f={f} at={W('sabia')} top={1150} text="Sabia que pode utilizar" bg={C.blue} cor={C.white} />
    <Frase f={f} linha={[['seus', W('seus')], ['cartões', W('cartoes')]]} top={1290} size={128} cor={C.royal} />
    <Frase f={f} linha={[['de', W('de')], ['benefícios', W('beneficios')]]} top={1430} size={128} cor={C.blue} />
  </AbsoluteFill>
);

const S3: Cena = ({f}) => (
  <AbsoluteFill style={{background: BG.royal}}>
    <Pilula f={f} at={W('aqui')} top={700} text="aqui na" bg={C.cyan} cor={C.royal} size={50} />
    <Logo f={f} at={W('Farmacia')} w={880} top={850} />
  </AbsoluteFill>
);

const ROT = [-3, 2, -2, 3];
const S4: Cena = ({f}) => (
  <AbsoluteFill style={{background: BG.white}}>
    <Pilula f={f} at={W('Aceitamos')} top={330} text="Aceitamos" bg={C.royal} cor={C.white} size={56} />
    {BANDEIRAS.map((b, i) => {
      const at = W(b.key as 'Alelo') - 3;
      if (f < at) return null;
      const p = pop(f, at, {damping: 10, stiffness: 210});
      return (
        <div key={b.key} style={{position: 'absolute', left: 0, right: 0, top: 490 + i * 165, display: 'flex', justifyContent: 'center'}}>
          <div
            style={{
              padding: '22px 60px 26px',
              borderRadius: 999,
              background: b.cor,
              color: '#FFFFFF',
              fontFamily: SANS,
              fontWeight: 900,
              fontSize: 92,
              lineHeight: 1,
              letterSpacing: '-0.01em',
              transform: `scale(${p}) rotate(${ROT[i] * p}deg)`,
              boxShadow: '0 12px 0 rgba(0,10,40,0.12)',
            }}
          >
            {b.nome}
          </div>
        </div>
      );
    })}
    <Frase f={f} linha={[['e', W('e')], ['diversos', W('diversos')], ['outros', W('outros')]]} top={1200} size={92} cor={C.royal} />
    <Frase f={f} linha={[['cartões!', W('cartoes2')]]} top={1310} size={180} cor={C.blue} />
  </AbsoluteFill>
);

const S5: Cena = ({f}) => (
  <AbsoluteFill style={{background: BG.royal}}>
    <Pilula f={f} at={W('Aproveite')} top={210} text="Aproveite para garantir" bg={C.cyan} cor={C.royal} />
    <Frase f={f} linha={[['seus', W('seus2')], ['presentes', W('presentes')]]} top={350} size={124} cor={C.white} />
    <Frase f={f} linha={[['de', W('de2')], ['Natal,', W('Natal')]]} top={490} size={160} cor={C.gold} />
    <Recorte f={f} at={W('Aproveite') + 6} src="recorte/presente.png" w={820} left={130} top={760} de="baixo" rot={3} />
    <Estrela f={f} at={W('Natal') + 2} x={180} y={560} s={70} />
    <Estrela f={f} at={W('Natal') + 8} x={905} y={470} s={54} />
    <Estrela f={f} at={W('Natal') + 14} x={930} y={760} s={36} cor={C.white} />
  </AbsoluteFill>
);

const S6: Cena = ({f}) => {
  const troca = W('e2') - 2;
  return (
    <AbsoluteFill style={{background: BG.ice}}>
      <Recorte f={f} at={W('comprar')} src="recorte/cuidados.png" w={700} left={190} top={150} de="esquerda" rot={-2} />
      <Pilula f={f} at={W('comprar')} out={troca} top={1170} text="comprar seus produtos de" bg={C.blue} cor={C.white} />
      <Frase f={f} linha={[['beleza,', W('beleza')]]} out={troca} top={1300} size={150} cor={C.blue} />
      <Frase f={f} linha={[['cuidados', W('cuidados')], ['pessoais', W('pessoais')]]} out={troca} top={1470} size={104} cor={C.royal} />
      <Pilula f={f} at={W('e2')} top={1170} text="e tudo o que você precisa" bg={C.royal} cor={C.white} rot={2} />
      <Frase f={f} linha={[['para', W('para2')], ['o', W('o2')]]} top={1300} size={150} cor={C.royal} />
      <Frase f={f} linha={[['dia', W('dia')], ['a', W('a')], ['dia.', W('dia2')]]} top={1460} size={150} cor={C.blue} />
    </AbsoluteFill>
  );
};

const S7: Cena = ({f}) => (
  <AbsoluteFill style={{background: BG.cyan}}>
    <Pilula f={f} at={W('Aqui')} top={470} text="Aqui você encontra" bg={C.royal} cor={C.white} />
    <Frase f={f} linha={[['variedade,', W('variedade')]]} top={620} size={150} cor={C.royal} />
    <Frase f={f} linha={[['economia', W('economia')]]} top={790} size={150} cor={C.white} />
    <Frase f={f} linha={[['e', W('e3')], ['facilidade', W('facilidade')]]} top={960} size={150} cor={C.royal} />
    <Pilula f={f} at={W('na2')} top={1190} text="na hora de pagar!" bg={C.white} cor={C.blue} size={72} rot={-3} />
  </AbsoluteFill>
);

const IgIcone: React.FC<{size: number; cor: string}> = ({size, cor}) => (
  <svg width={size} height={size} viewBox="0 0 24 24">
    <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" fill="none" stroke={cor} strokeWidth="2.4" />
    <circle cx="12" cy="12" r="4.4" fill="none" stroke={cor} strokeWidth="2.4" />
    <circle cx="17.4" cy="6.6" r="1.4" fill={cor} />
  </svg>
);

const S8: Cena = ({f}) => {
  const troca = W('Estamos') - 2;
  const sobe = prog(f, FECHA, FECHA + 26, EASE.inOut);
  return (
    <AbsoluteFill style={{background: BG.royal}}>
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
