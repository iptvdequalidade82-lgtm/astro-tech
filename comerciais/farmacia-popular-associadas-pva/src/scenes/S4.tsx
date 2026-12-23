import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import medidas from '../../public/obj/medidas.json';
import {C, W} from '../config';
import {Bg, CenaProps, Contato, Linha, sombra} from '../kit';
import {EASE, lerp, pop, prog, tw} from '../lib/motion';

/* ---------------------------------------------------------------- mascote oficial */
/** cx = eixo do corpo, topo e pé medidos no arquivo de cada mascote (altura 2000). */
const MASC = {
  'ela-prancheta': {w: 1385, cx: 760, top: 363, pe: 1678},
  'ela-apresentando': {w: 1385, cx: 690, top: 380, pe: 1674},
  'ele-apresentando': {w: 1414, cx: 640, top: 272, pe: 1765},
} as const;
/** Mascote apoiada pelos pés em (x, pe), com altura visível h; respira devagar. */
export const Mascote: React.FC<{nome: keyof typeof MASC; f: number; x: number; pe: number; h: number; rot?: number; sx?: number; sy?: number; fase?: number}> = ({nome, f, x, pe, h, rot = 0, sx = 1, sy = 1, fase = 0}) => {
  const m = MASC[nome], k = h / (m.pe - m.top);
  const r = Math.sin((f + fase) / 13);
  return (
    <Img src={staticFile(`img/${nome}.webp`)} style={{position: 'absolute', left: x - m.cx * k, top: pe - m.pe * k, width: m.w * k, height: 2000 * k,
      transformOrigin: `${m.cx * k}px ${m.pe * k}px`, transform: `rotate(${rot + r * 0.5}deg) scale(${sx * (1 - r * 0.003)},${sy * (1 + r * 0.007)})`}} />
  );
};

/* ---------------------------------------------------------------- tempos */
const QUEDA = 6; // frames de queda, acelerando
const POUSO = {receita: W('receita') + 2, documento: W('documento') + 2, cpf: W('CPF') + 2};
export const MOMENTOS_S4 = POUSO;
const MESA = 1154; // linha onde os objetos encostam no tampo

/* ---------------------------------------------------------------- cenário */
const alturas = [120, 92, 134, 104, 126, 84, 116, 138, 98, 122, 88, 130, 108, 96];
const Estante: React.FC<{dx: number}> = ({dx}) => (
  <div style={{position: 'absolute', left: -60 + dx, top: 0, width: 1240, height: 1200}}>
    {[430, 700, 970].map((y, l) => (
      <React.Fragment key={y}>
        {alturas.map((h, i) => {
          const hh = alturas[(i * 3 + l * 5) % 14];
          return <div key={i} style={{position: 'absolute', left: 14 + i * 88, top: y - hh, width: 74, height: hh, borderRadius: 7,
            background: `linear-gradient(100deg, rgba(255,255,255,${0.1 + ((i + l) % 3) * 0.035}), rgba(255,255,255,.05))`}}>
            <div style={{position: 'absolute', left: 0, right: 0, top: hh * 0.56, height: 13, background: (i + l) % 4 === 1 ? 'rgba(252,121,3,.38)' : 'rgba(0,84,84,.2)'}} />
          </div>;
        })}
        <div style={{position: 'absolute', left: 0, top: y, width: 1240, height: 18, background: 'linear-gradient(#22BDBB, #0A9291)', boxShadow: '4px 14px 22px rgba(4,52,47,.25)'}} />
      </React.Fragment>
    ))}
  </div>
);

const Balcao: React.FC<{y: number}> = ({y}) => (
  <div style={{position: 'absolute', left: -60, top: y, width: 1200, height: 900}}>
    <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 104, background: 'linear-gradient(180deg, #E4EFEE 0%, #FFFFFF 78%)'}} />
    <div style={{position: 'absolute', left: 0, right: 0, top: 104, height: 24, background: `linear-gradient(90deg, #FF9434, ${C.orange} 40%, #E56A00)`}} />
    <div style={{position: 'absolute', left: 0, right: 0, top: 128, bottom: 0, background: `linear-gradient(100deg, #078281 0%, #046B6B 55%, #035657 100%)`}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 46, background: 'linear-gradient(rgba(2,40,40,.42), rgba(2,40,40,0))'}} />
      {Array.from({length: 13}).map((_, i) => <div key={i} style={{position: 'absolute', left: 48 + i * 92, top: 444, bottom: 0, width: 4, background: 'rgba(2,48,48,.34)', boxShadow: '4px 0 0 rgba(255,255,255,.05)'}} />)}
      <div style={{position: 'absolute', left: 0, right: 0, top: 440, height: 5, background: 'rgba(2,48,48,.36)', boxShadow: '0 5px 0 rgba(255,255,255,.05)'}} />
    </div>
  </div>
);

/* ---------------------------------------------------------------- item que pousa com peso */
type Pose = {x: number; y: number; w: number; rot: number};
const Item: React.FC<{f: number; nome: string; em: number; heroi: Pose; leque: Pose; sai?: number; tranco: number}> = ({f, nome, em, heroi, leque, sai, tranco}) => {
  if (f < em - QUEDA) return null;
  const cai = tw(f, em - QUEDA, em, 1, 0, (t) => t * t);
  const amassa = f < em ? 0 : Math.exp(-(f - em) / 3.4) * Math.cos((f - em) / 2.1);
  const m = sai === undefined ? 0 : prog(f, sai, sai + 11);
  const md = (medidas as unknown as Record<string, {largura: number; altura: number; apoio: [number, number]}>)[nome], ax = 0.5, ay = md.apoio[1];
  const x = lerp(heroi.x, leque.x, m), w = lerp(heroi.w, leque.w, m);
  const y = lerp(heroi.y, leque.y, m) - Math.sin(m * Math.PI) * 34 - tranco;
  const rot = lerp(heroi.rot, leque.rot, m) + cai * -11 + (f >= em ? Math.sin((f - em) / 17) * 0.55 : 0);
  return (
    <>
      <Contato x={x} y={lerp(heroi.y, leque.y, m) - 4} w={w * lerp(1.02, 0.6, cai)} h={lerp(64, 34, cai)} cor="teal" op={lerp(1, 0.25, cai)} />
      <Img src={staticFile(`obj/${nome}.png`)} style={{position: 'absolute', left: x - ax * w, top: y - cai * 1250 - (ay * w * md.altura) / md.largura, width: w, transformOrigin: `${ax * 100}% ${ay * 100}%`,
        transform: `rotate(${rot}deg) scale(${1 + amassa * 0.05 - cai * 0.05},${1 - amassa * 0.075 + cai * 0.09})`}} />
    </>
  );
};

/** Nome gigante na frente do balcão; quando o próximo chega, a primeira palavra encolhe e fica como legenda do seu item. */
const Nome: React.FC<{f: number; em: number[]; linhas: [string, number][]; sai?: number; x: number; esc: number}> = ({f, em, linhas, sai, x, esc}) => {
  if (f < em[0]) return null;
  const m = sai === undefined ? 0 : prog(f, sai + 2, sai + 12);
  return (
    <div style={{position: 'absolute', left: lerp(540, x, m), top: lerp(1284, 1226, m), transform: `translateX(-50%) scale(${lerp(1, esc, m)})`, transformOrigin: '50% 0', display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
      {linhas.map(([t, size], i) => <Linha key={t} f={f} em={em[i]} out={i && sai ? sai - 6 : undefined} size={size} dur={11} peso={900}>{t}</Linha>)}
    </div>
  );
};

/** S4: o balcão. Ele sobe empurrando a cena anterior; cada item pousa na sua palavra e os três ficam em leque. */
export const S4: React.FC<CenaProps> = ({f, a, b}) => {
  const {receita, documento, cpf} = POUSO;
  const sobe = tw(f, a - 8, a + 4, 0, 1, EASE.soft); // transição: a borda laranja do balcão varre a tela de baixo para cima
  const borda = lerp(2140, -260, sobe), incl = Math.sin(sobe * Math.PI) * 74;
  const bate = (em: number, k = 1) => (f < em ? 0 : Math.exp(-(f - em) / 3) * Math.cos((f - em) / 1.5) * k);
  const chao = bate(receita, 9) + bate(documento, 8) + bate(cpf, 10); // o tampo sente o peso
  const pula = (em: number) => (f < em ? 0 : Math.max(0, Math.sin(((f - em) / 6) * Math.PI)) * (f - em < 6 ? 13 : 0));
  const mSobe = pop(f, a - 2, {damping: 15, stiffness: 150});
  // a atendente dá o palco: vai para o lado na receita, espia por cima do documento, volta ao centro no CPF
  const lado = tw(f, receita - 9, receita + 3, 0, 1, EASE.soft) - tw(f, documento - 9, documento + 3, 0, 1, EASE.soft);
  const espia = tw(f, documento - 7, documento + 5, 0, 1, EASE.soft) - tw(f, cpf - 9, cpf + 5, 0, 0.45, EASE.soft);
  const perto = tw(f, receita - 13, receita + 1, 1.34, 1, EASE.inOut); // abre em plano médio e recua para o balcão receber os itens
  const cam: React.CSSProperties = {transform: `scale(${perto * tw(f, a, b + 6, 1, 1.045, EASE.cruise)}) translateY(${chao}px)`, transformOrigin: '50% 14%'};
  const t2 = prog(f, receita - 8, receita + 3, EASE.soft);
  return (
    <AbsoluteFill style={{clipPath: sobe < 1 ? `polygon(0 ${borda + incl}px, 100% ${borda - incl}px, 100% 100%, 0 100%)` : undefined}}>
      <Bg cor="teal">
        <AbsoluteFill style={cam}><Estante dx={tw(f, a - 8, b + 6, 26, -26, EASE.cruise)} /></AbsoluteFill>
        <div style={{position: 'absolute', left: 0, right: 0, top: lerp(238, 178, t2), display: 'flex', flexDirection: 'column', alignItems: 'center', filter: 'drop-shadow(3px 6px 0 rgba(4,75,76,.35))'}}>
          <Linha f={f} em={W('aproveitar') - 2} out={receita - 9} size={80} peso={700}>PARA APROVEITAR</Linha>
          <div style={{transform: `scale(${1 + Math.sin(f / 15) * 0.006})`}}><Linha f={f} em={W('basta') - 1} size={102} peso={900} largura={108}>BASTA TRAZER:</Linha></div>
        </div>
        <AbsoluteFill style={cam}>
          <Mascote nome="ela-prancheta" f={f} x={lerp(540, 880, lado)} pe={1440 + (1 - mSobe) * 700 + lado * 40 - espia * 145} h={lerp(960, 900, lado) - espia * 40} rot={lado * 5} />
          <Balcao y={1080} />
          <Item f={f} nome="receita" em={receita} sai={documento - 8} heroi={{x: 490, y: MESA + 8, w: 630, rot: -2}} leque={{x: 232, y: MESA - 34, w: 392, rot: -6}} tranco={pula(documento) + pula(cpf)} />
          <Item f={f} nome="documento" em={documento} sai={cpf - 8} heroi={{x: 560, y: MESA + 16, w: 665, rot: 1}} leque={{x: 824, y: MESA - 34, w: 456, rot: 3}} tranco={pula(cpf)} />
          <Item f={f} nome="cpf" em={cpf} heroi={{x: 512, y: MESA + 24, w: 530, rot: -1}} leque={{x: 512, y: MESA + 24, w: 530, rot: -1}} tranco={0} />
          <Nome f={f} em={[receita - 1, W('médica'), W('válida')]} linhas={[['RECEITA', 130], ['MÉDICA VÁLIDA', 92]]} sai={documento - 8} x={222} esc={0.38} />
          <Nome f={f} em={[documento - 1, W('com', 2)]} linhas={[['DOCUMENTO', 114], ['COM FOTO', 108]]} sai={cpf - 8} x={828} esc={0.42} />
          <Nome f={f} em={[cpf - 1]} linhas={[['CPF', 196]]} x={540} esc={1} />
        </AbsoluteFill>
      </Bg>
      {sobe < 1 && <div style={{position: 'absolute', left: -20, top: borda - 34, width: 1120, height: 68, background: `linear-gradient(#FFFFFF 0 42%, ${C.orange} 42%)`, transform: `rotate(${(-Math.atan2(incl * 2, 1080) * 180) / Math.PI}deg)`, boxShadow: sombra('teal')}} />}
    </AbsoluteFill>
  );
};
