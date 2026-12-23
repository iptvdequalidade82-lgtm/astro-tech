import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import medidas from '../../public/obj/medidas.json';
import {C, W} from '../config';
import {Bg, CenaProps, Etiqueta, Obj} from '../kit';
import {EASE, lerp, pendulo, prog, tw} from '../lib/motion';
import {batida, Faixa, Grande} from './S1';

/** Passagem S2 -> S3: a prateleira entra correndo da direita e empurra a cena anterior (as duas usam esta curva). */
export const empurra = (f: number, corte: number) => tw(f, corte - 8, corte + 5, 0, 1, (t) => EASE.inOut(t));

const T = {diversos: W('diversos'), med: W('medicamentos', 2), pressao: W('pressão'), alta: W('alta'), diab: W('diabetes'), asma: W('asma'), muito: W('muito'), mais: W('mais'), total: W('totalmente'), grat: W('gratuitos')};

/* ------------------------------------------------------------------ mundo: uma estante, medidas em px de tela com zoom 1 */
const COL = 1080, LIN = 960, TABUA = 1120; // topo da tábua da linha principal
const PASSO = COL;
type Item = {nome: string; w: number; dy: number};
/** Pan em duas fases (arranque curto, desaceleração longa) que chega na palavra. */
const pan = (t: number) => 1 - (1 - t) ** 3.4 * (1 + 2.2 * t);
const camera = (f: number, a: number) => {
  const passa = tw(f, a - 8, T.pressao - 13, 0, 0.42, EASE.cruise); // corre devagar pelos remédios
  const k = passa + prog(f, T.pressao - 15, T.pressao + 6, pan) * 0.58 + prog(f, T.diab - 8, T.diab + 9, pan) + prog(f, T.asma - 13, T.asma + 8, pan);
  const abre = tw(f, T.muito - 4, T.mais + 9, 0, 1, EASE.inOut);
  const z = lerp(1 + 0.025 * Math.sin((f - a) / 17), 0.4, abre) * (1 - tw(f, T.mais + 14, T.grat + 40, 0, 0.045, EASE.cruise));
  return {x: lerp(k, 2, abre) * PASSO, z, abre};
};

/** Largura de cada peça na estante; a altura e o ponto de apoio vêm de medidas.json (gerado com os PNGs). */
const LARG = {caixa: 470, caixa_pressao: 470, caixa_diabetes: 470, medidor: 790, glicosimetro: 345, bombinha: 445};
type Nome = keyof typeof LARG;

const Tabua: React.FC<{y: number}> = ({y}) => (
  <>
    <div style={{position: 'absolute', left: -2600, width: 8400, top: y - 34, height: 44, background: 'linear-gradient(180deg, #E8F6F5 0%, #FFFFFF 100%)'}} />
    <div style={{position: 'absolute', left: -2600, width: 8400, top: y + 10, height: 46, background: `linear-gradient(180deg, #2CC7C5 0%, ${C.teal} 18%, ${C.tealDeep} 100%)`, boxShadow: '0 26px 34px rgba(92,58,40,.26)'}} />
  </>
);

const Peca: React.FC<{nome: Nome; x: number; y: number; k?: number; esc?: number; rot?: number}> = ({nome, x, y, k = 1, esc = 1, rot = 0}) => {
  const m = medidas[nome], w = LARG[nome] * k, h = (w * m.altura) / m.largura;
  const chao = y - 12; // meio da tábua, onde a peça apoia (no medidor vale a base do aparelho, que fica na frente da braçadeira)
  return (
    <>
      <div style={{position: 'absolute', left: x - w * 0.47, top: chao - 24, width: w * 1.04, height: 46, background: 'radial-gradient(50% 50% at 50% 50%, rgba(92,58,40,.55) 0%, rgba(92,58,40,.2) 55%, rgba(92,58,40,0) 100%)'}} />
      <Obj nome={nome} x={x} y={chao - h * ((nome === 'medidor' ? 0.93 : m.apoio[1]) - 0.5)} w={w} sx={esc} rot={rot} style={{transformOrigin: '50% 95%'}} />
    </>
  );
};

/** Faixa de uma das três linhas de produtos de prateleira.png. `esc` = px de mundo por milésimo da largura do PNG; `de` = início do recorte. */
const LINHAS = [[70, 207.5], [235, 374], [401, 538.5]] as const;
const Nicho: React.FC<{linha: 0 | 1 | 2; x: number; y: number; esc: number; w: number; de?: number}> = ({linha, x, y, esc, w, de = 0.044}) => {
  const [t, b] = LINHAS[linha], h = (b - t) * esc;
  return (
    <div style={{position: 'absolute', left: x, top: y - h, width: w, height: h, overflow: 'hidden', borderRadius: '10px 10px 0 0'}}>
      <Img src={staticFile('obj/prateleira.png')} style={{position: 'absolute', width: 1000 * esc, left: -de * 1000 * esc, top: -t * esc, maxWidth: 'none'}} />
      <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(255,250,243,.12), rgba(255,250,243,.3))', boxShadow: 'inset 0 16px 26px rgba(6,75,76,.28)'}} />
    </div>
  );
};

/** Zera a etiqueta: rola rápido e trava em `fim`. */
const zera = (f: number, ini: number, fim: number, g = 21) => g * (1 - tw(f, ini, fim, 0, 1, (t) => 1 - (1 - t) ** 1.7));

export const S3: React.FC<CenaProps> = ({f, a, b}) => {
  const cam = camera(f, a);
  const entrada = 1080 * (1 - empurra(f, a));
  const largo = f >= T.muito - 5; // só na abertura as outras linhas precisam existir
  const est: {i: number; nome: Nome; em: number; trava: number}[] = [
    {i: 1, nome: 'caixa_pressao', em: T.pressao, trava: T.pressao + 9},
    {i: 2, nome: 'caixa_diabetes', em: T.diab, trava: T.diab + 11},
    {i: 3, nome: 'bombinha', em: T.asma, trava: T.asma + 9},
  ];
  const px = (i: number) => 540 + i * PASSO;
  const dx = (i: number) => (i === 3 ? 0 : 110); // a caixa cede espaço ao aparelho
  const some = prog(f, T.muito - 3, T.muito + 5, EASE.exit);
  const veu = tw(f, T.total - 6, T.total + 6, 0, 1, EASE.soft);
  const abertura = cam.x + 575 - tw(f, a, T.pressao, 0, 45, EASE.cruise) - prog(f, T.pressao - 15, T.pressao + 6, pan) * 1450; // fica legível durante a corrida e sai com o pan
  const texto = (i: number) => px(i) + (cam.x - i * PASSO) * -0.3; // letreiro solto na frente da estante: corre um pouco mais que ela
  return (
    <AbsoluteFill style={{transform: `translateX(${entrada}px)`, overflow: 'hidden'}}>
      <Bg cor="paper">
        <AbsoluteFill style={{transform: `scale(${cam.z}) translateX(${-cam.x}px)`, transformOrigin: '540px 900px'}}>
          <AbsoluteFill>
            {[-3, -2, -1, 0, 1, 2, 3].map((r) => (largo || r === 0 || r === -1 || r === 1 ? <Tabua key={r} y={TABUA + r * LIN} /> : null))}
            {/* linhas vizinhas: a estante cheia, em nichos fundos */}
            {([[-1, 0, 5], [1, 2, 5.2], [-2, 2, 5.2], [2, 0, 5]] as const).map(([r, l, e]) => (largo || Math.abs(r) === 1 ? <Nicho key={r} linha={l} x={50} y={TABUA + r * LIN - 8} esc={e} w={4600} /> : null))}
            <Nicho linha={0} x={50} y={TABUA - 8} esc={4.1} w={1090} de={0.132} />
            {/* divisória que fecha o nicho de trás */}
            <div style={{position: 'absolute', left: 1118, width: 40, top: TABUA - LIN + 56, height: LIN - 88, background: 'linear-gradient(90deg, #FFFFFF 0%, #EDF5F4 55%, #CFE0DE 100%)', boxShadow: '14px 0 20px rgba(92,58,40,.16)'}} />
            {/* montante da estante: é ele que empurra a cena anterior */}
            <div style={{position: 'absolute', left: -6, width: 74, top: -2600, height: 7000, background: `linear-gradient(90deg, #38CFCD 0%, ${C.teal} 22%, ${C.tealDeep} 100%)`, boxShadow: '22px 0 30px rgba(92,58,40,.25)'}} />
            {/* letreiros */}
            <AbsoluteFill style={{opacity: 1 - some}}>
              <Grande x={abertura} y={318} size={150} cor={C.teal} borda={C.tealInk} rot={-3}>DIVERSOS</Grande>
              {f >= T.med - 3 && <Grande x={abertura} y={452} size={92} cor={C.orange} borda={C.orangeDeep} rot={-3} esc={batida(f, T.med, 1.25)}>MEDICAMENTOS</Grande>}
              <Grande x={texto(1) + 460 * (1 - prog(f, T.pressao - 15, T.pressao + 4, pan))} y={330} size={166} cor={C.teal} borda={C.tealInk} rot={-3}>PRESSÃO</Grande>
              <Grande x={texto(1) + 460 * (1 - prog(f, T.pressao - 15, T.pressao + 4, pan))} y={500} size={176} cor={C.orange} borda={C.orangeDeep} rot={-3} esc={1 + 0.09 * Math.exp(-Math.max(0, f - T.alta) / 4) * (f >= T.alta ? 1 : 0)}>ALTA</Grande>
              <Grande x={texto(2)} y={370} size={158} cor={C.teal} borda={C.tealInk} rot={-3}>DIABETES</Grande>
              <Grande x={texto(3)} y={345} size={232} cor={C.teal} borda={C.tealInk} rot={-3}>ASMA</Grande>
            </AbsoluteFill>
            {/* linha principal: remédios e os três itens da fala */}
            <Peca nome="caixa" x={575} y={TABUA} k={1.02} />
            {[1.46, 2.5, 3.5].map((c) => <Peca key={c} nome="caixa" x={px(c)} y={TABUA} k={0.68} />)}
            {/* os aparelhos ficam atrás, sem etiqueta: grátis é o remédio */}
            <Peca nome="medidor" x={px(1) - 215} y={TABUA} k={0.68} />
            <Peca nome="glicosimetro" x={px(2) - 290} y={TABUA} k={0.84} />
            {est.map(({i, nome, em}) => {
              const bate = f >= em ? 0.05 * Math.exp(-(f - em) / 5) * Math.cos((f - em) * 0.7) : 0;
              return <Peca key={nome} nome={nome} x={px(i) + dx(i)} y={TABUA} esc={1 + bate} />;
            })}
            {/* etiquetas dos três itens: penduradas na borda da prateleira */}
            {est.map(({i, em, trava}) => {
              const e = tw(f, em - 7, em + 3, 0, 1);
              const lanca = f < trava ? 0 : 0.07 * Math.exp(-(f - trava) / 4);
              const g = zera(f, em - 9, trava);
              return f < em - 7 ? null : <Etiqueta key={i} x={px(i) + dx(i)} y={TABUA + 70 - (1 - e) * 200} w={550} rot={pendulo(f, em - 4, 7, 17, 14) + pendulo(f, trava, -6, 15, 14)} esc={e * (1 + lanca)} giro={g} borrao={Math.max(0, (g - zera(f + 1, em - 9, trava)) * 7 - 1)} fundo="paper" />;
            })}
            {/* "muito mais": etiquetas caindo em sequência por toda a estante */}
            {largo && [-1, 1, -2, 2, 0].flatMap((r) => [0, 1, 2, 3, 4].filter((c) => r !== 0 || c === 0 || c === 4).map((c) => ({r, c}))).map(({r, c}, n) => {
              const em = T.muito + 3 + n * 1.5;
              if (f < em) return null;
              const e = tw(f, em, em + 9, 0, 1);
              return <Etiqueta key={`e${r}${c}`} x={px(c)} y={TABUA + r * LIN + 70 - (1 - e) * 520} w={620} rot={pendulo(f, em + 4, n % 2 ? 11 : -11, 17, 15)} esc={0.6 + 0.4 * e} giro={zera(f, em, em + 12, 12)} fundo="paper" />;
            })}
          </AbsoluteFill>
        </AbsoluteFill>
        {veu > 0 && <AbsoluteFill style={{background: 'radial-gradient(80% 36% at 50% 46%, rgba(255,250,243,.74) 0%, rgba(255,250,243,.46) 60%, rgba(255,250,243,.1) 100%)', opacity: veu}} />}
        <AbsoluteFill style={{transform: `scale(${1 + tw(f, T.total, b + 6, 0, 0.05, EASE.cruise)})`, transformOrigin: '540px 900px'}}>
          <Faixa f={f} em={T.total - 3} x={540} y={800} w={950} size={116} bg={C.orange} cor={C.white} fundo="paper" rot={-4}>TOTALMENTE</Faixa>
          <Faixa f={f} em={T.grat - 3} x={540} y={965} w={980} size={134} bg={C.tealDeep} cor={C.white} fundo="paper" rot={-4}>GRATUITOS</Faixa>
        </AbsoluteFill>
      </Bg>
    </AbsoluteFill>
  );
};
