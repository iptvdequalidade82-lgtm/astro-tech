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

/* Chão em perspectiva: o ponto (X, z) do mundo cai em x = 540 + X/(z - cam), y = HY + 180/(z - cam). */
const TEX = 0.9; // px de textura por unidade lateral
const FUNDO = 1400; // unidades laterais por unidade de profundidade
/** Leva um plano de textura (u para o lado, v do fundo para a câmera) para a rua. */
const noChao = (cam: number, zTopo: number, meiaLargura: number) => {
  // z - cam = (zTopo - cam) - v / (TEX * FUNDO)
  const z0 = zTopo - cam;
  const k = -1 / (TEX * FUNDO);
  const px = 1 / TEX;
  // colunas: u, v, z, 1
  return `matrix3d(${px},0,0,0, ${540 * k},${HY * k},0,${k}, 0,0,1,0, ${540 * z0 - meiaLargura},${HY * z0 + 180},0,${z0})`;
};

const Rua: React.FC<{cam: number; f: number; porta: number}> = ({cam, f, porta}) => {
  const l = luz(f);
  const zl = LOJA - cam;
  const s = 1 / zl;
  const yb = HY + 180 * s; // onde a fachada encosta no chão
  // Só o trecho visível entra na textura.
  const comp = Math.min(4.2, LOJA - (cam + 0.2));
  const metade = 1500;
  const chega = prog(f, VIRA + 10, VIRA + 40, EASE.soft);
  const bokeh: React.ReactNode[] = [];
  for (let k = 24; k >= 0; k--) {
    const z = k * 0.62 + 0.3 - cam;
    if (z < 0.24 || z > zl + 0.1) continue;
    const q = 1 / z;
    for (const lado of [-1, 1]) {
      const op = clamp01((z - 0.24) / 0.12) * (1 - chega);
      if (op > 0) bokeh.push(<Clarao key={`${k}${lado}`} cor={lado < 0 ? 'vermelho' : 'ciano'} x={540 + lado * 560 * q} y={HY - 820 * q} size={300 * q} opacity={op * 0.9} />);
    }
  }
  return (
    <>
      <div style={{position: 'absolute', left: 0, top: yb - 1, width: 1080, height: 1922 - yb, overflow: 'hidden', background: '#150203'}}>
        <div style={{position: 'absolute', left: 0, top: -(yb - 1), width: 1080, height: 1920}}>
          <div style={{position: 'absolute', left: 0, top: 0, width: metade * 2 * TEX, height: comp * TEX * FUNDO, transformOrigin: '0 0', transform: noChao(cam, LOJA, metade), backgroundImage: `url(${staticFile('real/asfalto.jpg')})`, backgroundSize: '512px 512px', backgroundPosition: `${metade * TEX}px 0`}}>
            {/* calçada e meio-fio em frente à loja */}
            <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 0.2 * TEX * FUNDO, background: 'linear-gradient(180deg, rgba(120,60,58,0.55), rgba(150,82,78,0.5))', borderBottom: '10px solid rgba(236,190,184,0.5)', boxShadow: '0 16px 14px rgba(0,0,0,0.75)'}} />
            {/* faixa de pedestres até a porta */}
            {Array.from({length: 7}).map((_, i) => (
              <div key={i} style={{position: 'absolute', left: (metade - 432 + i * 132) * TEX, width: 72 * TEX, top: 0.27 * TEX * FUNDO, height: 0.62 * TEX * FUNDO, opacity: 0.4, backgroundImage: `url(${staticFile('real/asfalto.jpg')})`, backgroundSize: '512px 512px', backgroundColor: '#F6DEDA', backgroundBlendMode: 'hard-light'}} />
            ))}
            {/* faixa central */}
            {Array.from({length: Math.ceil(comp / 0.42)}).map((_, i) => (
              <div key={i} style={{position: 'absolute', left: (metade - 11) * TEX, width: 22 * TEX, top: (1.12 + i * 0.42) * TEX * FUNDO, height: 0.2 * TEX * FUNDO, background: 'rgba(255,240,236,0.7)'}} />
            ))}
          </div>
          {/* asfalto molhado: a loja refletida e a cor da sirene */}
          <div style={{position: 'absolute', left: 540 - 470 * s, top: yb, width: 940 * s, height: 520 * s, opacity: lerp(0.42, 0.95, porta), mixBlendMode: 'screen', WebkitMaskImage: 'linear-gradient(180deg, #000 0, rgba(0,0,0,0.45) 45%, transparent 100%)', maskImage: 'linear-gradient(180deg, #000 0, rgba(0,0,0,0.45) 45%, transparent 100%)'}}>
            <Img src={staticFile('real/farmacia-reflexo.jpg')} style={{position: 'absolute', left: 0, top: 0, width: '100%', height: '100%', WebkitMaskImage: 'linear-gradient(90deg, transparent 0, #000 12%, #000 88%, transparent 100%)', maskImage: 'linear-gradient(90deg, transparent 0, #000 12%, #000 88%, transparent 100%)'}} />
          </div>
          <Clarao cor="vermelho" x={40} y={yb + 180 * s} size={1150} opacity={0.25 + l.vermelho * 0.6} />
          <Clarao cor="ciano" x={1040} y={yb + 180 * s} size={1100} opacity={0.18 + l.ciano * 0.55} />
          <div style={{position: 'absolute', inset: 0, background: `linear-gradient(180deg, rgba(12,0,1,0) ${(yb / 1920) * 100}%, rgba(12,0,1,0.12) 88%, rgba(12,0,1,0.6) 100%)`}} />
        </div>
      </div>
      {bokeh}
    </>
  );
};

/** Moldura de alumínio: perfil escovado com aresta clara e sombra. */
const PERFIL = 'linear-gradient(90deg, #2A1113 0%, #8A6A6B 12%, #4E3233 30%, #6E5051 62%, #1E0A0C 100%)';
const PERFIL_H = 'linear-gradient(180deg, #9A7B7B 0%, #4E3233 24%, #6A4C4D 66%, #1E0A0C 100%)';

/** Fachada: parede de painéis, letreiro com o logo oficial e porta de correr; atrás do vidro, a foto do interior. Desenhada para a câmera parada em frente (escala 1). */
const Fachada: React.FC<{f: number; children?: React.ReactNode}> = ({f, children}) => {
  const l = luz(f);
  const acT = prog(f, W('total2') - 3, W('total2') + 8, EASE.out);
  const acD = prog(f, W('drogarias2') - 2, W('drogarias2') + 16, EASE.out);
  const abre = prog(f, W('voce3') - 12, W('voce3') + 6, EASE.inOut);
  const aceso = Math.max(acT * 0.6, acD);
  const corte = acD > 0 ? lerp(68.4, 0, acD) : lerp(100, 68.4, acT);
  // Avanço de câmera pelo corredor: contínuo, com um passo maior quando a porta abre.
  const dentro = 1.0 + 0.06 * prog(f, VIRA, CUT.s8 + 10, EASE.soft) + 0.24 * prog(f, W('voce3') - 12, CUT.s8 + 6, EASE.out);
  const texto = prog(f, W('voce3') - 6, W('voce3') + 6, EASE.soft);
  return (
    <>
      {/* parede: painéis de fachada, com junta e a luz do letreiro caindo de cima */}
      <div style={{position: 'absolute', left: -2400, top: 232, width: 5880, height: 1250, background: 'linear-gradient(180deg, #2B0506 0%, #4B0A0B 34%, #35070A 70%, #1C0304 100%)'}}>
        <div style={{position: 'absolute', inset: 0, backgroundImage: 'repeating-linear-gradient(90deg, rgba(0,0,0,0.6) 0 5px, rgba(255,170,160,0.14) 5px 8px, rgba(0,0,0,0) 8px 294px), linear-gradient(180deg, rgba(0,0,0,0) 696px, rgba(0,0,0,0.6) 697px 702px, rgba(255,170,160,0.12) 702px 705px, rgba(0,0,0,0) 706px)'}} />
        <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 74, background: 'linear-gradient(180deg, #1A0304, #0C0102)', borderTop: '3px solid rgba(255,170,160,0.16)'}} />
        <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 26, background: PERFIL_H}} />
      </div>
      <Clarao cor="vermelho" x={540} y={760} size={1900} opacity={0.25 + aceso * 0.45} />
      {/* vão da porta: interior real */}
      <div style={{position: 'absolute', left: 92, top: 762, width: 896, height: 720, background: '#120203', boxShadow: `0 0 ${90 + 60 * abre}px ${10 + 14 * abre}px rgba(255,214,208,${0.28 + 0.16 * abre})`}} />
      <div style={{position: 'absolute', left: 120, top: 790, width: 840, height: 692, overflow: 'hidden', background: '#EDE6E6'}}>
        <Img src={staticFile('real/farmacia-porta.jpg')} style={{position: 'absolute', left: 0, top: 0, width: 840, height: 692, maxWidth: 'none', transformOrigin: '420px 437px', transform: `scale(${dentro})`}} />
        {/* o ambiente escurece um pouco atrás das palavras */}
        <div style={{position: 'absolute', inset: 0, opacity: texto, background: 'radial-gradient(62% 56% at 50% 49%, rgba(74,2,6,0.7) 0%, rgba(74,2,6,0.46) 50%, rgba(74,2,6,0) 100%)'}} />
        <div style={{position: 'absolute', inset: 0, boxShadow: 'inset 0 34px 40px rgba(20,0,2,0.5), inset 0 -10px 26px rgba(20,0,2,0.35), inset 26px 0 34px rgba(20,0,2,0.35), inset -26px 0 34px rgba(20,0,2,0.35)'}} />
        {/* folhas de vidro: reflexo da rua e da sirene */}
        {[-1, 1].map((s) => (
          <div key={s} style={{position: 'absolute', top: 0, height: 692, width: 420, left: s < 0 ? 0 : 420, transform: `translateX(${s * abre * 392}px)`, overflow: 'hidden', background: 'linear-gradient(180deg, rgba(40,4,8,0.42) 0%, rgba(40,4,8,0.16) 45%, rgba(40,4,8,0.34) 100%)'}}>
            <div style={{position: 'absolute', left: -200, top: -60, width: 900, height: 820, transform: `translateX(${-s * abre * 200 + (f - VIRA) * 0.7}px)`, background: 'linear-gradient(112deg, rgba(255,255,255,0) 24%, rgba(255,255,255,0.26) 31%, rgba(255,255,255,0.08) 39%, rgba(255,255,255,0.2) 41%, rgba(255,255,255,0) 50%)'}} />
            <Clarao cor={s < 0 ? 'vermelho' : 'ciano'} x={s < 0 ? 70 : 350} y={150} size={620} opacity={0.2 + 0.5 * (s < 0 ? l.vermelho : l.ciano)} />
            <div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: 16, background: PERFIL}} />
            <div style={{position: 'absolute', right: 0, top: 0, bottom: 0, width: 16, background: PERFIL}} />
            <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 16, background: PERFIL_H}} />
            <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 30, background: PERFIL_H}} />
            <div style={{position: 'absolute', top: 262, height: 210, width: 13, borderRadius: 7, background: 'linear-gradient(90deg, #FFFFFF, #B9A9AA 45%, #6E5A5B)', boxShadow: '5px 7px 9px rgba(20,0,2,0.55)', [s < 0 ? 'right' : 'left']: 30}} />
          </div>
        ))}
      </div>
      {/* batente */}
      <div style={{position: 'absolute', left: 92, top: 762, width: 28, height: 720, background: PERFIL}} />
      <div style={{position: 'absolute', left: 960, top: 762, width: 28, height: 720, background: PERFIL}} />
      <div style={{position: 'absolute', left: 92, top: 762, width: 896, height: 28, background: PERFIL_H, boxShadow: '0 8px 14px rgba(10,0,1,0.6)'}} />
      {/* palavras: fora do recorte do vão, para o carimbo não ser cortado pela moldura */}
      <div style={{position: 'absolute', left: 120, top: 790, width: 840, height: 692}}>{children}</div>
      {/* letreiro */}
      <div style={{position: 'absolute', left: 56, top: 540, width: 968, height: 236, borderRadius: 14, background: `linear-gradient(180deg, ${C.redHi} 0%, ${C.red} 38%, #A80405 100%)`, boxShadow: `inset 0 4px 0 rgba(255,190,180,0.75), inset 0 -10px 0 rgba(70,0,2,0.55), 0 30px 34px rgba(0,0,0,0.6), 0 0 ${60 + 50 * aceso}px rgba(250,20,18,${0.2 + 0.4 * aceso})`}}>
        <Img src={staticFile('img/wordmark.svg')} style={{position: 'absolute', left: 64, top: 60, width: 840, opacity: 0.2, filter: 'brightness(0)'}} />
        <Clarao cor="branco" x={484} y={118} size={1300} opacity={aceso * 0.13} />
        <Img src={staticFile('img/wordmark.svg')} style={{position: 'absolute', left: 64, top: 60, width: 840, clipPath: `inset(-20% ${corte}% -20% 0)`, filter: 'drop-shadow(0 6px 5px rgba(80,0,0,0.55))'}} />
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
        <Rua f={f} cam={cam} porta={luzPorta} />
        <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, transformOrigin: `540px ${HY}px`, transform: `scale(${s})`}}>
          <Fachada f={f}>
            <Center y={96}>
              <Carimbo f={f} at={W('voce3')} de={1.7}>
                <Grito size={246}>VOCÊ</Grito>
              </Carimbo>
            </Center>
            <Center y={372}>
              <Carimbo f={f} at={W('tambem')} de={1.7} rot={4}>
                <Grito size={150}>TAMBÉM!</Grito>
              </Carimbo>
            </Center>
          </Fachada>
        </div>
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
