import React, {useMemo} from 'react';
import {AbsoluteFill} from 'remotion';
import {C, FLOW, W} from '../config';
import {EASE, lerp, pop, prog, settle} from '../lib/motion';
import {FlowImg, Line} from '../components/Kit';

/**
 * CENA 4 — "seu pedido já tá na sua porta."
 * O cronômetro sobe e revela a rua: cidade em camadas (parallax, tintas da marca) e o mascote
 * de moto atravessando. Pouco antes de "porta" a câmera chicoteia até a casa (porta do Flow)
 * e a moto freia na frente dela; "NA SUA PORTA." assenta no topo.
 */

const rnd = (i: number) => {
  const x = Math.sin(i * 91.3 + 17.7) * 43758.5453;
  return x - Math.floor(x);
};
const ROAD = 1480; // linha do asfalto
const MOTO = {w: 700, h: 748}; // moto-lateral.png (945×1010), rodas na base
const MOTO2 = {w: 560, h: 728}; // moto-34b.png (665×865), chegada
const FLOOR = 1690; // linha das rodas na frente da porta

const Skyline: React.FC<{x: number; seed: number; color: string; base: number; minH: number; maxH: number; gap: number; win?: string}> = ({x, seed, color, base, minH, maxH, gap, win}) => {
  const b = useMemo(
    () =>
      Array.from({length: 26}, (_, i) => ({
        x: i * gap + rnd(i + seed) * 40,
        w: gap * (0.7 + rnd(i + seed + 40) * 0.35),
        h: minH + rnd(i + seed + 80) * (maxH - minH),
        r: rnd(i + seed + 7) > 0.6,
      })),
    [seed, gap, minH, maxH]
  );
  const span = 26 * gap;
  const off = ((x % span) + span) % span;
  return (
    <>
      {[0, 1].map((k) => (
        <div key={k} style={{position: 'absolute', left: -off + k * span, top: 0, width: span, height: base}}>
          {b.map((q, i) => (
            <div key={i} style={{position: 'absolute', left: q.x, top: base - q.h, width: q.w, height: q.h, background: color, borderRadius: q.r ? `${q.w / 2}px ${q.w / 2}px 0 0` : '10px 10px 0 0'}}>
              {win &&
                Array.from({length: Math.max(0, Math.floor((q.h - 80) / 84))}, (_, r) =>
                  Array.from({length: Math.max(1, Math.floor((q.w - 30) / 62))}, (_, c) => (
                    <div key={`${r}-${c}`} style={{position: 'absolute', left: 22 + c * 62, top: (q.r ? 90 : 46) + r * 84, width: 30, height: 42, borderRadius: 6, background: win}} />
                  ))
                )}
            </div>
          ))}
        </div>
      ))}
    </>
  );
};

export const S4_Entrega: React.FC<{f: number}> = ({f}) => {
  const t0 = W('seu') - 10;
  const tPorta = W('porta');
  const whip = prog(f, tPorta - 22, tPorta - 6, EASE.inOut); // chicote até a casa
  const local = f - t0;
  // deslocamento do mundo (acelera e mantém)
  const wx = local < 30 ? (16 * local * local) / 60 : 16 * (local - 15);
  const motoIn = settle(f, t0, 110);
  const brake = f >= tPorta - 6 ? pop(f, tPorta - 6, {damping: 9, stiffness: 200}) : 0;
  const motoX = lerp(-760, 190, motoIn) + whip * 40;
  const bob = Math.sin(f / 3.1) * 3 * (1 - brake);
  const tilt = f >= tPorta - 6 ? (1 - brake) * 7 : Math.sin(f / 8) * 0.6 - (1 - motoIn) * 4;
  const reveal = prog(f, t0 - 4, t0 + 14, EASE.out); // cronômetro sobe e revela a rua

  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <div style={{position: 'absolute', inset: 0, transform: `translateY(${(1 - reveal) * 1920}px)`}}>
        {/* céu */}
        <div style={{position: 'absolute', inset: 0, background: `linear-gradient(180deg, #E9F7F5 0%, ${C.paper} 70%)`}} />
        {/* cidade (3 camadas) — some para a esquerda no chicote */}
        <div style={{position: 'absolute', inset: 0, transform: `translateX(${-whip * 1400}px)`, filter: whip > 0.05 && whip < 0.95 ? `blur(${Math.sin(whip * Math.PI) * 14}px)` : undefined}}>
          <div style={{position: 'absolute', left: 0, right: 0, top: 0}}>
            <Skyline x={wx * 0.25} seed={3} color="#CBEAE6" base={ROAD - 80} minH={380} maxH={820} gap={230} />
          </div>
          <div style={{position: 'absolute', left: 0, right: 0, top: 0}}>
            <Skyline x={wx * 0.55} seed={11} color="#8FD3CB" base={ROAD - 40} minH={260} maxH={600} gap={300} win="rgba(255,255,255,0.35)" />
          </div>
          <div style={{position: 'absolute', left: 0, right: 0, top: 0}}>
            <Skyline x={wx * 0.95} seed={29} color={C.teal} base={ROAD} minH={170} maxH={380} gap={420} win="rgba(255,255,255,0.28)" />
          </div>
        </div>
        {/* casa: porta do Flow entra no chicote */}
        {/* calçada + rua */}
        <div style={{position: 'absolute', left: 0, right: 0, top: ROAD, height: 60, background: '#E3E1DD'}} />
        <div style={{position: 'absolute', left: 0, right: 0, top: ROAD + 60, bottom: 0, background: C.gray80}} />
        <div style={{position: 'absolute', left: 0, top: ROAD + 210, height: 14, width: 1600, transform: `translateX(${-((wx * 1.1 + whip * 1400) % 200)}px)`}}>
          {Array.from({length: 9}, (_, i) => (
            <div key={i} style={{position: 'absolute', left: i * 200, width: 110, height: 14, borderRadius: 7, background: 'rgba(255,255,255,0.8)'}} />
          ))}
        </div>
        {/* casa: porta do Flow entra no chicote (tela cheia) */}
        <div style={{position: 'absolute', left: (1 - whip) * 1300, top: 0, width: 1080, height: 1920, overflow: 'hidden', filter: whip > 0.05 && whip < 0.95 ? `blur(${Math.sin(whip * Math.PI) * 14}px)` : undefined}}>
          <FlowImg file={FLOW.porta} label="FLOW 4 · porta da casa" style={{objectFit: 'cover', objectPosition: '50% 60%', transform: `scale(${1.06 - 0.06 * settle(f, tPorta - 8, 60)})`}} />
        </div>
        {/* linhas de velocidade */}
        {[0, 1, 2, 3, 4].map((i) => {
          const off = ((f * 46 + i * 290) % 1500) - 300;
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: motoX - 200 - off,
                top: ROAD - 460 + i * 80,
                width: 160 + rnd(i) * 140,
                height: 6,
                borderRadius: 3,
                background: `linear-gradient(90deg, rgba(51,186,171,0), ${C.teal})`,
                opacity: 0.55 * (1 - brake),
              }}
            />
          );
        })}
        {/* sombra + moto (lateral na rua; vira 3/4 sorrindo no chicote, já na frente da porta) */}
        {(() => {
          const atDoor = whip > 0.5;
          const M = atDoor ? MOTO2 : MOTO;
          const k = atDoor ? 0.92 : 1;
          const base = lerp(ROAD + 84, FLOOR, whip);
          const x = atDoor ? lerp(560, 300, settle(f, tPorta - 14, 120)) : motoX;
          const w = M.w * k;
          const h = M.h * k;
          return (
            <>
              <div style={{position: 'absolute', left: x + w * 0.1, top: base - 24, width: w * 0.8, height: 48, borderRadius: '50%', background: 'radial-gradient(ellipse at center, rgba(0,30,26,0.38), rgba(0,30,26,0) 70%)'}} />
              <div style={{position: 'absolute', left: x, top: base - h + bob, width: w, height: h, transform: `rotate(${tilt}deg)`, transformOrigin: '80% 100%'}}>
                <FlowImg file={atDoor ? FLOW.motoChegada : FLOW.motoMascote} label="FLOW 3 · mascote na moto" />
              </div>
            </>
          );
        })()}
      </div>

      {/* texto */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 220}}>
        <Line f={f} at={W('seu') - 2} out={tPorta - 20} size={118} color={C.tealInk} stretch={116}>
          SEU PEDIDO
        </Line>
        <Line f={f} at={W('ja') - 2} out={tPorta - 18} size={118} color={C.orange} stretch={116}>
          JÁ TÁ…
        </Line>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 220}}>
        <Line f={f} at={tPorta - 6} size={118} color={C.tealInk} stretch={116}>
          NA SUA
        </Line>
        <Line f={f} at={tPorta + 2} size={150} color={C.orange} stretch={120}>
          PORTA.
        </Line>
      </div>
    </AbsoluteFill>
  );
};
