import React from 'react';
import {AbsoluteFill, Img, random, staticFile, useCurrentFrame} from 'remotion';
import {EASE, clamp01, lerp, prog} from '../lib/motion';
import {poseEm} from './heroi';
import {ATO, BEN, MERGULHO, q} from './tempo';

/** Visibilidade com entrada/saída. */
const jan = (f: number, a: number, b: number, ent = 14, sai = 12) => prog(f, a, a + ent) * (1 - prog(f, b, b + sai, EASE.in));
/** Centro do frasco no quadro. */
const centro = (f: number) => {
  const p = poseEm(f);
  return {x: p.x, y: p.base - p.h * 0.5, h: p.h};
};

/* ================================================================== ATO DOR */

/** DORES QUE NÃO PASSAM — ondas de dor saindo do frasco, em compasso. */
export const Pulso: React.FC = () => {
  const f = useCurrentFrame();
  const a = q('dores');
  const b = q('isso') - 6;
  const v = jan(f, a, b, 6, 14);
  if (v <= 0) return null;
  const c = centro(f);
  const aneis = [];
  for (let k = 0; k < 8; k++) {
    const t0 = a + k * 22;
    const t = (f - t0) / 54;
    if (t < 0 || t > 1) continue;
    const r = lerp(90, 760, EASE.out(t));
    aneis.push(<circle key={k} cx={c.x} cy={c.y} r={r} fill="none" stroke={k % 2 ? '#F47A10' : '#D9572E'} strokeWidth={lerp(14, 1, t)} opacity={(1 - t) * 0.75} />);
  }
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: v, mixBlendMode: 'screen'}}>
      {aneis}
    </svg>
  );
};

/** INFLAMAÇÃO SILENCIOSA — brasa atrás do frasco, batendo como coração; fagulhas subindo. */
export const Brasa: React.FC<{a: number; b: number; apaga?: number}> = ({a, b, apaga}) => {
  const f = useCurrentFrame();
  let v = jan(f, a, b, 18, 16);
  if (apaga) v *= 1 - prog(f, apaga, apaga + 18, EASE.out);
  if (v <= 0) return null;
  const c = centro(f);
  const t = ((f - a) % 50) / 50;
  const bat = Math.exp(-((t - 0.05) ** 2) / 0.003) + 0.6 * Math.exp(-((t - 0.24) ** 2) / 0.003);
  const s = 0.85 + bat * 0.25;
  return (
    <AbsoluteFill style={{opacity: v}}>
      <div style={{position: 'absolute', left: c.x - 560 * s, top: c.y - 620 * s, width: 1120 * s, height: 1240 * s, borderRadius: '50%', background: `radial-gradient(closest-side, rgba(244,122,16,${0.55 + bat * 0.3}) 0%, rgba(217,87,46,0.35) 40%, rgba(120,20,0,0) 100%)`, mixBlendMode: 'screen'}} />
      {new Array(34).fill(0).map((_, i) => {
        const r = random(`br${i}`);
        const vel = 1.2 + random(`brv${i}`) * 2.4;
        const ida = ((f - a) * vel + r * 1400) % 1400;
        const x = c.x + (random(`brx${i}`) - 0.5) * 620 + Math.sin((f + i * 20) / 18) * 16;
        const y = c.y + 520 - ida;
        const sz = 3 + random(`brs${i}`) * 7;
        return <div key={i} style={{position: 'absolute', left: x, top: y, width: sz, height: sz, borderRadius: '50%', background: '#FFB25A', boxShadow: '0 0 12px 4px rgba(244,122,16,0.7)', opacity: clamp01(1 - ida / 1100) * 0.9}} />;
      })}
    </AbsoluteFill>
  );
};

/** ACÚMULO DE TOXINAS — partículas turvas giram e se acumulam em volta do frasco; na revelação, implodem na tampa. */
export const Toxinas: React.FC = () => {
  const f = useCurrentFrame();
  const a = q('acumulo') - 6;
  const imp = ATO.luz - 14;
  if (f < a || f > ATO.luz + 2) return null;
  const c = centro(f);
  const tampa = {x: c.x, y: c.y - c.h * 0.46};
  const acum = prog(f, a, imp, EASE.soft);
  const pi = prog(f, imp, ATO.luz, EASE.in);
  return (
    <AbsoluteFill>
      {new Array(110).fill(0).map((_, i) => {
        const r0 = 250 + random(`tx${i}`) * 520;
        const z = random(`tz${i}`);
        const ent = clamp01((f - a - random(`te${i}`) * 50) / 20);
        const ang = random(`ta${i}`) * Math.PI * 2 + (f - a) * (0.012 + z * 0.02) * (i % 2 ? 1 : -1);
        const r = r0 * (1 - acum * 0.5);
        let x = c.x + Math.cos(ang) * r;
        let y = c.y + Math.sin(ang) * r * 1.25;
        x = lerp(x, tampa.x, pi);
        y = lerp(y, tampa.y, pi);
        const sz = (4 + z * 16) * (1 - pi * 0.7);
        const cor = i % 3 === 0 ? '150,160,80' : i % 3 === 1 ? '110,125,95' : '190,175,110';
        return (
          <div key={i} style={{position: 'absolute', left: x - sz / 2, top: y - sz / 2, width: sz, height: sz, borderRadius: '50%', background: `rgba(${cor},${0.35 + z * 0.5})`, filter: z < 0.3 || z > 0.85 ? `blur(${z > 0.85 ? 4 : 2}px)` : undefined, opacity: ent, boxShadow: pi > 0.2 ? `0 0 ${10 + pi * 20}px rgba(255,224,102,${pi})` : undefined}} />
        );
      })}
      {/* núcleo de luz na tampa no instante da implosão */}
      {pi > 0 && <div style={{position: 'absolute', left: tampa.x - 200 * pi, top: tampa.y - 200 * pi, width: 400 * pi, height: 400 * pi, borderRadius: '50%', background: 'radial-gradient(closest-side, rgba(255,246,220,1), rgba(255,224,102,0.6) 40%, rgba(255,224,102,0) 100%)'}} />}
    </AbsoluteFill>
  );
};

/* ================================================================== ATO LUZ — revelação e benefícios */

/** Anel de estúdio atrás do frasco: aparece na revelação e acompanha os benefícios (cada batida o transforma). */
export const Anel: React.FC = () => {
  const f = useCurrentFrame();
  const a = ATO.luz + 8;
  const b = MERGULHO.a;
  const v = jan(f, a, b, 24, 14);
  if (v <= 0) return null;
  const c = centro(f);
  const R = 430;
  const desenha = prog(f, a, a + 40, EASE.out);
  const circ = 2 * Math.PI * R;
  // FÍGADO: arco de progresso + marcas girando (HUD)
  const hud = jan(f, BEN[1], BEN[2] - 6, 10, 10);
  const prog_ = prog(f, q('figado'), q('figado') + 50, EASE.inOut);
  const ticks = [];
  if (hud > 0) {
    for (let k = 0; k < 72; k++) {
      const ang = (k / 72) * Math.PI * 2 + f * 0.01;
      const l = k % 6 === 0 ? 26 : 12;
      ticks.push(<line key={k} x1={c.x + Math.cos(ang) * (R + 30)} y1={c.y + Math.sin(ang) * (R + 30)} x2={c.x + Math.cos(ang) * (R + 30 + l)} y2={c.y + Math.sin(ang) * (R + 30 + l)} stroke="#FFE066" strokeWidth={k % 6 === 0 ? 3 : 1.5} opacity={0.7} />);
    }
  }
  // PRÓSTATA: dois arcos fecham em volta (cuidado / proteção)
  const esc = jan(f, BEN[4], b, 10, 10);
  const fecha = prog(f, q('prostata') - 10, q('prostata') + 10, EASE.out);
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: v}}>
      <defs>
        <radialGradient id="anelLuz">
          <stop offset="0" stopColor="#FFE066" stopOpacity={0.4} />
          <stop offset="1" stopColor="#FFE066" stopOpacity={0} />
        </radialGradient>
      </defs>
      <circle cx={c.x} cy={c.y} r={R + 140} fill="url(#anelLuz)" opacity={0.5} />
      <circle cx={c.x} cy={c.y} r={R} fill="none" stroke="#FFD23F" strokeWidth={3} strokeDasharray={`${circ * desenha} ${circ}`} transform={`rotate(-90 ${c.x} ${c.y})`} />
      <circle cx={c.x} cy={c.y} r={R - 22} fill="none" stroke="#FFD23F" strokeWidth={1.2} strokeDasharray="2 12" opacity={0.6 * desenha} transform={`rotate(${f * 0.2} ${c.x} ${c.y})`} />
      {hud > 0 && (
        <g opacity={hud}>
          {ticks}
          <circle cx={c.x} cy={c.y} r={R + 8} fill="none" stroke="#F47A10" strokeWidth={10} strokeLinecap="round" strokeDasharray={`${(circ + 50) * prog_} ${circ * 2}`} transform={`rotate(-90 ${c.x} ${c.y})`} />
        </g>
      )}
      {esc > 0 &&
        [0, 1].map((k) => {
          const ini = k === 0 ? 200 : 20;
          const rot = lerp(k === 0 ? -140 : 140, 0, fecha);
          const rr = lerp(R + 260, R + 40, fecha);
          const a0 = ((ini - 75) * Math.PI) / 180;
          const a1 = ((ini + 75) * Math.PI) / 180;
          const p0 = {x: c.x + Math.cos(a0) * rr, y: c.y + Math.sin(a0) * rr};
          const p1 = {x: c.x + Math.cos(a1) * rr, y: c.y + Math.sin(a1) * rr};
          return (
            <g key={k} opacity={esc * clamp01(fecha * 1.5)} transform={`rotate(${rot} ${c.x} ${c.y})`}>
              <path d={`M ${p0.x} ${p0.y} A ${rr} ${rr} 0 0 1 ${p1.x} ${p1.y}`} fill="none" stroke="#F47A10" strokeWidth={12} strokeLinecap="round" />
              <circle cx={p0.x} cy={p0.y} r={10} fill="#FFFFFF" />
              <circle cx={p1.x} cy={p1.y} r={10} fill="#FFFFFF" />
            </g>
          );
        })}
    </svg>
  );
};

/** LIMPEZA DO SANGUE — correntes de luz fluindo atrás do frasco (circulação limpa). */
export const Fluxo: React.FC = () => {
  const f = useCurrentFrame();
  const a = q('limpeza') - 4;
  const b = BEN[1] - 6;
  const v = jan(f, a, b, 6, 10);
  if (v <= 0) return null;
  const c = centro(f);
  const desenha = prog(f, a, a + 30, EASE.out);
  const linhas = [-260, -170, -80, 10, 100, 190, 280].map((dy, i) => {
    const amp = 120 + (i % 3) * 40;
    const y0 = c.y + dy;
    const ph = i * 0.9;
    const d = `M -100 ${y0 + Math.sin(ph) * amp} C 250 ${y0 - amp}, 380 ${y0 + amp}, 540 ${y0} S 900 ${y0 - amp * 0.8}, 1180 ${y0 + Math.cos(ph) * amp * 0.6}`;
    return (
      <path key={i} d={d} fill="none" stroke={i % 2 ? '#FFE066' : '#FFFFFF'} strokeWidth={i % 3 === 0 ? 5 : 2.5} strokeLinecap="round" strokeDasharray="70 34" strokeDashoffset={-(f - a) * (5 + i)} opacity={0.35 + (i % 3) * 0.15} pathLength={undefined} />
    );
  });
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: v, clipPath: `inset(0 ${(1 - desenha) * 100}% 0 0)`}}>
      {linhas}
    </svg>
  );
};

/** REGULA O INTESTINO — linha agitada que se acalma numa onda regular. */
export const Onda: React.FC = () => {
  const f = useCurrentFrame();
  const a = BEN[2];
  const b = BEN[3] - 6;
  const v = jan(f, a, b, 8, 10);
  if (v <= 0) return null;
  const c = centro(f);
  const calma = prog(f, q('intestino'), q('intestino') + 40, EASE.inOut);
  const caminho = (dy: number, fase: number) => {
    let d = '';
    for (let x = -20; x <= 1100; x += 12) {
      const t = x / 1080;
      const caos = Math.sin(x * 0.051 + f * 0.31 + fase) * 60 + Math.sin(x * 0.13 - f * 0.47) * 38 + Math.sin(x * 0.021 + f * 0.11 + fase * 2) * 70;
      const ordem = Math.sin(t * Math.PI * 4 - f * 0.09 + fase) * 70;
      const y = c.y + dy + lerp(caos, ordem, calma);
      d += `${x === -20 ? 'M' : 'L'} ${x} ${y.toFixed(1)} `;
    }
    return d;
  };
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: v}}>
      <path d={caminho(-110, 0)} fill="none" stroke="#FFE066" strokeWidth={3} opacity={0.55} />
      <path d={caminho(0, 1.1)} fill="none" stroke="#F47A10" strokeWidth={8} strokeLinecap="round" />
      <path d={caminho(110, 2.2)} fill="none" stroke="#FFE066" strokeWidth={3} opacity={0.55} />
    </svg>
  );
};

/** COMBATE PROCESSOS INFLAMATÓRIOS — a brasa volta e uma onda de choque a apaga. */
export const Choque: React.FC = () => {
  const f = useCurrentFrame();
  const t0 = q('inflamatorios') + 6;
  if (f < t0 || f > t0 + 60) return null;
  const c = centro(f);
  const t = prog(f, t0, t0 + 50, EASE.out);
  const r = lerp(60, 1300, t);
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      <circle cx={c.x} cy={c.y} r={r} fill="none" stroke="#FFFFFF" strokeWidth={lerp(60, 2, t)} opacity={(1 - t) * 0.9} />
      <circle cx={c.x} cy={c.y} r={r * 0.82} fill="none" stroke="#19C46A" strokeWidth={lerp(30, 1, t)} opacity={(1 - t) * 0.8} />
    </svg>
  );
};

/* ================================================================== INGREDIENTES */

type Ingr = {src: string; e: number; w: number; lado: 1 | -1; base: number};
const INGR: Ingr[] = [
  {src: 'ingred/graviola.png', e: q('graviola'), w: 470, lado: -1, base: 0.2},
  {src: 'ingred/hibisco.png', e: q('hibisco'), w: 430, lado: 1, base: 2.3},
  {src: 'ingred/chicoria.png', e: q('chicoria'), w: 420, lado: -1, base: 4.2},
];
const FIM_ING = q('essa');
const SUGA = {a: q('essa') + 6, b: q('poderosa') + 4};
const SOME = q('ajuda') + 10;

/** Posição de órbita 3D (elipse em volta do frasco); z>0 = na frente. */
const orbita = (f: number, base: number, R = 400) => {
  const c = centro(f);
  const ang = base + f * 0.012;
  return {x: c.x + Math.cos(ang) * R, y: c.y + 40 + Math.sin(ang) * 110, z: Math.sin(ang)};
};

/** Ingredientes reais (fotos recortadas) voando em volta do frasco. camada: atrás ou na frente do frasco. */
export const Ingredientes: React.FC<{camada: 'tras' | 'frente'}> = ({camada}) => {
  const f = useCurrentFrame();
  if (f < q('graviola') - 2 || f > SOME) return null;
  const c = centro(f);
  const suga = prog(f, SUGA.a, SUGA.b, EASE.in);
  const itens: React.ReactNode[] = [];
  INGR.forEach((it, i) => {
    if (f < it.e - 2) return;
    const prox = i < INGR.length - 1 ? INGR[i + 1].e : q('cranberry');
    // 1) entra voando grande (na frente, com blur) e para ao lado do frasco
    const voa = prog(f, it.e - 2, it.e + 16, EASE.snap);
    const heroX = c.x + it.lado * 300;
    const heroY = c.y - 40;
    let x = lerp(c.x + it.lado * 1100, heroX, voa);
    let y = lerp(c.y + 500, heroY, voa);
    let w = lerp(it.w * 1.7, it.w, voa);
    let rot = lerp(it.lado * 40, it.lado * -6, voa) + Math.sin(f / 30 + i) * 4;
    let z = 1;
    let blur = (1 - voa) * 16;
    // 2) vai para a órbita quando o próximo chega
    const vai = prog(f, prox - 4, prox + 22, EASE.inOut);
    if (vai > 0) {
      const o = orbita(f, it.base);
      x = lerp(x, o.x, vai);
      y = lerp(y, o.y, vai);
      w = lerp(w, it.w * (0.42 + (o.z + 1) * 0.1), vai);
      z = lerp(1, o.z, vai);
      blur = lerp(blur, o.z < -0.4 ? 3 : 0, vai);
    }
    // 3) PODEROSA: espiral para dentro do frasco
    if (suga > 0) {
      const ang = suga * 5 + i * 2;
      x = lerp(x, c.x, suga) + Math.cos(ang) * 80 * (1 - suga);
      y = lerp(y, c.y - 120, suga) + Math.sin(ang) * 40 * (1 - suga);
      w *= 1 - suga * 0.92;
      rot += suga * 260;
    }
    const naFrente = z >= 0;
    if ((camada === 'frente') !== naFrente) return;
    const sombra = `drop-shadow(0 ${w * 0.08}px ${w * 0.08}px rgba(0,0,0,0.45))`;
    itens.push(
      <div key={`i${i}`} style={{position: 'absolute', left: x - w / 2, top: y - w / 2, width: w, height: w, transform: `rotate(${rot}deg)`, filter: `${blur > 0.3 ? `blur(${blur}px) ` : ''}${sombra} brightness(${0.85 + (z + 1) * 0.08})`, opacity: 1 - prog(f, SUGA.b - 6, SUGA.b)}}>
        <Img src={staticFile(it.src)} style={{width: '100%', height: '100%', objectFit: 'contain'}} />
      </div>,
    );
  });
  // CRANBERRY: explosão de frutas soltas a partir de trás do frasco, depois flutuam
  const cb = q('cranberry');
  if (f >= cb - 2) {
    for (let k = 0; k < 14; k++) {
      const ang = (k / 14) * Math.PI * 2 + random(`cba${k}`) * 0.4;
      const dist = 300 + random(`cbd${k}`) * 260;
      const t = prog(f, cb - 2 + (k % 4), cb + 22 + (k % 4), EASE.snap);
      const flut = Math.sin(f / 26 + k) * 14;
      let x = c.x + Math.cos(ang) * dist * t;
      let y = c.y + Math.sin(ang) * dist * 1.25 * t + flut;
      const zz = k % 2 ? 1 : -1;
      let w = (110 + random(`cbw${k}`) * 70) * lerp(0.3, 1, t) * (zz > 0 ? 1.15 : 0.85);
      let rot = t * 200 * (k % 2 ? 1 : -1) + f * 0.6;
      if (suga > 0) {
        x = lerp(x, c.x, suga);
        y = lerp(y, c.y - 120, suga);
        w *= 1 - suga * 0.9;
        rot += suga * 300;
      }
      if ((camada === 'frente') !== zz > 0) continue;
      itens.push(
        <div key={`c${k}`} style={{position: 'absolute', left: x - w / 2, top: y - w / 2, width: w, height: w, transform: `rotate(${rot}deg)`, filter: `drop-shadow(0 8px 10px rgba(0,0,0,0.45))${zz < 0 ? ' blur(1.5px)' : ''}`, opacity: 1 - prog(f, SUGA.b - 6, SUGA.b)}}>
          <Img src={staticFile(`ingred/cran${String(k).padStart(2, '0')}.png`)} style={{width: '100%', height: '100%', objectFit: 'contain'}} />
        </div>,
      );
    }
  }
  if (f > FIM_ING + 400) return null;
  return <AbsoluteFill>{itens}</AbsoluteFill>;
};

/** PODEROSA — explosão dourada quando os ingredientes entram no frasco. */
export const Explosao: React.FC<{t0: number; cor?: string}> = ({t0, cor = '#FFE066'}) => {
  const f = useCurrentFrame();
  if (f < t0 || f > t0 + 50) return null;
  const c = centro(f);
  const t = prog(f, t0, t0 + 44, EASE.out);
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, mixBlendMode: 'screen'}}>
      <circle cx={c.x} cy={c.y} r={lerp(80, 900, t)} fill="none" stroke={cor} strokeWidth={lerp(40, 1, t)} opacity={1 - t} />
      {new Array(24).fill(0).map((_, k) => {
        const ang = (k / 24) * Math.PI * 2;
        const r0 = lerp(100, 700, t);
        const r1 = r0 + lerp(120, 20, t);
        return <line key={k} x1={c.x + Math.cos(ang) * r0} y1={c.y + Math.sin(ang) * r0} x2={c.x + Math.cos(ang) * r1} y2={c.y + Math.sin(ang) * r1} stroke={cor} strokeWidth={4} strokeLinecap="round" opacity={1 - t} />;
      })}
    </svg>
  );
};

/* ================================================================== ATO CREME */

/** MAIS DISPOSIÇÃO — faíscas subindo (energia), laranja e verde. */
export const Sobe: React.FC = () => {
  const f = useCurrentFrame();
  const a = q('mais');
  const b = q('menos') - 4;
  const v = jan(f, a, b, 8, 12);
  if (v <= 0) return null;
  const c = centro(f);
  return (
    <AbsoluteFill style={{opacity: v}}>
      {new Array(26).fill(0).map((_, i) => {
        const vel = 9 + random(`sb${i}`) * 12;
        const ida = ((f - a) * vel + random(`sby${i}`) * 1600) % 1700;
        const x = c.x + (random(`sbx${i}`) - 0.5) * 900;
        const y = 1500 - ida;
        const l = 40 + random(`sbl${i}`) * 90;
        return <div key={i} style={{position: 'absolute', left: x, top: y, width: 6, height: l, borderRadius: 3, background: i % 3 ? '#F47A10' : '#19C46A', opacity: 0.75, filter: 'blur(0.6px)'}} />;
      })}
    </AbsoluteFill>
  );
};

/** "de verdade!" — sublinhado laranja desenhado à mão (pincel). */
export const Sublinha: React.FC<{y: number; larg: number}> = ({y, larg}) => {
  const f = useCurrentFrame();
  const a = q('verdade') + 8;
  const b = q('voce') - 6;
  const v = 1 - prog(f, b, b + 10, EASE.in);
  if (f < a || v <= 0) return null;
  const p = prog(f, a, a + 18, EASE.inOut);
  const x0 = 540 - larg / 2;
  const d = `M ${x0} ${y} C ${x0 + larg * 0.3} ${y + 14}, ${x0 + larg * 0.7} ${y - 6}, ${x0 + larg} ${y + 4}`;
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: v}}>
      <path d={d} fill="none" stroke="#F47A10" strokeWidth={14} strokeLinecap="round" pathLength={1} strokeDasharray={`${p} 1`} />
    </svg>
  );
};

/** Ícone + / − da pílula (o + vira − : morph). */
export const MaisMenos: React.FC<{a: number; vira?: number; size: number}> = ({a, vira, size}) => {
  const f = useCurrentFrame();
  const v = vira === undefined ? 1 : 1 - prog(f, vira, vira + 10, EASE.inOut);
  const gira = 0;
  const s = size * 0.62;
  return (
    <svg width={size} height={size * 1.62} style={{position: 'absolute', left: 0, top: 0}}>
      <g transform={`translate(${size * 0.4} ${size * 0.81}) rotate(${gira + (f < a + 10 ? (1 - prog(f, a, a + 10)) * -90 : 0)})`}>
        <rect x={-s / 2} y={-s * 0.1} width={s} height={s * 0.2} rx={s * 0.08} fill="#FFFFFF" />
        <rect x={-s * 0.1} y={(-s / 2) * v} width={s * 0.2} height={s * v} rx={s * 0.08} fill="#FFFFFF" />
      </g>
    </svg>
  );
};

