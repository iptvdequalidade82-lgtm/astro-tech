import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {C, CUT, DURATION, HEAVY, INSTA, W} from '../config';
import {Logo, Txt, type Cena} from '../kit/base';
import {Calendario} from '../kit/calendario';
import {Bate, Confete, Encarte, Entrada, Estouro, Faixa, Grito, Produto, Voa, tremor, type Item} from '../kit/varejo';
import {EASE, lerp, pop, prog, tw} from '../lib/motion';

const Treme: React.FC<{y: number; children: React.ReactNode}> = ({y, children}) => <AbsoluteFill style={{transform: `translateY(${y}px)`}}>{children}</AbsoluteFill>;
const Chao: React.FC<{cor?: string; y?: number}> = ({cor = '60,0,2', y = 1690}) => (
  <div style={{position: 'absolute', left: -160, top: y, width: 1400, height: 330, background: `radial-gradient(closest-side, rgba(${cor},0.6), rgba(${cor},0.28) 55%, rgba(${cor},0))`}} />
);

/** 1. É AMANHÃ! 28 de dezembro: a folha do 27 é arrancada. */
export const S1: Cena = ({f}) => {
  const tira = W('vinte') - 6;
  const sobe = pop(f, -12, {damping: 15, stiffness: 120, mass: 0.9});
  const k = tremor(f, W('amanha') + 3, 18) + tremor(f, W('dezembro') + 6, 12);
  const zoom = tw(f, tira - 6, tira + 20, 0, 0.05, EASE.soft) + f * 0.00012;
  return (
    <AbsoluteFill>
      <Encarte f={f} cor="vermelho" y={1080} />
      <Treme y={k}>
        <Chao y={1400} />
        <div style={{position: 'absolute', left: 100, top: 612 + (1 - sobe) * 500, transformOrigin: '50% 0%', transform: `scale(${0.93 + zoom}) rotate(${Math.sin(f * 0.05) * 0.5 + tremor(f, tira, 1.6) * 0.6}deg)`}}>
          <Calendario f={f} arranca={tira} />
        </div>
        <Confete f={f} at={tira + 12} y={1000} />
        <Bate f={f} at={W('e1') - 3} ox={150} oy={470}><Grito x={142} y={520} size={156} esticaY={1.3}>É</Grito></Bate>
        <Bate f={f} at={W('amanha') - 3} ox={600} oy={470} gira={-5}><Grito x={606} y={520} size={156} esticaY={1.3} cor="ouro">AMANHÃ!</Grito></Bate>
        <Faixa f={f} at={W('de1') - 3} y={1425} h={170} rot={-5} lado={1} cor="ciano">
          <Txt size={100} color={C.redMid} style={{transform: 'scaleY(1.15)'}}>28 DE DEZEMBRO!</Txt>
        </Faixa>
      </Treme>
    </AbsoluteFill>
  );
};

/** 2. Vocês pediram, a gente atendeu! */
const G2: Item[] = [
  {src: 'huggies', x: 540, y: 1800, h: 520, at: CUT.s2 + 6, sw: 1},
  {src: 'protetor-solar', x: 150, y: 1816, h: 430, at: CUT.s2 + 16, sw: 0.42},
  {src: 'nivea-milk', x: 306, y: 1846, h: 480, at: CUT.s2 + 11, sw: 0.5},
  {src: 'listerine', x: 778, y: 1846, h: 500, at: CUT.s2 + 13, sw: 0.58},
  {src: 'oleo-johnsons', x: 952, y: 1826, h: 390, at: CUT.s2 + 19, sw: 0.58},
];
export const S2: Cena = ({f}) => {
  const bate = W('atendeu') - 1;
  const b = pop(f, W('voces') - 4, {damping: 13, stiffness: 210, mass: 0.8});
  const placa = pop(f, bate - 2, {damping: 14, stiffness: 300, mass: 0.7});
  return (
    <Entrada f={f} at={CUT.s2} tipo="diagonal" cor={C.white}>
      <Encarte f={f} cor="amarelo" y={1000} />
      <Treme y={tremor(f, bate + 3, 20)}>
        <div style={{position: 'absolute', inset: 0, transformOrigin: '300px 860px', transform: `scale(${Math.max(0, b)}) rotate(${(1 - b) * -10 - 2 + Math.sin(f * 0.06) * 0.6}deg)`}}>
          <svg width={1080} height={1920} style={{position: 'absolute', overflow: 'visible'}}>
            <path id="bal" d="M130 262H950Q1010 262 1010 322V706Q1010 766 950 766H430L280 884L300 766H130Q70 766 70 706V322Q70 262 130 262Z" fill="#8A4A00" opacity={0.35} transform="translate(12 24)" />
            <path d="M130 262H950Q1010 262 1010 322V706Q1010 766 950 766H430L280 884L300 766H130Q70 766 70 706V322Q70 262 130 262Z" fill="#fff" stroke={C.red} strokeWidth={14} strokeLinejoin="round" />
          </svg>
          <Bate f={f} at={W('voces') - 2} oy={420} de={1.4}><Txt size={186} color={C.redMid} style={{position: 'absolute', left: 0, width: 1080, textAlign: 'center', top: 320}}>VOCÊS</Txt></Bate>
          <Bate f={f} at={W('pediram') - 3} oy={620} de={1.4}><Txt size={166} color={C.redMid} style={{position: 'absolute', left: 0, width: 1080, textAlign: 'center', top: 540}}>PEDIRAM,</Txt></Bate>
        </div>
        <Chao cor="150,60,0" />
        {G2.map((p, i) => <Produto key={p.src} {...p} f={f} pulos={[W('a1') + i * 2, bate + 2 + Math.abs(i - 2)]} />)}
        <Faixa f={f} at={W('a1') - 4} y={960} h={136} rot={-4} lado={-1} x0={90} w={600}><Txt size={92}>A GENTE</Txt></Faixa>
        {f >= bate - 2 && (
          <div style={{position: 'absolute', left: 40, top: 1030, width: 1000, height: 286, transform: `scale(${lerp(2, 1, placa)}) rotate(${lerp(6, -4, placa)}deg)`, borderRadius: 34, background: `linear-gradient(180deg, ${C.redHi}, ${C.redMid})`, boxShadow: '0 14px 0 #7D0506, 0 40px 46px rgba(110,30,0,0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
            <div style={{position: 'absolute', inset: 15, borderRadius: 22, border: `8px solid ${C.yellow}`}} />
            <Txt size={158} extrude={C.redDeep} style={{transform: 'scaleY(1.12)'}}>ATENDEU!</Txt>
          </div>
        )}
        <Confete f={f} at={bate + 2} y={1170} cores={[C.red, C.white, C.cyan]} />
      </Treme>
    </Entrada>
  );
};

/** 3. As tão esperadas ofertas de FECHA MÊS da Total Drogarias! (faixas e loja da arte da campanha) */
export const S3: Cena = ({f}) => {
  const boom = W('fecha') - 3;
  const mes = W('mes') - 2;
  const marca = W('da') + 2;
  const e = pop(f, boom, {damping: 13, stiffness: 190, mass: 0.8});
  const desl = prog(f, marca, marca + 20, EASE.inOut);
  const lg = pop(f, W('total') - 6, {damping: 14, stiffness: 190, mass: 0.8});
  const z = 1.06 + (f - CUT.s3) * 0.0005 + tw(f, boom, boom + 14, 0, 0.12);
  return (
    <Entrada f={f} at={CUT.s3} tipo="iris" cor={C.cyan} y={1100}>
      <Img src={staticFile('real/farmacia-dia.jpg')} style={{position: 'absolute', width: 1080, height: 1920, objectFit: 'cover', transform: `scale(${z})`}} />
      <AbsoluteFill style={{background: `rgba(150,0,5,${tw(f, boom, boom + 8, 0.05, 0.74)})`}} />
      <Treme y={tremor(f, boom + 3, 22) + tremor(f, mes + 3, 18)}>
        <Faixa f={f} at={W('as') - 6} y={560} h={200} rot={-6} lado={-1} sai={boom - 5}><Txt size={96}>AS TÃO ESPERADAS</Txt></Faixa>
        <Faixa f={f} at={W('ofertas') - 5} y={840} h={300} rot={4} lado={1} sai={boom - 3} cor="ouro"><Txt size={200} color={C.redMid} extrude="#B85C00">OFERTAS</Txt></Faixa>
        <AbsoluteFill style={{transform: `translateY(${desl * -170}px)`}}>
          {([['perfume-azul', 140, 420, 330, -14], ['nivea-facial', 900, 440, 260, 12], ['shampoo-clear', 962, 1240, 430, 14], ['sabonete-nivea', 128, 1270, 380, -12], ['creme-dental-colgate', 540, 330, 330, 5]] as const).map(([src, x, y, h, r], i) => (
            <Voa key={src} f={f} at={boom + 2 + i} src={src} x={x} y={y} h={h} rot={r} oy={840} />
          ))}
          {f >= boom && <Estouro y={850} rx={545} ry={470} escala={Math.max(0, e) * (1 + Math.sin(f * 0.09) * 0.008)} rot={Math.sin(f * 0.03) * 3} />}
          <Bate f={f} at={boom + 2} oy={740} gira={6}><Grito y={832} size={222} esticaY={1.25} rot={-4} contorno={C.redMid}>FECHA</Grito></Bate>
          <Bate f={f} at={mes} oy={990} gira={-6}><Grito y={1092} size={270} esticaY={1.2} rot={-4} cor="ouro" contorno={C.redMid}>MÊS</Grito></Bate>
          <Confete f={f} at={boom + 3} y={850} n={60} forca={1.2} />
        </AbsoluteFill>
        {f >= W('total') - 6 && (
          <div style={{position: 'absolute', left: 60, top: 1235, width: 960, height: 400, borderRadius: 44, background: 'linear-gradient(180deg,#F01016,#B80407)', boxShadow: '0 14px 0 #7D0506, 0 36px 50px rgba(40,0,2,0.5), inset 0 0 0 8px #fff', transform: `translateY(${(1 - lg) * 800}px)`, display: 'flex', justifyContent: 'center', alignItems: 'center'}}>
            <Logo width={800} palavra={prog(f, W('total') - 1, W('drogarias') + 12, EASE.soft)} capsulas={pop(f, W('total') - 2)} />
          </div>
        )}
      </Treme>
    </Entrada>
  );
};

/** 4. É hora de cuidar, de economizar de verdade */
const G4: Item[] = [
  {src: 'intimus', x: 540, y: 1560, h: 400, at: CUT.s4 + 5, sw: 0.9},
  {src: 'espuma-barbear', x: 250, y: 1576, h: 520, at: CUT.s4 + 8, sw: 0.5},
  {src: 'serum', x: 830, y: 1576, h: 460, at: CUT.s4 + 11, sw: 0.4},
  {src: 'nivea-facial', x: 660, y: 1610, h: 250, at: CUT.s4 + 14, sw: 1},
  {src: 'bepantol', x: 390, y: 1615, h: 240, at: CUT.s4 + 17, sw: 1.2},
];
export const S4: Cena = ({f}) => {
  const troca = W('de4') - 6;
  const porco = pop(f, troca + 3, {damping: 12, stiffness: 190, mass: 0.8});
  const bv = W('verdade') - 2;
  return (
    <Entrada f={f} at={CUT.s4} tipo="cima" cor={C.red}>
      <Encarte f={f} cor="claro" y={1200} />
      <Faixa f={f} at={CUT.s4 + 5} y={390} h={150} rot={-3} lado={-1}><Txt size={104}>É HORA DE</Txt></Faixa>
      <Treme y={tremor(f, W('cuidar') + 1, 14)}>
        <Bate f={f} at={W('cuidar') - 4} oy={690}><Grito y={780} size={216} esticaY={1.2} cor={C.red} contorno={C.white} volume={C.redDeep}>CUIDAR,</Grito></Bate>
        <Chao y={1450} />
        {G4.map((p, i) => <Produto key={p.src} {...p} f={f} pulos={[W('cuidar') + 3 + i]} />)}
      </Treme>
      {f >= troca && (
        <Entrada f={f} at={troca} tipo="iris" cor={C.yellow} y={1200} dur={12}>
          <Encarte f={f} cor="ciano" y={1180} />
          <Treme y={tremor(f, bv + 2, 18)}>
            <Chao cor="4,50,84" y={1520} />
            {Array.from({length: 11}).map((_, i) => {
              const a = troca + 14 + i * 5;
              const t = (f - a) / 17;
              if (t < 0 || t > 1) return null;
              const x = 540 + ((i * 53) % 7 - 3) * 22 * (1 - t) + 10;
              return <Img key={i} src={staticFile('real/moeda.png')} style={{position: 'absolute', width: 150, left: x - 75, top: lerp(-140, 860, EASE.in(t)), transform: `rotate(${i * 50 + t * 420}deg) scaleY(${0.5 + Math.abs(Math.cos(t * 7 + i)) * 0.7})`, opacity: t > 0.93 ? 0 : 1}} />;
            })}
            <Bate f={f} at={W('economizar') - 1} oy={420} de={1.7}><Grito y={480} size={134} esticaY={1.45} contorno="#0A4E7A" volume="#062F4C">ECONOMIZAR</Grito></Bate>
            <Img src={staticFile('real/cofrinho.png')} style={{position: 'absolute', left: 100, top: 880, width: 880, transformOrigin: '50% 100%', transform: `scale(${Math.max(0, porco) * (1 + 0.012 * Math.sin(f * 1.2) * (f > troca + 28 ? 1 : 0))}, ${Math.max(0, porco) * (1 - 0.018 * Math.sin(f * 1.2) * (f > troca + 28 ? 1 : 0))}) rotate(${(1 - porco) * -14}deg)`, filter: 'contrast(1.05) saturate(1.1)'}} />
            <Bate f={f} at={W('de5') - 2} ox={540} oy={1400} de={1.6}>
              <div style={{position: 'absolute', left: 60, top: 1310, width: 960, height: 210, transform: 'rotate(-4deg)', borderRadius: 30, background: 'linear-gradient(180deg,#F01016,#B80407)', boxShadow: '0 12px 0 #7D0506, 0 30px 40px rgba(0,40,70,0.45), inset 0 0 0 8px #FFD21F', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                <Txt size={126} extrude={C.redDeep}>DE VERDADE!</Txt>
              </div>
            </Bate>
          </Treme>
        </Entrada>
      )}
    </Entrada>
  );
};

/** 5. e terminar o ano pagando MENOS! O MENOS sobe e esmaga o PAGANDO. */
const G5: Item[] = [
  {src: 'shampoo-clear', x: 540, y: 1810, h: 560, at: CUT.s5 + 8, sw: 0.44},
  {src: 'creme-dental-colgate', x: 726, y: 1822, h: 480, at: CUT.s5 + 12, sw: 0.4},
  {src: 'perfume-azul', x: 330, y: 1836, h: 400, at: CUT.s5 + 11, sw: 0.75},
  {src: 'band-aid-limpo', x: 910, y: 1846, h: 280, at: CUT.s5 + 16, sw: 1},
  {src: 'sabonete-nivea', x: 130, y: 1846, h: 380, at: CUT.s5 + 15, sw: 0.7},
];
export const S5: Cena = ({f}) => {
  const cai = W('menos');
  const q = prog(f, cai - 5, cai + 1, EASE.in);
  const mola = f > cai ? Math.exp(-(f - cai) / 6) * Math.sin((f - cai) * 0.7) : 0;
  const esm = f < cai - 1 ? 1 : lerp(1, 0.46, prog(f, cai - 1, cai + 4)) + mola * 0.08;
  return (
    <Entrada f={f} at={CUT.s5} tipo="diagonal" cor={C.yellow}>
      <Encarte f={f} cor="vermelho" y={980} />
      <Treme y={tremor(f, cai, 26)}>
        <div style={{position: 'absolute', inset: 0, transformOrigin: '540px 360px', transform: `translateY(${(1 - prog(f, W('pagando') - 12, W('pagando') + 1, EASE.inOut)) * 440}px)`}}>
          <Faixa f={f} at={CUT.s5 + 6} y={360} h={150} rot={-3} lado={1} cor="ciano"><Txt size={92} color={C.redMid}>E TERMINAR O ANO</Txt></Faixa>
        </div>
        <Chao />
        {G5.map((p, i) => <Produto key={p.src} {...p} f={f} pulo={90} pulos={[cai + Math.abs(i - 2) * 2]} />)}
        {f >= W('pagando') - 3 && (
          <div style={{position: 'absolute', inset: 0, transformOrigin: '540px 505px', transform: `scale(${1 + (1 - esm) * 0.1}, ${esm})`}}>
            <Bate f={f} at={W('pagando') - 3} oy={700} de={1.5}><Grito y={890} size={172} esticaY={2.9}>PAGANDO</Grito></Bate>
          </div>
        )}
        {f >= cai - 5 && (
          <div style={{position: 'absolute', inset: 0, transformOrigin: '540px 740px', transform: `translateY(${(1 - q) * 1200}px) scale(${1 + mola * 0.05}, ${1 - mola * 0.09})`}}>
            <Grito y={1130} size={232} esticaY={2.25} cor="ouro">MENOS!</Grito>
          </div>
        )}
        <Confete f={f} at={cai} y={930} n={56} forca={1.15} />
      </Treme>
    </Entrada>
  );
};

/** 6. Instagram: o anel do perfil abre e as ofertas tomam a tela. */
export const S6: Cena = ({f}) => {
  const abre = W('e4') - 4;
  const p = prog(f, abre, abre + 18, EASE.inOut);
  const ent = pop(f, CUT.s6 + 5, {damping: 13, stiffness: 160, mass: 0.9});
  const pulsa = 1 + 0.02 * Math.sin(f * 0.16) + tw(f, abre - 8, abre - 1, 0, -0.07, EASE.soft);
  const R = 330;
  const ig = pop(f, W('instagram') - 3, {damping: 13, stiffness: 230, mass: 0.8});
  return (
    <Entrada f={f} at={CUT.s6} tipo="iris" cor={C.red} y={960}>
      <Encarte f={f} cor="claro" y={1000} />
      <Bate f={f} at={W('fique') - 2} oy={320} de={1.4}><Txt size={112} color={C.redMid} style={{position: 'absolute', left: 0, width: 1080, textAlign: 'center', top: 262}}>FIQUE DE OLHO</Txt></Bate>
      <Bate f={f} at={W('no') - 2} oy={430} de={1.3}><Txt size={76} color={C.redMid} style={{position: 'absolute', left: 0, width: 1080, textAlign: 'center', top: 394}}>NO NOSSO</Txt></Bate>
      <div style={{position: 'absolute', left: 540 - R - 46, top: 900 - R - 46, width: 2 * R + 92, height: 2 * R + 92, transform: `scale(${Math.max(0, ent) * pulsa})`}}>
        <svg width={2 * R + 92} height={2 * R + 92} viewBox={`0 0 ${2 * R + 92} ${2 * R + 92}`} style={{position: 'absolute', transform: `rotate(${f * 1.1}deg)`}}>
          <defs><linearGradient id="igr" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stopColor="#FEDA75" /><stop offset="0.3" stopColor="#FA7E1E" /><stop offset="0.6" stopColor="#D62976" /><stop offset="1" stopColor="#962FBF" /></linearGradient></defs>
          <circle cx={R + 46} cy={R + 46} r={R + 28} fill="#fff" stroke="url(#igr)" strokeWidth={28} />
        </svg>
        <div style={{position: 'absolute', left: 46, top: 46, width: 2 * R, height: 2 * R, borderRadius: '50%', overflow: 'hidden'}}>
          <Img src={staticFile('img/arte-marca.jpg')} style={{position: 'absolute', width: 900, left: -120, top: -152, maxWidth: 'none'}} />
        </div>
      </div>
      {f >= W('instagram') - 3 && (
        <div style={{position: 'absolute', left: 90, top: 1300, width: 900, height: 170, borderRadius: 85, background: 'linear-gradient(100deg,#FA7E1E,#D62976 48%,#962FBF)', boxShadow: '0 20px 34px rgba(120,10,60,0.35)', transform: `scale(${lerp(0.3, 1, ig)})`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 28}}>
          <svg width={92} height={92} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={2.2}><rect x="2.500" y="2.500" width="19" height="19" rx="5.500" /><circle cx="12" cy="12" r="4.500" /><circle cx="17.300" cy="6.700" r="1.100" fill="#fff" stroke="none" /></svg>
          <Txt size={76} weight={800} italic={false}>{INSTA}</Txt>
        </div>
      )}
      {f >= abre && (
        <AbsoluteFill style={{clipPath: p < 1 ? `circle(${lerp(R, 1450, p)}px at 540px 900px)` : undefined, opacity: tw(f, abre, abre + 4, 0, 1)}}>
          <Encarte f={f} cor="vermelho" y={900} />
          <Treme y={tremor(f, W('nenhuma') + 1, 14) + tremor(f, W('oferta') + 1, 24)}>
            {([['listerine', 120, 1330, 440, -12], ['nivea-milk', 970, 1310, 460, 12], ['protetor-solar', 935, 330, 330, 16], ['perfume-azul', 150, 350, 300, -12]] as const).map(([src, x, y, h, r], i) => (
              <Voa key={src} f={f} at={abre + 7 + i * 2} src={src} x={x} y={y} h={h} rot={r} oy={900} />
            ))}
            <Bate f={f} at={W('nao') - 2} oy={460} de={1.6}><Grito y={510} size={136} esticaY={1.2}>NÃO</Grito></Bate>
            <Bate f={f} at={W('perca') - 2} oy={620} de={1.6}><Grito y={690} size={156} esticaY={1.2}>PERCA</Grito></Bate>
            <Faixa f={f} at={W('nenhuma') - 4} y={840} h={200} rot={-4} lado={-1} cor="ciano"><Txt size={148} color={C.redMid}>NENHUMA</Txt></Faixa>
            <Bate f={f} at={W('oferta') - 2} oy={1110} gira={5}><Grito y={1210} size={222} esticaY={1.5} rot={-4} cor="ouro">OFERTA!</Grito></Bate>
            <Confete f={f} at={W('oferta')} y={1110} n={50} />
          </Treme>
        </AbsoluteFill>
      )}
    </Entrada>
  );
};

/** 7. Vem para a Total Drogarias você também! As compras pulam para dentro da sacola. */
export const S7: Cena = ({f}) => {
  const sac = pop(f, CUT.s7 + 4, {damping: 13, stiffness: 170, mass: 0.9});
  const itens = [['oleo-johnsons', -80, 300], ['shampoo-clear', 1160, 360], ['nivea-facial', -100, 230], ['listerine', 1180, 330]] as const;
  let am = 0;
  itens.forEach((_, i) => { const q = W('total2') + i * 11 + 9; if (f >= q) am += 0.05 * Math.exp(-(f - q) / 5) * Math.cos((f - q) * 0.6); });
  return (
    <Entrada f={f} at={CUT.s7} tipo="cima" cor={C.red}>
      <Encarte f={f} cor="amarelo" y={1050} />
      <Treme y={tremor(f, W('tambem') + 2, 18)}>
        <Bate f={f} at={W('vem') - 2} oy={330} de={1.5}><Txt size={142} color={C.redMid} style={{position: 'absolute', left: 0, width: 1080, textAlign: 'center', top: 262}}>VEM PARA A</Txt></Bate>
        <Faixa f={f} at={W('total2') - 6} y={570} h={230} rot={-3} lado={-1}>
          <Img src={staticFile('img/wordmark.svg')} style={{width: 850}} />
        </Faixa>
        <Chao cor="150,60,0" y={1400} />
        {itens.map(([src, x0, h], i) => {
          const a = W('total2') - 9 + i * 11;
          const t = (f - a) / 19;
          if (t < 0 || t > 1) return null;
          return <Img key={src} src={staticFile(`real/${src}.png`)} style={{position: 'absolute', height: h, maxWidth: 'none', left: lerp(x0, 540 + (i - 1.5) * 34, t), top: lerp(1150, 960, t) - Math.sin(Math.PI * Math.min(1, t * 1.05)) * 300, transform: `translate(-50%,-50%) rotate(${(i % 2 ? -1 : 1) * t * 300}deg) scale(${lerp(1, 0.62, t)})`}} />;
        })}
        <Img src={staticFile('real/sacola-total.png')} style={{position: 'absolute', left: 540 - 262, top: 1570 - 862, width: 524, transformOrigin: '50% 100%', transform: `translateY(${(1 - sac) * 1200}px) rotate(${Math.sin(f * 0.1) * 1.4}deg) scale(${1 + am}, ${1 - am})`, filter: 'contrast(1.05) saturate(1.08)'}} />
        <Faixa f={f} at={W('voce') - 5} y={1420} h={230} rot={-5} lado={1} cor="ciano">
          <Txt size={122} color={C.redMid} style={{transform: 'scaleY(1.2)'}}>VOCÊ TAMBÉM!</Txt>
        </Faixa>
      </Treme>
    </Entrada>
  );
};

/** 8. VEM! */
export const S8: Cena = ({f}) => {
  const a = CUT.s8;
  const p = pop(f, a, {damping: 21, stiffness: 280, mass: 0.7});
  return (
    <AbsoluteFill>
      <Encarte f={f} cor="vermelho" y={900} vel={0.8} />
      <Treme y={tremor(f, a + 3, 30)}>
        <Estouro y={900} rx={690} ry={760} escala={lerp(0.5, 1, p) + (f - a) * 0.003} rot={f * 0.4} />
        <div style={{position: 'absolute', inset: 0, transformOrigin: '540px 900px', transform: `scale(${lerp(2.4, 1, p) + (f - a) * 0.0018}) rotate(${lerp(10, -5, p)}deg)`}}>
          <Grito y={1090} size={338} esticaY={1.6} contorno={C.redMid}>VEM!</Grito>
        </div>
        <Confete f={f} at={a + 2} y={900} n={70} forca={1.4} />
      </Treme>
    </AbsoluteFill>
  );
};

/** 9. Assinatura: marca, campanha, data e Instagram, como na arte enviada. */
export const S9: Cena = ({f}) => {
  const a = CUT.s9;
  const e = pop(f, a + 6, {damping: 13, stiffness: 190, mass: 0.8});
  const fim = tw(f, a + 30, DURATION, 0, 0.02, EASE.soft);
  return (
    <Entrada f={f} at={a} tipo="iris" cor={C.white} y={900}>
      <Encarte f={f} cor="vermelho" y={860} />
      <AbsoluteFill style={{transform: `scale(${1 + fim}) translateY(${tremor(f, a + 20, 14)}px)`, transformOrigin: '540px 860px'}}>
        <div style={{position: 'absolute', left: 190, top: 236}}><Logo width={700} capsulas={pop(f, a + 5)} palavra={prog(f, a + 8, a + 26, EASE.soft)} /></div>
        <Estouro y={860} rx={530} ry={330} escala={Math.max(0, e) * (1 + Math.sin(f * 0.09) * 0.008)} rot={Math.sin(f * 0.03) * 2} />
        <Bate f={f} at={a + 9} oy={740} de={1.5}><Txt size={78} color={C.redMid} style={{position: 'absolute', left: 0, width: 1080, textAlign: 'center', top: 672}}>OFERTAS DE</Txt></Bate>
        <Bate f={f} at={a + 13} oy={870} de={1.6}><Grito y={930} size={146} esticaY={1.3} contorno={C.redMid}>FECHA MÊS</Grito></Bate>
        <Bate f={f} at={a + 18} oy={1200} de={1.9}><Grito y={1330} size={264} esticaY={1.05} cor={C.white}>28/12</Grito></Bate>
        <Bate f={f} at={a + 26} oy={1440} de={1.4}>
          <div style={{position: 'absolute', left: 0, right: 0, top: 1398, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 20}}>
            <svg width={68} height={68} viewBox="0 0 24 24" fill="none" stroke={C.cyanHi} strokeWidth={2.2}><rect x="2.500" y="2.500" width="19" height="19" rx="5.500" /><circle cx="12" cy="12" r="4.500" /><circle cx="17.300" cy="6.700" r="1.100" fill={C.cyanHi} stroke="none" /></svg>
            <div style={{fontFamily: HEAVY, fontWeight: 800, fontSize: 62, color: C.white, letterSpacing: '-0.02em'}}>{INSTA}</div>
          </div>
        </Bate>
        <Confete f={f} at={a + 18} y={1000} n={50} />
      </AbsoluteFill>
    </Entrada>
  );
};
