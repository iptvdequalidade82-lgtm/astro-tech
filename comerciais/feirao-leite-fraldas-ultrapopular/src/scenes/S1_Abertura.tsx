import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {C, s, T} from '../config';
import {clamp01, EASE, lerp, pop, prog, settle} from '../lib/motion';
import {Type3D} from '../components/Type3D';
import {Burst, Floaters, Pill, Rays, RedStage} from '../components/Decor';

/**
 * CENA 01 — "Alô, mamães e papais de Uruana!"
 * Papel vermelho estufa (algo empurrando por trás) e rasga: o bebê irrompe pelo buraco,
 * com as mãos POR CIMA da borda do papel (camada da frente mascarada só nas mãos).
 * No fim, a câmera mergulha pelo buraco (transição para a cena 02).
 */
const PAPER = {w: 1080, h: (1080 * 2752) / 1536}; // papel-rasgado.png
const PAPER_TOP = (1920 - PAPER.h) / 2;
const HOLE = {x: 538, y: 945 + PAPER_TOP}; // centro do furo na tela
const BABY = {w: 1150, h: (1150 * 1415) / 1486};
const FACE = {x: 0.505, y: 0.318};
const HANDS = [
  {x: 0.105, y: 0.3, r: 0.12},
  {x: 0.905, y: 0.36, r: 0.12},
];

export const S1_Abertura: React.FC<{noType?: boolean}> = ({noType}) => {
  const f = useCurrentFrame();
  const RIP = s(0.32);
  const OUT = s(T.ja) - 22; // mergulho no furo

  // antes do rasgo: papel inteiro estufando
  const bulge = prog(f, 0, RIP, EASE.in);
  const ripped = f >= RIP;
  const shake = ripped ? Math.sin((f - RIP) * 1.9) * 14 * Math.exp(-(f - RIP) / 7) : 0;
  const paperPop = ripped ? 1 + 0.08 * (1 - settle(f, RIP, 260)) : 1;

  // bebê atravessa o furo
  const baby = pop(f, RIP - 2, {damping: 12, stiffness: 120, mass: 1});
  const babyY = lerp(260, 0, clamp01(baby)) + (baby - 1) * -40;
  const babyS = lerp(0.72, 1, clamp01(baby));
  const breathe = Math.sin(f / 22) * 0.008;

  // mergulho final
  const dive = prog(f, OUT, OUT + 22, EASE.in);
  const camS = (1 + prog(f, RIP, OUT, (x) => x) * 0.05) * lerp(1, 7, dive);
  const babyGo = prog(f, OUT - 4, OUT + 16, EASE.in);

  const faceX = HOLE.x - FACE.x * BABY.w;
  const babyTop = HOLE.y - 45 - FACE.y * BABY.h;

  const babyImg = (
    <Img src={staticFile('flow/bebe-principal.png')} style={{position: 'absolute', left: 0, top: 0, width: BABY.w, height: BABY.h}} />
  );
  const babyBox: React.CSSProperties = {
    position: 'absolute',
    left: faceX,
    top: babyTop,
    width: BABY.w,
    height: BABY.h,
    opacity: 1 - babyGo,
    transform: `translateY(${babyY + babyGo * 900}px) scale(${babyS * (1 + breathe) * lerp(1, 1.8, babyGo)})`,
    transformOrigin: `${FACE.x * 100}% ${FACE.y * 100}%`,
  };
  const handMask = HANDS.map((h) => `radial-gradient(ellipse ${h.r * BABY.w}px ${h.r * BABY.w * 1.05}px at ${h.x * BABY.w}px ${h.y * BABY.h}px, #000 70%, transparent 100%)`).join(',');

  return (
    <AbsoluteFill style={{overflow: 'hidden', background: C.redDeep}}>
      <AbsoluteFill style={{transform: `scale(${camS}) translate(${shake}px, ${shake * 0.4}px)`, transformOrigin: `${HOLE.x}px ${HOLE.y - 40}px`}}>
        {/* atrás do papel: palco vermelho com raios (é o mesmo mundo da cena 02) */}
        <RedStage cy={HOLE.y} glow={1.3} />
        <Rays f={f} cx={HOLE.x} cy={HOLE.y} opacity={ripped ? 0.9 : 0} />
        <div style={{position: 'absolute', left: HOLE.x - 420, top: HOLE.y - 420, width: 840, height: 840, borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,226,90,0.75) 0%, rgba(255,160,40,0.25) 45%, rgba(255,120,0,0) 70%)'}} />

        {/* bebê (atrás do papel) */}
        {ripped && <div style={babyBox}>{babyImg}</div>}

        {/* papel: inteiro (antes) / rasgado (depois) */}
        {!ripped ? (
          <AbsoluteFill style={{transform: `scale(${1 + bulge * 0.035})`}}>
            <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 38% 30%, #F42A30 0%, #E0141C 45%, #B80A13 100%)'}} />
            <div style={{position: 'absolute', inset: 0, opacity: 0.18, background: 'repeating-linear-gradient(115deg, rgba(255,255,255,0.12) 0px, rgba(255,255,255,0) 3px, rgba(0,0,0,0.08) 6px)'}} />
            <div style={{position: 'absolute', left: HOLE.x - 520, top: HOLE.y - 560, width: 1040, height: 1120, borderRadius: '50%', background: `radial-gradient(ellipse, rgba(255,120,110,${0.55 * bulge}) 0%, rgba(255,80,80,0) 60%)`, transform: `scale(${0.5 + bulge * 0.6})`}} />
            <div style={{position: 'absolute', left: HOLE.x - 420, top: HOLE.y - 440, width: 840, height: 880, borderRadius: '50%', boxShadow: `inset 0 -40px 90px rgba(60,0,6,${0.45 * bulge})`, transform: `scale(${0.6 + bulge * 0.4})`}} />
          </AbsoluteFill>
        ) : (
          <div style={{position: 'absolute', left: 0, top: PAPER_TOP, width: PAPER.w, height: PAPER.h, transform: `scale(${paperPop})`, transformOrigin: `${HOLE.x}px ${HOLE.y - PAPER_TOP}px`}}>
            <Img src={staticFile('flow/papel-rasgado.png')} style={{width: '100%', height: '100%', filter: 'drop-shadow(0 0 30px rgba(40,0,4,0.5))'}} />
          </div>
        )}

        {/* mãos do bebê na frente da borda do papel */}
        {ripped && (
          <div style={{...babyBox, WebkitMaskImage: handMask}}>
            {babyImg}
          </div>
        )}
        <Burst f={f} start={RIP} cx={HOLE.x} cy={HOLE.y} n={34} seed={3} palette={['#E3121B', '#C80E16', '#FFFFFF', '#F4E6DA', '#FF3A3A']} size={30} life={70} />
      </AbsoluteFill>

      {/* tipografia (fora da câmera do papel) */}
      <AbsoluteFill style={{opacity: noType ? 0 : 1 - prog(f, OUT, OUT + 10)}}>
        <Floaters
          f={f}
          start={RIP + 6}
          drift={1}
          items={[
            {x: 110, y: 560, size: 90, kind: 'star', delay: 0, depth: 1},
            {x: 975, y: 520, size: 70, kind: 'cream', delay: 6, depth: 0.8},
            {x: 960, y: 1240, size: 110, kind: 'star', delay: 10, depth: 1},
            {x: 120, y: 1290, size: 46, kind: 'dot', delay: 14, depth: 0.7},
            {x: 1000, y: 880, size: 36, kind: 'dot', delay: 18, depth: 0.5},
            {x: 70, y: 980, size: 54, kind: 'ring', delay: 8, depth: 0.6},
          ]}
        />
        <Type3D text="ALÔ, MAMÃES" size={150} face="white" f={f} start={s(T.alo) - 4} stagger={2.2} style={{top: 118}} rx={8} />
        <Type3D text="E PAPAIS!" size={178} face="yellow" f={f} start={s(T.papais) - 8} stagger={2.6} style={{top: 285}} rx={8} />
        <div style={{position: 'absolute', left: 0, right: 0, top: 1452, display: 'flex', justifyContent: 'center'}}>
          <div style={{transform: `scale(${pop(f, s(T.uruana) - 4, {damping: 10, stiffness: 200})}) rotate(${(1 - clamp01(pop(f, s(T.uruana) - 4))) * -10 - 3}deg)`}}>
            <Pill size={96} tone="yellow">
              <svg width={62} height={78} viewBox="0 0 24 30">
                <path d="M12 0C5.4 0 0 5.2 0 11.7 0 20.4 12 30 12 30s12-9.6 12-18.3C24 5.2 18.6 0 12 0z" fill={C.red} stroke={C.maroon} strokeWidth={1.6} />
                <circle cx="12" cy="11.5" r="4.6" fill="#fff" />
              </svg>
              DE URUANA!
            </Pill>
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
