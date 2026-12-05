import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {COLORS, FONT, PROMO, s, TYPE} from '../config';
import {useCues} from '../versao';
import {EASE, lerp, pop, prog, settle} from '../lib/motion';
import {Balloons} from '../components/Balloons';
import {BALAO_IMG} from '../config';

/**
 * CENA 08 — Encerramento: "showroom".
 * Uma cortina branca desce sobre o azul e para na linha do chão: em cima, estúdio
 * branco (o logotipo aparece em seu fundo original, sem placa); embaixo, o painel azul
 * institucional com o sorteio. A moto entra de lado, desacelera e "assenta" na
 * suspensão (antecipação + follow-through) sobre o chão espelhado, na frente de um
 * "2027" monumental que acende em azul quando a narração diz "próximo ano".
 */
const FLOOR = 1196; // chão do estúdio (contato dos pneus)
const PANEL = 1282; // topo do painel azul
const MW = 800; // moto de perfil (frente para a esquerda)
const MH = (MW * 1243) / 1544;
const MX = 540 - MW / 2 + 10;

export const E_Final: React.FC = () => {
  const CUES = useCues();
  const f = useCurrentFrame();
  const E = s(CUES.encerramento);
  const PA = s(CUES.proximoAno);

  // cortina branca
  const curtain = prog(f, E - 26, E + 4, EASE.inOut);
  const curtainY = lerp(-1920, 0, curtain);

  // moto entra da direita, freia e assenta
  const drive = settle(f, E + 2, 75);
  const mx = lerp(MX + 1250, MX, drive);
  const speed = Math.abs(lerp(MX + 1250, MX, settle(f - 1, E + 2, 75)) - mx);
  const brake = f > E + 22 ? (1 - pop(f, E + 22, {damping: 9, stiffness: 160})) : 0; // mergulho de frente ao frear
  const pitch = -brake * 1.6;

  const logo = pop(f, E + 8, {damping: 13, stiffness: 150});
  const k1 = prog(f, E + 22, E + 46, EASE.snap);
  const year = settle(f, E + 30, 100);
  const yearLit = prog(f, PA - 4, PA + 26, EASE.inOut);
  const k2 = prog(f, PA + 6, PA + 30, EASE.snap);

  const date = prog(f, E + 46, E + 72, EASE.snap);
  const cta = pop(f, PA + 30, {damping: 12, stiffness: 170});
  const mec = prog(f, E + 64, E + 90, EASE.snap);
  const pulse = f > PA + 120 ? 1 + Math.sin((f - PA - 120) / 13) * 0.018 : 1;
  const shine = lerp(-30, 130, prog(f, PA + 96, PA + 136, EASE.inOut));
  const push = 1 + prog(f, E, s(CUES.fim), (x) => x) * 0.025;

  const yearColor = `rgb(${Math.round(lerp(226, 0, yearLit))},${Math.round(lerp(236, 128, yearLit))},${Math.round(lerp(246, 192, yearLit))})`;

  return (
    <AbsoluteFill style={{background: COLORS.navyDeep, overflow: 'hidden'}}>
      {/* estúdio branco (cortina) */}
      <div style={{position: 'absolute', left: 0, right: 0, top: curtainY, height: PANEL, background: 'linear-gradient(180deg, #FFFFFF 0%, #F6F9FC 62%, #E9EFF6 100%)', overflow: 'hidden'}}>
        <div style={{position: 'absolute', inset: 0, transform: `scale(${push})`, transformOrigin: `540px ${FLOOR}px`}}>
          {/* balões ao fundo (atrás de tudo, em profundidade) */}
          <Balloons
            f={f}
            start={E + 16}
            from={1500}
            to={-700}
            fadeAbove={540}
            img={BALAO_IMG}
            items={[
              {x: 70, size: 110, color: 'blue', delay: 0, depth: 0.45, drift: 0.4},
              {x: 1010, size: 120, color: 'red', delay: 12, depth: 0.5, drift: 0.4},
              {x: 40, size: 90, color: 'gold', delay: 40, depth: 0.35, drift: 0.3},
              {x: 1040, size: 95, color: 'white', delay: 64, depth: 0.35, drift: 0.3},
              {x: 90, size: 100, color: 'red', delay: 110, depth: 0.4, drift: 0.4},
              {x: 995, size: 105, color: 'blue', delay: 140, depth: 0.4, drift: 0.4},
            ]}
          />
          {/* 2027 monumental atrás da moto */}
          <div style={{position: 'absolute', left: 0, right: 0, top: 560 + lerp(120, 0, year), textAlign: 'center', ...TYPE.display, fontSize: 448, lineHeight: 1, letterSpacing: -1, color: yearColor, opacity: year}}>2027</div>

          {/* reflexo no chão */}
          <div
            style={{
              position: 'absolute',
              left: mx,
              top: FLOOR,
              width: MW,
              height: MH,
              transform: `scaleY(-1) rotate(${-pitch}deg)`,
              transformOrigin: '50% 0%',
              opacity: 0.18,
              WebkitMaskImage: 'linear-gradient(0deg, rgba(0,0,0,0) 82%, rgba(0,0,0,1) 100%)',
              filter: `blur(${2 + Math.min(10, speed / 4)}px)`,
            }}
          >
            <Img src={staticFile('moto/perfil-esq.png')} style={{width: '100%', height: '100%'}} />
          </div>
          {/* sombra de contato (duas camadas) */}
          <div style={{position: 'absolute', left: mx + 40, top: FLOOR - 24, width: MW - 80, height: 48, borderRadius: '50%', background: 'radial-gradient(ellipse at center, rgba(0,30,70,0.28), rgba(0,30,70,0) 70%)', filter: 'blur(8px)'}} />
          {[0.17, 0.8].map((x, i) => (
            <div key={i} style={{position: 'absolute', left: mx + MW * x - 90, top: FLOOR - 10, width: 180, height: 20, borderRadius: '50%', background: 'radial-gradient(ellipse at center, rgba(0,20,50,0.5), rgba(0,20,50,0) 70%)', filter: 'blur(3px)'}} />
          ))}
          {/* moto */}
          <div
            style={{
              position: 'absolute',
              left: mx,
              top: FLOOR - MH,
              width: MW,
              height: MH,
              transform: `rotate(${pitch}deg)`,
              transformOrigin: '80% 100%',
              filter: speed > 2 ? `blur(${Math.min(8, speed / 6)}px)` : undefined,
            }}
          >
            <Img src={staticFile('moto/perfil-esq.png')} style={{width: '100%', height: '100%'}} />
          </div>
        </div>

        {/* logotipo no fundo branco original */}
        <div style={{position: 'absolute', left: 540 - 120, top: 196, width: 240, height: 240, transform: `translateY(${(1 - logo) * -50}px) scale(${0.85 + 0.15 * logo})`, opacity: Math.min(1, logo * 1.5)}}>
          <Img src={staticFile('brand/logo-ideal-farma.png')} style={{width: '100%', height: '100%', objectFit: 'contain'}} />
        </div>
        <div style={{position: 'absolute', top: 446, left: 0, right: 0, textAlign: 'center', overflow: 'hidden', height: 52}}>
          <div style={{...TYPE.label, fontSize: 30, lineHeight: '52px', letterSpacing: 4, color: COLORS.navy, transform: `translateY(${(1 - k1) * 135 - k2 * 135}%)`}}>
            <span style={{color: COLORS.blue}}>10 ANOS</span> DE HISTÓRIA COM VOCÊ
          </div>
        </div>
        <div style={{position: 'absolute', top: 446, left: 0, right: 0, textAlign: 'center', overflow: 'hidden', height: 52}}>
          <div style={{...TYPE.text, fontWeight: 750, fontSize: 34, lineHeight: '52px', letterSpacing: 0.5, color: COLORS.navy, transform: `translateY(${(1 - k2) * 135}%)`}}>
            E SE O PRÓXIMO ANO COMEÇAR DE <span style={{color: COLORS.red}}>MOTO NOVA?</span>
          </div>
        </div>
      </div>

      {/* painel azul: sorteio + CTA + mecânica */}
      <div style={{position: 'absolute', left: 70, top: PANEL + 46, overflow: 'hidden', height: 130}}>
        <div style={{transform: `translateY(${(1 - date) * 135}%)`, ...TYPE.text}}>
          <div style={{fontWeight: 800, fontSize: 26, letterSpacing: 7, color: COLORS.gold, lineHeight: '34px'}}>SORTEIO</div>
          <div style={{...TYPE.display, fontSize: 124, letterSpacing: -1, color: '#FFFFFF', lineHeight: '104px'}}>30/12</div>
        </div>
      </div>
      <div
        style={{
          position: 'absolute',
          right: 70,
          top: PANEL + 70,
          height: 96,
          padding: '0 50px',
          borderRadius: 48,
          background: COLORS.red,
          display: 'flex',
          alignItems: 'center',
          ...TYPE.text,
          fontWeight: 800,
          fontSize: 46,
          letterSpacing: 1,
          color: '#FFFFFF',
          overflow: 'hidden',
          transform: `scale(${cta * pulse})`,
          opacity: Math.min(1, cta * 1.5),
        }}
      >
        PARTICIPE!
        <div style={{position: 'absolute', inset: 0, background: `linear-gradient(105deg, rgba(255,255,255,0) ${shine - 12}%, rgba(255,255,255,0.45) ${shine}%, rgba(255,255,255,0) ${shine + 12}%)`}} />
      </div>
      <div style={{position: 'absolute', left: 70, right: 70, top: PANEL + 196, height: 2, background: 'rgba(255,255,255,0.18)', transform: `scaleX(${mec})`, transformOrigin: 'left'}} />
      <div style={{position: 'absolute', left: 70, right: 70, top: PANEL + 212, overflow: 'hidden', height: 48}}>
        <div style={{...TYPE.text, fontWeight: 600, fontSize: 34, lineHeight: '48px', color: '#D6E8FA', transform: `translateY(${(1 - mec) * 135}%)`}}>
          A cada <b style={{fontWeight: 800, color: '#FFFFFF'}}>R$ 50</b> em compras, ganhe <b style={{fontWeight: 800, color: '#FFFFFF'}}>1 cupom</b>.
        </div>
      </div>
      {PROMO.textoLegal && (
        <div style={{position: 'absolute', top: PANEL + 270, left: 70, right: 70, ...TYPE.text, fontSize: 18, color: 'rgba(255,255,255,0.6)'}}>{PROMO.textoLegal}</div>
      )}
    </AbsoluteFill>
  );
};
