import React from 'react';
import {AbsoluteFill, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {COLORS, CUES, FONT, FOTO_CIDADE, s} from '../config';
import {EASE, lerp, pop, prog, settle} from '../lib/motion';

/**
 * CENAS 01 + 02 — um único plano contínuo sobre a revelação da moto (vídeo Flow).
 * 01 "Tá sabendo, Joaquim Távora?": camada azul-profundo com JOAQUIM TÁVORA vazado;
 *    a moto, ainda na sombra, aparece só através das letras (antecipação).
 *    A câmera atravessa o "O" de TÁVORA e o vídeo toma a tela (match cut).
 * 02 "No dia 31/12 ... 2027 de moto elétrica nova!": tipografia monumental ATRÁS
 *    da moto (oclusão real: vídeo-matte com alfa por cima do texto) e DE MOTO NOVA? na frente.
 *    Fecha mergulhando no brilho do farol → branco da cena 03.
 */
const VIDEO_END = CUES.dezAnos + 0.1; // segundos
const RATE = 7.9 / (VIDEO_END - CUES.premio); // estica o vídeo do Flow para cobrir 01+02

const ROW1 = 'JOAQUIM';
const ROW2 = 'TÁVORA';
const FS = 214;
const Y1 = 820;
const Y2 = 1040;
// centro aproximado do vão do "O" de TÁVORA (para mergulhar nele)
const HOLE = {x: 382, y: Y2 - FS * 0.36}; // vão do "O" (linha centralizada com o "?")

export const A_Premio: React.FC = () => {
  const f = useCurrentFrame();

  // ---------- CENA 01 ----------
  const kicker = prog(f, 2, 22, EASE.snap);
  const r1 = settle(f, 0, 150);
  const r2 = settle(f, 6, 150);
  const q = pop(f, 40, {damping: 11, stiffness: 200});
  const dive = prog(f, s(1.75), s(2.35), EASE.in);
  const diveScale = 1 + Math.pow(dive, 2.2) * 60;
  const kickOut = prog(f, s(1.6), s(1.9), EASE.in);

  // ---------- CENA 02 ----------
  const t = (a: number) => s(a);
  const n3112 = prog(f, t(CUES.premio + 0.5), t(CUES.premio + 1.0), EASE.snap);
  const n3112out = prog(f, t(CUES.premio2027 - 0.25), t(CUES.premio2027 + 0.15), EASE.in);
  const n2027 = settle(f, t(CUES.premio2027 - 0.05), 120);
  const motoTxt = prog(f, t(CUES.premioMoto), t(CUES.premioMoto + 0.45), EASE.snap);
  const isso = pop(f, t(CUES.premioIsso), {damping: 12, stiffness: 190});
  const label = prog(f, t(CUES.premio + 0.2), t(CUES.premio + 0.6), EASE.snap);
  const out2 = prog(f, t(CUES.dezAnos - 0.45), t(CUES.dezAnos - 0.15), EASE.in);
  const flash = prog(f, t(CUES.dezAnos - 0.5), t(CUES.dezAnos), EASE.in);
  const camPush = 1 + prog(f, t(CUES.premio), t(CUES.dezAnos), (x) => x) * 0.06 + Math.pow(flash, 3) * 1.4;

  const Big: React.FC<{txt: string; y: number; size: number; p: number; out?: number; color?: string; ls?: number}> = ({txt, y, size, p, out = 0, color = '#FFFFFF', ls = -0.045}) => (
    <div style={{position: 'absolute', top: y, left: 0, right: 0, textAlign: 'center', overflow: 'hidden', height: size * 1.05}}>
      <div
        style={{
          fontFamily: FONT,
          fontWeight: 800,
          fontSize: size,
          lineHeight: `${size * 1.05}px`,
          letterSpacing: size * ls,
          color,
          transform: `translateY(${(1 - p) * 100 - out * 100}%)`,
        }}
      >
        {txt}
      </div>
    </div>
  );

  return (
    <AbsoluteFill style={{background: COLORS.navyDeep, overflow: 'hidden'}}>
      {/* plano contínuo: vídeo + oclusão */}
      <AbsoluteFill style={{transform: `scale(${camPush})`, transformOrigin: '50% 47%'}}>
        {/* cena 01: moto já iluminada vista pelas letras */}
        <Sequence from={0} durationInFrames={s(CUES.premio)}>
          {FOTO_CIDADE ? (
            <Img src={staticFile(FOTO_CIDADE)} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${1.12 - f * 0.0006})`}} />
          ) : (
            <OffthreadVideo src={staticFile('flow/moto-revelacao.mp4')} startFrom={s(4.2)} playbackRate={0.6} muted style={{width: '100%', height: '100%', objectFit: 'cover', filter: 'brightness(1.25)'}} />
          )}
        </Sequence>
        {/* cena 02: revelação progressiva desde a sombra */}
        <Sequence from={s(CUES.premio)} durationInFrames={s(VIDEO_END - CUES.premio)}>
          <OffthreadVideo src={staticFile('flow/moto-revelacao.mp4')} playbackRate={RATE} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
        </Sequence>
        {/* luz azul de recorte reforçando a marca */}
        <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,20,63,0.55) 0%, rgba(0,20,63,0) 34%, rgba(0,20,63,0) 70%, rgba(0,20,63,0.65) 100%)'}} />

        {/* 31/12 e 2027 — atrás da moto */}
        {f >= t(CUES.premio) && (
          <>
            <div style={{position: 'absolute', top: 250, left: 0, right: 0, textAlign: 'center', overflow: 'hidden', height: 70, opacity: 1 - n3112out}}>
              <div style={{fontFamily: FONT, fontWeight: 700, fontSize: 44, letterSpacing: 8, color: '#BFE3FF', transform: `translateY(${(1 - label) * 100}%)`}}>NO DIA</div>
            </div>
            <Big txt="31/12" y={300} size={300} p={n3112} out={n3112out} />
            <div style={{position: 'absolute', top: 250, left: 0, right: 0, textAlign: 'center', overflow: 'hidden', height: 70, opacity: n2027 * (1 - out2)}}>
              <div style={{fontFamily: FONT, fontWeight: 700, fontSize: 44, letterSpacing: 8, color: '#BFE3FF', transform: `translateY(${(1 - n2027) * 100}%)`}}>COMECE</div>
            </div>
            <div style={{opacity: 1 - out2}}>
              <Big txt="2027" y={300} size={340} p={n2027} />
            </div>
          </>
        )}
        {/* a moto por cima do texto (vídeo com alfa) */}
        {f >= t(CUES.premio) && (
          <Sequence from={s(CUES.premio)} durationInFrames={s(VIDEO_END - CUES.premio)}>
            <OffthreadVideo src={staticFile('flow/moto-revelacao-frente.webm')} transparent playbackRate={RATE} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
          </Sequence>
        )}
      </AbsoluteFill>

      {/* DE MOTO NOVA? — na frente, sobre o piso */}
      {f >= t(CUES.premioMoto) && (
        <div style={{opacity: 1 - out2}}>
          <Big txt="DE MOTO" y={1300} size={150} p={motoTxt} />
          <Big txt="NOVA?" y={1450} size={150} p={prog(f, t(CUES.premioMoto + 0.12), t(CUES.premioMoto + 0.57), EASE.snap)} color="#FFFFFF" />
          <div style={{position: 'absolute', left: 0, right: 0, top: 1300 - 80, display: 'flex', justifyContent: 'center', transform: `scale(${isso}) rotate(${(1 - isso) * -8}deg)`, opacity: Math.min(1, isso * 1.4)}}>
            <div style={{background: COLORS.red, color: '#fff', fontFamily: FONT, fontWeight: 800, fontSize: 40, padding: '12px 26px', borderRadius: 14, letterSpacing: 0.5, whiteSpace: 'nowrap'}}>É ISSO MESMO!</div>
          </div>
        </div>
      )}

      {/* CENA 01: camada azul com o nome da cidade vazado */}
      {dive < 1 && (
        <AbsoluteFill style={{transform: `scale(${diveScale})`, transformOrigin: `${HOLE.x}px ${HOLE.y}px`}}>
          <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
            <defs>
              <mask id="cidade">
                <rect width={1080} height={1920} fill="#fff" />
                <g transform={`translate(0 ${(1 - r1) * 260})`} opacity={Math.min(1, r1 * 2)}>
                  <text x={540} y={Y1} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={FS} letterSpacing={-9} fill="#000">
                    {ROW1}
                  </text>
                </g>
                <g transform={`translate(0 ${(1 - r2) * 260})`} opacity={Math.min(1, r2 * 2)}>
                  <text x={540} y={Y2} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={FS} letterSpacing={-9} fill="#000">
                    {ROW2}
                    <tspan fill="#fff">?</tspan>
                  </text>
                </g>
              </mask>
              <clipPath id="rows">
                <rect x={0} y={Y1 - FS * 0.8} width={1080} height={FS * 0.86} />
                <rect x={0} y={Y2 - FS * 0.8} width={1080} height={FS * 0.86} />
              </clipPath>
            </defs>
            <rect width={1080} height={1920} fill={COLORS.navyDeep} mask="url(#cidade)" />
            <g transform={`translate(0 ${(1 - r2) * 260})`} opacity={(1 - prog(f, s(1.7), s(1.85))) * Math.min(1, q * 1.5)}>
              <text x={540} y={Y2} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={FS} letterSpacing={-9}>
                <tspan fill="none">{ROW2}</tspan>
                <tspan fill={COLORS.red}>?</tspan>
              </text>
            </g>
          </svg>
          {/* "Tá sabendo," */}
          <div style={{position: 'absolute', top: 560, left: 0, right: 0, textAlign: 'center', overflow: 'hidden', height: 90, opacity: 1 - kickOut}}>
            <div style={{fontFamily: FONT, fontWeight: 700, fontSize: 70, letterSpacing: -1.5, color: '#FFFFFF', transform: `translateY(${(1 - kicker) * 100}%)`}}>Tá sabendo,</div>
          </div>
        </AbsoluteFill>
      )}

      {/* mergulho no farol → branco */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at 540px 900px, rgba(255,255,255,1) ${lerp(0, 70, flash)}%, rgba(255,255,255,${flash}) ${lerp(10, 100, flash)}%)`,
          opacity: flash,
        }}
      />
    </AbsoluteFill>
  );
};
