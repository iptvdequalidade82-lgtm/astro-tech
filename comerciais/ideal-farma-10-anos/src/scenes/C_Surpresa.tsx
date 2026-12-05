import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {COLORS, FONT, s, TYPE} from '../config';
import {useCues} from '../versao';
import {EASE, lerp, pop, prog, settle} from '../lib/motion';
import {StudioFloor} from '../components/StudioFloor';

/**
 * CENA 05 — "preparamos uma surpresa incrível!"
 * O ponto de luz da linha do tempo se abre em círculo azul-profundo. A moto volta
 * num enquadramento novo: plano de detalhe do painel frontal e do farol, com a
 * câmera descendo devagar (travelling vertical) e uma luz atravessando a carroceria.
 * Sem vídeo e sem o letreiro gerado pela IA. Tipografia em camadas, com antecipação.
 */
const DOT = {x: 153, y: 1270};
const MOTO = {w: 1383, h: 1146}; // perfil lateral (frente à direita)

export const C_Surpresa: React.FC = () => {
  const CUES = useCues();
  const f = useCurrentFrame();
  const S = s(CUES.surpresa);
  const E = s(CUES.participar);
  const I = s(CUES.surpresaIncrivel);
  const open = prog(f, S - 2, S + 26, EASE.inOut);
  const r = lerp(0, 2300, open);
  const kick = prog(f, S + 20, S + 46, EASE.snap);
  const l1 = prog(f, I - 40, I - 12, EASE.snap);
  const antic = prog(f, I - 8, I, EASE.inOut);
  const big = pop(f, I, {damping: 11, stiffness: 170});
  // EMPINADA no "INCRÍVEL!": antecipação (afunda a frente) → empina → segura → desce e quica
  // SAÍDA EMPINANDO: no "INCRÍVEL!" a moto comprime a frente (antecipação), empina
  // girando sobre a roda de trás e acelera para fora do quadro, levando a cena embora.
  const dipIn = prog(f, I - 10, I - 2, EASE.inOut) * (1 - prog(f, I - 2, I + 3));
  const lift = settle(f, I - 2, 170); // empina e se mantém no alto
  const go = prog(f, I + 8, E - 4, EASE.in); // acelera para a direita
  const wobble = Math.sin(Math.max(0, f - I) / 5) * 1.2 * lift;
  const wheelie = -17 * lift + 1.6 * dipIn + wobble; // graus (negativo = frente sobe)
  const exitX = go * go * 1700;
  const flash = prog(f, E - 10, E, EASE.in);

  // plano de detalhe: moto grande, câmera desce do guidão até o farol
  const mw = 1000;
  const mh = (mw * MOTO.h) / MOTO.w;
  const travel = prog(f, S, E, (x) => x);
  const arrive = settle(f, S + 6, 60);
  const mx = lerp(-1100, 40, arrive) + travel * 40 + exitX; // entra pela esquerda, sai empinando pela direita
  const my = 1160 - mh; // pneus no chão
  const light = lerp(-30, 130, prog(f, S + 20, S + 110, EASE.inOut));
  

  return (
    <AbsoluteFill style={{clipPath: `circle(${r}px at ${DOT.x}px ${DOT.y}px)`, background: COLORS.navyDeep}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 1920, background: 'linear-gradient(90deg, rgba(0,96,160,0) 0%, rgba(0,96,160,0.4) 60%, rgba(0,96,160,0) 100%)'}} />
      <>
      {/* rastros de velocidade na saída */}
      {go > 0.02 &&
        [0, 1, 2, 3, 4].map((i) => (
          <div key={i} style={{position: 'absolute', left: mx - 260 - i * 40, top: 1160 - 90 - i * 70 - lift * i * 18, width: 240 + i * 30, height: 4, borderRadius: 2, background: 'linear-gradient(90deg, rgba(190,225,255,0), rgba(190,225,255,0.7))', opacity: Math.min(1, go * 3) * (1 - go * 0.6)}} />
        ))}
      <StudioFloor horizon={1160 - 60} rear={{x: mx + mw * 0.12, y: 1160}} front={{x: mx + mw * 0.87, y: 1160}} wheelW={mw * 0.16} frontLift={lift} />
      <div style={{position: 'absolute', left: mx, top: my, width: mw, height: mh, transform: `rotate(${wheelie}deg)`, transformOrigin: '12% 99%', filter: arrive < 0.97 ? `blur(${(1 - arrive) * 6}px)` : go > 0.05 ? `blur(${Math.min(9, go * 12)}px)` : undefined}}>
        <Img src={staticFile('moto/perfil-dir.png')} style={{width: '100%', height: '100%'}} />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            WebkitMaskImage: `url(${staticFile('moto/perfil-dir.png')})`,
            WebkitMaskSize: '100% 100%',
            background: `linear-gradient(115deg, rgba(190,225,255,0) ${light - 10}%, rgba(190,225,255,0.5) ${light}%, rgba(190,225,255,0) ${light + 10}%)`,
            mixBlendMode: 'screen',
          }}
        />
      </div>
      </>

      <div style={{position: 'absolute', top: 290, left: 0, right: 0, textAlign: 'center', overflow: 'hidden', height: 70}}>
        <div style={{...TYPE.label, fontSize: 46, letterSpacing: 10, color: '#BFE3FF', transform: `translateY(${(1 - kick) * 135 + prog(f, I - 6, I + 8, EASE.in) * -135}%)`}}>PARA CELEBRAR</div>
      </div>
      <div style={{position: 'absolute', top: 1240, left: 0, right: 0, textAlign: 'center', overflow: 'hidden', height: 150}}>
        <div style={{...TYPE.display, fontSize: 144, lineHeight: '177px', letterSpacing: -1, color: '#FFFFFF', transform: `translateY(${(1 - l1) * 135}%)`}}>UMA SURPRESA</div>
      </div>
      {f >= I - 8 && (
        <div style={{position: 'absolute', top: 1380, left: 0, right: 0, textAlign: 'center', ...TYPE.display, fontSize: 219, lineHeight: 1, letterSpacing: -1, color: '#FFFFFF', transform: `scale(${(1 - antic * 0.06) * (0.7 + 0.3 * big)})`, opacity: Math.min(1, big * 1.6)}}>
          INCRÍVEL<span style={{color: COLORS.red}}>!</span>
        </div>
      )}
      <AbsoluteFill style={{background: '#FFFFFF', opacity: flash}} />
    </AbsoluteFill>
  );
};
