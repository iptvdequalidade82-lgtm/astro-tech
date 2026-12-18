import React from 'react';
import {AbsoluteFill, Img, random, staticFile, useCurrentFrame} from 'remotion';
import {AR, ARVORE, arOf, C, DEST_INI, DEST_LEN, DESTAQUES, ESTEIRA, ESTEIRA_T, KIT, s} from './config';
import {EASE, pop, prog, settle, tw} from './lib/motion';

const FONT: React.CSSProperties = {fontFamily: 'Montserrat', fontWeight: 900, fontStyle: 'italic'};
const img = (id: string) => staticFile(`prod/${id}.jpg`);
const LOGO = staticFile('logo.png');

/* ───────────────────────── Caixa 3D (foto real na frente) ───────────────────────── */
const Box3D: React.FC<{id: string; h: number; ry?: number; rx?: number; sweep?: number}> = ({id, h, ry = -18, rx = -4, sweep = -1}) => {
  const w = h * AR[id];
  const d = Math.min(w, h) * 0.32;
  const src = img(id);
  const face: React.CSSProperties = {position: 'absolute', overflow: 'hidden', backfaceVisibility: 'hidden'};
  const fill: React.CSSProperties = {width: '100%', height: '100%', objectFit: 'cover', display: 'block'};
  const sp = sweep * 140 - 20;
  return (
    <div style={{width: w, height: h, position: 'relative', transformStyle: 'preserve-3d', transform: `rotateX(${rx}deg) rotateY(${ry}deg)`}}>
      {/* lateral direita */}
      <div style={{...face, top: 0, left: (w - d) / 2, width: d, height: h, transform: `rotateY(90deg) translateZ(${w / 2}px)`}}>
        <Img src={src} style={{...fill, objectPosition: 'right center', transform: 'scaleX(-1)'}} />
        <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(90deg, rgba(0,0,0,.28), rgba(0,0,0,.62))'}} />
      </div>
      {/* lateral esquerda */}
      <div style={{...face, top: 0, left: (w - d) / 2, width: d, height: h, transform: `rotateY(-90deg) translateZ(${w / 2}px)`}}>
        <Img src={src} style={{...fill, objectPosition: 'left center', transform: 'scaleX(-1)'}} />
        <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(90deg, rgba(0,0,0,.6), rgba(0,0,0,.3))'}} />
      </div>
      {/* topo */}
      <div style={{...face, left: 0, top: (h - d) / 2, width: w, height: d, transform: `rotateX(90deg) translateZ(${h / 2}px)`}}>
        <Img src={src} style={{...fill, objectPosition: 'center top'}} />
        <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(255,255,255,.22), rgba(0,0,0,.12))'}} />
      </div>
      {/* frente */}
      <div style={{...face, inset: 0, transform: `translateZ(${d / 2}px)`, borderRadius: 3}}>
        <Img src={src} style={fill} />
        <div style={{position: 'absolute', inset: 0, background: `linear-gradient(115deg, rgba(255,255,255,0) ${sp}%, rgba(255,255,255,.42) ${sp + 12}%, rgba(255,255,255,0) ${sp + 24}%)`}} />
        <div style={{position: 'absolute', inset: 0, boxShadow: 'inset 0 0 0 2px rgba(255,255,255,.16), inset -18px 0 40px rgba(0,0,0,.16), inset 0 -30px 50px rgba(0,0,0,.14)'}} />
      </div>
    </div>
  );
};

/** Caixa posicionada pela base (x centro, y base), com sombra no chão. */
const Produto: React.FC<{id: string; h: number; x: number; y: number; ry?: number; rz?: number; sweep?: number; op?: number; sombra?: number}> = ({id, h, x, y, ry, rz = 0, sweep, op = 1, sombra = 1}) => {
  const w = h * AR[id];
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: y - h, width: w, height: h, opacity: op}}>
      <div style={{position: 'absolute', left: -w * 0.25, width: w * 1.5, top: h - h * 0.05, height: h * 0.12, background: 'radial-gradient(ellipse at center, rgba(0,0,0,.55), rgba(0,0,0,0) 70%)', opacity: sombra}} />
      <div style={{position: 'absolute', inset: 0, perspective: 1600, transform: `rotate(${rz}deg)`, transformOrigin: '50% 100%'}}>
        <Box3D id={id} h={h} ry={ry} sweep={sweep} />
      </div>
    </div>
  );
};

/* Packshot oficial (caixa + frasco) recortado, com sombra, reflexo e brilho que passa. */
const Kit: React.FC<{id: string; h: number; x: number; y: number; ry?: number; rz?: number; sweep?: number; op?: number; sc?: number; reflexo?: number; sombra?: number}> = ({id, h, x, y, ry = 0, rz = 0, sweep = -1, op = 1, sc = 1, reflexo = 0, sombra = 1}) => {
  const w = h * KIT[id];
  const src = staticFile(`kit/${id}.png`);
  const sp = sweep * 140 - 20;
  const msk: React.CSSProperties = {maskImage: `url(${src})`, WebkitMaskImage: `url(${src})`, maskSize: '100% 100%', WebkitMaskSize: '100% 100%'};
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: y - h, width: w, height: h, opacity: op, transform: `scale(${sc}) rotate(${rz}deg)`, transformOrigin: '50% 100%'}}>
      <div style={{position: 'absolute', left: -w * 0.12, width: w * 1.24, top: h - h * 0.06, height: h * 0.12, background: 'radial-gradient(ellipse at center, rgba(0,0,0,.55), rgba(0,0,0,0) 70%)', opacity: sombra}} />
      {reflexo > 0 ? (
        <div style={{position: 'absolute', left: 0, top: h, width: w, height: h * 0.3, overflow: 'hidden', opacity: reflexo,
          maskImage: 'linear-gradient(180deg, rgba(0,0,0,1), rgba(0,0,0,0))', WebkitMaskImage: 'linear-gradient(180deg, rgba(0,0,0,1), rgba(0,0,0,0))'}}>
          <Img src={src} style={{position: 'absolute', left: 0, top: 0, width: w, height: h, transform: `perspective(1600px) rotateY(${ry}deg) scaleY(-1)`}} />
        </div>
      ) : null}
      <div style={{position: 'absolute', inset: 0, transform: `perspective(1600px) rotateY(${ry}deg)`}}>
        <Img src={src} style={{width: '100%', height: '100%', display: 'block', filter: 'drop-shadow(0 10px 18px rgba(40,0,4,.35))'}} />
        <div style={{position: 'absolute', inset: 0, ...msk, background: `linear-gradient(115deg, rgba(255,255,255,0) ${sp}%, rgba(255,255,255,.5) ${sp + 10}%, rgba(255,255,255,0) ${sp + 20}%)`}} />
      </div>
    </div>
  );
};

/** Usa o packshot oficial quando existe; senão a caixa 3D da foto do cliente. */
const Item: React.FC<{id: string; h: number; x: number; y: number; ry?: number; rz?: number; sweep?: number; op?: number; sombra?: number; sc?: number; reflexo?: number}> = (p) =>
  KIT[p.id] ? <Kit {...p} ry={(p.ry ?? 0) * 0.35} /> : (
    <div style={{position: 'absolute', inset: 0, transform: `scale(${p.sc ?? 1})`, transformOrigin: `${p.x}px ${p.y}px`}}>
      <Produto {...p} />
    </div>
  );

/* Brilho dourado caindo (camada global, bem sutil). */
const Glitter: React.FC<{f: number}> = ({f}) => (
  <AbsoluteFill style={{pointerEvents: 'none'}}>
    {Array.from({length: 34}, (_, i) => {
      const x0 = random(`gx${i}`) * 1080;
      const v = 1.1 + random(`gv${i}`) * 1.6;
      const y = ((random(`gy${i}`) * 2000 + f * v) % 2000) - 40;
      const x = x0 + Math.sin(f / (30 + i) + i) * 22;
      const sz = 3 + random(`gs${i}`) * 6;
      const a = (0.35 + 0.4 * random(`ga${i}`)) * (0.55 + 0.45 * Math.sin(f / 7 + i * 1.7));
      return <div key={i} style={{position: 'absolute', left: x, top: y, width: sz, height: sz, borderRadius: '50%', opacity: a,
        background: i % 4 === 0 ? 'radial-gradient(circle, #FFFFFF, rgba(255,255,255,0) 70%)' : `radial-gradient(circle, ${C.goldLight}, rgba(233,185,73,0) 70%)`}} />;
    })}
  </AbsoluteFill>
);

/* ───────────────────────── Fundo vermelho com bokeh dourado ───────────────────────── */
const Fundo: React.FC<{f: number; luz?: number}> = ({f, luz = 1}) => {
  const dots = Array.from({length: 22}, (_, i) => {
    const x = random(`bx${i}`) * 1080;
    const y0 = random(`by${i}`) * 2100;
    const r = 18 + random(`br${i}`) * 60;
    const v = 0.25 + random(`bv${i}`) * 0.6;
    const y = ((y0 - f * v) % 2100 + 2100) % 2100 - 90;
    const a = (0.1 + 0.16 * random(`ba${i}`)) * (0.6 + 0.4 * Math.sin(f / 22 + i));
    return <div key={i} style={{position: 'absolute', left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: '50%', background: `radial-gradient(circle, rgba(255,214,120,${a}) 0%, rgba(255,190,80,${a * 0.5}) 45%, rgba(255,190,80,0) 70%)`}} />;
  });
  return (
    <AbsoluteFill style={{background: `radial-gradient(ellipse 90% 60% at 50% 38%, ${C.redHot} 0%, ${C.red} 42%, ${C.redDeep} 100%)`}}>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 60% 35% at 50% 30%, rgba(255,200,110,.20), rgba(255,200,110,0) 70%)', opacity: luz}} />
      {dots}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 120% 80% at 50% 50%, rgba(0,0,0,0) 55%, rgba(30,0,4,.55) 100%)'}} />
    </AbsoluteFill>
  );
};

/* Cone de luz dourada vindo de cima (palco). */
const Holofote: React.FC<{x: number; topo: number; base: number; larg: number; op: number}> = ({x, topo, base, larg, op}) => (
  <div style={{position: 'absolute', left: x - larg / 2, top: topo, width: larg, height: base - topo, opacity: op,
    clipPath: 'polygon(42% 0, 58% 0, 100% 100%, 0 100%)',
    background: 'linear-gradient(180deg, rgba(255,226,150,.38) 0%, rgba(255,210,120,.12) 60%, rgba(255,210,120,0) 100%)'}} />
);

/* Faíscas douradas (explosão). */
const Faiscas: React.FC<{f: number; f0: number; cx: number; cy: number; n?: number; forca?: number; seed?: string}> = ({f, f0, cx, cy, n = 46, forca = 1, seed = 'p'}) => {
  const t = f - f0;
  if (t < 0 || t > 80) return null;
  return (
    <>
      {Array.from({length: n}, (_, i) => {
        const ang = random(`${seed}a${i}`) * Math.PI * 2;
        const v = (6 + random(`${seed}v${i}`) * 16) * forca;
        const life = 40 + random(`${seed}l${i}`) * 38;
        if (t > life) return null;
        const k = 1 - Math.exp(-t / 14);
        const x = cx + Math.cos(ang) * v * 14 * k;
        const y = cy + Math.sin(ang) * v * 14 * k + 0.05 * t * t;
        const a = 1 - t / life;
        const sz = 6 + random(`${seed}s${i}`) * 12;
        const estrela = i % 3 === 0;
        return estrela ? (
          <div key={i} style={{position: 'absolute', left: x - sz, top: y - sz, width: sz * 2, height: sz * 2, opacity: a,
            background: `radial-gradient(circle, #FFF6D8 0%, ${C.goldLight} 18%, rgba(255,200,90,0) 60%)`,
            clipPath: 'polygon(50% 0, 58% 42%, 100% 50%, 58% 58%, 50% 100%, 42% 58%, 0 50%, 42% 42%)', transform: `rotate(${t * 4}deg)`}} />
        ) : (
          <div key={i} style={{position: 'absolute', left: x - sz / 2, top: y - sz / 2, width: sz, height: sz, borderRadius: '50%', opacity: a,
            background: `radial-gradient(circle, #FFF8E0 0%, ${C.gold} 45%, rgba(233,185,73,0) 75%)`}} />
        );
      })}
    </>
  );
};

/* ───────────────────────── Etiqueta de preço amarela ───────────────────────── */
const Preco: React.FC<{v: string; size: number}> = ({v, size}) => {
  if (!v) return null;
  const [i, c] = v.split(',');
  return (
    <div style={{...FONT, display: 'flex', alignItems: 'flex-start', justifyContent: 'center', color: C.red, lineHeight: 0.9, height: size}}>
      <span style={{fontSize: size * 0.27, marginTop: size * 0.12, marginRight: size * 0.06}}>R$</span>
      <span style={{fontSize: size, letterSpacing: -size * 0.045}}>{i}</span>
      <span style={{fontSize: size * 0.44, marginTop: size * 0.05, marginLeft: size * 0.02}}>,{c}</span>
    </div>
  );
};

const Etiqueta: React.FC<{atual: string; anterior?: string; roll?: number; w?: number; h?: number; topo?: string; topoOp?: number}> = ({atual, anterior, roll = 1, w = 760, h = 270, topo, topoOp = 0}) => {
  const size = h * 0.78;
  const temTopo = topo && topoOp > 0;
  return (
    <div style={{position: 'relative', width: w, height: h, filter: 'drop-shadow(0 18px 26px rgba(60,0,6,.55))'}}>
      <div style={{position: 'absolute', inset: 0, clipPath: 'polygon(0 50%, 11% 0, 100% 0, 100% 100%, 11% 100%)',
        background: `linear-gradient(170deg, ${C.yellowHot} 0%, ${C.yellow} 45%, #F5B800 100%)`}}>
        <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(255,255,255,.45) 0%, rgba(255,255,255,0) 30%)'}} />
        <div style={{position: 'absolute', left: h * 0.16, top: h / 2 - 17, width: 34, height: 34, borderRadius: '50%', background: C.redDeep, boxShadow: 'inset 0 4px 6px rgba(0,0,0,.5), 0 0 0 5px rgba(255,255,255,.55)'}} />
      </div>
      {temTopo ? (
        <div style={{...FONT, position: 'absolute', left: 0, right: 0, top: -64, textAlign: 'center', opacity: topoOp, fontSize: 52, color: C.white, letterSpacing: 2, textShadow: '0 4px 12px rgba(60,0,6,.6)'}}>{topo}</div>
      ) : null}
      <div style={{position: 'absolute', left: w * 0.1, right: 0, top: 0, bottom: 0, overflow: 'hidden'}}>
        {anterior && roll < 1 ? (
          <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `translateY(${-roll * 100}%)`}}>
            <Preco v={anterior} size={size} />
          </div>
        ) : null}
        <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `translateY(${anterior ? (1 - roll) * 100 : 0}%)`}}>
          <Preco v={atual} size={size} />
        </div>
      </div>
    </div>
  );
};

/* Logo do cliente (original, recortado do fundo vermelho). */
const Logo: React.FC<{w: number; x?: number; y: number; op?: number; sc?: number}> = ({w, x = 540, y, op = 1, sc = 1}) => (
  <Img src={LOGO} style={{position: 'absolute', width: w, left: x - w / 2, top: y, opacity: op, transform: `scale(${sc})`, filter: 'drop-shadow(0 6px 14px rgba(60,0,6,.45))'}} />
);

/* Texto extrudado (3D chapado). */
const ext = (cor: string, n: number, sombra = true) =>
  Array.from({length: n}, (_, i) => `0 ${(i + 1) * 2}px 0 ${cor}`).join(', ') + (sombra ? `, 0 ${n * 2 + 8}px 26px rgba(40,0,4,.55)` : '');

/* ───────────────────────── CENA 1 — presente abre (0–3 s) ───────────────────────── */
const Laco: React.FC = () => (
  <div style={{position: 'absolute', left: 240 - 110, top: -78, width: 220, height: 90}}>
    {[-1, 1].map((sd) => (
      <div key={sd} style={{position: 'absolute', top: 6, left: sd < 0 ? 4 : 112, width: 104, height: 72, borderRadius: '50%',
        border: `22px solid ${C.redHot}`, boxSizing: 'border-box', transform: `rotate(${sd * 16}deg)`, boxShadow: 'inset 0 -6px 10px rgba(0,0,0,.35), 0 6px 10px rgba(0,0,0,.25)'}} />
    ))}
    <div style={{position: 'absolute', left: 88, top: 28, width: 44, height: 44, borderRadius: 12, background: `linear-gradient(180deg, ${C.redHot}, ${C.redInk})`}} />
  </div>
);

const Cena1: React.FC<{f: number}> = ({f}) => {
  const ouro = `linear-gradient(90deg, ${C.goldDeep} 0%, ${C.gold} 18%, ${C.goldLight} 40%, ${C.gold} 62%, ${C.goldDeep} 100%)`;
  const fita = `linear-gradient(90deg, ${C.redInk}, ${C.redHot} 50%, ${C.redInk})`;
  const entra = pop(f, 0, {damping: 14, stiffness: 150});
  const treme = f >= 8 && f < 20 ? Math.sin(f * 2.2) * 6 * (1 - (f - 8) / 12) : 0;
  const tampaY = -tw(f, 20, 52, 0, 1300, EASE.out);
  const tampaR = tw(f, 20, 52, 0, -38, EASE.out);
  const tampaX = tw(f, 20, 52, 0, 260, EASE.out);
  const brilho = tw(f, 18, 30, 0, 1) * tw(f, 70, 140, 1, 0.35);
  const sobe = (d: number) => settle(f, 26 + d, 150);
  const selo = pop(f, 58, {damping: 11, stiffness: 190});
  const seloSc = f < 58 ? 0 : 2.4 - 1.4 * selo;
  const impacto = f >= 58 && f < 74 ? Math.sin((f - 58) * 2.6) * 10 * (1 - (f - 58) / 16) : 0;
  const saida = prog(f, 162, 180, EASE.in);
  const cx = 540;
  const bodyTop = 1170;
  return (
    <AbsoluteFill style={{transform: `scale(${1 + saida * 0.35}) translateY(${impacto}px)`, opacity: 1}}>
      <Fundo f={f} luz={0.4 + brilho * 0.6} />
      {/* raios de luz saindo da caixa */}
      <div style={{position: 'absolute', left: cx - 900, top: bodyTop - 900, width: 1800, height: 1800, opacity: brilho * 0.85, transform: `rotate(${f * 0.25}deg)`,
        background: 'repeating-conic-gradient(from 0deg at 50% 50%, rgba(255,222,140,.30) 0deg 7deg, rgba(255,222,140,0) 7deg 20deg)',
        maskImage: 'radial-gradient(circle, rgba(0,0,0,1) 8%, rgba(0,0,0,0) 62%)', WebkitMaskImage: 'radial-gradient(circle, rgba(0,0,0,1) 8%, rgba(0,0,0,0) 62%)'}} />
      <div style={{position: 'absolute', left: cx - 420, top: bodyTop - 380, width: 840, height: 600, opacity: brilho, background: 'radial-gradient(ellipse at 50% 70%, rgba(255,240,190,.85) 0%, rgba(255,200,90,.35) 30%, rgba(255,200,90,0) 65%)'}} />

      {/* perfumes saindo da caixa (atrás da frente da caixa) */}
      <Produto id="05" h={360} x={cx - 230 * sobe(6)} y={bodyTop + 260 - 330 * sobe(6)} rz={-13 * sobe(6)} ry={-10} sombra={0} sweep={tw(f, 50, 100, -0.2, 1.2)} />
      <Produto id="01" h={300} x={cx + 240 * sobe(10)} y={bodyTop + 260 - 300 * sobe(10)} rz={13 * sobe(10)} ry={-26} sombra={0} sweep={tw(f, 56, 106, -0.2, 1.2)} />
      <Produto id="21" h={440} x={cx} y={bodyTop + 300 - 420 * sobe(0)} ry={-16} sombra={0} sweep={tw(f, 44, 94, -0.2, 1.2)} />

      {/* caixa de presente */}
      <div style={{position: 'absolute', left: cx - 240, top: bodyTop, width: 480, height: 330, transform: `scale(${entra}) translateX(${treme}px)`, transformOrigin: '50% 100%'}}>
        <div style={{position: 'absolute', left: 0, top: 0, width: 480, height: 330, background: ouro, borderRadius: 6, boxShadow: '0 30px 50px rgba(40,0,4,.55)'}} />
        <div style={{position: 'absolute', left: 0, top: 0, width: 480, height: 330, background: 'linear-gradient(180deg, rgba(0,0,0,.35) 0%, rgba(0,0,0,0) 22%, rgba(0,0,0,.18) 100%)', borderRadius: 6}} />
        <div style={{position: 'absolute', left: 200, top: 0, width: 80, height: 330, background: fita}} />
        {/* tampa */}
        <div style={{position: 'absolute', left: -20, top: -96, width: 520, height: 104, transform: `translate(${tampaX}px, ${tampaY}px) rotate(${tampaR}deg)`}}>
          <Laco />
          <div style={{position: 'absolute', inset: 0, background: ouro, borderRadius: 8, boxShadow: '0 10px 18px rgba(40,0,4,.45)'}} />
          <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(255,255,255,.35), rgba(255,255,255,0) 40%, rgba(0,0,0,.2))', borderRadius: 8}} />
          <div style={{position: 'absolute', left: 220, top: 0, width: 80, height: 104, background: fita}} />
        </div>
      </div>

      <Faiscas f={f} f0={20} cx={cx} cy={bodyTop - 10} n={54} seed="op" />
      <Faiscas f={f} f0={58} cx={cx} cy={520} n={30} forca={0.8} seed="se" />

      {/* selo NATAL DE OFERTAS */}
      <div style={{position: 'absolute', left: cx - 330, top: 330, width: 660, height: 380, transform: `scale(${seloSc}) rotate(-5deg)`, opacity: f < 58 ? 0 : 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}>
        <div style={{...FONT, fontSize: 196, color: C.white, lineHeight: 0.9, letterSpacing: -4, textShadow: ext(C.redInk, 9)}}>NATAL</div>
        <div style={{...FONT, marginTop: 14, padding: '10px 34px 16px', fontSize: 84, color: C.red, lineHeight: 1, letterSpacing: -1,
          background: `linear-gradient(180deg, ${C.yellowHot}, ${C.yellow} 55%, #F2B400)`, borderRadius: 14, transform: 'skewX(-6deg)',
          boxShadow: `0 8px 0 ${C.goldDeep}, 0 22px 30px rgba(40,0,4,.5)`}}>DE OFERTAS</div>
      </div>

      <Logo w={430} y={tw(f, 4, 30, 40, 92)} op={prog(f, 4, 26)} />
    </AbsoluteFill>
  );
};

/* ───────────────────────── CENA 2 — esteira de preços (2,9–13,55 s) ───────────────────────── */
const Esteira: React.FC<{f: number}> = ({f}) => {
  const base = 1110;
  const T = ESTEIRA_T.map(s);
  const ent = prog(f, 160, 172);
  // velocidade da esteira (anda durante as trocas)
  let desl = 0;
  for (let i = 0; i < T.length; i++) desl += tw(f, T[i] - 8, T[i] + 26, 0, 260, EASE.inOut);
  const caixas: React.ReactNode[] = [];
  ESTEIRA.forEach((faixa, i) => {
    const t0 = T[i];
    const t1 = T[i + 1];
    if (f < t0 - 10 || f > t1 + 30) return;
    const ars = faixa.ids.map((id) => arOf(id));
    const gap = 34;
    const h = Math.min(faixa.ids.length === 1 ? 600 : 520, (1000 - gap * (faixa.ids.length - 1)) / ars.reduce((a, b) => a + b, 0));
    const tot = ars.reduce((a, b) => a + b * h, 0) + gap * (faixa.ids.length - 1);
    let x = 540 - tot / 2;
    faixa.ids.forEach((id, k) => {
      const w = arOf(id) * h;
      const cx = x + w / 2;
      x += w + gap;
      const kin = faixa.ids.length - 1 - k; // o da direita entra antes? não: entra o da esquerda primeiro
      const pIn = prog(f, t0 + k * 5, t0 + k * 5 + 30, EASE.out);
      const pOut = prog(f, t1 - 6 + kin * 0 + k * 3, t1 + 16 + k * 3, EASE.in);
      const dx = (1 - pIn) * 1250 - pOut * 1300;
      const mov = (1 - pIn) * 22 + pOut * 22;
      const flut = Math.sin((f + k * 23) / 28) * 5;
      caixas.push(
        <Item key={`${i}-${id}`} id={id} h={h} x={cx + dx} y={base + flut * 0.3} ry={-16 - mov} rz={-(1 - pIn) * 4 + pOut * 4}
          sweep={tw(f, t0 + 30 + k * 6, t0 + 80 + k * 6, -0.2, 1.25)} />,
      );
    });
  });
  // etiqueta
  const tagIn = settle(f, s(3.9), 170);
  const p0 = s(4.85);
  const stamp = pop(f, p0, {damping: 12, stiffness: 220});
  let atual = ESTEIRA[0].preco;
  let anterior: string | undefined;
  let roll = 1;
  let bump = 0;
  let tcAt = p0;
  for (let i = 1; i < ESTEIRA.length; i++) {
    const tc = T[i] + 15;
    if (f >= tc - 1) {
      tcAt = tc;
      atual = ESTEIRA[i].preco;
      anterior = ESTEIRA[i - 1].preco;
      roll = prog(f, tc, tc + 14, EASE.inOut);
      bump = Math.max(0, Math.sin(prog(f, tc + 6, tc + 22) * Math.PI)) * 0.07;
    }
  }
  const precoVis = f >= p0;
  const tt = f - tcAt;
  const balanco = tt >= 0 ? 7 * Math.exp(-tt / 16) * Math.sin(tt * 0.32) : 0;
  const anel = prog(f, tcAt, tcAt + 26);
  // luz que corre pela esteira a cada troca
  let corre = -1;
  for (let i = 1; i < T.length - 1; i++) if (f >= T[i] - 6 && f < T[i] + 30) corre = prog(f, T[i] - 6, T[i] + 30, EASE.inOut);
  const push = 1 + Math.max(0, f - T[0]) * 0.00009;
  const topoOp = prog(f, s(3.9), s(3.9) + 12) * (1 - prog(f, T[1] - 4, T[1] + 8));
  return (
    <AbsoluteFill style={{opacity: ent}}>
      <Fundo f={f} />
      <AbsoluteFill style={{transform: `scale(${push})`, transformOrigin: '50% 58%'}}>
      <Holofote x={540} topo={180} base={base + 40} larg={1300} op={0.9} />
      {/* esteira dourada */}
      <div style={{position: 'absolute', left: -20, right: -20, top: base - 6, height: 52, background: `linear-gradient(180deg, ${C.goldLight} 0%, ${C.gold} 30%, ${C.goldDeep} 100%)`, boxShadow: '0 22px 40px rgba(40,0,4,.6)'}}>
        <div style={{position: 'absolute', inset: '10px 0 8px 0', background: `repeating-linear-gradient(90deg, rgba(90,50,0,.35) 0 6px, rgba(255,240,200,0) 6px 46px)`, backgroundPosition: `${-desl}px 0`}} />
        {corre >= 0 ? <div style={{position: 'absolute', top: -30, height: 110, width: 420, left: -420 + corre * 1540, background: 'radial-gradient(ellipse at center, rgba(255,250,225,.95), rgba(255,230,160,.35) 35%, rgba(255,230,160,0) 70%)'}} /> : null}
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: base + 46, height: 140, background: 'linear-gradient(180deg, rgba(40,0,4,.55), rgba(40,0,4,0))'}} />
      {caixas}
      </AbsoluteFill>
      {f >= p0 && anel < 1 ? (
        <div style={{position: 'absolute', left: 580 - 260 - anel * 260, top: 1405 - 150 - anel * 150, width: 520 + anel * 520, height: 300 + anel * 300, borderRadius: '50%',
          border: `${10 * (1 - anel)}px solid rgba(255,230,140,${0.8 * (1 - anel)})`}} />
      ) : null}
      <div style={{position: 'absolute', left: 540 - 380, top: 1270, transform: `translateY(${(1 - tagIn) * 700}px) scale(${1 + bump}) rotate(${-3 + balanco}deg)`, transformOrigin: '8% 50%'}}>
        {precoVis ? (
          <div style={{transform: `scale(${1.5 - 0.5 * stamp})`, transformOrigin: '55% 50%'}}>
            <Etiqueta atual={atual} anterior={anterior} roll={roll} topo="A PARTIR DE" topoOp={topoOp} />
          </div>
        ) : (
          <div style={{position: 'relative'}}>
            <Etiqueta atual="" topo="A PARTIR DE" topoOp={topoOp} />
          </div>
        )}
      </div>
      <Faiscas f={f} f0={p0} cx={600} cy={1400} n={26} forca={0.9} seed="t0" />
      <Logo w={330} y={70} />
    </AbsoluteFill>
  );
};

/* ───────────────────────── CENA 3 — quebra: AGORA SEGURA ESSAS OFERTAS! ───────────────────────── */
const Quebra: React.FC<{f: number}> = ({f}) => {
  const t0 = s(13.55);
  const t = f - t0;
  const linhas = [
    {txt: 'AGORA', d: 4, size: 210, cor: C.red},
    {txt: 'SEGURA', d: 11, size: 210, cor: C.red},
    {txt: 'ESSAS', d: 18, size: 210, cor: C.red},
    {txt: 'OFERTAS!', d: 25, size: 168, cor: C.white, fundo: true},
  ];
  const shake = (d: number) => (t >= d && t < d + 12 ? Math.sin((t - d) * 2.9) * 9 * (1 - (t - d) / 12) : 0);
  const sh = linhas.reduce((a, l) => a + shake(l.d), 0);
  const zoom = 1 + t * 0.0009;
  return (
    <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 50%, ${C.yellowHot} 0%, ${C.yellow} 50%, #F2B000 100%)`, overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: -660, top: -60, width: 2400, height: 2040, transform: `rotate(${t * 0.35}deg)`,
        background: 'repeating-conic-gradient(from 0deg at 50% 50%, rgba(255,255,255,.28) 0deg 8deg, rgba(255,255,255,0) 8deg 18deg)'}} />
      <AbsoluteFill style={{transform: `translate(${sh * 0.6}px, ${sh}px) scale(${zoom})`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6}}>
        {linhas.map((l) => {
          const p = pop(f, t0 + l.d, {damping: 13, stiffness: 260});
          const vis = t >= l.d;
          const sc = vis ? 2.3 - 1.3 * p : 0;
          return (
            <div key={l.txt} style={{...FONT, fontSize: l.size, lineHeight: 0.98, letterSpacing: -6, color: l.cor, opacity: vis ? 1 : 0, transform: `scale(${sc}) skewX(-4deg)`,
              textShadow: l.fundo ? ext(C.redDeep, 8) : ext('#B07800', 8, false) + ', 0 26px 30px rgba(120,60,0,.35)',
              padding: l.fundo ? '6px 40px 24px' : 0, background: l.fundo ? `linear-gradient(180deg, ${C.redHot}, ${C.red} 60%, ${C.redInk})` : 'none', borderRadius: 22, marginTop: l.fundo ? 18 : 0,
              boxShadow: l.fundo ? `0 12px 0 ${C.redDeep}, 0 30px 40px rgba(90,0,10,.45)` : 'none'}}>
              {l.txt}
            </div>
          );
        })}
      </AbsoluteFill>
      <Faiscas f={f} f0={t0 + 25} cx={540} cy={1160} n={40} forca={1.2} seed="q" />
      <Logo w={300} y={90} />
    </AbsoluteFill>
  );
};

/* ───────────────────────── CENA 4 — destaques no palco ───────────────────────── */
const Pedestal: React.FC<{y: number; larg: number}> = ({y, larg}) => (
  <div style={{position: 'absolute', left: 540 - larg / 2, top: y - larg * 0.09, width: larg, height: 260}}>
    <div style={{position: 'absolute', left: 0, top: larg * 0.09, width: larg, height: 150, background: `linear-gradient(90deg, ${C.redDeep} 0%, ${C.red} 30%, ${C.redHot} 50%, ${C.red} 70%, ${C.redDeep} 100%)`, borderRadius: `0 0 ${larg / 2}px ${larg / 2}px / 0 0 ${larg * 0.09}px ${larg * 0.09}px`}} />
    <div style={{position: 'absolute', left: 0, top: larg * 0.09 + 132, width: larg, height: 20, borderRadius: '50%', background: `linear-gradient(90deg, ${C.goldDeep}, ${C.goldLight}, ${C.goldDeep})`, opacity: 0.85}} />
    <div style={{position: 'absolute', left: 0, top: 0, width: larg, height: larg * 0.18, borderRadius: '50%', background: `radial-gradient(ellipse at 50% 40%, ${C.goldLight} 0%, ${C.gold} 45%, ${C.goldDeep} 100%)`, boxShadow: '0 0 60px rgba(255,210,120,.45)'}} />
  </div>
);

const Selo: React.FC<{txt: string; p: number; t: number}> = ({txt, p, t}) => {
  const longo = txt.length > 14;
  const fs = longo ? 70 : 96;
  return (
    <div style={{display: 'flex', justifyContent: 'center', transform: `scale(${p}) rotate(${-4 + Math.sin(t / 14) * 1.2}deg)`, opacity: p > 0.02 ? 1 : 0}}>
      <div style={{...FONT, fontSize: fs, lineHeight: 1, color: C.red, letterSpacing: -1, padding: longo ? '18px 34px 22px' : '16px 44px 22px', textAlign: 'center', maxWidth: 900,
        background: `linear-gradient(180deg, ${C.yellowHot} 0%, ${C.yellow} 55%, #F2B400 100%)`, borderRadius: 18, transform: 'skewX(-7deg)',
        boxShadow: `0 9px 0 ${C.goldDeep}, 0 26px 34px rgba(40,0,4,.55), inset 0 3px 0 rgba(255,255,255,.6)`}}>
        {txt}
      </div>
    </div>
  );
};

const Slot: React.FC<{f: number; i: number}> = ({f, i}) => {
  const d = DESTAQUES[i];
  const t0 = DEST_INI + i * DEST_LEN;
  const t = f - t0;
  const push = 1 + Math.max(0, t) * 0.0007;
  const base = 1110;
  const dois = d.ids.length === 2;
  // entrada do produto: sobe do pedestal girando até ficar de frente
  const sobe = settle(f, t0 - 12, 150);
  const giro = tw(t, -12, 34, -34, 0, EASE.out) + Math.sin((t + 20) / 32) * 2.5;
  const flash = Math.max(0, 1 - Math.abs(t - 2) / 14);
  // selo gira e assenta com anel de impacto
  const seloP = pop(f, t0 + 8, {damping: 11, stiffness: 190});
  const seloAnel = prog(f, t0 + 12, t0 + 36);
  // etiqueta entra pela esquerda e balança presa pelo furo
  const tagP = settle(f, t0 + 24, 210);
  const tt = t - 30;
  const balanco = tt >= 0 ? 11 * Math.exp(-tt / 20) * Math.sin(tt * 0.3) : 0;
  // layout
  type Pos = {id: string; h: number; x: number; y: number; z: number};
  let pos: Pos[] = [];
  if (!dois) {
    const id = d.ids[0];
    pos = [{id, h: KIT[id] ? 600 : 640, x: 540, y: base + 26, z: 0}];
  } else if (KIT[d.ids[0]] && KIT[d.ids[1]]) {
    // os dois são packshots: composição em profundidade
    pos = [
      {id: d.ids[1], h: 420, x: 540 + 222, y: base - 6, z: -1},
      {id: d.ids[0], h: 460, x: 540 - 222, y: base + 30, z: 0},
    ];
  } else {
    const h = 500;
    const ws = d.ids.map((id) => arOf(id) * h);
    const gap = 34;
    let x = 540 - (ws[0] + ws[1] + gap) / 2;
    pos = d.ids.map((id, k) => {
      const p = {id, h, x: x + ws[k] / 2, y: base + 26, z: 0};
      x += ws[k] + gap;
      return p;
    });
  }
  return (
    <AbsoluteFill>
      <Holofote x={540} topo={0} base={base + 60} larg={1250} op={0.95} />
      {/* raios girando atrás do produto */}
      <div style={{position: 'absolute', left: 540 - 800, top: base - 330 - 800, width: 1600, height: 1600, opacity: 0.55 * sobe, transform: `rotate(${t * 0.3}deg)`,
        background: 'repeating-conic-gradient(from 0deg at 50% 50%, rgba(255,222,140,.22) 0deg 6deg, rgba(255,222,140,0) 6deg 18deg)',
        maskImage: 'radial-gradient(circle, rgba(0,0,0,1) 10%, rgba(0,0,0,0) 58%)', WebkitMaskImage: 'radial-gradient(circle, rgba(0,0,0,1) 10%, rgba(0,0,0,0) 58%)'}} />
      <div style={{position: 'absolute', left: 540 - 460, top: base - 380, width: 920, height: 600, background: 'radial-gradient(ellipse at 50% 60%, rgba(255,220,140,.38), rgba(255,220,140,0) 65%)'}} />
      <Pedestal y={base} larg={dois ? 860 : 660} />
      <div style={{position: 'absolute', left: 540 - 400, top: base - 500, width: 800, height: 700, opacity: flash, background: 'radial-gradient(ellipse at 50% 70%, rgba(255,250,230,.9), rgba(255,220,140,.3) 35%, rgba(255,220,140,0) 65%)'}} />
      <AbsoluteFill style={{transform: `scale(${push})`, transformOrigin: '50% 60%'}}>
        {pos.map((p, k) => (
          <Item key={p.id} id={p.id} h={p.h} x={p.x} y={p.y + (1 - sobe) * 140} sc={0.82 + 0.18 * sobe} op={Math.min(1, sobe * 1.6)}
            ry={giro + (KIT[p.id] ? 0 : -14) + (dois ? (k === 0 ? 4 : -4) : 0)} reflexo={0.2} sombra={sobe}
            sweep={tw(t, 18 + k * 8, 64 + k * 8, -0.2, 1.25)} />
        ))}
      </AbsoluteFill>
      <div style={{position: 'absolute', left: 0, right: 0, top: dois ? 400 : 300}}>
        {seloAnel > 0 && seloAnel < 1 ? (
          <div style={{position: 'absolute', left: 540 - 200 - seloAnel * 300, top: 60 - 90 - seloAnel * 140, width: 400 + seloAnel * 600, height: 180 + seloAnel * 280, borderRadius: '50%',
            border: `${12 * (1 - seloAnel)}px solid rgba(255,226,120,${0.85 * (1 - seloAnel)})`}} />
        ) : null}
        <div style={{transform: `rotate(${t >= 8 ? (1 - seloP) * -70 : 0}deg)`}}>
          <Selo txt={d.selo} p={t >= 8 ? seloP : 0} t={t} />
        </div>
      </div>
      <Faiscas f={f} f0={t0 + 12} cx={540} cy={dois ? 470 : 370} n={26} forca={0.8} seed={`s${i}`} />
      <div style={{position: 'absolute', left: 540 - 380, top: 1255, transform: `translateX(${(1 - tagP) * -1100}px) rotate(${-3 + balanco}deg)`, transformOrigin: '8% 50%', opacity: t >= 24 ? 1 : 0}}>
        <Etiqueta atual={d.preco} />
      </div>
      <Faiscas f={f} f0={t0 + 30} cx={600} cy={1390} n={22} forca={0.8} seed={`d${i}`} />
    </AbsoluteFill>
  );
};

const Destaques: React.FC<{f: number}> = ({f}) => {
  const wipeIni = DEST_INI - 15;
  const r = tw(f, wipeIni, wipeIni + 18, 0, 1300, EASE.inOut);
  const slots: React.ReactNode[] = [];
  DESTAQUES.forEach((_, i) => {
    const t0 = DEST_INI + i * DEST_LEN;
    const tNext = t0 + DEST_LEN;
    if (f < t0 - 16 || f > tNext + 2) return;
    const pin = i === 0 ? 1 : prog(f, t0 - 14, t0 + 2, EASE.inOut);
    const pout = i === DESTAQUES.length - 1 ? 0 : prog(f, tNext - 14, tNext + 2, EASE.inOut);
    const x = (1 - pin) * 1080 - pout * 1080;
    const blur = Math.sin(pin * Math.PI) * (i === 0 ? 0 : 1) + Math.sin(pout * Math.PI);
    slots.push(
      <AbsoluteFill key={i} style={{transform: `translateX(${x}px) skewX(${-blur * 5}deg)`, filter: blur > 0.05 ? `blur(${blur * 9}px)` : undefined}}>
        <Slot f={f} i={i} />
      </AbsoluteFill>,
    );
  });
  const bIni = s(22.25);
  const bFim = s(25.85);
  const bP = settle(f, bIni, 180) * (1 - prog(f, bFim, bFim + 14, EASE.in));
  return (
    <AbsoluteFill style={{clipPath: `circle(${r}px at 50% 52%)`}}>
      <Fundo f={f} />
      {slots}
      {f >= bIni - 2 && f < bFim + 16 ? (
        <div style={{position: 'absolute', left: 0, right: 0, top: 1560, display: 'flex', justifyContent: 'center', transform: `translateY(${(1 - bP) * 260}px)`, opacity: Math.min(1, bP * 2)}}>
          <div style={{...FONT, fontSize: 44, whiteSpace: 'nowrap', color: C.white, padding: '14px 34px 18px', borderRadius: 999, background: `linear-gradient(180deg, ${C.redInk}, ${C.redDeep})`,
            border: `4px solid ${C.yellow}`, boxShadow: '0 14px 30px rgba(30,0,4,.6)', letterSpacing: 0.5}}>
            SÓ ENQUANTO DURAREM OS ESTOQUES!
          </div>
        </div>
      ) : null}
      <Logo w={300} y={66} />
    </AbsoluteFill>
  );
};

/* ───────────────────────── CENA 5 — vitrine de Natal (árvore de caixas) ───────────────────────── */
const Estrela: React.FC<{p: number; f: number}> = ({p, f}) => (
  <div style={{position: 'absolute', left: 540 - 80, top: 150, width: 160, height: 160, transform: `scale(${p}) rotate(${Math.sin(f / 18) * 6}deg)`}}>
    <div style={{position: 'absolute', left: -120, top: -120, width: 400, height: 400, borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,236,170,.75) 0%, rgba(255,210,110,.25) 35%, rgba(255,210,110,0) 65%)', opacity: 0.8 + Math.sin(f / 9) * 0.2}} />
    <div style={{position: 'absolute', inset: 0, clipPath: 'polygon(50% 0%, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%)',
      background: `linear-gradient(160deg, #FFF6D0 0%, ${C.goldLight} 30%, ${C.gold} 60%, ${C.goldDeep} 100%)`}} />
  </div>
);

const Vitrine: React.FC<{f: number}> = ({f}) => {
  const t0 = s(26.6);
  const t = f - t0;
  const rowH = 140;
  const topo = 300;
  const larg = [210, 420, 630, 840, 1000];
  const caixas: React.ReactNode[] = [];
  let ordem = 0;
  ARVORE.forEach((linha, r) => {
    const gap = 14;
    const soma = linha.reduce((a, id) => a + AR[id], 0);
    const h = Math.min(rowH, (larg[r] - gap * (linha.length - 1)) / soma);
    const tot = soma * h + gap * (linha.length - 1);
    let x = 540 - tot / 2;
    const yb = topo + (r + 1) * (rowH + 12);
    linha.forEach((id) => {
      const w = AR[id] * h;
      const d = 4 + (ARVORE.length - 1 - r) * 0 + ordem * 3;
      const p = settle(f, t0 + d, 210);
      const cx = x + w / 2;
      caixas.push(<Produto key={id} id={id} h={h} x={cx} y={yb - (1 - p) * 420} op={Math.min(1, p * 3)} ry={-14} sombra={0.6} sweep={tw(t, 60 + ordem * 2, 100 + ordem * 2, -0.2, 1.25)} />);
      x += w + gap;
      ordem++;
    });
  });
  const estrelaP = pop(f, t0 + 52, {damping: 10, stiffness: 160});
  const l1 = pop(f, t0 + 40, {damping: 14, stiffness: 200});
  const l2 = pop(f, t0 + 48, {damping: 14, stiffness: 200});
  const logoP = pop(f, t0 + 76, {damping: 12, stiffness: 170});
  const flash = Math.max(0, 1 - Math.abs(f - (t0 - 2)) / 9);
  return (
    <AbsoluteFill>
      <Fundo f={f} luz={1} />
      <div style={{position: 'absolute', left: 540 - 600, top: 100, width: 1200, height: 1000, background: 'radial-gradient(ellipse at 50% 45%, rgba(255,220,140,.32), rgba(255,220,140,0) 60%)'}} />
      {/* base da árvore */}
      <div style={{position: 'absolute', left: 540 - 520, top: topo + 5 * (rowH + 12) - 10, width: 1040, height: 34, borderRadius: '50%', background: `radial-gradient(ellipse, ${C.goldLight} 0%, ${C.gold} 40%, rgba(138,90,18,0) 72%)`, opacity: prog(f, t0 + 10, t0 + 40)}} />
      {caixas}
      {ARVORE.map((_, r) => {
        const yb = topo + (r + 1) * (rowH + 12) + 4;
        const half = larg[r] / 2 + 18;
        const n = 5 + r * 3;
        const on = prog(f, t0 + 30 + r * 4, t0 + 40 + r * 4);
        return Array.from({length: n}, (__, k) => {
          const u = k / (n - 1);
          const x = 540 - half + u * half * 2;
          const y = yb - 10 + Math.sin(u * Math.PI) * 10;
          const tw2 = 0.55 + 0.45 * Math.sin(f / 6 + k * 1.9 + r);
          const cor = (k + r) % 3 === 0 ? '#FFFFFF' : (k + r) % 3 === 1 ? C.yellowHot : C.goldLight;
          return <div key={`${r}-${k}`} style={{position: 'absolute', left: x - 7, top: y - 7, width: 14, height: 14, borderRadius: '50%', opacity: on * tw2,
            background: `radial-gradient(circle, ${cor} 0%, ${cor} 30%, rgba(255,220,120,0) 72%)`, boxShadow: `0 0 14px ${cor}`}} />;
        });
      })}
      <Estrela p={t >= 52 ? estrelaP : 0} f={f} />
      <Faiscas f={f} f0={t0 + 52} cx={540} cy={230} n={40} forca={0.9} seed="es" />
      <div style={{position: 'absolute', left: 0, right: 0, top: 1100, textAlign: 'center'}}>
        <div style={{...FONT, fontSize: 92, lineHeight: 1, color: C.white, letterSpacing: -2, textShadow: ext(C.redInk, 6), transform: `scale(${t >= 40 ? l1 : 0})`}}>GARANTA JÁ SEU</div>
        <div style={{display: 'inline-block', marginTop: 18, transform: `scale(${t >= 48 ? l2 : 0}) skewX(-6deg)`}}>
          <div style={{...FONT, fontSize: 80, whiteSpace: 'nowrap', lineHeight: 1, color: C.red, letterSpacing: -2, padding: '10px 30px 18px', borderRadius: 16,
            background: `linear-gradient(180deg, ${C.yellowHot}, ${C.yellow} 55%, #F2B400)`, boxShadow: `0 9px 0 ${C.goldDeep}, 0 24px 30px rgba(40,0,4,.5)`}}>PRESENTE DE NATAL!</div>
        </div>
      </div>
      <Logo w={600} y={1385} sc={t >= 76 ? logoP : 0} />
      <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 45%, rgba(255,246,214,1), rgba(255,214,120,.8) 50%, rgba(255,214,120,0) 80%)', opacity: flash}} />
    </AbsoluteFill>
  );
};

/* ───────────────────────── Montagem ───────────────────────── */
export const Main: React.FC = () => {
  const f = useCurrentFrame();
  // faixa dourada diagonal que passa do presente para a esteira
  const faixa = tw(f, 156, 190, -2300, 2300, EASE.inOut);
  return (
    <AbsoluteFill style={{background: C.redDeep}}>
      {f >= 168 && f < s(13.55) ? <Esteira f={f} /> : null}
      {f < 173 ? <Cena1 f={f} /> : null}
      {f >= s(13.55) && f < DEST_INI + 4 ? <Quebra f={f} /> : null}
      {f >= DEST_INI - 16 && f < s(26.6) ? <Destaques f={f} /> : null}
      {f >= s(26.6) - 12 ? <Vitrine f={f} /> : null}
      <Glitter f={f} />
      {f >= 156 && f < 190 ? (
        <div style={{position: 'absolute', left: 540 - 800 + faixa, top: -700, width: 1600, height: 3300, transform: 'rotate(-18deg)',
          background: `linear-gradient(90deg, rgba(233,185,73,0) 0%, ${C.goldDeep} 8%, ${C.gold} 22%, ${C.goldLight} 44%, #FFF6D8 50%, ${C.goldLight} 56%, ${C.gold} 78%, ${C.goldDeep} 92%, rgba(233,185,73,0) 100%)`,
          boxShadow: '0 0 120px rgba(255,220,140,.6)'}} />
      ) : null}
    </AbsoluteFill>
  );
};
