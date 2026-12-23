import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {C, CUT, W} from '../config';
import {Center, type Cena} from '../kit/base';
import {FundoNoite, FundoVermelho} from '../kit/fundos';
import {Carimbo, Clarao, Fita, Grito, Impacto, LuzSirene, Vinheta, luz, tremor} from '../kit/sirene';
import {EASE, clamp01, lerp, pop, prog, tw} from '../lib/motion';

/* ------------------------------------------------------------ 1: NÃO PERCA TEMPO, (corrida de lado) */
/** Virada para a segunda composição. */
const VIRA = W('venha') - 2;

const mod = (v: number, m: number) => ((v % m) + m) % m;
const Riscos: React.FC<{f: number; k: number}> = ({f, k}) => (
  <svg width={1500} height={2200} viewBox="0 0 1500 2200" style={{position: 'absolute', left: -210, top: -140, transform: 'rotate(-6deg)'}}>
    <defs>
      <linearGradient id="s7r" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#fff" stopOpacity="1" />
        <stop offset="1" stopColor="#fff" stopOpacity="0" />
      </linearGradient>
      <linearGradient id="s7c" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor={C.cyan} stopOpacity="1" />
        <stop offset="1" stopColor={C.cyan} stopOpacity="0" />
      </linearGradient>
    </defs>
    {Array.from({length: 34}).map((_, i) => {
      const a = Math.abs(Math.sin(i * 41.7));
      const b = Math.abs(Math.sin(i * 17.9 + 2));
      const w = (260 + a * 620) * k;
      const v = 34 + b * 46;
      return <rect key={i} x={1500 - mod(f * v + a * 2600, 2600)} y={30 + i * 64 + b * 30} width={w} height={3 + Math.pow(b, 3) * 13} rx={6} fill={i % 5 === 2 ? 'url(#s7c)' : 'url(#s7r)'} opacity={0.12 + a * 0.4} />;
    })}
  </svg>
);

/** Palavra que chega correndo da direita, freia inclinada e deixa rastro. */
const Corre: React.FC<{f: number; at: number; sai: number; size: number; x: number; y: number; cor?: 'branco' | 'ciano'; children: string}> = ({f, at, sai, size, x, y, cor = 'branco', children}) => {
  const a = at - 4;
  if (f < a) return null;
  const pos = (g: number) => {
    const e = pop(g, a, {damping: 31, stiffness: 420, mass: 0.7});
    const s = clamp01((g - sai) / 9);
    return (1 - e) * 1080 - Math.max(0, g - a - 10) * 0.45 - s * s * 1700;
  };
  const px = pos(f);
  const v = px - pos(f - 1);
  const skew = Math.max(-26, Math.min(26, v * 0.2));
  return (
    <div style={{position: 'absolute', left: x, top: y}}>
      {Math.abs(v) > 6 &&
        [3, 2, 1].map((k) => (
          <div key={k} style={{position: 'absolute', left: 0, top: 0, opacity: 0.13 * (4 - k), transform: `translateX(${pos(f - k * 0.8)}px) skewX(${skew}deg)`}}>
            <Grito size={size} cor={cor}>
              {children}
            </Grito>
          </div>
        ))}
      <div style={{transform: `translateX(${px}px) skewX(${skew}deg)`}}>
        <Grito size={size} cor={cor} fundo={cor === 'ciano' ? '#0B4F78' : C.redDeep}>
          {children}
        </Grito>
      </div>
    </div>
  );
};

const Tempo: React.FC<{f: number}> = ({f}) => {
  const a = CUT.s7;
  const sai = VIRA - 5;
  const entra = prog(f, a - 3, a + 13, EASE.out);
  const t = [tremor(f, W('nao'), 0.5), tremor(f, W('perca'), 0.6), tremor(f, W('tempo'), 0.8)];
  const sx = t.reduce((q, b) => q + b.y, 0);
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <FundoVermelho f={f} />
      <Riscos f={f} k={1} />
      <LuzSirene f={f} on={0.45} feixes={0.6} />
      <AbsoluteFill style={{transform: `translateX(${sx}px) rotate(-6deg) scale(${tw(f, a, VIRA, 1, 1.05, EASE.soft)})`, transformOrigin: '540px 860px'}}>
        <Corre f={f} at={W('nao')} sai={sai} size={366} x={104} y={420}>NÃO</Corre>
        <Corre f={f} at={W('perca')} sai={sai + 1} size={244} x={104} y={740}>PERCA</Corre>
        <Corre f={f} at={W('tempo') - 4} sai={sai + 2} size={222} x={104} y={966} cor="ciano">TEMPO,</Corre>
      </AbsoluteFill>
      <Fita f={f * 9} dir={-1} y={-34} h={130} rot={-6} enter={1} />
      <Fita f={f * 9} dir={-1} y={1800} h={150} rot={-6} enter={1} c1={C.cyan} c2={C.ink} />
      {/* entrada: duas lâminas passam na velocidade da corrida */}
      {entra < 1 && (
        <>
          <div style={{position: 'absolute', top: -300, height: 2520, width: 1900, left: lerp(-260, -2500, entra), background: `linear-gradient(90deg, ${C.redDeep}, ${C.redMid})`, transform: 'skewX(-14deg)'}} />
          <div style={{position: 'absolute', top: -300, height: 2520, width: 150, left: lerp(1640, -600, entra), background: C.cyan, transform: 'skewX(-14deg)'}} />
          <div style={{position: 'absolute', top: -300, height: 2520, width: 60, left: lerp(1840, -400, entra), background: C.white, transform: 'skewX(-14deg)'}} />
        </>
      )}
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------ 2: a rua até a loja */
const HY = 1300; // linha do horizonte (altura do olho)
const LOJA = 12; // posição da loja no mundo
/** Distância percorrida pela câmera. */
const camera = (f: number) => {
  const chega = EASE.out(clamp01((f - VIRA + 2) / 44));
  const anda = tw(f, VIRA + 20, CUT.s8 + 12, 0, 0.035, EASE.soft);
  return lerp(3.6, LOJA - 1, chega) + anda;
};

const Rua: React.FC<{cam: number; f: number}> = ({cam, f}) => {
  const l = luz(f);
  const py = (z: number) => HY + 180 / z;
  const zl = LOJA - cam;
  const tracos: React.ReactNode[] = [];
  for (let k = 0; k < 40; k++) {
    const w0 = k * 0.42;
    const z0 = Math.max(0.24, w0 - cam);
    const z1 = Math.min(zl, w0 + 0.2 - cam);
    if (z1 <= z0) continue;
    tracos.push(<path key={k} d={`M${540 - 13 / z0} ${py(z0)}L${540 - 13 / z1} ${py(z1)}H${540 + 13 / z1}L${540 + 13 / z0} ${py(z0)}Z`} fill={C.white} opacity={0.85} />);
  }
  const postes: React.ReactNode[] = [];
  for (let k = 26; k >= 0; k--) {
    const z = k * 0.62 + 0.3 - cam;
    if (z < 0.26 || z > zl + 0.1) continue;
    const s = 1 / z;
    const op = clamp01((zl + 1.2 - z) / 1) * clamp01((z - 0.26) / 0.12) * (1 - prog(f, VIRA + 14, VIRA + 34) * 0.94);
    for (const lado of [-1, 1]) {
      const x = 540 + lado * 640 * s;
      const cor = lado < 0 ? C.redHi : C.cyan;
      postes.push(
        <g key={`${k}${lado}`} opacity={op}>
          <path d={`M${x} ${HY + 180 * s}V${HY - 900 * s}H${x - lado * 120 * s}`} fill="none" stroke="#1B0203" strokeWidth={22 * s} strokeLinejoin="round" />
          <path d={`M${x - lado * 60 * s} ${HY - 886 * s}H${x - lado * 170 * s}`} stroke={cor} strokeWidth={20 * s} strokeLinecap="round" />
          <circle cx={x - lado * 115 * s} cy={HY - 880 * s} r={120 * s} fill={lado < 0 ? 'url(#s7gv)' : 'url(#s7gc)'} />
        </g>,
      );
    }
  }
  const zn = 0.24;
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', left: 0, top: 0}}>
      <defs>
        <linearGradient id="s7rua" x1="0" y1={HY} x2="0" y2="1920" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#4A0709" />
          <stop offset="1" stopColor="#190102" />
        </linearGradient>
        <radialGradient id="s7gv"><stop offset="0" stopColor="#FF5A4E" stopOpacity="0.8" /><stop offset="1" stopColor="#FF2A20" stopOpacity="0" /></radialGradient>
        <radialGradient id="s7gc"><stop offset="0" stopColor="#7DF6FF" stopOpacity="0.75" /><stop offset="1" stopColor={C.cyan} stopOpacity="0" /></radialGradient>
      </defs>
      <rect x="0" y={HY} width="1080" height={1920 - HY} fill="#1D0203" />
      <path d={`M${540 - 430 / zl} ${py(zl)}L${540 - 430 / zn} ${py(zn)}H${540 + 430 / zn}L${540 + 430 / zl} ${py(zl)}Z`} fill="url(#s7rua)" />
      {[-1, 1].map((s) => (
        <path key={s} d={`M${540 + (s * 430) / zl} ${py(zl)}L${540 + (s * 430) / zn} ${py(zn)}`} stroke={s < 0 ? C.redHi : C.cyan} strokeWidth={9} opacity={0.45 + 0.55 * (s < 0 ? l.vermelho : l.ciano)} />
      ))}
      {tracos}
      {postes}
    </svg>
  );
};

/** Fachada: letreiro com o logo oficial e porta de correr. Desenhada para a câmera parada em frente (escala 1). */
const Fachada: React.FC<{f: number; children?: React.ReactNode}> = ({f, children}) => {
  const l = luz(f);
  const acT = prog(f, W('total2') - 3, W('total2') + 8, EASE.out);
  const acD = prog(f, W('drogarias2') - 2, W('drogarias2') + 16, EASE.out);
  const abre = prog(f, W('voce3') - 12, W('voce3') + 6, EASE.inOut);
  const aceso = Math.max(acT * 0.6, acD);
  const corte = acD > 0 ? lerp(68.4, 0, acD) : lerp(100, 68.4, acT);
  return (
    <>
      <div style={{position: 'absolute', left: 84, top: 700, width: 912, height: 782, background: 'linear-gradient(180deg, #8E0607, #5A0405 60%, #3A0203)', boxShadow: 'inset 0 30px 40px rgba(0,0,0,0.45)'}} />
      {/* vão da porta */}
      <div style={{position: 'absolute', left: 120, top: 790, width: 840, height: 692, overflow: 'hidden', background: `radial-gradient(80% 75% at 50% 42%, #FFFFFF 0%, ${C.paper} 55%, #FFD9D3 100%)`}}>
        <svg width={840} height={692} viewBox="0 0 840 692" style={{position: 'absolute', left: 0, top: 0, opacity: 1 - abre * 0.86}}>
          {[0, 1, 2, 3].map((r) => (
            <g key={r}>
              <rect x="30" y={150 + r * 130} width="780" height="12" fill="#E9A9A3" />
              {Array.from({length: 13}).map((_, i) => {
                const h = 48 + Math.abs(Math.sin(i * 5.3 + r * 2.1)) * 42;
                const x = 44 + i * 59;
                const y = 150 + r * 130;
                const cor = [C.capsula, C.red, '#F2F4F7', C.cyan, C.redMid][(i * 3 + r) % 5];
                const frasco = (i + r) % 3 !== 0;
                return (
                  <g key={i}>
                    {frasco && <rect x={x + 10} y={y - h} width={20} height={16} rx={3} fill={cor === '#F2F4F7' ? C.red : '#FFFFFF'} />}
                    <rect x={x} y={y - h + (frasco ? 14 : 0)} width={40} height={h - (frasco ? 14 : 0)} rx={frasco ? 9 : 3} fill={cor} />
                    <rect x={x + (frasco ? 5 : 8)} y={y - h * 0.55} width={frasco ? 30 : 24} height={h * 0.3} rx={2} fill={cor === '#F2F4F7' ? C.cyan : '#FFFFFF'} opacity={0.85} />
                    <rect x={x + 29} y={y - h + (frasco ? 14 : 0)} width={11} height={h - (frasco ? 14 : 0)} rx={frasco ? 5 : 2} fill="#3A0003" opacity={0.16} />
                  </g>
                );
              })}
            </g>
          ))}
        </svg>
        {[-1, 1].map((s) => (
          <div key={s} style={{position: 'absolute', top: 0, height: 692, width: 420, left: s < 0 ? 0 : 420, transform: `translateX(${s * abre * 424}px)`, background: 'linear-gradient(115deg, rgba(120,225,255,0.34), rgba(255,255,255,0.12) 38%, rgba(255,255,255,0.5) 46%, rgba(120,225,255,0.18) 56%, rgba(120,225,255,0.3))', boxSizing: 'border-box', border: '14px solid #4A0506'}}>
            <div style={{position: 'absolute', top: 250, height: 190, width: 14, borderRadius: 7, background: '#FFFFFF', [s < 0 ? 'right' : 'left']: 26}} />
          </div>
        ))}
        {children}
      </div>
      {/* letreiro */}
      <div style={{position: 'absolute', left: 56, top: 540, width: 968, height: 236, borderRadius: 26, background: `linear-gradient(180deg, ${C.redHi} 0%, ${C.red} 38%, #A80405 100%)`, boxShadow: `inset 0 5px 0 rgba(255,190,180,0.75), inset 0 -10px 0 rgba(70,0,2,0.55), 0 26px 40px rgba(0,0,0,0.55)`}}>
        <Img src={staticFile('img/wordmark.png')} style={{position: 'absolute', left: 64, top: 60, width: 840, opacity: 0.2, filter: 'brightness(0)'}} />
        <Clarao cor="branco" x={484} y={118} size={1300} opacity={aceso * 0.13} />
        <Img src={staticFile('img/wordmark.png')} style={{position: 'absolute', left: 64, top: 60, width: 840, clipPath: `inset(-20% ${corte}% -20% 0)`, filter: 'drop-shadow(0 6px 5px rgba(80,0,0,0.55))'}} />
      </div>
      <Clarao cor="vermelho" x={70} y={540} size={760} opacity={0.35 + l.vermelho * 0.65} />
      <Clarao cor="ciano" x={1010} y={540} size={760} opacity={0.3 + l.ciano * 0.7} />
    </>
  );
};

const Loja: React.FC<{f: number}> = ({f}) => {
  const cam = camera(f);
  const s = 1 / (LOJA - cam);
  const cresce = prog(f, VIRA, CUT.s8, EASE.soft);
  const luzPorta = prog(f, W('voce3') - 12, W('voce3') + 6, EASE.inOut);
  const t = [tremor(f, W('venha'), 0.7), tremor(f, W('voce3'), 0.7), tremor(f, W('tambem'), 1)];
  const sx = t.reduce((a, b) => a + b.x, 0);
  const sy = t.reduce((a, b) => a + b.y, 0);
  const fecho = Math.pow(prog(f, CUT.s8 - 9, CUT.s8 + 1, EASE.in), 1);
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: C.night}}>
      <AbsoluteFill style={{transform: `translate(${sx}px, ${sy}px) scale(${1 + fecho * 0.1})`, transformOrigin: '540px 1130px'}}>
        <FundoNoite f={f} />
        <LuzSirene f={f} on={0.5 + cresce * 0.5} y={HY - 700 * s} feixes={0.7 + cresce * 0.3} />
        <Rua f={f} cam={cam} />
        <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, transformOrigin: `540px ${HY}px`, transform: `scale(${s})`}}>
          <Fachada f={f}>
            <Center y={96}>
              <Carimbo f={f} at={W('voce3')} de={1.7}>
                <Grito size={246} cor="vermelho">VOCÊ</Grito>
              </Carimbo>
            </Center>
            <Center y={372}>
              <Carimbo f={f} at={W('tambem')} de={1.7} rot={4}>
                <Grito size={150} cor="vermelho">TAMBÉM!</Grito>
              </Carimbo>
            </Center>
          </Fachada>
        </div>
        {/* luz da porta no asfalto */}
        <div style={{position: 'absolute', left: 0, top: HY + 182 * s, width: 1080, height: 450, clipPath: 'polygon(12% 0, 88% 0, 112% 100%, -12% 100%)', background: 'linear-gradient(180deg, rgba(255,240,236,0.85), rgba(255,220,214,0))', opacity: luzPorta * 0.42}} />
        <Impacto f={f} at={W('tambem') + 2} y={1130} rx={450} ry={270} n={30} alcance={190} />
        <Center y={330}>
          <div style={{display: 'flex', gap: 34}}>
            <Carimbo f={f} at={W('venha')} de={1.9}>
              <Grito size={112} f={f} on={0.8}>VENHA</Grito>
            </Carimbo>
            <Carimbo f={f} at={W('venha') + 15} de={1.9} rot={4}>
              <Grito size={112} f={f} on={0.8}>PARA A</Grito>
            </Carimbo>
          </div>
        </Center>
      </AbsoluteFill>
      <Vinheta k={0.6} />
      <Clarao cor="branco" x={540} y={1130} size={lerp(1200, 3600, fecho)} opacity={fecho * 0.9} />
      <AbsoluteFill style={{background: C.redHi, opacity: 0.55 * clamp01(1 - (f - VIRA) / 9)}} />
    </AbsoluteFill>
  );
};

export const S7: Cena = ({f}) => (f < VIRA ? <Tempo f={f} /> : <Loja f={f} />);
