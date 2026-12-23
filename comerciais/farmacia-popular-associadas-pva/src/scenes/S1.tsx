import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, FONT_DISPLAY, W} from '../config';
import {Bg, CenaProps, Etiqueta, Obj, sombra} from '../kit';
import {EASE, lerp, pendulo, prog, tw} from '../lib/motion';

/* ------------------------------------------------------------------ peças de texto usadas em S1, S2 e S3 */

/** Palavra enorme com espessura (extrusão na cor funda do cenário), como nas artes da loja. */
export const Grande: React.FC<{x: number; y: number; size: number; cor?: string; borda: string; largura?: number; esc?: number; rot?: number; op?: number; children: React.ReactNode}> =
  ({x, y, size, cor = C.white, borda, largura = 108, esc = 1, rot = 0, op = 1, children}) => {
    const n = Math.round(size * 0.05);
    const sh = Array.from({length: n}, (_, i) => `${(i + 1) * 0.55}px ${i + 1}px 0 ${borda}`).join(',');
    return (
      <div style={{position: 'absolute', left: x, top: y, opacity: op, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${esc})`, fontFamily: FONT_DISPLAY, fontStyle: 'italic', fontWeight: 900, fontStretch: `${largura}%`, fontSize: size, lineHeight: 1.12, letterSpacing: '-0.02em', color: cor, whiteSpace: 'nowrap', textShadow: sh}}>
        {children}
      </div>
    );
  };

/** Faixa inclinada (assinatura das artes da loja): abre da esquerda, o texto vem logo atrás. */
export const Faixa: React.FC<{f: number; em: number; x: number; y: number; w: number; size: number; bg: string; cor: string; rot?: number; largura?: number; dur?: number; fundo: 'orange' | 'teal' | 'paper'; children: React.ReactNode}> =
  ({f, em, x, y, w, size, bg, cor, rot = -3, largura = 108, dur = 11, fundo, children}) => {
    if (f < em) return null;
    const p = prog(f, em, em + dur), t = prog(f, em + 1, em + dur + 3);
    const h = size * 1.24;
    return (
      <div style={{position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, transform: `rotate(${rot}deg)`}}>
        <div style={{position: 'absolute', inset: 0, transformOrigin: '0 50%', transform: `skewX(-10deg) scaleX(${p})`, background: bg, borderRadius: 10, boxShadow: sombra(fundo, 0.8)}} />
        <div style={{position: 'absolute', inset: 0, overflow: 'hidden', clipPath: `inset(0 ${(1 - p) * 100}% 0 0)`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT_DISPLAY, fontStyle: 'italic', fontWeight: 900, fontStretch: `${largura}%`, fontSize: size, lineHeight: 1.2, letterSpacing: '-0.015em', color: cor, whiteSpace: 'nowrap'}}>
          <span style={{transform: `translateX(${(1 - t) * -160}px)`}}>{children}</span>
        </div>
      </div>
    );
  };

/** Batida seca: vem maior que o quadro e assenta com um rebote mínimo. */
export const batida = (f: number, em: number, de = 1.7) => (f < em - 3 ? 0 : f < em ? lerp(de, 1.0, ((f - em + 3) / 3) ** 1.6) : 1 - 0.055 * Math.exp(-(f - em) / 3.2) * Math.cos((f - em) * 0.75));

/* ------------------------------------------------------------------ etiqueta de S1 e a passagem pelo furo */
const T = {retirar: W('retirar'), med: W('medicamentos'), de: W('de'), graca: W('graça'), aqui: W('aqui'), pva: W('Primavera'), leste: W('Leste')};
const PRECO = 44.45; // giro inicial: no frame 0 os dígitos aparecem inteiros, como capa
const FIO = 1500; // o fio sobe para fora da tela; o pêndulo gira lá em cima

/** Etiqueta em cada momento: furo antes do balanço, largura, ângulo do fio e giro próprio. */
const etiqueta = (f: number) => {
  const vai = tw(f, T.retirar - 2, T.retirar + 17, 0, 1, EASE.inOut); // vem para o centro
  const sobe = tw(f, T.de - 9, T.de + 4, 0, 1, EASE.soft); // abre espaço para "DE GRAÇA"
  const fim = tw(f, T.aqui, T.pva + 4, 0, 1, EASE.inOut); // recolhe para a cidade entrar
  const chega = -46 * Math.exp(-f / 5) * Math.cos(f / 4.2); // ainda assentando da queda no frame 0
  const tranco = f < T.graca ? 0 : 46 * Math.exp(-(f - T.graca) / 6) * Math.cos((f - T.graca) * 0.62);
  const w = lerp(lerp(lerp(496, 870, vai), 850, sobe), 760, fim);
  const x = lerp(790, 540, vai);
  const y = lerp(lerp(lerp(1205, 640, vai), 300, sobe), 268, fim) + chega + tranco;
  const fio = 1.5 * Math.exp(-f / 60) * Math.cos(f / 6.5) + pendulo(f, T.retirar + 8, -1.3, 24, 26) + pendulo(f, T.graca, 2.1, 21, 26);
  const corpo = fio * 1.7 + pendulo(f, T.graca, 4.7, 13, 15) + Math.sin(f / 13) * 0.7;
  const q = (fio * Math.PI) / 180;
  return {x, y, w, fio, corpo, hx: x - FIO * Math.sin(q), hy: y - FIO + FIO * Math.cos(q)};
};
const giro = (f: number) => PRECO * (1 - tw(f, 1, T.graca, 0, 1, (t) => 1 - (1 - t) ** 1.85));

/** Câmera entrando pelo furo da etiqueta (S1 -> S2). `z` = ampliação; `r` = raio do furo na tela. */
export const passagem = (f: number, corte: number) => {
  const e = etiqueta(f);
  const z = Math.exp(tw(f, corte - 8, corte + 3, 0, Math.log(66), (t) => t ** 1.35));
  const c = tw(f, corte - 8, corte, 0, 1, EASE.soft);
  return {hx: e.hx, hy: e.hy, x: lerp(e.hx, 540, c), y: lerp(e.hy, 900, c), z, r: 20 * (e.w / 600) * z, k: (e.w / 600) * z, rot: e.fio + e.corpo};
};

/** Até esta ampliação a etiqueta é a da S1; depois a S2 desenha a mesma forma sem filtro (mais leve). */
export const Z_TROCA = 9;

export const S1: React.FC<CenaProps> = ({f, b}) => {
  const e = etiqueta(f), v = passagem(f, b);
  const g = giro(f), vel = Math.abs(g - giro(f + 1));
  const vai = tw(f, T.retirar - 2, T.retirar + 17, 0, 1, EASE.inOut);
  const desce = tw(f, T.de - 9, T.de + 6, 0, 1, EASE.soft);
  const soco = f < T.graca ? 0 : Math.exp(-(f - T.graca) / 5);
  const fim = tw(f, T.aqui, T.pva + 4, 0, 1, EASE.inOut);
  const abre = tw(f, 0, 16, 1.07, 1); // capa: tudo já grande e assentando
  const deriva = 1 + f * 0.0004;
  const sai1 = prog(f, T.retirar - 4, T.retirar + 4, EASE.exit);
  const sai2 = prog(f, T.de - 11, T.de - 4, EASE.exit);
  const luz = f < T.graca - 1 ? 0 : tw(f, T.graca - 1, T.graca + 16, 1, 0, EASE.land);
  if (v.z > Z_TROCA) return <Bg cor="orange" />;
  return (
    <Bg cor="orange">
      {luz > 0.01 && <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 28%, #FFE9C4 0%, rgba(255,196,110,.85) 26%, rgba(255,160,60,0) 62%)', opacity: luz}} />}
      <AbsoluteFill style={{transformOrigin: `${v.hx}px ${v.hy}px`, transform: `translate(${v.x - v.hx}px,${v.y - v.hy}px) scale(${v.z})`}}>
        <AbsoluteFill style={{transform: `scale(${(1 + soco * 0.05) * deriva}) rotate(${soco * -0.7}deg)`, transformOrigin: '540px 900px'}}>
          <Obj nome="caixa" x={lerp(545, 560, vai)} y={lerp(lerp(1340, 1640, vai), 2190, desce) + soco * 40} w={lerp(985, 1290, vai)} rot={lerp(-4, 3, tw(f, 0, 80, 0, 1, EASE.cruise))} sx={abre} style={{filter: `drop-shadow(26px 60px 50px rgba(96,24,0,.34))`}} />
        </AbsoluteFill>
        <div style={{position: 'absolute', left: e.x, top: e.y - FIO, width: 0, height: 0, transform: `rotate(${e.fio}deg)`}}>
          <Etiqueta x={0} y={FIO} w={e.w} rot={e.corpo} esc={1 + soco * 0.07} giro={g} borrao={Math.max(0, vel * 7 - 1)} fundo="orange" fio={0} />
          <div style={{position: 'absolute', left: -3, top: 0, width: 6, height: FIO - 24 * (e.w / 600), background: C.tealInk, borderRadius: 3}} />
        </div>
        {/* VOCÊ SABIA? */}
        {sai1 < 1 && (
          <AbsoluteFill style={{transform: `translateY(${-sai1 * 760}px) scale(${abre * (1 + f * 0.0012)})`, transformOrigin: '540px 450px'}}>
            <Grande x={540} y={335} size={225} borda={C.orangeDeep} rot={-3}>VOCÊ</Grande>
            <Grande x={540} y={545} size={225} borda={C.orangeDeep} rot={-3} esc={1 + 0.05 * Math.max(0, Math.sin(((f - W('sabia')) / 9) * Math.PI)) * (f >= W('sabia') && f <= W('sabia') + 9 ? 1 : 0)}>SABIA?</Grande>
          </AbsoluteFill>
        )}
        {/* RETIRAR SEUS / MEDICAMENTOS */}
        {f >= T.retirar && sai2 < 1 && (
          <AbsoluteFill style={{transform: `translateY(${-sai2 * 520}px)`}}>
            <Faixa f={f} em={T.retirar + 2} x={440} y={312} w={740} size={80} bg={C.white} cor={C.orange} fundo="orange">RETIRAR SEUS</Faixa>
            <Faixa f={f} em={T.med} x={540} y={436} w={985} size={97} bg={C.tealDeep} cor={C.white} fundo="orange">MEDICAMENTOS</Faixa>
          </AbsoluteFill>
        )}
        {/* DE GRAÇA */}
        {f >= T.de - 3 && (
          <AbsoluteFill style={{transform: `translateY(${fim * -196}px) scale(${lerp(1, 0.72, fim) * (1 + Math.max(0, f - T.graca) * 0.0011)})`, transformOrigin: '540px 1140px'}}>
            <Grande x={540} y={1010} size={222} borda={C.orangeDeep} rot={-3} esc={batida(f, T.de)}>DE</Grande>
            {f >= T.graca - 3 && <Grande x={540} y={1250} size={238} borda={C.orangeDeep} rot={-3} esc={batida(f, T.graca, 1.9)}>GRAÇA</Grande>}
          </AbsoluteFill>
        )}
        {/* cidade */}
        <Faixa f={f} em={T.pva - 2} x={540} y={1218} w={970} size={96} bg={C.white} cor={C.tealDeep} fundo="orange">EM PRIMAVERA</Faixa>
        <Faixa f={f} em={T.leste - 3} x={600} y={1358} w={690} size={110} bg={C.tealDeep} cor={C.white} fundo="orange">DO LESTE</Faixa>
      </AbsoluteFill>
    </Bg>
  );
};
