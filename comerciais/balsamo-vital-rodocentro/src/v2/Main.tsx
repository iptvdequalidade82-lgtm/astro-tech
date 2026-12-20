import React from 'react';
import {AbsoluteFill, Easing, Img, staticFile, useCurrentFrame} from 'remotion';
import {S} from '../config';
import {Blur, Flash, Grain, Poeira, Raios} from '../lib/fx';
import {EASE, clamp01, lerp, prog, settle} from '../lib/motion';
import {Anel, Brasa, Choque, Explosao, Fluxo, Ingredientes, MaisMenos, Onda, Pulso, Sobe, Sublinha, Toxinas} from './apoios';
import {Heroi, pontoRotulo, poseEm} from './heroi';
import {Bokeh, Brilhos, Folhas, FundoVivo, Impacto, Letreiro, bordaEm} from './extras';
import {ATO, BEN, CARTELA, MERGULHO, atoEm, q} from './tempo';
import {Gig, Pill, emDe} from './texto';

const EXPO = Easing.bezier(0.16, 1, 0.3, 1);
const CREME = '#FFFFFF';
const OURO = '#FFE14D';
const LAR = '#F47A10';
const TINTA = '#0B4D2A';
const AZUL = '#1E4FC2';
const PILL_Y = 215;
const TOP_Y = 345;
const BOT_Y = 1345;
const MID_Y = 815;
const NOSEU = S(25.797);

/* ================================================================== câmera */
const decai = (f: number, t: number, tau: number, freq: number) => {
  const d = f - t;
  return d < 0 || d > tau * 6 ? 0 : Math.exp(-d / tau) * Math.cos(d * freq);
};

type Cam = {x: number; y: number; z: number; rot: number; ox: number; oy: number; blur: number; macro: number};
const camEm = (f: number): Cam => {
  // deriva contínua (a câmera nunca para) + push lento dentro de cada ato
  let x = Math.sin(f / 130) * 10;
  let y = Math.cos(f / 170) * 8;
  let rot = Math.sin(f / 210) * 0.5;
  const marcos = [0, ATO.luz, q('com'), ATO.creme, ATO.marca, CARTELA, 99999];
  let z = 1;
  for (let i = 0; i < marcos.length - 1; i++) if (f >= marcos[i] && f < marcos[i + 1]) z = 1 + 0.045 * prog(f, marcos[i], Math.min(marcos[i + 1], marcos[i] + 600), EASE.soft);
  // impactos
  y += 30 * decai(f, q('pesado') + 13, 5, 0.9);
  z += 0.05 * Math.max(0, decai(f, q('novo'), 6, 0.4)) + 0.05 * Math.max(0, decai(f, q('novo2'), 6, 0.4));
  z += 0.03 * Math.max(0, decai(f, q('rodocentro'), 7, 0.4));
  let blur = 0;
  // chicote entre benefícios (o mundo entra pela lateral com motion blur)
  BEN.slice(1).forEach((b, i) => {
    const p = prog(f, b - 4, b + 10, EXPO);
    if (p > 0 && p < 1) {
      const dir = i % 2 ? -1 : 1;
      x += (1 - p) * 520 * dir;
      blur = Math.max(blur, (1 - p) * 40);
    }
  });
  let ox = 540;
  let oy = 960;
  let macro = 1;
  // revelação: abre no close do rótulo e recua para o frasco inteiro
  if (f >= ATO.luz && f < ATO.luz + 60) {
    const p = prog(f, ATO.luz, ATO.luz + 56, EXPO);
    macro = lerp(2.6, 1, p);
    const pt = pontoRotulo(f, 'titulo');
    ox = pt.x;
    oy = pt.y;
    blur = Math.max(blur, (1 - p) * 8);
  }
  // mergulho no rótulo (ilustração das ervas) -> ingredientes
  if (f >= MERGULHO.a && f < MERGULHO.b) {
    const p = prog(f, MERGULHO.a, MERGULHO.b, EASE.in);
    macro = lerp(1, 5.2, p);
    const pt = pontoRotulo(f, 'ervas');
    ox = pt.x;
    oy = pt.y;
    blur = Math.max(blur, p * 14);
  }
  if (f >= MERGULHO.b && f < MERGULHO.b + 40) {
    const p = prog(f, MERGULHO.b, MERGULHO.b + 36, EXPO);
    macro = lerp(1.5, 1, p);
    blur = Math.max(blur, (1 - p) * 10);
  }
  return {x, y, z, rot, ox, oy, blur, macro};
};

const camCss = (c: Cam, k: number, comMacro: boolean): React.CSSProperties => ({
  transform: `translate(${c.x * k}px, ${c.y * k}px) rotate(${c.rot * k}deg) scale(${(1 + (c.z - 1) * k) * (comMacro ? c.macro : 1)})`,
  transformOrigin: `${comMacro ? c.ox : 540}px ${comMacro ? c.oy : 960}px`,
});

/* ================================================================== textos */
const Atras: React.FC = () => (
  <>
    <Gig a={q('inflamacao')} b={q('acumulo') - 8} txt="INFLAMAÇÃO" y={MID_Y - 40} cor={CREME} larg={1010} max={240} sombra="0 0 46px rgba(255,140,40,0.95)" />
    <Gig a={q('vital') + 4} b={BEN[0] - 8} txt="VITAL" y={MID_Y} cor={OURO} larg={1200} max={430} contorno={3} op={0.45} deriva={0.08} />
    <Gig a={q('figado')} b={BEN[2] - 6} txt="FÍGADO" y={MID_Y - 30} cor={CREME} larg={1000} max={300} />
    <Gig a={q('prostata')} b={MERGULHO.a + 4} txt="PRÓSTATA" y={MID_Y - 30} cor={CREME} larg={1000} max={300} />
  </>
);

const Frente: React.FC = () => {
  const f = useCurrentFrame();
  const ato = atoEm(f);
  const clara = ato === 'creme';
  const verdadeSize = 104;
  return (
    <>
      {/* ---------- DOR */}
      <Gig a={2} b={q('corpo') - 6} txt="CANSAÇO" y={TOP_Y} cor={CREME} max={200} />
      <Gig a={q('constante')} b={q('corpo') - 6} txt="CONSTANTE?" y={BOT_Y} cor={CREME} max={200} acento={{txt: '?', cor: LAR}} dir={-1} />
      <Gig a={q('corpo')} b={q('dores') - 6} txt="CORPO" y={TOP_Y} cor={CREME} max={210} />
      <Gig a={q('pesado')} b={q('dores') - 6} txt="PESADO?" y={BOT_Y} cor={CREME} max={230} modo="cai" acento={{txt: '?', cor: LAR}} />
      <Gig a={q('dores')} b={q('isso') - 8} txt="DORES QUE" y={TOP_Y} cor={CREME} max={200} />
      <Gig a={q('nao')} b={q('isso') - 8} txt="NÃO PASSAM?" y={BOT_Y} cor={CREME} max={200} eco acento={{txt: '?', cor: LAR}} dir={-1} />
      <Pill a={q('isso')} b={q('acumulo') - 8} txt="ISSO PODE SER" y={PILL_Y} />
      <Gig a={q('silenciosa')} b={q('acumulo') - 8} txt="silenciosa" y={BOT_Y} cor={OURO} fonte="script" max={150} />
      <Pill a={q('acumulo')} b={ATO.luz - 16} txt="ACÚMULO DE" y={PILL_Y} />
      <Gig a={q('toxinas')} b={ATO.luz - 16} txt="TOXINAS" y={TOP_Y + 20} cor={CREME} max={230} />
      <Pill a={q('organismo')} b={ATO.luz - 16} txt="NO SEU ORGANISMO" y={BOT_Y} />

      {/* ---------- REVELAÇÃO */}
      <Pill a={q('conheca') + 8} b={BEN[0] - 8} txt="CONHEÇA O" y={PILL_Y} />
      <Gig a={q('balsamo')} b={BEN[0] - 8} txt="BÁLSAMO" y={TOP_Y} cor={CREME} max={220} />
      <Gig a={q('vital')} b={BEN[0] - 8} txt="VITAL" y={BOT_Y} cor={OURO} max={240} dir={-1} />

      {/* ---------- BENEFÍCIOS */}
      <Pill a={BEN[0]} b={BEN[1] - 6} txt="AUXILIA NA" y={PILL_Y} />
      <Gig a={q('limpeza')} b={BEN[1] - 6} txt="LIMPEZA" y={TOP_Y} cor={CREME} max={220} />
      <Gig a={q('sangue')} b={BEN[1] - 6} txt="DO SANGUE" y={BOT_Y} cor={OURO} max={200} dir={-1} />
      <Pill a={BEN[1]} b={BEN[2] - 6} txt="LIMPA O" y={PILL_Y} />
      <Pill a={BEN[2]} b={BEN[3] - 6} txt="REGULA O" y={PILL_Y} />
      <Gig a={q('intestino')} b={BEN[3] - 6} txt="INTESTINO" y={BOT_Y} cor={CREME} max={200} />
      <Pill a={BEN[3]} b={NOSEU - 4} txt="COMBATE" y={PILL_Y} />
      <Gig a={q('processos')} b={BEN[4] - 6} txt="PROCESSOS" y={TOP_Y} cor={CREME} max={200} />
      <Gig a={q('inflamatorios')} b={BEN[4] - 6} txt="INFLAMATÓRIOS" y={BOT_Y} cor={OURO} max={200} dir={-1} />
      <Pill a={NOSEU} b={BEN[4] - 6} txt="NO SEU CORPO" y={PILL_Y} />
      <Pill a={BEN[4]} b={MERGULHO.a + 4} txt="E AINDA CUIDA DA" y={PILL_Y} />

      {/* ---------- INGREDIENTES */}
      <Pill a={q('com') + 4} b={q('essa') - 6} txt="COM" y={PILL_Y} />
      <Gig a={q('graviola')} b={q('salsa') - 4} txt="GRAVIOLA" y={BOT_Y} cor={CREME} max={200} />
      <Gig a={q('salsa')} b={q('hibisco') - 4} txt="SALSAPARRILHA" y={BOT_Y} cor={CREME} max={200} dir={-1} />
      <Gig a={q('hibisco')} b={q('chicoria') - 4} txt="HIBISCO" y={BOT_Y} cor={CREME} max={200} />
      <Gig a={q('chicoria')} b={q('cranberry') - 4} txt="CHICÓRIA" y={BOT_Y} cor={CREME} max={200} dir={-1} />
      <Gig a={q('cranberry')} b={q('essa') - 6} txt="CRANBERRY" y={BOT_Y} cor={CREME} max={200} />

      {/* ---------- FÓRMULA / NOVO */}
      <Pill a={q('essa')} b={q('ajuda') - 6} txt="ESSA FÓRMULA" y={PILL_Y} />
      <Gig a={q('poderosa')} b={q('ajuda') - 6} txt="PODEROSA" y={TOP_Y} cor={OURO} max={220} modo="slam" />
      <Pill a={q('ajuda')} b={ATO.creme - 6} txt="AJUDA O" y={PILL_Y} />
      <Gig a={q('corpo2')} b={q('novo') - 5} txt="CORPO" y={TOP_Y} cor={CREME} max={230} />
      <Gig a={q('ficar')} b={q('novo') - 5} txt="a ficar" y={BOT_Y} cor={OURO} fonte="script" max={150} dir={-1} />
      <Gig a={q('novo')} b={ATO.creme - 6} txt="NOVO" y={TOP_Y} cor={CREME} max={240} modo="slam" />
      <Gig a={q('novo2')} b={ATO.creme - 6} txt="DE NOVO" y={BOT_Y} cor={OURO} max={230} modo="slam" eco />

      {/* ---------- RESULTADO (creme) */}
      <Pill a={q('mais')} b={q('menos') - 4} txt="MAIS" y={PILL_Y} prefixo={<MaisMenos a={q('mais')} size={46} />} />
      <Gig a={q('disposicao')} b={q('menos') - 4} txt="DISPOSIÇÃO" y={BOT_Y} cor={TINTA} max={200} modo="sobe" luz="clara" />
      <Pill a={q('menos')} b={q('qualidade') - 6} txt="MENOS" y={PILL_Y} prefixo={<MaisMenos a={q('menos') - 30} vira={q('menos') + 2} size={46} />} />
      <Gig a={q('desconforto')} b={q('qualidade') - 6} txt="DESCONFORTO" y={BOT_Y} cor={TINTA} max={200} modo="sobe" luz="clara" />
      <Gig a={q('qualidade')} b={q('voce') - 6} txt="QUALIDADE" y={TOP_Y} cor={TINTA} max={200} modo="sobe" luz="clara" />
      <Gig a={q('vida')} b={q('voce') - 6} txt="DE VIDA" y={BOT_Y - 20} cor={TINTA} max={200} modo="sobe" luz="clara" />
      <Gig a={q('verdade')} b={q('voce') - 6} txt="de verdade!" y={BOT_Y + 120} cor={TINTA} fonte="script" size={verdadeSize} modo="sobe" luz="clara" />
      <Sublinha y={BOT_Y + 182} larg={emDe('de verdade!', 'script') * verdadeSize} />
      <Pill a={q('voce')} b={ATO.marca - 4} txt="VOCÊ ENCONTRA O" y={PILL_Y} />
      <Gig a={q('balsamo2')} b={ATO.marca - 4} txt="BÁLSAMO" y={TOP_Y} cor={TINTA} max={220} modo="rgb" luz={clara ? 'clara' : 'escura'} />
      <Gig a={q('balsamo2') + 14} b={ATO.marca - 4} txt="VITAL" y={BOT_Y} cor={TINTA} max={240} modo="rgb" luz={clara ? 'clara' : 'escura'} dir={-1} />

      {/* ---------- MARCA */}
      <Pill a={q('farmacia')} b={CARTELA - 4} txt="FARMÁCIA" y={PILL_Y} />
      <Gig a={q('rodocentro')} b={CARTELA - 4} txt="RODOCENTRO" y={BOT_Y} cor="#FFFFFF" max={230} />
      <Cartela />
    </>
  );
};

/* ================================================================== cartela final */
const Fone: React.FC<{size: number}> = ({size}) => (
  <svg width={size} height={size * 1.62} viewBox={`0 0 24 ${24 * 1.62}`} style={{position: 'absolute', left: 0, top: 0}}>
    <g transform={`translate(0 ${(24 * 1.62 - 24) / 2})`}>
      <circle cx={10} cy={12} r={10} fill={AZUL} />
      <path d="M6.6 7.4c.3-.3.7-.3 1 0l1.3 1.6c.2.3.2.6 0 .9l-.7.9c.5 1 1.3 1.8 2.3 2.3l.9-.7c.3-.2.6-.2.9 0l1.6 1.3c.3.3.3.7 0 1l-.9.9c-.5.5-1.3.7-2 .4-2.6-1-4.6-3-5.6-5.6-.3-.7-.1-1.5.4-2z" fill="#FFFFFF" />
    </g>
  </svg>
);

const Cartela: React.FC = () => {
  const f = useCurrentFrame();
  if (f < CARTELA) return null;
  const s = settle(f, CARTELA + 4, 140);
  const brilho = prog(f, CARTELA + 30, CARTELA + 70, EASE.soft);
  const d = 360;
  return (
    <>
      <div style={{position: 'absolute', left: 540 - d / 2, top: 310 - d / 2, width: d, height: d, transform: `scale(${0.6 + s * 0.4}) rotate(${(1 - s) * -25}deg)`, opacity: clamp01(s * 1.5), filter: 'drop-shadow(0 18px 30px rgba(0,0,0,0.35))'}}>
        <Img src={staticFile('brand/logo-disco.png')} style={{width: '100%', height: '100%'}} />
        <div style={{position: 'absolute', inset: 0, borderRadius: '50%', overflow: 'hidden', mixBlendMode: 'screen'}}>
          <div style={{position: 'absolute', top: 0, bottom: 0, width: 80, left: lerp(-120, d + 40, brilho), transform: 'skewX(-18deg)', background: 'linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,0.55), rgba(255,255,255,0))'}} />
        </div>
      </div>
      <Pill a={CARTELA + 14} txt="GENERAL CARNEIRO · PR" y={1250} size={40} />
      <Pill a={CARTELA + 24} txt="(42) 99910-9423" y={1370} size={62} fundo="#FFFFFF" cor={AZUL} prefixo={<Fone size={50} />} />
    </>
  );
};

/* ================================================================== composição */
export const Main: React.FC = () => {
  const f = useCurrentFrame();
  const cam = camEm(f);
  const ato = atoEm(f);
  const ps = poseEm(f);
  // varredura (scan) no frasco: LIMPA O FÍGADO
  const scan = f >= q('figado') && f <= q('figado') + 44 ? prog(f, q('figado'), q('figado') + 44, EASE.inOut) : -1;
  const mundo = (
    <>
      <Pulso />
      <Brasa a={q('isso') + 4} b={q('acumulo') + 6} />
      <Brasa a={BEN[3] + 6} b={BEN[4]} apaga={q('inflamatorios') + 6} />
      <Anel />
      <Fluxo />
      <Onda />
      <Choque />
      <Impacto />
      <Folhas camada="tras" />
      <Ingredientes camada="tras" />
      <Heroi scan={scan} />
      <Brilhos />
      <Ingredientes camada="frente" />
      <Folhas camada="frente" />
      <Toxinas />
      <Explosao t0={q('poderosa')} />
      <Sobe />
    </>
  );
  return (
    <AbsoluteFill style={{background: bordaEm(f), overflow: 'hidden'}}>
      <AbsoluteFill style={camCss(cam, 0.6, true)}>
        <FundoVivo />
        {ato !== 'dor' && ato !== 'creme' && <Raios cx={540} cy={ps.base - ps.h * 0.55} op={0.13} cor="255,255,255" />}
        <Bokeh />
      </AbsoluteFill>
      <AbsoluteFill style={camCss(cam, 0.7, true)}>
        <Letreiro />
      </AbsoluteFill>
      <AbsoluteFill style={camCss(cam, 0.75, true)}>
        <Atras />
      </AbsoluteFill>
      <AbsoluteFill style={camCss(cam, 1, true)}>
        {cam.blur > 0.4 ? <Blur bx={cam.blur} by={cam.blur * 0.25} style={{position: 'absolute', inset: 0}}>{mundo}</Blur> : mundo}
      </AbsoluteFill>
      <AbsoluteFill style={camCss(cam, 0.45, false)}>
        <Frente />
      </AbsoluteFill>
      <Flash a={ATO.luz - 3} dur={26} cor="#FFF3D6" max={1} />
      <Flash a={MERGULHO.b - 4} dur={22} cor="#FFF3D6" max={0.95} />
      <Flash a={q('poderosa')} dur={16} cor="#FFF3D6" max={0.4} />
      <Flash a={ATO.creme + 4} dur={14} cor="#FFFFFF" max={0.45} />
      <Flash a={q('novo2')} dur={12} cor="#FFF3D6" max={0.22} />
      <AbsoluteFill style={{pointerEvents: 'none', background: `radial-gradient(ellipse 78% 62% at 50% ${((ps.base - ps.h * 0.5) / 1920) * 100}%, rgba(0,0,0,0) 55%, rgba(${ato === 'creme' ? '200,90,0' : ato === 'marca' ? '5,15,60' : ato === 'dor' ? '30,0,8' : '0,30,12'},${ato === 'dor' ? 0.5 : ato === 'creme' ? 0.16 : 0.32}) 100%)`}} />
      <Grain op={ato === 'creme' ? 0.06 : 0.09} />
    </AbsoluteFill>
  );
};
