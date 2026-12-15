import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {CameraMotionBlur} from '@remotion/motion-blur';
import {C, DURATION, INFO, N0, s, TYPE, VOZ_FILE, W} from './config';
import {EASE, clamp01, lerp, pop, prog, settle} from './lib/motion';
import {Motoboy, PAL_AZUL, PAL_CLARO, PAL_VERMELHO} from './Motoboy';
import {Capsula, Casa, Cruz, Loja, Perfume, Pin, Sofa} from './Icones';

/* Conceito "Na pista": a câmera corre de lado, como quem vai entregar.
   Tipografia condensada itálica (o mesmo ângulo do "FR"), alinhada à esquerda,
   cenas trocam por chicote horizontal com motion blur. */

const M = 80; // margem esquerda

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
  slab?: Record<number, string>; // palavra com tarja de fundo
  slabText?: string;
  x?: number;
}> = ({f, text, at, size, top, color = C.white, peso = 900, colors = {}, slab = {}, slabText = C.white, x = M}) => {
  const words = text.split(' ');
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top,
        display: 'flex',
        gap: '0 0.2em',
        fontFamily: TYPE,
        fontStyle: 'italic',
        fontWeight: peso,
        fontSize: size,
        letterSpacing: '-0.01em',
        lineHeight: 0.92,
        color,
        whiteSpace: 'nowrap',
        transform: 'skewX(-6deg)',
        transformOrigin: '0 100%',
      }}
    >
      {words.map((w, i) => {
        const a = Array.isArray(at) ? at[Math.min(i, at.length - 1)] : at + i * 3;
        const p = prog(f, a - 2, a + 12, EASE.snap);
        const temSlab = slab[i] !== undefined;
        const ps = prog(f, a, a + 10, EASE.out);
        return (
          <span key={i} style={{position: 'relative', display: 'inline-block', overflow: 'hidden', padding: '0.06em 0.12em 0.04em', margin: '-0.06em -0.12em -0.04em'}}>
            {temSlab && (
              <span
                style={{
                  position: 'absolute',
                  left: '0.02em',
                  right: '-0.04em',
                  top: '0.1em',
                  bottom: '0.02em',
                  background: slab[i],
                  transform: `skewX(-17deg) scaleX(${ps})`,
                  transformOrigin: '0 50%',
                }}
              />
            )}
            <span
              style={{
                position: 'relative',
                display: 'inline-block',
                color: temSlab ? slabText : colors[i] ?? color,
                transform: `translateX(${(1 - p) * 110}%)`,
                opacity: f < a - 2 ? 0 : 1,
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

const Olho: React.FC<{f: number; at: number; text: string; top: number; color?: string}> = ({f, at, text, top, color = 'rgba(255,255,255,0.7)'}) => {
  const p = prog(f, at - 2, at + 14);
  return (
    <div style={{position: 'absolute', left: M, top, display: 'flex', alignItems: 'center', gap: 18, opacity: p, transform: `translateX(${(1 - p) * 40}px)`}}>
      <div style={{width: 56 * p, height: 10, background: C.red, transform: 'skewX(-29deg)'}} />
      <div style={{fontFamily: TYPE, fontWeight: 600, fontSize: 52, letterSpacing: '0.1em', color}}>{text}</div>
    </div>
  );
};

/* ---------- fundo: riscos de velocidade ---------- */
const Riscos: React.FC<{f: number; cor: string; n?: number}> = ({f, cor, n = 14}) => (
  <AbsoluteFill style={{overflow: 'hidden'}}>
    {Array.from({length: n}).map((_, i) => {
      const seed = (i * 7919) % 97;
      const y = 80 + ((i * 263) % 1760);
      const w = 160 + (seed % 5) * 90;
      const v = 14 + (seed % 4) * 7;
      const x = 1300 - ((f * v + seed * 41) % (1700 + w));
      return <div key={i} style={{position: 'absolute', left: x, top: y, width: w, height: 3 + (seed % 3), background: cor, borderRadius: 4}} />;
    })}
  </AbsoluteFill>
);

/* Glifo oficial do WhatsApp (Simple Icons, CC0). */
export const WA_PATH =
  'M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z';
const WaIcone: React.FC<{size: number; cor?: string}> = ({size, cor = C.green}) => (
  <svg width={size} height={size} viewBox="0 0 24 24">
    <path d={WA_PATH} fill={cor} />
  </svg>
);

/* ---------- cenas ---------- */
type Cena = React.FC<{f: number}>;

const Bolha: React.FC<{f: number; at: number; x: number; top: number; children: React.ReactNode}> = ({f, at, x, top, children}) => {
  const k = pop(f, at - 2, {damping: 11, stiffness: 170});
  const flut = Math.sin((f - at) * 0.08 + x) * 6 * clamp01((f - at) / 20);
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: top + flut,
        width: 200,
        height: 200,
        borderRadius: 999,
        background: C.white,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        transform: `scale(${k}) rotate(${(1 - k) * -30}deg)`,
        opacity: f < at - 2 ? 0 : 1,
        boxShadow: '0 18px 0 rgba(0,0,0,0.18)',
      }}
    >
      {children}
    </div>
  );
};

const C1: Cena = ({f}) => (
  <AbsoluteFill style={{background: C.navy}}>
    <Riscos f={f} cor="rgba(255,255,255,0.07)" />
    <Olho f={f} at={W('Precisou')} text="PRECISOU DE" top={480} />
    <Linha f={f} text="MEDICAMENTO," at={W('medicamento')} size={166} top={570} />
    <Linha f={f} text="PERFUMARIA" at={W('perfumaria')} size={196} top={730} color={C.red} />
    <Linha f={f} text="OU PRODUTOS" at={[W('ou'), W('produtos')]} size={150} top={920} />
    <Linha f={f} text="PARA A SAÚDE?" at={[W('para'), W('a'), W('saude')]} size={156} top={1070} />
    <Bolha f={f} at={W('medicamento')} x={M} top={1310}>
      <Capsula size={140} />
    </Bolha>
    <Bolha f={f} at={W('perfumaria')} x={M + 250} top={1310}>
      <Perfume size={130} />
    </Bolha>
    <Bolha f={f} at={W('saude')} x={M + 500} top={1310}>
      <Cruz size={120} />
    </Bolha>
  </AbsoluteFill>
);

const C2: Cena = ({f}) => {
  const bar = prog(f, W('Calma') + 6, W('Calma') + 22, EASE.inOut);
  return (
    <AbsoluteFill style={{background: C.paper}}>
      <Riscos f={f} cor="rgba(13,27,61,0.05)" />
      <Linha f={f} text="CALMA!" at={W('Calma')} size={320} top={470} color={C.navy} />
      <div style={{position: 'absolute', left: M + 10, top: 778, width: 760 * bar, height: 22, background: C.red, transform: 'skewX(-29deg)'}} />
      <Linha f={f} text="VOCÊ NÃO PRECISA" at={[W('Voce'), W('nao'), W('precisa')]} size={118} peso={800} top={880} color={C.navy} />
      <Linha f={f} text="NEM SAIR" at={[W('nem'), W('sair')]} size={230} top={1010} color={C.navy} />
      <Linha f={f} text="DO SOFÁ!" at={[W('do'), W('sofa')]} size={230} top={1220} color={C.navy} slab={{1: C.red}} />
      <div
        style={{
          position: 'absolute',
          left: M,
          top: 1500,
          transform: `scale(${pop(f, W('sofa') + 2, {damping: 10, stiffness: 180})})`,
          transformOrigin: '50% 100%',
        }}
      >
        <Sofa width={380} afunda={4 * Math.max(0, Math.sin(clamp01((f - W('sofa') - 14) / 16) * Math.PI))} />
      </div>
    </AbsoluteFill>
  );
};

/* balão de conversa "digitando…" (só os três pontos, sem texto) */
const Digitando: React.FC<{f: number; at: number}> = ({f, at}) => {
  const k = pop(f, at, {damping: 12});
  return (
    <div
      style={{
        position: 'absolute',
        left: M + 40,
        top: 1320,
        display: 'flex',
        gap: 18,
        padding: '30px 40px',
        background: C.navy2,
        borderRadius: '44px 44px 44px 8px',
        transform: `scale(${k})`,
        transformOrigin: '0 100%',
        opacity: f < at ? 0 : 1,
      }}
    >
      {[0, 1, 2].map((i) => (
        <div key={i} style={{width: 26, height: 26, borderRadius: 99, background: C.white, transform: `translateY(${Math.min(0, Math.sin((f - at) * 0.22 - i * 0.9)) * 14}px)`}} />
      ))}
    </div>
  );
};

const C3: Cena = ({f}) => {
  const lg = settle(f, W('Farmacia') - 4, 160);
  const pill = pop(f, W('pelo') - 4, {damping: 14});
  return (
    <AbsoluteFill style={{background: C.navy}}>
      <Riscos f={f} cor="rgba(255,255,255,0.07)" />
      <Linha f={f} text="É SÓ CHAMAR A" at={[W('E'), W('so'), W('chamar'), W('a2')]} size={150} top={600} />
      <div style={{position: 'absolute', left: M, top: 800, opacity: Math.min(1, lg * 1.5), transform: `translateX(${(1 - lg) * 220}px)`}}>
        <Img src={staticFile('img/logo-branco.png')} style={{width: 920}} />
      </div>
      <div
        style={{
          position: 'absolute',
          left: M,
          top: 1120,
          display: 'flex',
          alignItems: 'center',
          gap: 24,
          background: C.white,
          borderRadius: 999,
          padding: '18px 46px 18px 20px',
          transform: `scale(${pill})`,
          transformOrigin: '0 50%',
        }}
      >
        <div style={{position: 'relative', width: 92, height: 92}}>
          {[0, 1].map((i) => {
            const t = (((f - W('pelo') - i * 22) / 44) % 1 + 1) % 1;
            return f > W('pelo') + i * 22 ? (
              <div key={i} style={{position: 'absolute', inset: 0, borderRadius: 99, border: `6px solid ${C.green}`, transform: `scale(${1 + t * 1.4})`, opacity: 1 - t}} />
            ) : null;
          })}
          <WaIcone size={92} />
        </div>
        <div style={{fontFamily: TYPE, fontStyle: 'italic', fontWeight: 900, fontSize: 96, color: C.navy, lineHeight: 1}}>
          {'PELO '}
          <span style={{color: '#14A84A', opacity: prog(f, W('WhatsApp') - 2, W('WhatsApp') + 6)}}>WHATSAPP!</span>
        </div>
      </div>
      <Digitando f={f} at={W('WhatsApp') + 8} />
    </AbsoluteFill>
  );
};

const Pista: React.FC<{f: number; top: number; h: number; larg?: number; cor?: string; traco?: string}> = ({f, top, h, larg = 1, cor = C.navy, traco = C.white}) => {
  const dash = (f * 26) % 200;
  return (
    <div style={{position: 'absolute', left: 0, top, width: 1080 * larg, height: h, background: cor, overflow: 'hidden'}}>
      {Array.from({length: 8}).map((_, i) => (
        <div key={i} style={{position: 'absolute', top: h / 2 - 7, left: i * 200 - dash, width: 110, height: 14, background: traco, transform: 'skewX(-29deg)'}} />
      ))}
    </div>
  );
};

/* rastro de velocidade atrás do motoboy */
const Rastro: React.FC<{x: number; y: number; forca: number; cores?: string[]}> = ({x, y, forca, cores = [C.red, C.navy]}) => (
  <>
    {Array.from({length: 4}).map((_, i) => (
      <div
        key={i}
        style={{
          position: 'absolute',
          left: x - 40 - 340 * forca - i * 26,
          top: y + i * 44,
          width: 340 * forca,
          height: 9,
          background: cores[i % cores.length],
          opacity: 0.85 * forca,
          borderRadius: 5,
        }}
      />
    ))}
  </>
);

const C4: Cena = ({f}) => {
  // o pedido sai: o motoboy entra, segura no meio da pista e arranca pra casa do cliente
  const ROAD = 870;
  const MW = 560;
  const MH = (MW * 420) / 600;
  const pista = prog(f, W('Faca') - 6, W('Faca') + 14, EASE.out);
  const entra = prog(f, W('seu') - 4, W('pedido') + 10, EASE.out);
  const sai = prog(f, W('receba'), W('conforto') + 4, EASE.in);
  const x = lerp(-MW - 60, 250, entra) + sai * 1200;
  const forca = Math.max(1 - entra, sai) * (entra > 0 && f < W('conforto') + 4 ? 1 : 0);
  return (
    <AbsoluteFill style={{background: C.paper}}>
      <Linha f={f} text="FAÇA SEU PEDIDO" at={[W('Faca'), W('seu'), W('pedido')]} size={140} top={380} color={C.navy} />
      <div style={{position: 'absolute', left: 0, top: ROAD, width: 1080 * pista, height: 120, background: C.navy, overflow: 'hidden'}}>
        <Pista f={f} top={0} h={120} />
      </div>
      <Rastro x={x} y={ROAD - 250} forca={forca} />
      <div style={{position: 'absolute', left: x, top: ROAD + 70 - MH * (402 / 420), transform: `rotate(${-3 * forca}deg)`, transformOrigin: '30% 100%'}}>
        <Motoboy f={f} width={MW} pal={PAL_CLARO} />
      </div>
      <Linha f={f} text="E RECEBA NO" at={[W('e'), W('receba'), W('no')]} size={130} peso={800} top={1060} color={C.navy} />
      <Linha f={f} text="CONFORTO" at={W('conforto')} size={236} top={1185} color={C.red} />
      <Linha f={f} text="DA SUA CASA." at={[W('da'), W('sua'), W('casa')]} size={150} top={1400} color={C.navy} />
      <div style={{position: 'absolute', left: 840, top: 1410, transform: `scale(${pop(f, W('casa') - 2, {damping: 11})})`, transformOrigin: '50% 100%'}}>
        <Casa size={160} cor={C.navy} />
      </div>
    </AbsoluteFill>
  );
};

const Fantasma: React.FC<{f: number; de: number; op: number}> = ({f, de, op}) => (
  <Img
    src={staticFile('img/fr.png')}
    style={{position: 'absolute', height: 1100, left: 260 - (f - de) * 0.6, top: 420, opacity: op, filter: 'brightness(0) invert(1)'}}
  />
);

const CruzaPista: React.FC<{f: number; de: number; ate: number; top: number; pal: typeof PAL_CLARO; cores: string[]; pistaCor?: string}> = ({f, de, ate, top, pal, cores, pistaCor = C.navy}) => {
  const MW = 440;
  const MH = (MW * 420) / 600;
  const t = prog(f, de, ate, EASE.inOut);
  const x = lerp(-MW - 80, 1120, t);
  const larg = prog(f, de - 14, de + 6, EASE.out);
  const forca = Math.sin(t * Math.PI);
  return (
    <>
      <Pista f={f} top={top} h={96} larg={larg} cor={pistaCor} />
      <Rastro x={x} y={top - 200} forca={forca} cores={cores} />
      <div style={{position: 'absolute', left: x, top: top + 60 - MH * (402 / 420), transform: `rotate(${-3 * forca}deg)`, transformOrigin: '30% 100%'}}>
        <Motoboy f={f} width={MW} pal={pal} />
      </div>
    </>
  );
};

const C5: Cena = ({f}) => (
  <AbsoluteFill style={{background: C.red}}>
    <Fantasma f={f} de={W('Precisou2')} op={0.1} />
    <Riscos f={f} cor="rgba(255,255,255,0.12)" />
    <Linha f={f} text="PRECISOU?" at={W('Precisou2')} size={240} top={520} />
    <Linha f={f} text="CHAMA A" at={[W('Chama'), W('a3')]} size={170} top={790} color={C.navy} />
    <Linha f={f} text="FARMÁCIA" at={W('Farmacia2')} size={230} top={970} />
    <Linha f={f} text="DO ROMILDO!" at={[W('do3'), W('Romildo2')]} size={190} top={1180} />
    <CruzaPista f={f} de={W('Farmacia2') - 6} ate={W('Nosso') + 4} top={1600} pal={PAL_VERMELHO} cores={[C.white, C.navy]} />
  </AbsoluteFill>
);

/* rota da entrega: loja -> casa, com o motoboy pequeno percorrendo */
const Rota: React.FC<{f: number}> = ({f}) => {
  const Y = 1530;
  const x0 = 270;
  const x1 = 790;
  const loja = pop(f, W('delivery') - 2, {damping: 12});
  const linha = prog(f, W('delivery') + 4, W('facilita') + 6, EASE.inOut);
  const casa = pop(f, W('facilita') - 2, {damping: 12});
  const vai = prog(f, W('facilita') + 4, W('vida') + 8, EASE.inOut);
  const pin = pop(f, W('vida') + 6, {damping: 9, stiffness: 200});
  const MW = 230;
  const MH = (MW * 420) / 600;
  const mx = lerp(x0 - 60, x1 - MW + 40, vai);
  return (
    <>
      <div style={{position: 'absolute', left: M, top: Y - 150, transform: `scale(${loja})`, transformOrigin: '50% 100%'}}>
        <Loja size={180} />
      </div>
      <div style={{position: 'absolute', left: x0, top: Y + 6, width: (x1 - x0) * linha, height: 14, overflow: 'hidden'}}>
        {Array.from({length: 14}).map((_, i) => (
          <div key={i} style={{position: 'absolute', left: i * 44 - ((f * 3) % 44), top: 0, width: 26, height: 14, background: C.white, opacity: 0.5, transform: 'skewX(-29deg)'}} />
        ))}
      </div>
      <div style={{position: 'absolute', left: 820, top: Y - 150, transform: `scale(${casa})`, transformOrigin: '50% 100%'}}>
        <Casa size={180} />
      </div>
      <div style={{position: 'absolute', left: 868, top: Y - 262, transform: `scale(${pin}) translateY(${Math.sin(f * 0.12) * 6 * pin}px)`, transformOrigin: '50% 100%'}}>
        <Pin size={84} />
      </div>
      {vai > 0 && (
        <div style={{position: 'absolute', left: mx, top: Y + 12 - MH * (402 / 420), opacity: clamp01(vai * 8)}}>
          <Motoboy f={f} width={MW} pal={PAL_AZUL} fumaca={false} />
        </div>
      )}
    </>
  );
};

const C6: Cena = ({f}) => (
  <AbsoluteFill style={{background: C.navy}}>
    <Fantasma f={f} de={W('Nosso')} op={0.05} />
    <Riscos f={f} cor="rgba(255,255,255,0.07)" />
    <Linha f={f} text="NOSSO DELIVERY" at={[W('Nosso'), W('delivery')]} size={146} top={600} />
    <Linha f={f} text="FACILITA" at={W('facilita')} size={276} top={760} color={C.navy} slab={{0: C.red}} />
    <Linha f={f} text="A SUA VIDA!" at={[W('a4'), W('sua2'), W('vida')]} size={206} top={1040} />
    <Rota f={f} />
  </AbsoluteFill>
);

const Chegada: React.FC<{f: number; de: number}> = ({f, de}) => {
  const MW = 470;
  const MH = (MW * 420) / 600;
  const t = prog(f, de, de + 40, EASE.out);
  const x = lerp(-MW - 100, (1080 - MW) / 2 + 20, t);
  const freio = f >= de + 34 ? Math.sin(clamp01((f - de - 34) / 16) * Math.PI) * 4 : 0; // tranco da freada
  const Y = 1690;
  return (
    <>
      <div style={{position: 'absolute', left: 0, top: Y - 8, width: 1080, height: 8, background: C.navy, opacity: 0.12 * prog(f, de - 10, de + 10)}} />
      <Rastro x={x} y={Y - 230} forca={Math.sin(t * Math.PI) * (t < 1 ? 1 : 0)} />
      <div style={{position: 'absolute', left: x, top: Y - MH * (402 / 420), transform: `rotate(${freio}deg)`, transformOrigin: '80% 100%'}}>
        <Motoboy f={f} width={MW} pal={PAL_CLARO} velocidade={1 - t} giro={((x + MW + 100) / (58 * MW / 600)) * (180 / Math.PI)} />
      </div>
    </>
  );
};

const C7: Cena = ({f}) => {
  const fecha = W('fim') + 20;
  const sai = prog(f, fecha - 10, fecha + 6, EASE.in);
  const lg = settle(f, W('Farmacia3') - 4, 160);
  const lgFim = settle(f, fecha + 2, 150);
  const zap = pop(f, fecha + 16, {damping: 14});
  const insta = prog(f, fecha + 28, fecha + 44);
  return (
    <AbsoluteFill style={{background: C.paper}}>
      <Riscos f={f} cor="rgba(13,27,61,0.05)" />
      {f < fecha + 6 && (
        <AbsoluteFill style={{transform: `translateX(${-sai * 1200}px)`}}>
          <div style={{position: 'absolute', left: M, top: 520, opacity: Math.min(1, lg * 1.5), transform: `translateX(${(1 - lg) * 220}px)`}}>
            <Img src={staticFile('img/logo.png')} style={{width: 760}} />
          </div>
          <Linha f={f} text="MELHOR PREÇO" at={[W('melhor'), W('preco')]} size={168} top={760} color={C.red} />
          <Linha f={f} text="DE SANTO ANTÔNIO" at={[W('de2'), W('Santo'), W('Antonio')]} size={130} peso={800} top={930} color={C.navy} />
          <Linha f={f} text="SEMPRE!" at={W('sempre')} size={250} top={1080} color={C.navy} slab={{0: C.navy}} />
        </AbsoluteFill>
      )}
      {f >= fecha && (
        <>
          <div style={{position: 'absolute', left: 0, width: 1080, top: 640, display: 'flex', justifyContent: 'center', opacity: Math.min(1, lgFim * 1.5)}}>
            <Img
              src={staticFile('img/logo.png')}
              style={{width: 900, clipPath: `inset(0 ${(1 - prog(f, fecha + 2, fecha + 26, EASE.inOut)) * 100}% 0 0)`, transform: `translateX(${(1 - lgFim) * 60}px)`}}
            />
          </div>
          <div style={{position: 'absolute', left: 0, width: 1080, top: 940, display: 'flex', justifyContent: 'center'}}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 22,
                background: C.navy,
                borderRadius: 999,
                padding: '20px 50px 20px 22px',
                transform: `scale(${zap})`,
              }}
            >
              <div style={{width: 96, height: 96, borderRadius: 99, background: C.white, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                <WaIcone size={64} />
              </div>
              <div style={{fontFamily: TYPE, fontStyle: 'italic', fontWeight: 900, fontSize: 104, color: C.white, lineHeight: 1}}>{INFO.whats}</div>
            </div>
          </div>
          <div
            style={{
              position: 'absolute',
              left: 0,
              width: 1080,
              top: 1110,
              textAlign: 'center',
              fontFamily: TYPE,
              fontWeight: 600,
              fontSize: 54,
              letterSpacing: '0.04em',
              color: C.navy,
              opacity: insta,
              transform: `translateY(${(1 - insta) * 20}px)`,
            }}
          >
            {INFO.insta}
          </div>
          <div
            style={{
              position: 'absolute',
              left: 0,
              width: 1080,
              top: 1196,
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              gap: 16,
              fontFamily: TYPE,
              fontStyle: 'italic',
              fontWeight: 800,
              fontSize: 46,
              letterSpacing: '0.03em',
              color: C.red,
              opacity: prog(f, fecha + 40, fecha + 56),
            }}
          >
            <div style={{width: 40, height: 8, background: C.red, transform: 'skewX(-29deg)'}} />
            {INFO.cidade}
            <div style={{width: 40, height: 8, background: C.red, transform: 'skewX(-29deg)'}} />
          </div>
          <Chegada f={f} de={fecha + 34} />
        </>
      )}
    </AbsoluteFill>
  );
};

/* ---------- montagem: chicote horizontal ---------- */
const CORTES = [W('Calma') - 8, W('E') - 6, W('Faca') - 6, W('Precisou2') - 6, W('Nosso') - 6, W('Farmacia3') - 6];
const CENAS: Cena[] = [C1, C2, C3, C4, C5, C6, C7];
const MEIA = 9; // meia-duração do chicote

const Palco: React.FC = () => {
  const f = useCurrentFrame();
  const limites = [0, ...CORTES, DURATION + 1];
  return (
    <AbsoluteFill style={{background: C.navy}}>
      {CENAS.map((Comp, i) => {
        const de = limites[i];
        const ate = limites[i + 1];
        if (f < de - MEIA || f >= ate + MEIA) return null;
        let x = 0;
        if (i > 0 && f < de + MEIA) x = 1080 * (1 - prog(f, de - MEIA, de + MEIA, EASE.inOut));
        if (i < CENAS.length - 1 && f >= ate - MEIA) x = -1080 * prog(f, ate - MEIA, ate + MEIA, EASE.inOut);
        return (
          <AbsoluteFill key={i} style={{transform: `translateX(${x}px)`, overflow: 'hidden'}}>
            <AbsoluteFill style={{transform: `translateX(${lerp(22, -22, (f - de) / (ate - de))}px) scale(1.05)`}}>
              <Comp f={f} />
            </AbsoluteFill>
          </AbsoluteFill>
        );
      })}
    </AbsoluteFill>
  );
};

export const Main: React.FC = () => {
  const f = useCurrentFrame();
  const emChicote = CORTES.some((t) => Math.abs(f - t) <= MEIA + 1);
  return (
    <AbsoluteFill style={{background: C.navy}}>
      {emChicote ? (
        <CameraMotionBlur samples={6} shutterAngle={180}>
          <Palco />
        </CameraMotionBlur>
      ) : (
        <Palco />
      )}
      <AbsoluteFill
        style={{
          backgroundImage: `url(${staticFile('img/grain.png')})`,
          backgroundPosition: `${(f * 37) % 300}px ${(f * 53) % 300}px`,
          opacity: 0.04,
          mixBlendMode: 'overlay',
        }}
      />
      <Sequence from={s(N0)}>
        <Audio src={staticFile(VOZ_FILE)} />
      </Sequence>
    </AbsoluteFill>
  );
};
