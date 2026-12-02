import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {COLORS, CUES, FONT, FOTO_CIDADE, s, TYPE} from '../config';
import {EASE, lerp, pop, prog, settle} from '../lib/motion';

/**
 * CENAS 01 + 02 — tipografia cinética + revelação da moto (recorte limpo, sem vídeo).
 * 01: "Tá sabendo," e JOAQUIM TÁVORA? letra a letra, cada uma com trajetória própria
 *     e assentamento com mola. Com FOTO_CIDADE preenchida, a foto real aparece por
 *     trás das letras. As letras sobem e abrem espaço para a moto.
 * 02: a moto nasce da sombra (luz de recorte percorre a carroceria), com o 31/12
 *     e depois o 2027 monumentais ATRÁS dela (oclusão limpa pelo recorte) e
 *     DE MOTO NOVA? na frente. Fecha com o farol estourando em branco (→ cena 03).
 */
const MOTO = {w: 667, h: 1153};
const FLOOR = 1240; // contato dos pneus // recorte limpo (Flow, fundo magenta)
const HEAD = {x: 0.7, y: 0.45}; // farol no recorte (frações)
const FS = 250;
const FROM = [
  {x: -240, y: -380, r: -36},
  {x: 140, y: 460, r: 28},
  {x: -60, y: -440, r: 16},
  {x: 200, y: 420, r: -24},
  {x: -170, y: 360, r: 30},
  {x: 90, y: -420, r: -20},
  {x: 240, y: 380, r: 26},
];

const Word: React.FC<{f: number; txt: string; y: number; delay: number; exit: number; extra?: React.ReactNode}> = ({f, txt, y, delay, exit, extra}) => (
  <div style={{position: 'absolute', top: y, left: 0, right: 0, display: 'flex', justifyContent: 'center', ...TYPE.display, fontSize: FS, letterSpacing: -1, lineHeight: 1, color: '#FFFFFF'}}>
    {txt.split('').map((ch, i) => {
      const p = settle(f, delay + i * 2, 150);
      const fr = FROM[i % FROM.length];
      const ex = prog(f, exit + i * 1.5, exit + 18 + i * 1.5, EASE.in);
      return (
        <span
          key={i}
          style={{
            display: 'inline-block',
            transform: `translate(${fr.x * (1 - p)}px, ${fr.y * (1 - p) - ex * 900}px) rotate(${fr.r * (1 - p)}deg)`,
            opacity: Math.min(1, p * 2) * (1 - ex),
            filter: p < 0.85 || ex > 0.05 ? `blur(${(1 - p) * 10 + ex * 8}px)` : undefined,
          }}
        >
          {ch}
        </span>
      );
    })}
    {extra}
  </div>
);

const Mono: React.FC<{txt: string; p: number; out?: number; size: number; y: number; fade: number}> = ({txt, p, out = 0, size, y, fade}) => (
  <div style={{position: 'absolute', top: y, left: 0, right: 0, textAlign: 'center', overflow: 'hidden', height: size * 1.05, opacity: 1 - fade}}>
    <div style={{...(size >= 90 ? TYPE.display : TYPE.text), fontWeight: size >= 90 ? 850 : 800, fontSize: size, lineHeight: `${size * 1.05}px`, letterSpacing: -size * 0.005, color: '#FFFFFF', transform: `translateY(${(1 - p) * 135 - out * 135}%)`}}>{txt}</div>
  </div>
);

export const A_Premio: React.FC = () => {
  const f = useCurrentFrame();
  const t = (x: number) => s(x);
  const P = t(CUES.premio);

  // ---------- CENA 01 ----------
  const kicker = prog(f, 0, 18, EASE.snap);
  const exit1 = P - 18;
  const q = pop(f, 30, {damping: 10, stiffness: 200});
  const qEx = prog(f, exit1 + 12, exit1 + 30, EASE.in);
  const cityIn = prog(f, 0, 24, EASE.out) * (1 - prog(f, exit1, exit1 + 24, EASE.in));

  // ---------- CENA 02 ----------
  const motoIn = settle(f, P - 6, 60);
  const light = prog(f, P, P + 70, EASE.inOut);
  const push = 1 + prog(f, P, t(CUES.dezAnos), (x) => x) * 0.07;
  const n3112 = settle(f, P + 30, 130);
  const n3112out = prog(f, t(CUES.premio2027) - 16, t(CUES.premio2027) + 4, EASE.in);
  const n2027 = settle(f, t(CUES.premio2027) - 4, 130);
  const lab = prog(f, P + 24, P + 48, EASE.snap);
  const motoTxt = prog(f, t(CUES.premioMoto), t(CUES.premioMoto + 0.4), EASE.snap);
  const motoTxt2 = prog(f, t(CUES.premioMoto + 0.12), t(CUES.premioMoto + 0.52), EASE.snap);
  const isso = pop(f, t(CUES.premioIsso), {damping: 12, stiffness: 190});
  const out2 = prog(f, t(CUES.dezAnos - 0.45), t(CUES.dezAnos - 0.15), EASE.in);
  const flash = prog(f, t(CUES.dezAnos - 0.5), t(CUES.dezAnos), EASE.in);

  const mw = 470;
  const mh = (mw * MOTO.h) / MOTO.w;
  const mx = 540 - mw / 2 + 20;
  const my = FLOOR - mh; // apoiada no chão (sem flutuar)
  const headX = mx + HEAD.x * mw;
  const headY = my + HEAD.y * mh;

  return (
    <AbsoluteFill style={{background: COLORS.navyDeep, overflow: 'hidden'}}>
      {/* foto real da cidade (quando enviada) atrás do nome, escurecida para leitura */}
      {FOTO_CIDADE && f < P + 20 && (
        <AbsoluteFill style={{opacity: cityIn}}>
          <Img src={staticFile(FOTO_CIDADE)} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${1.12 - f * 0.0007})`}} />
          <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,20,63,0.55) 0%, rgba(0,20,63,0.35) 40%, rgba(0,20,63,0.8) 100%)'}} />
        </AbsoluteFill>
      )}
      {/* faixa de luz vertical atrás do herói */}
      <div style={{position: 'absolute', left: 540 - 380, top: 0, width: 760, height: 1920, background: 'linear-gradient(90deg, rgba(0,96,160,0) 0%, rgba(0,96,160,0.35) 50%, rgba(0,96,160,0) 100%)', opacity: motoIn}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: FLOOR, bottom: 0, background: 'radial-gradient(ellipse 60% 220px at 50% 0%, rgba(60,130,210,0.35) 0%, rgba(0,40,110,0.12) 50%, rgba(0,20,63,0) 100%)', opacity: motoIn}} />

      {/* ----- CENA 01 ----- */}
      {f < P + 20 && (
        <>
          <div style={{position: 'absolute', top: 560, left: 0, right: 0, textAlign: 'center', overflow: 'hidden', height: 96}}>
            <div style={{...TYPE.text, fontWeight: 700, fontSize: 72, letterSpacing: -2, color: '#BFE3FF', transform: `translateY(${(1 - kicker) * 135 - prog(f, exit1, exit1 + 16, EASE.in) * 135}%)`}}>Tá sabendo,</div>
          </div>
          <Word f={f} txt="JOAQUIM" y={640} delay={-8} exit={exit1} />
          <Word
            f={f}
            txt="TÁVORA"
            y={895}
            delay={2}
            exit={exit1 + 4}
            extra={<span style={{display: 'inline-block', color: COLORS.red, marginLeft: 4, transform: `scale(${q}) rotate(${(1 - q) * -30}deg) translateY(${qEx * -900}px)`, transformOrigin: '30% 90%', opacity: 1 - qEx}}>?</span>}
          />
        </>
      )}

      {/* ----- CENA 02 ----- */}
      {f >= P - 8 && (
        <AbsoluteFill style={{transform: `scale(${push})`, transformOrigin: `${headX}px ${headY}px`}}>
          <div style={{position: 'absolute', top: 228, left: 0, right: 0, textAlign: 'center', overflow: 'hidden', height: 60, opacity: 1 - out2}}>
            <div style={{...TYPE.label, fontSize: 40, letterSpacing: 10, color: '#BFE3FF', transform: `translateY(${(1 - lab) * 135}%)`}}>
              {f < t(CUES.premio2027) - 8 ? 'NO DIA' : 'COMECE'}
            </div>
          </div>
          <Mono txt="31/12" p={n3112} out={n3112out} size={250} y={290} fade={out2} />
          <Mono txt="2027" p={n2027} size={270} y={280} fade={out2} />

          <div style={{position: 'absolute', left: mx, top: FLOOR, width: mw, height: mh, transform: 'scaleY(-1)', transformOrigin: '50% 0%', opacity: 0.16 * motoIn, WebkitMaskImage: 'linear-gradient(0deg, rgba(0,0,0,0) 80%, rgba(0,0,0,1) 100%)', filter: 'blur(2px)'}}>
            <Img src={staticFile('moto/tres-quartos-frente-b.png')} style={{width: '100%', height: '100%', filter: `brightness(${lerp(0.25, 1, light)})`}} />
          </div>
          <div style={{position: 'absolute', left: mx + mw * 0.55, top: FLOOR - 10, width: 150, height: 20, borderRadius: '50%', background: 'radial-gradient(ellipse at center, rgba(0,0,0,0.7), rgba(0,0,0,0) 70%)', filter: 'blur(3px)', opacity: motoIn}} />
          <div style={{position: 'absolute', left: mx + 40, top: FLOOR - 28, width: mw - 80, height: 56, borderRadius: '50%', background: 'radial-gradient(ellipse at center, rgba(0,0,0,0.55), rgba(0,0,0,0) 70%)', filter: 'blur(8px)', opacity: motoIn}} />
          <div style={{position: 'absolute', left: mx, top: my, width: mw, height: mh, opacity: Math.min(1, motoIn * 1.4)}}>
            <Img src={staticFile('moto/tres-quartos-frente-b.png')} style={{width: '100%', height: '100%', filter: `brightness(${lerp(0.25, 1, light)})`}} />
            <div
              style={{
                position: 'absolute',
                inset: 0,
                WebkitMaskImage: `url(${staticFile('moto/tres-quartos-frente-b.png')})`,
                WebkitMaskSize: '100% 100%',
                background: `linear-gradient(100deg, rgba(160,210,255,0) ${lerp(-30, 130, light) - 14}%, rgba(190,225,255,0.55) ${lerp(-30, 130, light)}%, rgba(160,210,255,0) ${lerp(-30, 130, light) + 14}%)`,
                mixBlendMode: 'screen',
              }}
            />
          </div>

          <Mono txt="DE MOTO" p={motoTxt} size={140} y={1345} fade={out2} />
          <Mono txt="NOVA?" p={motoTxt2} size={140} y={1485} fade={out2} />
          <div style={{position: 'absolute', left: 0, right: 0, top: 1268, display: 'flex', justifyContent: 'center', transform: `scale(${isso}) rotate(${(1 - isso) * -8}deg)`, opacity: Math.min(1, isso * 1.4) * (1 - out2)}}>
            <div style={{background: COLORS.red, color: '#fff', ...TYPE.text, fontWeight: 800, fontSize: 40, padding: '12px 26px', borderRadius: 14, letterSpacing: 0.5}}>É ISSO MESMO!</div>
          </div>
        </AbsoluteFill>
      )}

      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at ${headX}px ${headY}px, rgba(255,255,255,1) ${lerp(0, 70, flash)}%, rgba(255,255,255,${flash}) ${lerp(10, 100, flash)}%)`,
          opacity: flash,
        }}
      />
    </AbsoluteFill>
  );
};
