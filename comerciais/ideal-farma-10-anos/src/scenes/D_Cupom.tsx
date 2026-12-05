import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {COLORS, FONT, FUNDO_FARMACIA, PROMO, s, TYPE} from '../config';
import {useCues} from '../versao';
import {Counter, GlassPanel, PharmacyBG} from '../components/PharmacyBG';
import {EASE, lerp, pop, prog, settle} from '../lib/motion';

/**
 * CENAS 06 + 07 — Como participar e multiplicação dos cupons.
 * 06: branco do farol → R$ 50,00 monumental. A sacola de compras pousa; de dentro
 *     dela (oclusão: a frente da sacola cobre o cupom) sobe o cupom Ideal Farma,
 *     que gira, cresce e assume o centro: 1 CUPOM. A sacola cai fora do quadro.
 * 07: o azul-profundo se abre a partir do cupom; cópias nascem atrás dele e se
 *     abrem em leque, uma a uma (antecipação + follow-through): mais compras,
 *     mais cupons, mais chances. Nenhum código ou número de autorização inventado.
 */
const CUP = {w: 665, h: 467};
const BAG = {w: 793, h: 1306};
// sacola na tela: frente da sacola (sem a lateral) centrada em x=540
const BAG_W = 450;
const BAG_H = (BAG_W * BAG.h) / BAG.w;
const FACE = {x0: 0.257, x1: 0.975, top: 0.22}; // face frontal real (a lateral/sanfona fica à esquerda) // frações da imagem (medidas no recorte)
const BAG_X = 540 - ((FACE.x0 + FACE.x1) / 2) * BAG_W;
const BAG_BOTTOM = 1545;
const BAG_TOP = BAG_BOTTOM - BAG_H;
const OPENING = BAG_TOP + FACE.top * BAG_H;
// pegada da sacola no chão (px no espaço da sacola), medida no recorte: canto lateral, canto frontal, canto direito, canto de trás
const FOOT: [number, number][] = (() => {
  const L: [number, number] = [0.005 * BAG_W, 0.92 * BAG_H];
  const C: [number, number] = [0.257 * BAG_W, 0.995 * BAG_H];
  const R: [number, number] = [0.975 * BAG_W, 0.905 * BAG_H];
  const B: [number, number] = [R[0] + (L[0] - C[0]), R[1] + (L[1] - C[1])];
  return [L, C, R, B];
})();

const Coupon: React.FC<{w: number; label?: boolean}> = ({w, label = true}) => {
  const h = (w * CUP.h) / CUP.w;
  const k = w / CUP.w;
  return (
    <div style={{position: 'relative', width: w, height: h}}>
      <Img src={staticFile('flow/cupom-b.png')} style={{width: '100%', height: '100%'}} />
      {label && (
        <div
          style={{
            position: 'absolute',
            left: 150 * k,
            top: 175 * k,
            width: 300 * k,
            transform: 'rotate(-17deg) skewX(-4deg)',
            transformOrigin: '0 0',
            ...TYPE.text,
            color: COLORS.navy,
            textAlign: 'center',
          }}
        >
          <div style={{fontSize: 20 * k, fontWeight: 700, letterSpacing: 2 * k, color: COLORS.blue}}>IDEAL FARMA · 10 ANOS</div>
          <div style={{...TYPE.display, fontSize: 104 * k, letterSpacing: -0.5 * k, lineHeight: 1}}>1 CUPOM</div>
          <div style={{fontSize: 22 * k, fontWeight: 600, marginTop: 6 * k, color: COLORS.ink}}>Sorteio 30/12</div>
        </div>
      )}
    </div>
  );
};

const BagLayer: React.FC<{f: number; part: 'back' | 'front'; bagIn: number; bagLand: number; bagAntic: number; bagOut: number}> = ({part, bagIn, bagLand, bagAntic, bagOut}) => {
  const y = lerp(-1300, 0, bagIn) + bagOut * 1300;
  const sq = (1 - bagLand) * 0.06 + bagAntic * 0.04;
  return (
    <div
      style={{
        position: 'absolute',
        left: BAG_X,
        top: BAG_TOP + y,
        width: BAG_W,
        height: BAG_H,
        transformOrigin: '50% 100%',
        transform: `scale(${1 + sq}, ${1 - sq}) rotate(${bagOut * 6}deg)`,
        clipPath: part === 'front' ? `inset(${FACE.top * 100}% 0 0 0)` : undefined,
      }}
    >
      {part === 'back' && (
        // sombra no chão seguindo a base da sacola em 3/4 (pegada em paralelogramo + linha de contato)
        <svg width={BAG_W} height={BAG_H} viewBox={`0 0 ${BAG_W} ${BAG_H}`} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: Math.pow(bagIn, 6) * (1 - bagOut)}}>
          <defs>
            <filter id="bagSoft" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="16" />
            </filter>
            <filter id="bagMid" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="6" />
            </filter>
            <filter id="bagTight" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="2" />
            </filter>
          </defs>
          {/* ambiente: pegada projetada levemente para a direita (luz da esquerda) */}
          <polygon points={FOOT.map(([x, y]) => `${x + 26},${y + 10}`).join(' ')} fill="rgba(0,32,96,0.20)" filter="url(#bagSoft)" />
          <polygon points={FOOT.map(([x, y]) => `${x + 6},${y + 4}`).join(' ')} fill="rgba(0,24,70,0.30)" filter="url(#bagMid)" />
          {/* contato: as duas arestas da base que tocam o chão */}
          <polyline points={`${FOOT[0][0]},${FOOT[0][1]} ${FOOT[1][0]},${FOOT[1][1]} ${FOOT[2][0]},${FOOT[2][1]}`} fill="none" stroke="rgba(0,16,48,0.7)" strokeWidth={6} strokeLinejoin="round" filter="url(#bagTight)" />
        </svg>
      )}
      <Img src={staticFile('flow/sacola-produtos.png')} style={{position: 'relative', width: '100%', height: '100%', filter: 'brightness(1.08)'}} />
      {part === 'front' && (
        <>
          {/* marca impressa: centrada na face frontal, com a textura do papel por cima (multiply) */}
          <div
            style={{
              position: 'absolute',
              left: `${(FACE.x0 + 0.13) * 100}%`,
              width: `${(FACE.x1 - FACE.x0 - 0.26) * 100}%`,
              top: '46%',
              mixBlendMode: 'multiply',
            }}
          >
            <Img src={staticFile('brand/logo-ideal-farma.png')} style={{width: '100%'}} />
          </div>
        </>
      )}
    </div>
  );
};

export const D_Cupom: React.FC = () => {
  const CUES = useCues();
  const f = useCurrentFrame();
  const t = (x: number) => s(x);
  const P = t(CUES.participar);
  const C50 = t(CUES.cinquenta);
  const CU = t(CUES.cupom);
  const CO = t(CUES.concorrer);
  const QM = t(CUES.quantoMais);
  const MC = t(CUES.maisCupons);
  const CH = t(CUES.chances);
  const END = t(CUES.encerramento);

  // ----- 06 -----
  const kick = prog(f, P + 6, P + 30, EASE.snap);
  const cada = prog(f, C50 - 6, C50 + 16, EASE.snap);
  const val = settle(f, C50 + 6, 140);
  const valAntic = 1 - prog(f, C50, C50 + 6, EASE.inOut) * 0.04;
  const compras = prog(f, C50 + 30, C50 + 54, EASE.snap);
  const bagIn = settle(f, P + 30, 110);
  const bagLand = pop(f, P + 30, {damping: 10, stiffness: 160});
  // antecipação: a sacola se encolhe um instante antes de "soltar" o cupom
  const bagAntic = prog(f, CU - 10, CU - 2, EASE.inOut) * (1 - prog(f, CU - 2, CU + 8, EASE.out));
  const bagOut = prog(f, CU + 44, CU + 76, EASE.in);
  const rise = settle(f, CU - 2, 110); // cupom desliza para fora da abertura, em pé
  const toFront = prog(f, CU + 30, CU + 66, EASE.inOut); // gira para a horizontal e assume o centro
  const concorrer = prog(f, CO, CO + 26, EASE.snap);
  const topOut = prog(f, QM - 14, QM + 10, EASE.in);

  // posição do cupom
  const IN_W = 300; // cabe na abertura da sacola (deitado, como se fosse puxado de dentro)
  const cx = 540;
  const cy = lerp(lerp(OPENING + 150, OPENING - 70, rise) + Math.sin(Math.max(0, f - CU) / 7) * 4 * (1 - toFront), 1030, toFront);
  const cw = lerp(IN_W, 900, toFront);
  const crot = lerp(lerp(-10, 4, rise), -3, toFront);
  const behindBag = toFront <= 0;

  // ----- 07 -----
  const navy = prog(f, QM - 6, QM + 26, EASE.inOut);
  const shrink = prog(f, QM, QM + 30, EASE.inOut);
  const mainW = lerp(cw, 720, shrink);
  const mainY = lerp(cy, 1060, shrink);
  const N = 7;
  const fanT = (i: number) => MC - 20 + i * 14;
  const outro = prog(f, END - 30, END + 4, EASE.in);
  const l1 = prog(f, QM + 10, QM + 34, EASE.snap);
  const l2 = prog(f, MC, MC + 26, EASE.snap);
  const l2out = prog(f, CH - 14, CH + 2, EASE.in);
  const l3 = prog(f, CH, CH + 26, EASE.snap);

  const Line: React.FC<{y: number; size: number; p: number; children: React.ReactNode; color?: string; w?: number; ls?: number; out?: number}> = ({y, size, p, children, color = COLORS.navy, w = 800, ls = -0.045, out = 0}) => (
    <div style={{position: 'absolute', top: y, left: 0, right: 0, textAlign: 'center', overflow: 'hidden', height: size * 1.12}}>
      <div style={{...(size >= 90 ? TYPE.display : TYPE.text), fontWeight: size >= 90 ? 850 : w, fontSize: size, lineHeight: `${size * 1.12}px`, letterSpacing: size >= 90 ? -size * 0.005 : size * ls, color, transform: `translateY(${(1 - p) * 135 - out * 135}%)`}}>{children}</div>
    </div>
  );


  return (
    <AbsoluteFill style={{background: '#FFFFFF', overflow: 'hidden', opacity: 1 - prog(f, END - 14, END + 4, EASE.inOut)}}>
      {/* azul-profundo da cena 07, abrindo a partir do cupom */}
      {/* ambiente: dentro da farmácia, desfocado e claro (mantém o clean) */}
      <PharmacyBG src={FUNDO_FARMACIA.compra} f={f} blur={4} />
      <Counter top={BAG_BOTTOM - 40} />
      <GlassPanel left={70} top={lerp(300, 215, prog(f, P, P + 26, EASE.out))} width={940} height={560} opacity={prog(f, P, P + 20) * (1 - topOut)} />
      <AbsoluteFill style={{background: COLORS.navyDeep, clipPath: `circle(${navy * 2300}px at 540px ${mainY}px)`}} />

      {/* ----- textos 06 ----- */}
      <div style={{opacity: 1 - topOut, transform: `translateY(${topOut * -80}px)`}}>
        <Line y={250} size={46} p={kick} w={700} ls={0.12} color={COLORS.blue}>PARTICIPAR É MUITO FÁCIL</Line>
        <Line y={350} size={60} p={cada} w={700} ls={-0.02}>a cada</Line>
        <div style={{position: 'absolute', top: 410, left: 0, right: 0, textAlign: 'center', transform: `scale(${valAntic * (0.6 + 0.4 * val)})`, opacity: Math.min(1, val * 1.5)}}>
          <span style={{...TYPE.display, fontSize: 153, color: COLORS.red, letterSpacing: -1, verticalAlign: 'top', lineHeight: '230px'}}>R$ </span>
          <span style={{...TYPE.display, fontSize: 295, color: COLORS.navy, letterSpacing: -1, lineHeight: '250px'}}>50,00</span>
        </div>
        <Line y={688} size={58} p={compras} w={700} ls={-0.02}>em compras</Line>
      </div>

      {/* sacola: fundo (com produtos) → cupom → frente da sacola (oclusão real) */}
      {f >= P + 28 && bagOut < 1 && (
        <>
          <BagLayer f={f} part="back" bagIn={bagIn} bagLand={bagLand} bagAntic={bagAntic} bagOut={bagOut} />
          {f >= CU - 2 && behindBag && (
            <div style={{position: 'absolute', left: cx - cw / 2, top: cy - (cw * CUP.h) / CUP.w / 2, transform: `rotate(${crot}deg)`}}>
              <Coupon w={cw} />
            </div>
          )}
          <BagLayer f={f} part="front" bagIn={bagIn} bagLand={bagLand} bagAntic={bagAntic} bagOut={bagOut} />
        </>
      )}

      {/* ----- 07: leque de cupons atrás do principal ----- */}
      {f >= MC - 22 &&
        Array.from({length: N}, (_, i) => {
          const st = fanT(i);
          const p = pop(f, st, {damping: 12, stiffness: 150});
          if (f < st) return null;
          const side = i % 2 === 0 ? 1 : -1;
          const k = Math.floor(i / 2) + 1;
          const ang = side * k * 9;
          const fly = outro * (1 + i * 0.15);
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: 540 - mainW / 2,
                top: mainY - (mainW * CUP.h) / CUP.w / 2,
                transformOrigin: '50% 160%',
                transform: `translateY(${-fly * 1600}px) rotate(${ang * p + fly * side * 20}deg) scale(${0.97 - k * 0.02})`,
                opacity: Math.min(1, p * 1.5) * 0.98,
                filter: `brightness(${1 - k * 0.06})`,
              }}
            >
              <Coupon w={mainW} label={false} />
            </div>
          );
        })}

      {/* cupom principal */}
      {f >= CU - 2 && !behindBag && (
        <div
          style={{
            position: 'absolute',
            left: 540 - mainW / 2,
            top: mainY - (mainW * CUP.h) / CUP.w / 2,
            transform: `translateY(${-outro * 1800}px) rotate(${crot + Math.sin((f - CU) / 40) * 1.2}deg)`,
          }}
        >
          <Coupon w={mainW} />
        </div>
      )}

      {/* 06: para concorrer */}
      <div style={{opacity: 1 - topOut}}>
        <Line y={1595} size={52} p={concorrer} w={600} ls={0}>para concorrer a uma</Line>
        <Line y={1655} size={80} p={prog(f, CO + 8, CO + 34, EASE.snap)} w={800} color={COLORS.blue} ls={-0.03}>
          moto elétrica novinha!
        </Line>
      </div>

      {/* ----- 07: textos ----- */}
      {f >= QM && (
        <div style={{opacity: 1 - outro}}>
          <Line y={250} size={54} p={l1} w={700} color="#BFE3FF" ls={-0.01}>Quanto mais você compra,</Line>
          <Line y={330} size={140} p={l2} out={l2out} color="#FFFFFF">MAIS CUPONS</Line>
          <Line y={330} size={140} p={l3} color="#FFFFFF">MAIS CHANCES</Line>
          <Line y={480} size={86} p={prog(f, CH + 8, CH + 34, EASE.snap)} color={COLORS.gold} w={800}>
            DE GANHAR!
          </Line>
          {PROMO.exemplosCumulativos && (
            <div style={{position: 'absolute', top: 1380, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 24, ...TYPE.text, color: '#fff', fontWeight: 700, fontSize: 36}}>
              {['R$ 50 = 1 cupom', 'R$ 100 = 2 cupons', 'R$ 150 = 3 cupons'].map((x, i) => (
                <div key={i} style={{padding: '12px 20px', borderRadius: 14, background: 'rgba(255,255,255,0.12)', opacity: prog(f, MC + i * 20, MC + i * 20 + 20)}}>{x}</div>
              ))}
            </div>
          )}
        </div>
      )}
    </AbsoluteFill>
  );
};
