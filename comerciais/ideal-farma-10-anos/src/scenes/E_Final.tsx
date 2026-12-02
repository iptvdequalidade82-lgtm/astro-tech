import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {COLORS, CUES, FONT, PROMO, s} from '../config';
import {EASE, lerp, pop, prog, settle} from '../lib/motion';

/**
 * CENA 08 — Encerramento (key visual da campanha; também funciona como peça estática).
 * Profundidade em 3 planos com oclusão real: o "10" de vidro fica ATRÁS da moto
 * (camada da moto com alfa por cima dele). A informação promocional vive num cartão
 * branco ancorado na base, com grid único (margens de 70 px) — nada solto sobre a moto.
 * Hierarquia: marca → 10 anos → moto (herói) → chamada → sorteio + CTA → mecânica.
 */
const MOTO = {cy: 760}; // centro da luz atrás do herói
const M = 70; // margem lateral do grid

const MW = 520; // largura do recorte da moto na tela
const MH = (MW * 1136) / 650;
const Moto: React.FC<{reveal: number; push: number}> = ({reveal, push}) => (
  <div
    style={{
      position: 'absolute',
      left: 1080 - 70 - MW + 30,
      top: 1170 - MH + lerp(90, 0, reveal),
      width: MW,
      height: MH,
      transform: `scale(${push})`,
      transformOrigin: '50% 100%',
      opacity: reveal,
    }}
  >
    <Img src={staticFile('moto/tres-quartos-frente-b.png')} style={{width: '100%', height: '100%'}} />
  </div>
);

export const E_Final: React.FC = () => {
  const f = useCurrentFrame();
  const E = s(CUES.encerramento);
  const PA = s(CUES.proximoAno);

  const reveal = settle(f, E - 22, 70);
  const push = 1 + prog(f, E - 22, s(CUES.fim), (x) => x) * 0.035;
  const ten = settle(f, E + 4, 80);
  const tenTilt = (1 - pop(f, E + 4, {damping: 14, stiffness: 110})) * 30;
  const shine10 = lerp(-40, 140, prog(f, E + 40, E + 90, EASE.inOut));
  const logo = pop(f, E - 6, {damping: 13, stiffness: 150});
  const kicker = prog(f, E + 20, E + 46, EASE.snap);

  const head = prog(f, PA - 4, PA + 22, EASE.snap);
  const card = settle(f, PA + 26, 120);
  const date = prog(f, PA + 40, PA + 64, EASE.snap);
  const mec = prog(f, PA + 58, PA + 84, EASE.snap);
  const cta = pop(f, PA + 70, {damping: 12, stiffness: 170});
  const breathe = f > PA + 140 ? 1 + Math.sin((f - PA - 140) / 14) * 0.015 : 1;
  const shine = lerp(-30, 130, prog(f, PA + 110, PA + 150, EASE.inOut));

  return (
    <AbsoluteFill style={{background: COLORS.navyDeep, overflow: 'hidden'}}>
      {/* luz de estúdio atrás do herói */}
      <div style={{position: 'absolute', left: 540 - 620, top: MOTO.cy - 700, width: 1240, height: 1240, borderRadius: '50%', background: 'radial-gradient(circle, rgba(0,128,192,0.35) 0%, rgba(0,96,160,0.12) 45%, rgba(0,20,63,0) 70%)', opacity: reveal}} />


      {/* plano 2: "10" de vidro atrás da moto */}
      <div style={{position: 'absolute', inset: 0, perspective: 1400}}>
        <div
          style={{
            position: 'absolute',
            left: 70,
            top: 470 + lerp(260, 0, ten),
            width: 520,
            height: 679,
            transform: `rotateX(${tenTilt}deg) scale(${push})`,
            transformOrigin: '50% 100%',
            opacity: Math.min(1, ten * 1.4) * 0.92,
          }}
        >
          <Img src={staticFile('flow/numero-10.png')} style={{width: '100%', height: '100%'}} />
          <div
            style={{
              position: 'absolute',
              inset: 0,
              WebkitMaskImage: `url(${staticFile('flow/numero-10.png')})`,
              WebkitMaskSize: '100% 100%',
              background: `linear-gradient(110deg, rgba(255,255,255,0) ${shine10 - 12}%, rgba(255,255,255,0.5) ${shine10}%, rgba(255,255,255,0) ${shine10 + 12}%)`,
            }}
          />
        </div>
      </div>

      {/* plano 3: parte superior da moto por cima do "10" (oclusão) */}
      <div style={{position: 'absolute', left: 1080 - 70 - MW + 60, top: 1140, width: MW - 40, height: 56, borderRadius: '50%', background: 'radial-gradient(ellipse at center, rgba(0,0,0,0.5), rgba(0,0,0,0) 70%)', filter: 'blur(8px)', opacity: reveal}} />
      <Moto reveal={reveal} push={push} />

      {/* marca */}
      <div style={{position: 'absolute', top: 210, left: 70, width: 170, height: 170, transform: `translateY(${(1 - logo) * -40}px) scale(${0.85 + 0.15 * logo})`, opacity: Math.min(1, logo * 1.5)}}>
        <div style={{position: 'absolute', inset: 0, borderRadius: 36, background: '#FFFFFF', boxShadow: '0 10px 24px rgba(0,10,40,0.35)'}} />
        <Img src={staticFile('brand/logo-ideal-farma.png')} style={{position: 'absolute', left: 12, top: 6, width: 146, height: 146, objectFit: 'contain'}} />
      </div>
      <div style={{position: 'absolute', top: 222, left: 270, overflow: 'hidden', height: 150}}>
        <div style={{fontFamily: FONT, fontWeight: 800, fontSize: 30, lineHeight: '40px', letterSpacing: 6, color: COLORS.gold, transform: `translateY(${(1 - kicker) * 135}%)`}}>10 ANOS</div>
        <div style={{fontFamily: FONT, fontWeight: 700, fontSize: 46, lineHeight: '52px', letterSpacing: -1, color: '#FFFFFF', transform: `translateY(${(1 - kicker) * 135}%)`}}>
          de história
          <br />
          com você.
        </div>
      </div>

      {/* chamada */}
      <div style={{position: 'absolute', top: 1120, left: 0, right: 0, height: 150, background: 'linear-gradient(180deg, rgba(0,20,63,0) 0%, rgba(0,20,63,0.85) 60%)'}} />
      <div style={{position: 'absolute', top: 1150, left: 0, right: 0, textAlign: 'center', overflow: 'hidden', height: 110}}>
        <div style={{fontFamily: FONT, fontWeight: 800, fontSize: 96, lineHeight: '110px', letterSpacing: -4, color: '#FFFFFF', transform: `translateY(${(1 - head) * 135}%)`}}>
          De moto nova<span style={{color: COLORS.red}}>?</span>
        </div>
      </div>

      {/* cartão de informações (grid com margens de 70 px) */}
      <div
        style={{
          position: 'absolute',
          left: M,
          right: M,
          top: 1275,
          height: 220,
          borderRadius: 36,
          background: '#FFFFFF',
          boxShadow: '0 -6px 30px rgba(0,10,40,0.25)',
          transform: `translateY(${lerp(720, 0, card)}px)`,
          overflow: 'hidden',
        }}
      >
        {/* linha 1: data + CTA */}
        <div style={{position: 'absolute', left: 40, top: 26, overflow: 'hidden', height: 110}}>
          <div style={{transform: `translateY(${(1 - date) * 135}%)`, fontFamily: FONT}}>
            <div style={{fontWeight: 800, fontSize: 24, letterSpacing: 5, color: COLORS.gold, lineHeight: '30px'}}>SORTEIO</div>
            <div style={{fontWeight: 800, fontSize: 78, letterSpacing: -3, color: COLORS.navy, lineHeight: '80px'}}>31/12</div>
          </div>
        </div>
        <div
          style={{
            position: 'absolute',
            right: 36,
            top: 40,
            height: 84,
            padding: '0 44px',
            borderRadius: 42,
            background: COLORS.red,
            display: 'flex',
            alignItems: 'center',
            fontFamily: FONT,
            fontWeight: 800,
            fontSize: 44,
            color: '#FFFFFF',
            letterSpacing: 1,
            overflow: 'hidden',
            transform: `scale(${cta * breathe})`,
            opacity: Math.min(1, cta * 1.5),
          }}
        >
          PARTICIPE!
          <div style={{position: 'absolute', inset: 0, background: `linear-gradient(105deg, rgba(255,255,255,0) ${shine - 12}%, rgba(255,255,255,0.45) ${shine}%, rgba(255,255,255,0) ${shine + 12}%)`}} />
        </div>
        {/* divisória */}
        <div style={{position: 'absolute', left: 40, right: 40, top: 146, height: 2, background: '#E3EAF3', transform: `scaleX(${mec})`, transformOrigin: 'left'}} />
        {/* linha 2: mecânica */}
        <div style={{position: 'absolute', left: 40, right: 40, top: 160, overflow: 'hidden', height: 46}}>
          <div style={{fontFamily: FONT, fontWeight: 600, fontSize: 33, lineHeight: '46px', color: COLORS.ink, letterSpacing: -0.3, transform: `translateY(${(1 - mec) * 135}%)`}}>
            A cada <b style={{fontWeight: 800, color: COLORS.navy}}>R$ 50</b> em compras, ganhe <b style={{fontWeight: 800, color: COLORS.navy}}>1 cupom</b>.
          </div>
        </div>
      </div>
      {PROMO.textoLegal && (
        <div style={{position: 'absolute', top: 1504, left: M, right: M, textAlign: 'center', fontFamily: FONT, fontSize: 18, color: 'rgba(255,255,255,0.7)'}}>{PROMO.textoLegal}</div>
      )}
    </AbsoluteFill>
  );
};
