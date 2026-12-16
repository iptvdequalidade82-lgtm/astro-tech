import React from 'react';
import {AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {BANDEIRAS, C, DURATION, FECHA, INFO, N0, SANS, SERIF, s, VOZ_FILE, W} from './config';
import {EASE, clamp01, lerp, pop, prog, settle} from './lib/motion';
import {Aprox, Cartao3D, Mega, Tag, hash, punch, vira} from './lib/fx';

/* v2 — régua das referências (Zuno / Nomad):
   palavra gigante por batida com glitch RGB, cartão herói 3D na frente e atrás das letras,
   virada de cor no corte, transição por close (aproximação, laço), câmera sempre andando. */

type Cena = React.FC<{f: number}>;

const Pin: React.FC<{size: number; cor?: string; miolo?: string}> = ({size, cor = C.cyan, miolo = C.deep}) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <path d="M 50 96 C 50 96 16 58 16 36 A 34 34 0 0 1 84 36 C 84 58 50 96 50 96 Z" fill={cor} />
    <circle cx={50} cy={36} r={13} fill={miolo} />
  </svg>
);

const Pontos: React.FC<{f: number; cor: string; op: number}> = ({f, cor, op}) => (
  <AbsoluteFill
    style={{
      backgroundImage: `radial-gradient(${cor} 2.2px, transparent 2.8px)`,
      backgroundSize: '38px 38px',
      backgroundPosition: `${(f * 0.5) % 38}px ${(f * 0.25) % 38}px`,
      opacity: op,
      maskImage: 'radial-gradient(70% 55% at 50% 50%, black 30%, transparent 100%)',
      WebkitMaskImage: 'radial-gradient(70% 55% at 50% 50%, black 30%, transparent 100%)',
    }}
  />
);

const Bokeh: React.FC<{f: number; n?: number; cor?: string; op?: number}> = ({f, n = 16, cor = C.gold, op = 1}) => (
  <AbsoluteFill style={{overflow: 'hidden', opacity: op}}>
    {Array.from({length: n}).map((_, i) => {
      const seed = (i * 7919) % 101;
      const r = 10 + (seed % 7) * 9;
      const x = (i * 211 + seed * 13) % 1080;
      const y = 1920 - (((f * (0.6 + (seed % 5) * 0.3) + seed * 37) % 2200) - 140);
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

/* brilho de 4 pontas (estrela de Natal) */
const Brilho: React.FC<{f: number; x: number; y: number; at: number; size: number}> = ({f, x, y, at, size}) => {
  const t = (f - at) / 40;
  if (t < 0 || t > 1) return null;
  const k = Math.sin(t * Math.PI);
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" style={{position: 'absolute', left: x - size / 2, top: y - size / 2, transform: `scale(${k}) rotate(${t * 90}deg)`, opacity: k}}>
      <path d="M50 0 C54 38 62 46 100 50 C62 54 54 62 50 100 C46 62 38 54 0 50 C38 46 46 38 50 0 Z" fill="#FFF3D0" />
    </svg>
  );
};

/* ================= S1 — onde você mora (mapa + rota) ================= */
const S1: Cena = ({f}) => {
  const pinAt = W('Getulio') - 10;
  const pin = pop(f, pinAt, {damping: 10, stiffness: 190});
  const cai = prog(f, pinAt - 2, pinAt + 10, EASE.in);
  const rota = prog(f, W('Voce') - 4, pinAt, EASE.inOut);
  const rota2 = prog(f, W('mora'), pinAt + 4, EASE.inOut);
  const PX = 540;
  const PY = 1370;
  return (
    <AbsoluteFill style={{background: `radial-gradient(120% 70% at 50% 50%, ${C.royal} 0%, ${C.deep} 72%)`}}>
      <Pontos f={f} cor="#FFFFFF" op={0.13} />
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <defs>
          <mask id="r1">
            <path d="M -60 1760 Q 120 1180 540 1440" stroke="white" strokeWidth="14" fill="none" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - rota} />
          </mask>
          <mask id="r2">
            <path d="M 1140 1520 Q 980 1080 540 1440" stroke="white" strokeWidth="14" fill="none" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - rota2} />
          </mask>
        </defs>
        <path d="M -60 1760 Q 120 1180 540 1440" stroke={C.cyan} strokeWidth="6" strokeDasharray="4 18" strokeLinecap="round" fill="none" mask="url(#r1)" />
        <path d="M 1140 1520 Q 980 1080 540 1440" stroke="#FFFFFF" strokeOpacity="0.55" strokeWidth="6" strokeDasharray="4 18" strokeLinecap="round" fill="none" mask="url(#r2)" />
      </svg>
      <Tag f={f} text="VOCÊ QUE MORA EM" at={W('Voce')} top={700} />
      <Mega f={f} text="PRESIDENTE" at={W('Presidente')} top={790} w={960} seed={2} />
      <Mega f={f} text="GETÚLIO," at={W('Getulio')} top={970} w={960} seed={3} />
      {[0, 1, 2].map((i) => {
        const t = clamp01((f - pinAt - 8 - i * 12) / 46);
        return t > 0 && t < 1 ? (
          <div
            key={i}
            style={{position: 'absolute', left: PX - 160, top: PY + 70 - 45, width: 320, height: 90, borderRadius: '50%', border: `4px solid ${C.cyan}`, transform: `scale(${0.25 + t * 1.5})`, opacity: (1 - t) * 0.85}}
          />
        ) : null;
      })}
      {f >= pinAt - 2 && (
        <div style={{position: 'absolute', left: PX - 70, top: PY - 70 - 520 * (1 - cai), opacity: cai}}>
          <div style={{transform: `scaleY(${lerp(1.2, 1, pin)}) scaleX(${lerp(0.88, 1, pin)})`, transformOrigin: '50% 100%'}}>
            <Pin size={140} />
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};

/* ================= S2 — seus cartões de benefícios (virada para ciano) ================= */
const S2: Cena = ({f}) => {
  const cIn = W('sabia') + 4;
  const ent = settle(f, cIn, 110);
  const macro = prog(f, W('aqui') - 30, W('aqui') - 8, EASE.in);
  const flut = Math.sin(f * 0.045);
  const ry = lerp(-58, -14, ent) + flut * 5;
  const rz = lerp(30, -9, ent);
  const cardX = lerp(820, 540, ent);
  const cardY = lerp(1900, 1110, ent);
  // close: a câmera mergulha no símbolo de aproximação do cartão
  const zoom = lerp(1, 11, macro);
  const ox = 540 - 620 / 2 + 620 * 0.29;
  const oy = cardY - 391 / 2 + 391 * 0.42;
  const frente = 'polygon(0 0, 34% 0, 24% 100%, 0 100%)';
  return (
    <AbsoluteFill style={{background: `radial-gradient(110% 60% at 50% 45%, #5ED6F7 0%, ${C.cyan} 55%, #0FA6D6 100%)`, overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `scale(${zoom})`, transformOrigin: `${ox}px ${oy}px`}}>
        <div style={{position: 'absolute', left: 540 - 900, top: 960 - 900, opacity: 0.1, transform: `rotate(${f * 0.1}deg)`}}>
          <Aprox size={1800} cor={C.deep} sw={3} />
        </div>
        <AbsoluteFill style={{opacity: 1 - macro}}>
          <Tag f={f} text="SABIA QUE PODE UTILIZAR" at={W('sabia')} top={420} color={C.deep} blend="multiply" />
          <Mega f={f} text="SEUS" at={W('seus')} out={W('de') - 2} top={520} size={250} color={C.deep} blend="multiply" seed={4} />
          <Mega f={f} text="CARTÕES" at={W('cartoes')} out={W('de') - 2} top={770} w={970} color={C.deep} blend="multiply" seed={5} />
          <Mega f={f} text="DE" at={W('de')} top={520} size={250} color={C.deep} blend="multiply" seed={6} />
          <Mega f={f} text="BENEFÍCIOS." at={W('beneficios')} top={780} w={980} color={C.white} blend="multiply" seed={8} />
        </AbsoluteFill>
        {f >= cIn && (
          <div style={{position: 'absolute', left: cardX - 310, top: cardY - 195}}>
            <Cartao3D w={620} cor={C.royal} ry={lerp(ry, 0, macro)} rx={lerp(14 + flut * 3, 0, macro)} rz={lerp(rz, 0, macro)} luz={ent * 0.5} />
          </div>
        )}
        {/* parte das letras passa NA FRENTE do cartão (profundidade) */}
        <AbsoluteFill style={{opacity: 1 - macro}}>
          <Mega f={f} text="CARTÕES" at={W('cartoes')} out={W('de') - 2} top={770} w={970} color={C.deep} blend="multiply" seed={5} clip={frente} />
          <Mega f={f} text="BENEFÍCIOS." at={W('beneficios')} top={780} w={980} color={C.white} blend="multiply" seed={8} clip={frente} />
        </AbsoluteFill>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ================= S3 — aqui na Farmácia Niterói (produto em uso) ================= */
const LogoBrilho: React.FC<{w: number; sheen: number}> = ({w, sheen}) => (
  <>
    <Img src={staticFile('img/logo-niteroi.png')} style={{width: w, display: 'block'}} />
    <div
      style={{
        position: 'absolute',
        inset: 0,
        background: `linear-gradient(105deg, transparent ${sheen * 140 - 30}%, rgba(255,255,255,0.75) ${sheen * 140 - 18}%, transparent ${sheen * 140 - 6}%)`,
        WebkitMaskImage: `url(${staticFile('img/logo-niteroi.png')})`,
        WebkitMaskSize: '100% 100%',
        maskImage: `url(${staticFile('img/logo-niteroi.png')})`,
        maskSize: '100% 100%',
        opacity: sheen > 0 && sheen < 1 ? 1 : 0,
      }}
    />
  </>
);

const S3: Cena = ({f}) => {
  const de = W('aqui') - 8;
  const lg = settle(f, W('Farmacia') - 2, 140);
  const wipe = prog(f, W('Farmacia') - 2, W('Niteroi') + 4, EASE.inOut);
  const sheen = prog(f, W('Niteroi') + 4, W('Niteroi') + 34, EASE.inOut);
  const pu = punch(f, [W('Farmacia'), W('Niteroi')], 0.04);
  return (
    <AbsoluteFill style={{background: C.deep, overflow: 'hidden'}}>
      <Sequence from={de} layout="none">
        <AbsoluteFill style={{transform: `scale(${lerp(1.18, 1.06, prog(f, de, de + 30, EASE.out)) + pu + clamp01((f - de) / 300) * 0.05})`}}>
          <OffthreadVideo src={staticFile('flow/pagamento.mp4')} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
        </AbsoluteFill>
      </Sequence>
      <AbsoluteFill style={{background: `linear-gradient(180deg, ${C.deep}F5 0%, ${C.deep}D0 26%, ${C.deep}00 50%)`}} />
      {[0, 1, 2].map((i) => {
        const t = clamp01((f - de - 6 - i * 10) / 40);
        return t > 0 && t < 1 ? (
          <div key={i} style={{position: 'absolute', left: 560 - 200, top: 1000 - 200, width: 400, height: 400, borderRadius: '50%', border: `5px solid ${C.cyan}`, transform: `scale(${0.2 + t * 1.6})`, opacity: (1 - t) * 0.7}} />
        ) : null;
      })}
      <Tag f={f} text="AQUI NA" at={W('aqui')} top={230} color={C.white} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 300, display: 'flex', justifyContent: 'center'}}>
        <div style={{position: 'relative', clipPath: `inset(0 ${(1 - wipe) * 100}% 0 0)`, transform: `translateY(${(1 - lg) * 40}px) scale(${lerp(0.92, 1, lg)})`}}>
          <LogoBrilho w={900} sheen={sheen} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ================= S4 — aceitamos: o cartão vira a cada bandeira ================= */
const ANEL = ['#00A65A', C.white, '#12B5E5', C.royal, '#F2266F', C.gold, '#3DB54A', C.cyan, '#00A65A', C.white, '#F2266F', C.royal];
const S4: Cena = ({f}) => {
  const ks = BANDEIRAS.map((b) => W(b.key as 'Alelo'));
  const ent = settle(f, ks[0] - 12, 120);
  const {idx, ang} = vira(f, ks.slice(1).map((k) => k - 4), 18);
  const b = BANDEIRAS[Math.min(idx, 3)];
  const anel = prog(f, W('e') - 4, W('diversos') + 10, EASE.inOut);
  const voa = prog(f, W('Aproveite') - 26, W('Aproveite') - 6, EASE.in);
  const flut = Math.sin(f * 0.05);
  const heroOp = 1 - anel;
  const giro = f * 0.9;
  const vistos = new Set<string>();
  return (
    <AbsoluteFill style={{background: `radial-gradient(100% 55% at 50% 52%, ${C.royal} 0%, ${C.deep} 75%)`, overflow: 'hidden'}}>
      <AbsoluteFill style={{background: `radial-gradient(45% 28% at 50% 50%, ${b.cor} 0%, transparent 100%)`, opacity: 0.45 * heroOp}} />
      <Pontos f={f} cor="#FFFFFF" op={0.08} />
      <Mega f={f} text="ACEITAMOS" at={W('Aceitamos')} out={W('e') - 2} top={380} w={860} seed={9} />
      {/* nome gigante da bandeira atrás do cartão */}
      {BANDEIRAS.map((bd, i) => (
        <Mega key={bd.nome} f={f} text={bd.nome.toUpperCase() + '.'} at={ks[i] - 2} out={i < 3 ? ks[i + 1] - 4 : W('e') - 2} top={1075} w={1000} max={250} color={bd.cor} seed={10 + i} />
      ))}
      {heroOp > 0 && f >= ks[0] - 12 && (
        <div style={{position: 'absolute', left: 540 - 330, top: lerp(1900, 860, ent) + flut * 10 - 208, opacity: heroOp, transform: `scale(${lerp(1, 0.5, anel)})`}}>
          <Cartao3D w={660} cor={b.cor} nome={b.nome} ry={ang + flut * 6 + (1 - ent) * 70} rx={10 + flut * 3} rz={lerp(-24, -6, ent)} luz={ang / 180} />
        </div>
      )}
      {/* "diversos outros": carrossel 3D de cartões */}
      {anel > 0 &&
        ANEL.map((cor, i) => {
          const th = ((i / ANEL.length) * 360 + giro) * (Math.PI / 180);
          const R = lerp(80, 470, anel) * lerp(1, 3.2, voa);
          const x = Math.sin(th) * R;
          const z = Math.cos(th) * R;
          const yy = 1010 + Math.sin(th * 2 + f * 0.02) * 40 + ((i % 3) - 1) * 150 * anel;
          const sc = (1 + z / 1400) * lerp(0.6, 1, anel) * lerp(1, 2.2, voa);
          const bd = BANDEIRAS.find((x2) => x2.cor === cor);
          const nome = bd && !vistos.has(bd.nome) ? (vistos.add(bd.nome), bd.nome) : undefined;
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: 540 + x - 170,
                top: yy - 107,
                transform: `scale(${sc})`,
                zIndex: Math.round(z + 2000),
                opacity: clamp01(0.35 + (z / R + 1) * 0.4) * anel,
                filter: z < -200 ? `blur(${(-z - 200) / 90}px)` : undefined,
              }}
            >
              <Cartao3D w={340} cor={cor} nome={nome} ry={-Math.sin(th) * 50} rx={8} rz={i % 2 ? 6 : -6} />
            </div>
          );
        })}
      <div style={{position: 'absolute', inset: 0, zIndex: 5000}}>
        <Mega f={f} text="E DIVERSOS OUTROS" at={W('e')} top={300} w={960} seed={15} />
        <Mega f={f} text="CARTÕES!" at={W('cartoes2')} top={1480} w={900} color={C.cyan} seed={16} />
      </div>
    </AbsoluteFill>
  );
};

/* ================= S5 — presentes de Natal ================= */
const S5: Cena = ({f}) => {
  const de = W('Aproveite') - 6;
  const t = clamp01((f - de) / (W('comprar') - de));
  const mergulho = prog(f, W('Natal') + 16, W('comprar') - 8, EASE.in);
  const sc = (lerp(1.0, 1.08, t) + punch(f, [W('presentes'), W('Natal')], 0.04)) * lerp(1, 2.6, mergulho);
  const brilhos = [
    {x: 300, y: 1130, a: 0},
    {x: 790, y: 1060, a: 14},
    {x: 470, y: 1500, a: 30},
    {x: 860, y: 1420, a: 44},
    {x: 220, y: 1380, a: 60},
    {x: 640, y: 980, a: 76},
  ];
  return (
    <AbsoluteFill style={{background: '#04122A', overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `translateY(${190 * (1 - mergulho)}px) scale(${sc})`, transformOrigin: '50% 42%'}}>
        <Img src={staticFile('flow/presente-b.jpg')} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
        {brilhos.map((b, i) => (
          <React.Fragment key={i}>
            <Brilho f={f} x={b.x} y={b.y} at={de + b.a} size={70} />
            <Brilho f={f} x={b.x + 40} y={b.y - 60} at={de + b.a + 90} size={46} />
          </React.Fragment>
        ))}
      </AbsoluteFill>
      <AbsoluteFill style={{background: 'linear-gradient(180deg, #04122AE6 0%, #04122A99 22%, #04122A00 42%)'}} />
      <Bokeh f={f} n={12} op={0.7} />
      <AbsoluteFill style={{opacity: 1 - mergulho}}>
        <Tag f={f} text="APROVEITE PARA GARANTIR" at={W('Aproveite')} top={200} color={C.gold} />
        <Mega f={f} text="SEUS PRESENTES" at={W('seus2')} top={280} w={960} seed={17} />
        <Mega f={f} text="de Natal," at={W('Natal') - 4} top={420} size={250} color={C.gold} font={SERIF} peso={700} italic track={-0.01} seed={18} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ================= S6 — beleza, cuidados, dia a dia ================= */
const S6: Cena = ({f}) => {
  const de = W('comprar') - 8;
  const abre = settle(f, de, 60);
  const pu = punch(f, [W('beleza'), W('cuidados'), W('tudo'), W('para2')], 0.045);
  const dx = Math.sin((f - de) * 0.012) * 18;
  const linha = (a: string, b: string | null, at: number, at2: number, out: number | undefined, cor2: string, seed: number) => (
    <>
      <Mega f={f} text={a} at={at} out={out} top={250} w={940} max={230} seed={seed} />
      {b && <Mega f={f} text={b} at={at2} out={out} top={450} w={940} max={200} color={cor2} seed={seed + 1} />}
    </>
  );
  return (
    <AbsoluteFill style={{background: C.royal, overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `translate(${dx}px, 120px) scale(${lerp(1.4, 1.04, abre) + pu}) rotate(${lerp(-4, 0, abre)}deg)`, transformOrigin: '50% 62%'}}>
        <Img src={staticFile('flow/caixa-aberta.jpg')} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
      </AbsoluteFill>
      <AbsoluteFill style={{background: `linear-gradient(180deg, ${C.deep}F0 0%, ${C.deep}B0 26%, ${C.deep}00 46%)`}} />
      <Tag f={f} text="SEUS PRODUTOS DE" at={W('produtos')} out={W('tudo') - 2} top={170} color={C.gold} />
      {linha('BELEZA,', null, W('beleza'), 0, W('cuidados') - 2, C.cyan, 20)}
      {linha('CUIDADOS', 'PESSOAIS', W('cuidados'), W('pessoais'), W('tudo') - 2, C.gold, 22)}
      {linha('TUDO O QUE', 'VOCÊ PRECISA', W('tudo'), W('voce'), W('para2') - 2, C.cyan, 24)}
      {linha('PARA O', 'DIA A DIA.', W('para2'), W('dia'), undefined, C.cyan, 26)}
    </AbsoluteFill>
  );
};

/* ================= S7 — variedade. economia. facilidade. (virada de cor a cada palavra) ================= */
const S7: Cena = ({f}) => {
  const ps = [
    {t: 'VARIEDADE.', at: W('variedade'), bg: C.deep, tx: C.white, card: 0},
    {t: 'ECONOMIA.', at: W('economia'), bg: C.cyan, tx: C.deep, card: 2},
    {t: 'FACILIDADE.', at: W('facilidade'), bg: C.ice, tx: C.royal, card: 1},
    {t: '', at: W('na2'), bg: C.royal, tx: C.white, card: 3},
  ];
  const fase = ps.reduce((a, p, i) => (f >= p.at - 3 ? i : a), -1);
  const bg = fase >= 0 ? ps[fase].bg : C.deep;
  const clara = bg === C.cyan || bg === C.ice;
  const {idx, ang} = vira(f, ps.slice(1).map((p) => p.at - 3), 16);
  const cb = BANDEIRAS[ps[Math.min(idx, 3)].card];
  const cEnt = settle(f, W('variedade') - 10, 120);
  const toque = prog(f, W('pagar') - 10, W('pagar') + 4, EASE.inOut);
  const flut = Math.sin(f * 0.05);
  const frente = 'polygon(58% 0, 100% 0, 100% 100%, 50% 100%)';
  const blend = clara ? 'multiply' : 'screen';
  return (
    <AbsoluteFill style={{background: bg, overflow: 'hidden'}}>
      <Pontos f={f} cor={clara ? C.royal : '#FFFFFF'} op={0.1} />
      <Mega f={f} text="AQUI VOCÊ" at={W('Aqui')} out={W('variedade') - 4} top={720} w={940} seed={30} />
      <Mega f={f} text="ENCONTRA" at={W('encontra')} out={W('variedade') - 4} top={880} w={940} color={C.cyan} seed={31} />
      {fase >= 0 && <Tag f={f} text="AQUI VOCÊ ENCONTRA" at={W('variedade') - 3} top={420} color={clara ? C.royal : C.cyan} blend={blend} />}
      {ps.slice(0, 3).map((p, i) => (
        <Mega key={p.t} f={f} text={p.t} at={p.at} out={ps[i + 1].at - 3} top={1170} w={990} color={p.tx} blend={blend} seed={32 + i} />
      ))}
      <Mega f={f} text="NA HORA" at={W('na2')} top={1140} w={760} seed={36} />
      <Mega f={f} text="DE PAGAR!" at={W('de4')} top={1310} w={900} color={C.cyan} seed={37} />
      {[0, 1, 2, 3].map((i) => {
        const t = clamp01((f - W('pagar') - i * 9) / 42);
        return t > 0 && t < 1 ? (
          <div key={i} style={{position: 'absolute', left: 540 - 260, top: 820 - 260, width: 520, height: 520, borderRadius: '50%', border: `6px solid ${C.cyan}`, transform: `scale(${0.3 + t * 1.6})`, opacity: (1 - t) * 0.8}} />
        ) : null;
      })}
      {f >= W('variedade') - 10 && (
        <div style={{position: 'absolute', left: lerp(1300, 540, cEnt) - 300, top: 790 + flut * 10 - toque * 130}}>
          <Cartao3D w={600} cor={cb.cor} nome={cb.nome} ry={ang + flut * 7 - 12 + toque * 12} rx={14 + toque * 10} rz={lerp(-34, -14, cEnt) + toque * 14} luz={ang / 180} />
        </div>
      )}
      {/* letras da direita passam NA FRENTE do cartão */}
      {ps.slice(0, 3).map((p, i) => (
        <Mega key={p.t + 'f'} f={f} text={p.t} at={p.at} out={ps[i + 1].at - 3} top={1170} w={990} color={p.tx} blend={blend} seed={32 + i} clip={frente} />
      ))}
      <AbsoluteFill style={{background: '#FFFFFF', opacity: ps.slice(1).reduce((a, p) => Math.max(a, 1 - Math.abs(f - (p.at - 3)) / 4), 0) * 0.85}} />
    </AbsoluteFill>
  );
};

/* ================= S8 — venha + fechamento ================= */
const IgIcone: React.FC<{size: number; cor: string}> = ({size, cor}) => (
  <svg width={size} height={size} viewBox="0 0 24 24">
    <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" fill="none" stroke={cor} strokeWidth="2.2" />
    <circle cx="12" cy="12" r="4.4" fill="none" stroke={cor} strokeWidth="2.2" />
    <circle cx="17.4" cy="6.6" r="1.4" fill={cor} />
  </svg>
);

const S8: Cena = ({f}) => {
  const lg = settle(f, W('Farmacia2') - 4, 120);
  const wipe = prog(f, W('Farmacia2') - 4, W('Niteroi2') + 6, EASE.inOut);
  const sheen = prog(f, W('Niteroi2') + 6, W('Niteroi2') + 40, EASE.inOut);
  const fim = prog(f, FECHA, FECHA + 20, EASE.inOut);
  const insta = pop(f, FECHA + 10, {damping: 14});
  return (
    <AbsoluteFill style={{background: `radial-gradient(110% 65% at 50% 40%, ${C.blue} 0%, ${C.royal} 48%, ${C.deep} 100%)`, overflow: 'hidden'}}>
      <div
        style={{
          position: 'absolute',
          left: 540 - 1300,
          top: 700 - 1300,
          width: 2600,
          height: 2600,
          background: `repeating-conic-gradient(from ${f * 0.15}deg, rgba(255,255,255,0.06) 0deg 6deg, transparent 6deg 18deg)`,
          maskImage: 'radial-gradient(circle, black 0%, transparent 55%)',
          WebkitMaskImage: 'radial-gradient(circle, black 0%, transparent 55%)',
        }}
      />
      <Bokeh f={f} n={16} op={0.8} />
      <AbsoluteFill style={{transform: `translateY(${-fim * 110}px)`}}>
        <Tag f={f} text="VENHA PARA A" at={W('Venha')} top={500} color={C.white} />
        <div style={{position: 'absolute', left: 0, right: 0, top: 575, display: 'flex', justifyContent: 'center'}}>
          <div style={{position: 'relative', clipPath: `inset(0 ${(1 - wipe) * 100}% 0 0)`, transform: `scale(${lerp(0.9, 1, lg)})`}}>
            <LogoBrilho w={920} sheen={sheen} />
          </div>
        </div>
        <Tag f={f} text="E APROVEITE OS BENEFÍCIOS" at={W('e4')} out={W('Estamos') - 3} top={940} color={C.white} size={46} />
        <Mega f={f} text="DO SEU CARTÃO." at={W('do')} out={W('Estamos') - 3} top={1020} w={960} color={C.cyan} seed={40} />
        <Mega f={f} text="ESTAMOS ESPERANDO" at={W('Estamos')} top={950} w={940} seed={41} />
        <Mega f={f} text="por você!" at={W('por')} top={1070} size={210} color={C.gold} font={SERIF} peso={700} italic track={-0.01} seed={42} />
      </AbsoluteFill>
      {f >= FECHA + 6 && (
        <>
          <div style={{position: 'absolute', left: 0, right: 0, top: 1300, display: 'flex', justifyContent: 'center'}}>
            <div style={{display: 'flex', alignItems: 'center', gap: 18, padding: '20px 44px 20px 26px', borderRadius: 999, background: C.white, transform: `scale(${insta})`, boxShadow: '0 18px 40px rgba(3,14,45,0.35)'}}>
              <IgIcone size={58} cor={C.royal} />
              <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 52, color: C.royal, letterSpacing: '-0.01em'}}>{INFO.insta}</div>
            </div>
          </div>
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: 1435,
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

/* ================= montagem ================= */
type Tipo = 'chicoteX' | 'chicoteY' | 'flash';
const CORTES: {at: number; tipo: Tipo; cor?: string}[] = [
  {at: W('sabia') - 6, tipo: 'chicoteY'},
  {at: W('aqui') - 8, tipo: 'flash', cor: '#FFFFFF'},
  {at: W('Aceitamos') - 8, tipo: 'chicoteX'},
  {at: W('Aproveite') - 6, tipo: 'flash', cor: '#FFFFFF'},
  {at: W('comprar') - 8, tipo: 'flash', cor: '#FFF4DC'},
  {at: W('Aqui') - 8, tipo: 'chicoteY'},
  {at: W('Venha') - 8, tipo: 'chicoteX'},
];
const CENAS: Cena[] = [S1, S2, S3, S4, S5, S6, S7, S8];
const T = 9;

const Palco: React.FC = () => {
  const f = useCurrentFrame();
  const lim = [0, ...CORTES.map((c) => c.at), DURATION + 1];
  return (
    <AbsoluteFill style={{background: C.deep, overflow: 'hidden'}}>
      {CENAS.map((Comp, i) => {
        const de = lim[i];
        const ate = lim[i + 1];
        const cin = i > 0 ? CORTES[i - 1] : null;
        const cout = i < CORTES.length ? CORTES[i] : null;
        const tin = cin && cin.tipo !== 'flash' ? T : 0;
        const tout = cout && cout.tipo !== 'flash' ? T : 0;
        if (f < de - tin || f >= ate + tout) return null;
        const vida = clamp01((f - de) / Math.max(1, ate - de));
        let tf = `scale(${1 + vida * 0.05}) rotate(${Math.sin(f * 0.01 + i) * 0.6}deg)`;
        let blur = 0;
        if (cin && tin && f < de + tin) {
          const p = prog(f, de - tin, de + tin, EASE.inOut);
          tf = cin.tipo === 'chicoteX' ? `translateX(${(1 - p) * 1150}px) ${tf}` : `translateY(${(1 - p) * 2000}px) ${tf}`;
          blur = (1 - p) * 26;
        }
        if (cout && tout && f >= ate - tout) {
          const p = prog(f, ate - tout, ate + tout, EASE.inOut);
          tf = cout.tipo === 'chicoteX' ? `translateX(${-p * 1150}px) ${tf}` : `translateY(${-p * 2000}px) ${tf}`;
          blur = p * 26;
        }
        if (cin && cin.tipo === 'flash' && f < de + 14) {
          const p = prog(f, de, de + 14, EASE.out);
          tf = `scale(${lerp(1.12, 1, p)}) ${tf}`;
        }
        return (
          <AbsoluteFill key={i} style={{transform: tf, filter: blur > 0.3 ? `blur(${blur}px)` : undefined, zIndex: i}}>
            <Comp f={f} />
          </AbsoluteFill>
        );
      })}
      {CORTES.map((c, i) => {
        if (c.tipo === 'flash') return null;
        const p = clamp01((f - (c.at - 10)) / 20);
        if (p <= 0 || p >= 1) return null;
        const hor = c.tipo === 'chicoteX';
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: hor ? lerp(1300, -500, p) : -200,
              top: hor ? -200 : lerp(2100, -400, p),
              width: hor ? 220 : 1480,
              height: hor ? 2320 : 200,
              background: `linear-gradient(${hor ? 90 : 180}deg, transparent, ${C.cyan}66 40%, #FFFFFFCC 50%, ${C.cyan}66 60%, transparent)`,
              filter: 'blur(16px)',
              zIndex: 20,
            }}
          />
        );
      })}
      {CORTES.map((c, i) =>
        c.tipo === 'flash' ? <AbsoluteFill key={`fl${i}`} style={{background: c.cor, zIndex: 21, opacity: Math.max(0, 1 - Math.abs(f - c.at) / 8) * 0.95}} /> : null,
      )}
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
          backgroundPosition: `${Math.floor(hash(f) * 300)}px ${Math.floor(hash(f + 9) * 300)}px`,
          opacity: 0.05,
          mixBlendMode: 'overlay',
        }}
      />
      <Sequence from={s(N0)}>
        <Audio src={staticFile(VOZ_FILE)} />
      </Sequence>
    </AbsoluteFill>
  );
};
