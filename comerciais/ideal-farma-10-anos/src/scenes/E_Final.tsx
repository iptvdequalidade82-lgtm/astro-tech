import React from 'react';
import {AbsoluteFill, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {COLORS, CUES, FONT, PROMO, s} from '../config';
import {EASE, lerp, pop, prog, settle} from '../lib/motion';

/**
 * CENA 08 — Encerramento (key visual da campanha, utilizável como peça estática).
 * Os cupons voam para cima e revelam a moto (vídeo Flow, quase parado, com a luz viva).
 * Hierarquia: logotipo → 10 ANOS DE HISTÓRIA COM VOCÊ → moto → SORTEIO 31/12 →
 * mecânica → PARTICIPE!. Tudo dentro das áreas seguras do Reels.
 */
export const E_Final: React.FC = () => {
  const f = useCurrentFrame();
  const E = s(CUES.encerramento);
  const PA = s(CUES.proximoAno);

  const reveal = settle(f, E - 20, 70);
  const card = pop(f, E + 6, {damping: 13, stiffness: 150});
  const ten = settle(f, E + 24, 110);
  const tl1 = prog(f, E + 30, E + 54, EASE.snap);
  const tl2 = prog(f, E + 38, E + 62, EASE.snap);
  const novo = prog(f, PA, PA + 28, EASE.snap);
  const sorteio = pop(f, PA + 50, {damping: 12, stiffness: 170});
  const mec = prog(f, PA + 70, PA + 96, EASE.snap);
  const cta = pop(f, PA + 100, {damping: 11, stiffness: 160});
  const pulse = f > PA + 160 ? 1 + Math.max(0, Math.sin((f - PA - 160) / 9)) * 0.03 : 1;
  const shine = lerp(-30, 130, prog(f, PA + 130, PA + 170, EASE.inOut));

  const Line: React.FC<{y: number; size: number; p: number; children: React.ReactNode; color?: string; w?: number; ls?: number}> = ({y, size, p, children, color = '#FFFFFF', w = 800, ls = -0.04}) => (
    <div style={{position: 'absolute', top: y, left: 0, right: 0, textAlign: 'center', overflow: 'hidden', height: size * 1.15}}>
      <div style={{fontFamily: FONT, fontWeight: w, fontSize: size, lineHeight: `${size * 1.15}px`, letterSpacing: size * ls, color, transform: `translateY(${(1 - p) * 100}%)`}}>{children}</div>
    </div>
  );

  return (
    <AbsoluteFill style={{background: COLORS.navyDeep, overflow: 'hidden'}}>
      {/* moto: último trecho do vídeo de revelação, quase parado (a luz continua viva) */}
      <AbsoluteFill
        style={{
          transform: `translateY(${lerp(-10, -60, reveal)}px) scale(${lerp(0.58, 0.46, reveal)})`,
          WebkitMaskImage: 'radial-gradient(ellipse 46% 44% at 50% 45%, #000 74%, transparent 100%)',
          opacity: reveal,
        }}
      >
        <Sequence from={E - 30}>
          <OffthreadVideo src={staticFile('flow/moto-revelacao.mp4')} startFrom={s(6.4)} playbackRate={0.14} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
        </Sequence>
      </AbsoluteFill>

      {/* logotipo em cartão branco (o logo foi desenhado para fundo claro) */}
      <div style={{position: 'absolute', top: 210, left: 540 - 190, width: 380, height: 300, transform: `translateY(${(1 - card) * -60}px) scale(${0.85 + 0.15 * card})`, opacity: Math.min(1, card * 1.5)}}>
        <div style={{position: 'absolute', inset: 0, borderRadius: 40, background: '#FFFFFF', boxShadow: '0 12px 30px rgba(0,10,40,0.35)'}} />
        <Img src={staticFile('brand/logo-ideal-farma.png')} style={{position: 'absolute', left: 50, top: 10, width: 280, height: 280, objectFit: 'contain'}} />
      </div>

      {/* 10 ANOS DE HISTÓRIA COM VOCÊ */}
      <div style={{position: 'absolute', top: 545, left: 540 - 390, width: 780, height: 170}}>
        <div style={{position: 'absolute', left: 0, top: lerp(60, 0, ten), width: 130, height: 170, opacity: ten}}>
          <Img src={staticFile('flow/numero-10.png')} style={{width: '100%', height: '100%', objectFit: 'contain'}} />
        </div>
        <div style={{position: 'absolute', left: 150, top: 18, overflow: 'hidden', height: 70}}>
          <div style={{fontFamily: FONT, fontWeight: 800, fontSize: 60, lineHeight: '70px', letterSpacing: -1.5, color: '#FFFFFF', transform: `translateY(${(1 - tl1) * 100}%)`, whiteSpace: 'nowrap'}}>ANOS DE HISTÓRIA</div>
        </div>
        <div style={{position: 'absolute', left: 150, top: 88, overflow: 'hidden', height: 64}}>
          <div style={{fontFamily: FONT, fontWeight: 600, fontSize: 52, lineHeight: '64px', letterSpacing: -1, color: '#BFE3FF', transform: `translateY(${(1 - tl2) * 100}%)`, whiteSpace: 'nowrap'}}>com você.</div>
        </div>
      </div>

      {/* pergunta final sobre a moto */}
      <Line y={1180} size={84} p={novo}>DE MOTO NOVA?</Line>

      {/* sorteio + mecânica + CTA */}
      <div style={{position: 'absolute', top: 1285, left: 0, right: 0, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 22}}>
        <div style={{transform: `scale(${sorteio})`, opacity: Math.min(1, sorteio * 1.5), background: COLORS.gold, color: COLORS.navyDeep, fontFamily: FONT, fontWeight: 800, fontSize: 40, padding: '10px 28px', borderRadius: 50, letterSpacing: 1}}>SORTEIO 31/12</div>
      </div>
      <Line y={1362} size={38} p={mec} w={600} ls={-0.005}>
        A cada <b style={{fontWeight: 800}}>R$ 50</b> em compras, ganhe <b style={{fontWeight: 800}}>1 cupom</b>.
      </Line>
      <div style={{position: 'absolute', top: 1418, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
        <div
          style={{
            position: 'relative',
            overflow: 'hidden',
            background: COLORS.red,
            color: '#fff',
            fontFamily: FONT,
            fontWeight: 800,
            fontSize: 50,
            letterSpacing: 1,
            padding: '10px 60px',
            borderRadius: 60,
            transform: `scale(${cta * pulse})`,
            opacity: Math.min(1, cta * 1.5),
            boxShadow: '0 10px 30px rgba(222,16,17,0.35)',
          }}
        >
          PARTICIPE!
          <div style={{position: 'absolute', inset: 0, background: `linear-gradient(105deg, rgba(255,255,255,0) ${shine - 12}%, rgba(255,255,255,0.45) ${shine}%, rgba(255,255,255,0) ${shine + 12}%)`}} />
        </div>
      </div>
      {PROMO.textoLegal && (
        <div style={{position: 'absolute', top: 1496, left: 80, right: 80, textAlign: 'center', fontFamily: FONT, fontSize: 20, color: 'rgba(255,255,255,0.7)'}}>{PROMO.textoLegal}</div>
      )}
    </AbsoluteFill>
  );
};
