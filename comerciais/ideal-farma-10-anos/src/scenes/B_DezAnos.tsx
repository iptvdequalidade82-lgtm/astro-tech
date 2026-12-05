import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {COLORS, FONT, s, TYPE} from '../config';
import {useCues} from '../versao';
import {EASE, lerp, pop, prog, settle} from '../lib/motion';
import {Balloons} from '../components/Balloons';
import {BALAO_IMG, FUNDO_FARMACIA} from '../config';
import {GlassPanel, PharmacyBG} from '../components/PharmacyBG';

/**
 * CENAS 03 + 04 — 10 anos e conexão emocional (plano contínuo em fundo claro).
 * 03: do branco do farol, o "10" (vidro azul com filete dourado, Flow) sobe do piso
 *     com a câmera inclinando (rotateX assentando com mola); a luz atravessa o número;
 *     "ANOS" se monta e o logotipo entra. Forma a assinatura da campanha.
 * 04: a assinatura recua para o topo (vira o selo da cena) e o ritmo desacelera:
 *     uma linha do tempo azul desce e cada palavra nasce num marco dela:
 *     CUIDADO · CONFIANÇA · HISTÓRIA. No fim, a linha se recolhe num ponto de luz,
 *     que abre o azul-profundo da cena 05.
 */
const TEN = {w: 649, h: 848};

export const B_DezAnos: React.FC = () => {
  const CUES = useCues();
  const f = useCurrentFrame();
  const t = (x: number) => s(x);
  const A = t(CUES.dezAnos);
  const H = t(CUES.historia);

  // ----- cena 03 -----
  const rise = settle(f, A + 4, 90);
  const tilt = (1 - pop(f, A + 4, {damping: 14, stiffness: 120})) * 38;
  const shine = lerp(-40, 140, prog(f, A + 40, A + 90, EASE.inOut));
  const anos = prog(f, A + 36, A + 64, EASE.snap);
  const logo = prog(f, A + 70, A + 100, EASE.snap);
  const goldLine = prog(f, A + 60, A + 96, EASE.out);

  // ----- assinatura recua para o topo (cena 04) -----
  const up = prog(f, H - 6, H + 34, EASE.inOut);
  const sigScale = lerp(1, 0.42, up);
  const sigY = lerp(0, -560, up);

  // ----- cena 04 -----
  const phrase1 = prog(f, H + 20, H + 50, EASE.snap);
  const phrase2 = prog(f, H + 30, H + 60, EASE.snap);
  const phraseOut = prog(f, t(CUES.cuidando) - 16, t(CUES.cuidando) + 4, EASE.in);
  const words = [
    {w: 'CUIDADO', at: t(CUES.cuidando)},
    {w: 'CONFIANÇA', at: t(CUES.atendendo)},
    {w: 'HISTÓRIA', at: t(CUES.construindo)},
  ];
  const lineGrow = prog(f, t(CUES.cuidando) - 10, t(CUES.construindo) + 30, EASE.soft);
  const end = t(CUES.surpresa);
  const collapse = prog(f, end - 40, end - 12, EASE.inOut);
  const dotR = lerp(14, 0, prog(f, end - 12, end - 2, EASE.in));
  const bgSky = prog(f, H, H + 40, EASE.soft);

  return (
    <AbsoluteFill style={{background: bgSky > 0 ? `rgb(${Math.round(lerp(255, 234, bgSky))},${Math.round(lerp(255, 244, bgSky))},${Math.round(lerp(255, 251, bgSky))})` : '#FFFFFF', overflow: 'hidden'}}>
      {/* ambiente: dentro da farmácia (desfocado, clean) entra junto com a frase da história */}
      <div style={{position: 'absolute', inset: 0, opacity: bgSky * (1 - collapse)}}>
        <PharmacyBG src={FUNDO_FARMACIA.historia} f={f} />
      </div>
      {/* painel de vidro atrás da frase e das palavras */}
      {(() => {
        // o painel abraça só o conteúdo: pequeno na frase, cresce para a lista de palavras
        const g = prog(f, t(CUES.cuidando) - 18, t(CUES.cuidando) + 10, EASE.inOut);
        return (
          <GlassPanel
            left={lerp(150, 100, g)}
            top={lerp(745, 660, g) + (1 - prog(f, H + 8, H + 34, EASE.out)) * 60}
            width={lerp(780, 820, g)}
            height={lerp(240, 840, g)}
            opacity={prog(f, H + 8, H + 30) * (1 - collapse)}
          />
        );
      })()}
      {/* assinatura 10 ANOS */}
      <AbsoluteFill style={{transform: `translateY(${sigY}px) scale(${sigScale})`, transformOrigin: '50% 50%', opacity: 1 - collapse}}>
        <div style={{position: 'absolute', inset: 0, perspective: 1400}}>
          <div
            style={{
              position: 'absolute',
              left: 540 - (TEN.w * 1.05) / 2 - 30,
              top: 300 + lerp(520, 0, rise),
              width: TEN.w * 1.05,
              height: TEN.h * 1.05,
              transform: `rotateX(${tilt}deg)`,
              transformOrigin: '50% 100%',
              opacity: Math.min(1, rise * 1.6),
            }}
          >
            <Img src={staticFile('flow/numero-10.png')} style={{width: '100%', height: '100%'}} />
            <div
              style={{
                position: 'absolute',
                inset: 0,
                WebkitMaskImage: `url(${staticFile('flow/numero-10.png')})`,
                WebkitMaskSize: '100% 100%',
                background: `linear-gradient(110deg, rgba(255,255,255,0) ${shine - 12}%, rgba(255,255,255,0.55) ${shine}%, rgba(255,255,255,0) ${shine + 12}%)`,
              }}
            />
          </div>
          {/* sombra de contato */}
          <div style={{position: 'absolute', left: 540 - 330, top: 300 + TEN.h * 1.05 - 30, width: 660, height: 60, borderRadius: '50%', background: 'radial-gradient(ellipse at center, rgba(0,32,96,0.25), rgba(0,32,96,0) 70%)', filter: 'blur(6px)', opacity: rise}} />
        </div>
        {/* ANOS */}
        <div style={{position: 'absolute', top: 1230, left: 0, right: 0, textAlign: 'center', overflow: 'hidden', height: 170}}>
          <div style={{...TYPE.display, fontSize: 201, lineHeight: '201px', letterSpacing: 30, paddingLeft: 30, color: COLORS.navy, transform: `translateY(${(1 - anos) * 135}%)`}}>ANOS</div>
        </div>
        <div style={{position: 'absolute', top: 1420, left: 540 - 180 * goldLine, width: 360 * goldLine, height: 4, borderRadius: 2, background: COLORS.gold}} />
        <div style={{position: 'absolute', top: 1450, left: 540 - 170, width: 340, height: 340, opacity: logo * (1 - up), transform: `translateY(${(1 - logo) * 40}px)`}}>
          <Img src={staticFile('brand/logo-ideal-farma.png')} style={{width: '100%', height: '100%', objectFit: 'contain'}} />
        </div>
      </AbsoluteFill>

      {/* balões de aniversário: sobem pelas LATERAIS, na frente (moldura), sem cruzar o "10" nem o logotipo */}
      <div style={{position: 'absolute', inset: 0, opacity: 1 - prog(f, H - 14, H + 10)}}>
        <Balloons
          f={f}
          start={A + 6}
          img={BALAO_IMG}
          items={[
            {x: 95, size: 150, color: 'blue', delay: 0, depth: 0.7, drift: 0.5},
            {x: 985, size: 160, color: 'red', delay: 8, depth: 0.75, drift: 0.5},
            {x: 60, size: 120, color: 'gold', delay: 22, depth: 0.5, drift: 0.4},
            {x: 1020, size: 120, color: 'white', delay: 30, depth: 0.5, drift: 0.4},
            {x: 20, size: 280, color: 'red', delay: 40, depth: 1.5, drift: 0.3},
            {x: 1060, size: 300, color: 'navy', delay: 50, depth: 1.6, drift: 0.3},
          ]}
        />
      </div>
      {/* cena 04: frase */}
      {f >= H && (
        <div style={{position: 'absolute', top: 760, left: 0, right: 0, textAlign: 'center', ...TYPE.text, fontWeight: 700, color: COLORS.navy, letterSpacing: -2, opacity: 1 - phraseOut}}>
          <div style={{overflow: 'hidden', height: 100}}>
            <div style={{fontSize: 84, lineHeight: '100px', transform: `translateY(${(1 - phrase1) * 135}%)`}}>fazendo parte</div>
          </div>
          <div style={{overflow: 'hidden', height: 100}}>
            <div style={{fontSize: 84, lineHeight: '100px', transform: `translateY(${(1 - phrase2) * 135}%)`}}>
              da vida de <span style={{color: COLORS.blue}}>vocês.</span>
            </div>
          </div>
        </div>
      )}

      {/* cena 04: linha do tempo + palavras */}
      {f >= t(CUES.cuidando) - 12 && (
        <>
          <div
            style={{
              position: 'absolute',
              left: 150,
              top: lerp(700, 1270, collapse),
              width: 6,
              height: lerp(lineGrow * 620, 0, collapse),
              borderRadius: 3,
              background: COLORS.blue,
            }}
          />
          {words.map((w, i) => {
            const p = prog(f, w.at, w.at + 24, EASE.snap);
            const dot = pop(f, w.at - 4, {damping: 10, stiffness: 220});
            const y = 700 + i * 210;
            const active = i === words.length - 1 ? 1 : 1 - prog(f, words[i + 1].at, words[i + 1].at + 16);
            return (
              <div key={i} style={{opacity: 1 - collapse}}>
                <div style={{position: 'absolute', left: 153 - 18, top: y + 62 - 18, width: 36, height: 36, borderRadius: 18, background: '#fff', border: `6px solid ${COLORS.blue}`, transform: `scale(${f >= w.at - 4 ? dot : 0})`}} />
                <div style={{position: 'absolute', left: 220, top: y, overflow: 'hidden', height: 178}}>
                  <div
                    style={{
                      ...TYPE.display,
                      fontSize: 146,
                      lineHeight: '165px',
                      letterSpacing: -1,
                      color: active > 0.5 ? COLORS.blue : COLORS.navy,
                      transform: `translateY(${(1 - p) * 135}%)`,
                    }}
                  >
                    {w.w}
                  </div>
                </div>
              </div>
            );
          })}
          {/* "juntos." */}
          <div style={{position: 'absolute', left: 224, top: 700 + 3 * 210 + 10, overflow: 'hidden', height: 80, opacity: 1 - collapse}}>
            <div style={{...TYPE.text, fontWeight: 600, fontSize: 60, lineHeight: '80px', color: COLORS.ink, transform: `translateY(${(1 - prog(f, t(CUES.construindo) + 70, t(CUES.construindo) + 94, EASE.snap)) * 135}%)`}}>
              juntos.
            </div>
          </div>
        </>
      )}

      {/* ponto de luz final (a linha recolhida) */}
      {collapse > 0 && dotR > 0 && <div style={{position: 'absolute', left: 153 - dotR, top: 1270 - dotR, width: dotR * 2, height: dotR * 2, borderRadius: '50%', background: COLORS.blue, boxShadow: `0 0 ${dotR * 3}px ${COLORS.blue}`}} />}
    </AbsoluteFill>
  );
};
