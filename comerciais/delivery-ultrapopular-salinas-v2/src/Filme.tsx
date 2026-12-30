import React from 'react';
import {AbsoluteFill, Img, useCurrentFrame} from 'remotion';
import {COR, FPS, OBTURADOR, T, WHATSAPP} from './config';
import {bal, kf, pop, seg} from './lib/tempo';
import {Letreiro, Parede, Rolo, img, type Linha} from './Muro';
import {Chaves, MaoCelular, MaoChave, Produto, Sacola} from './Fotos';
import {Bolha, Conversa, GLIFO, type Msg} from './Zap';

/* Momentos do corte (s), amarrados às palavras da narração. */
export const M = {
  tinta: 2.4, celular: T('celular'), pan1: 4.02, zoom: 5.72, volta: 7.98, pan2: 9.42,
  itens: [T('sua') - 0.42, T('sua') - 0.12, T('lista') + 0.08, T('lista') + 0.34], envia: T('WhatsApp') + 0.12,
  equipe: 11.62, confere: [T('confere'), T('confere') + 0.2, T('itens') - 0.05, T('itens') + 0.2], valor: T('passa'),
  moto: 14.22, casa: 15.72, confirma: T('confirmar'), endereco: T('informar'), sacola: T('endereço') - 0.08, fim: 18.4, numero: T('aparece') - 0.12,
};
const F = ({c, s}: {c: React.ReactNode; s?: React.CSSProperties}) => <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, ...s}}>{c}</div>;
const am = {sombra: COR.sombraAm, mistura: 'multiply' as const}, vm = {sombra: COR.sombraVm};
const L = (t: string, at: number, o: Partial<Linha> = {}): Linha => ({t, at, ...o});
/** Tranco de câmera quando algo bate. */
const TRANCOS: [number, number][] = [[M.celular - 0.1, 17], [T('itens') - 0.05, 9], [M.casa + 0.26, 10], [M.sacola + 0.3, 13], [M.numero + 0.02, 12]];
const tranco = (t: number) => TRANCOS.reduce((s, [a, k]) => s + (t < a ? 0 : k * Math.exp(-9 * (t - a)) * Math.sin(48 * (t - a))), 0);

const LISTA = 'Minha lista:\n1 shampoo\n1 creme dental\n1 hidratante\n1 curativo';
const MSGS: Msg[] = [
  {at: -9, hora: '14:29', n: 2, corpo: 'Olá! Aqui é da Ultra Popular\nSalinas. O que você precisa?'},
  {eu: true, at: T('consulta') - 0.05, hora: '14:30', n: 2, corpo: 'Oi! Quanto está o shampoo\ne o creme dental?'},
  {at: T('preços') + 0.12, hora: '14:30', n: 2, corpo: 'Já estou consultando\nos preços pra você.'},
  {eu: true, at: T('entrega') - 0.12, hora: '14:31', n: 1, corpo: 'Entregam aqui em casa?'},
  {at: T('mesma'), hora: '14:31', n: 2, corpo: 'Entregamos, sim! A gente\ncombina por aqui mesmo.'},
  {eu: true, at: M.envia, hora: '14:32', n: 5, corpo: LISTA},
  {at: T('passa'), hora: '14:33', n: 3, corpo: 'Itens conferidos!\nSegue o valor do seu pedido.\nPosso confirmar?'},
  {eu: true, at: M.confirma, hora: '14:34', n: 1, corpo: 'Pode confirmar o pedido!'},
  {eu: true, at: M.endereco, hora: '14:34', n: 2, corpo: 'Entrega na Rua das Flores,\n45, a porta de madeira.'},
];

/** Muros da primeira metade, um ao lado do outro: a câmera corre de um para o outro. */
const Muros: React.FC<{t: number}> = ({t}) => {
  const x = kf(t, [[M.pan1, 0], [M.pan1 + 0.34, -1080, 'softInOut'], [M.pan2, -1080], [M.pan2 + 0.34, -2160, 'softInOut']]);
  const z = 1.03 + 0.012 * Math.sin(t * 0.8);
  const no = (i: number) => Math.abs(x + i * 1080) < 1080;
  return (
    <div style={{position: 'absolute', left: 0, top: 0, transform: `translateX(${x}px)`}}>
      {no(0) && <F s={{overflow: 'hidden'}} c={<div style={{position: 'absolute', width: 1080, height: 1920, transform: `scale(${z + seg(t, 0, 2.4, 0.05, 0, 'cruise')})`}}>
        {t < M.tinta + 0.4 && <Parede cor="amarelo" t={t}><Letreiro t={t} y={236} {...am} linhas={[L('VAI PEGAR', -1), L('A CHAVE', 0.1, {dur: 0.3})]} /><Rolo p={seg(t, T('só') - 0.12, T('só') + 0.16, 0, 1, 'softInOut')} w={1080} dir={-1} style={{position: 'absolute', left: 0, top: 150, width: 1080, height: 640}}><div style={{position: 'absolute', inset: 0, overflow: 'hidden', isolation: 'isolate'}}><Img src={img('muro-amarelo.jpg')} style={{position: 'absolute', left: 0, top: -150, width: 1080, height: 1920, objectFit: 'cover'}} /><Letreiro t={t} y={86} {...am} linhas={[L('SÓ PRA IR', T('só') + 0.02), L('À FARMÁCIA?', T('à') - 0.02)]} /></div></Rolo></Parede>}
        <Rolo p={seg(t, M.tinta, M.tinta + 0.36, 0, 1, 'softInOut')} w={1080} dir={-1} style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920}}>
          <Parede cor="vermelho" t={t} lado={1}><Letreiro t={t} y={232} {...vm} linhas={[L('PEGUE O', T('Pegue') + 0.06, {cor: COR.branco, max: 250}), L('CELULAR', M.celular - 0.04, {cor: COR.ouro})]} /></Parede>
        </Rolo>
      </div>} />}
      {no(1) && <F s={{left: 1080, overflow: 'hidden'}} c={<Parede cor="vermelho" t={t + 3} lado={1}>
        <Rolo p={seg(t, T('Ultra') - 0.1, T('Ultra') + 0.3, 0, 1, 'glide')} w={1080} style={{position: 'absolute', left: 0, top: 90, width: 1080, height: 900}}><Img src={img('logo-letras.png')} style={{position: 'absolute', left: 25, top: -80, width: 1030, opacity: seg(t, M.zoom + 0.3, M.zoom + 0.4, 1, 0)}} /></Rolo>
        <Letreiro t={t} y={226} {...vm} gap={20} linhas={[L('TUDO NA MESMA', M.volta + 0.1, {cor: COR.branco}), L('CONVERSA', T('conversa') - 0.05, {cor: COR.ouro, max: 230})]} />
      </Parede>} />}
      {no(2) && <F s={{left: 2160, overflow: 'hidden'}} c={<Parede cor="amarelo" t={t + 7}>
        <Letreiro t={t} y={226} {...am} gap={20} linhas={[L('MANDE SUA', T('mandar') - 0.1, {max: 215}), L('LISTA', T('lista') - 0.06, {max: 300})]} />
      </Parede>} />}
    </div>
  );
};
const Faixa: React.FC<{t: string; cor?: string; fundo?: string; tam?: number}> = ({t, cor = '#C8000C', fundo = COR.ouro, tam = 250}) => (
  <div style={{width: 'fit-content', margin: '0 auto', background: fundo, color: cor, font: `900 ${tam}px/1 Muro`, lineHeight: `${tam * 0.7}px`, padding: `${tam * 0.13}px ${tam * 0.2}px ${tam * 0.15}px`, boxShadow: '0 24px 46px rgba(40,0,0,.5)'}}>{t}</div>
);

/** A troca: a chave sai da mão, o celular chega. */
const Troca: React.FC<{t: number}> = ({t}) => {
  if (t > M.equipe + 0.3) return null;
  const sai = seg(t, M.tinta - 0.12, M.tinta + 0.3, 0, 1, 'gentleIn'), q = t - M.tinta;
  const X = kf(t, [[2.5, 1420], [2.84, 548, 'crashIn'], [M.pan1, 560, 'cruise'], [M.pan1 + 0.36, 540, 'softInOut'], [M.zoom, 535], [M.zoom + 0.3, 540, 'whip'], [M.volta, 540], [M.volta + 0.3, 540, 'whip'], [M.equipe, 540]]);
  const Y = kf(t, [[2.5, 2350], [2.84, 1390, 'crashIn'], [M.pan1, 1380, 'cruise'], [M.pan1 + 0.36, 1615, 'softInOut'], [M.zoom, 1598, 'cruise'], [M.zoom + 0.3, 1105, 'whip'], [M.volta, 1095, 'cruise'], [M.volta + 0.3, 1330, 'whip'], [M.pan2, 1322, 'cruise'], [M.pan2 + 0.36, 1390, 'softInOut'], [M.envia - 0.1, 1380, 'cruise'], [M.envia + 0.24, 1010, 'whip'], [M.equipe - 0.2, 1000, 'cruise'], [M.equipe + 0.2, 300, 'crashOut']]);
  const S = kf(t, [[2.5, 1.15], [2.84, 0.84, 'glide'], [M.zoom, 0.88, 'cruise'], [M.zoom + 0.3, 1.13, 'whip'], [M.volta, 1.16, 'cruise'], [M.volta + 0.3, 0.92, 'whip'], [M.equipe - 0.2, 0.95, 'cruise'], [M.equipe + 0.2, 2.6, 'crashOut']]);
  const R = kf(t, [[2.5, 38], [2.84, -5, 'crashIn'], [M.pan1, -2, 'cruise'], [M.pan1 + 0.2, 7, 'whip'], [M.pan1 + 0.6, 2, 'softInOut'], [M.zoom, 3, 'cruise'], [M.zoom + 0.3, 0, 'whip'], [M.volta, 0], [M.volta + 0.3, -3, 'whip'], [M.pan2, -2, 'cruise'], [M.pan2 + 0.2, 5, 'whip'], [M.pan2 + 0.6, 0, 'softInOut'], [M.equipe, -1, 'cruise']]);
  const n = M.itens.filter((a) => t >= a + 0.5).length;
  const rasc = t >= T('mandar') - 0.05 && t < M.envia ? ['Minha lista:', '1 shampoo', '1 creme dental', '1 hidratante', '1 curativo'][n] : '';
  return (
    <>
      {t > 2.45 && <MaoCelular x={X} y={Y} s={S} r={R} brilho={seg(t, 2.95, 3.7, 0, 1, 'softInOut') + seg(t, M.volta + 0.2, M.volta + 0.9, 0, 0, 'softInOut')}>
        <Conversa t={t} msgs={MSGS} digitando={[[T('consulta') + 0.35, T('preços') + 0.12], [T('entrega') + 0.2, T('mesma')], [M.envia + 0.35, 99]]} rascunho={rasc} />
      </MaoCelular>}
      {t > T('primeiro') - 0.06 && t < M.pan1 + 0.36 && <div style={{position: 'absolute', left: -1500 * seg(t, M.pan1, M.pan1 + 0.34, 0, 1, 'softInOut'), width: 1080, top: 1268, transform: `rotate(-3deg) scale(${seg(t, T('primeiro') - 0.06, T('primeiro') + 0.22, 1.7, 1, 'crashIn')})`}}><Faixa t="PRIMEIRO!" /></div>}
      {t < M.tinta + 0.35 && <MaoChave s={0.82 + seg(t, 0, 2.3, 0, 0.05, 'cruise')} x={kf(t, [[0, 540], [0.3, 632, 'crashIn'], [M.tinta - 0.12, 640]]) - 1500 * sai} y={kf(t, [[0, 900], [0.3, 1160, 'crashIn'], [M.tinta - 0.12, 1146, 'cruise']]) + 26 * Math.sin(t * 5.2) * Math.exp(-0.7 * t) + 90 * sai} r={-2 + 3 * Math.exp(-1.6 * t) * Math.sin(5.2 * t) - 14 * sai} semChave={t > M.tinta}
        bal={24 * Math.exp(-0.95 * t) * Math.cos(6.4 * t) + bal(t, T('farmácia') - 0.05, 13, 8.5, 1.8)} />}
      {t > M.tinta && t < M.tinta + 0.7 && <Chaves x={640 - 330 * q} y={1150 - 1100 * q + 4300 * q * q} s={0.89 + 0.9 * q} r={q * 330} sombra={1 + 3 * q} />}
      {(['xampu', 'dental', 'hidratante', 'curativo'] as const).map((p, i) => {
        const a = M.itens[i]; if (t < a || t > a + 0.62) return null;
        const u = seg(t, a, a + 0.3, 0, 1, 'whip'), v = seg(t, a + 0.24, a + 0.58, 0, 1, 'accelExit'), l = i % 2 ? 1 : -1;
        const px = 540 + l * (900 - 600 * u) * (1 - v), py = 960 + 90 * i - 380 * (1 - u) + (1840 - 960 - 90 * i) * v;
        return <Produto key={p} n={p} h={590} x={px} y={py} s={(1.5 - 0.5 * u) * (1 - 0.86 * v)} r={l * (60 * (1 - u) - 12 - 40 * v)} o={1 - seg(t, a + 0.52, a + 0.6)} />;
      })}
    </>
  );
};

/** A equipe confere: produtos de verdade no balcão, prateleira ao fundo. */
const Equipe: React.FC<{t: number}> = ({t}) => {
  if (t < M.equipe || t > M.moto + 0.42) return null;
  const y = seg(t, M.equipe, M.equipe + 0.3, 1500, 0, 'whip'), z = seg(t, M.equipe, M.moto + 0.3, 1.02, 1.1, 'cruise'), d = seg(t, M.valor - 0.12, M.valor + 0.2, 0, 1, 'whip');
  const it = [['xampu', 590, 178], ['dental', 556, 385], ['hidratante', 590, 598], ['curativo', 292, 852]] as const;
  return (
    <F s={{overflow: 'hidden', transform: `translateY(${y}px)`}} c={<>
      <Img src={img('prateleira.jpg')} style={{position: 'absolute', left: -90, top: -160, width: 1260, transform: `scale(${1 + (z - 1) * 0.5})`, filter: 'brightness(.62) saturate(1.35)'}} />
      <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1300, background: 'linear-gradient(180deg, rgba(150,0,8,.86), rgba(190,0,10,.45) 48%, rgba(120,0,6,.25))'}} />
      <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, transform: `scale(${z})`, transformOrigin: '540px 1240px'}}>
        <div style={{position: 'absolute', left: -60, top: 1215, width: 1200, height: 120, overflow: 'hidden'}}><Img src={img('muro-amarelo.jpg')} style={{position: 'absolute', width: 1200, height: 420, filter: 'brightness(1.1) blur(1px)'}} /><div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(90,40,0,.4), rgba(255,240,190,.32))'}} /></div>
        <div style={{position: 'absolute', left: -60, top: 1335, width: 1200, height: 800, overflow: 'hidden', boxShadow: '0 -3px 0 #FFF0B0'}}><Img src={img('muro-vermelho.jpg')} style={{position: 'absolute', width: 1200}} /><div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(40,0,0,.28), rgba(0,0,0,0) 30%, rgba(40,0,0,.4))'}} /><Img src={img('logo-letras.png')} style={{position: 'absolute', left: 350, top: -112, width: 520, opacity: 0.96}} /></div>
        {it.map(([n, h, x], i) => {
          const a = M.equipe + 0.12 + i * 0.09, q = seg(t, a, a + 0.24, 0, 1, 'gentleIn'), b = bal(t, a + 0.24, i % 2 ? -3.4 : 3.4, 17, 6);
          return <Produto key={n} n={n} h={h} x={x} y={1292 - 1150 * (1 - q)} s={1} r={b + (i % 2 ? -16 : 16) * (1 - q)} piso />;
        })}
        {it.map(([n, h, x], i) => <div key={n} style={{position: 'absolute', left: x + 14, top: 1292 - h * 0.5 - 20, width: 124, height: 124, borderRadius: 62, background: '#18A957', border: '9px solid #fff', boxSizing: 'border-box', boxShadow: '0 12px 26px rgba(0,0,0,.45)', transform: `scale(${pop(t, M.confere[i], 0.34)}) rotate(${-24 * (1 - seg(t, M.confere[i], M.confere[i] + 0.3))}deg)`}}><svg viewBox="0 0 24 24"><path d="M5.500 12.600l4.300 4.300 8.700-9.300" fill="none" stroke="#fff" strokeWidth="3.300" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="20" strokeDashoffset={20 - 20 * seg(t, M.confere[i] + 0.06, M.confere[i] + 0.24)} /></svg></div>)}
      </div>
      <div style={{position: 'absolute', inset: 0, transform: `translateY(${-700 * seg(t, M.valor - 0.2, M.valor, 0, 1, 'accelExit')}px)`}}><Letreiro t={t} y={222} {...vm} gap={20} linhas={[L('NOSSA EQUIPE', T('Nossa') - 0.02, {cor: COR.branco, max: 230}), L('CONFERE', T('confere') - 0.05, {cor: COR.ouro, max: 290})]} /></div>
      <Letreiro t={t} y={222} {...vm} gap={20} linhas={[L('E TE PASSA', M.valor, {cor: COR.branco, max: 230}), L('O VALOR', T('valor') - 0.08, {cor: COR.ouro, max: 290})]} />
      <div style={{position: 'absolute', left: 90, top: 1345, width: 860, transformOrigin: '0 100%', transform: `translateY(${700 * (1 - d)}px) rotate(${-1.5 - 5 * (1 - d)}deg)`, filter: 'drop-shadow(0 26px 40px rgba(30,0,0,.55))'}}>
        <Bolha hora="14:33" tam={57}><div style={{fontWeight: 600}}>Itens conferidos!</div>Segue o valor do seu pedido.<br />Posso confirmar?</Bolha>
      </div>
    </>} />
  );
};

/** A entrega na rua: câmera acompanhando a moto. */
const Rua: React.FC<{t: number}> = ({t}) => {
  if (t < M.moto || t > M.casa + 0.32) return null;
  const e = seg(t, M.moto, M.moto + 0.34, 1300, 0, 'whip'), sai = seg(t, M.casa - 0.14, M.casa + 0.3, 0, 1, 'gentleIn'), q = t - M.moto;
  return (
    <F s={{overflow: 'hidden', transform: `translateX(${e}px)`, boxShadow: '-40px 0 90px rgba(0,0,0,.5)'}} c={<>
      <Img src={img('rua.jpg')} style={{position: 'absolute', left: -1500 + 760 * q, top: -610, maxWidth: 'none', filter: 'saturate(1.2) contrast(1.04)'}} />
      <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 900, background: 'linear-gradient(180deg, rgba(120,0,6,.72), rgba(120,0,6,0))'}} />
      <Letreiro t={t} y={226} {...vm} gap={20} linhas={[L('RECEBA', T('receber') - 0.12, {cor: COR.branco, max: 330}), L('EM CASA', T('em') - 0.06, {cor: COR.ouro})]} />
      <div style={{position: 'absolute', left: -110 + 60 * Math.sin(q * 1.8) - 1500 * sai, top: 505 + 5 * Math.sin(t * 31) + 3 * Math.sin(t * 47), transformOrigin: '60px 1100px', transform: `scale(.9) rotate(${0.5 * Math.sin(t * 9)}deg)`}}>
        <div style={{position: 'absolute', left: 70, top: 908, width: 1150, height: 74, borderRadius: '50%', background: 'rgba(0,0,0,.75)', filter: 'blur(22px)'}} />
        <Img src={img('moto.png')} style={{position: 'absolute', maxWidth: 'none', filter: 'contrast(1.1) saturate(1.25)'}} />
        <Img src={img('logo-letras.png')} style={{position: 'absolute', left: 806, top: 300, width: 232, transform: 'rotate(-4deg)'}} />
      </div>
    </>} />
  );
};

/** A porta de casa: confirma, manda o endereço e a sacola chega. */
const Casa: React.FC<{t: number}> = ({t}) => {
  if (t < M.casa || t > M.fim + 0.5) return null;
  const x = seg(t, M.casa, M.casa + 0.32, 1080, 0, 'whip'), z = seg(t, M.casa, M.fim + 0.4, 1, 1.1, 'cruise');
  const sai = seg(t, M.sacola - 0.06, M.sacola + 0.3, 0, 1, 'gentleIn'), ent = seg(t, M.casa + 0.04, M.casa + 0.46, 0, 1, 'crashIn'), s = seg(t, M.sacola, M.sacola + 0.36, 0, 1, 'whip');
  return (
    <F s={{overflow: 'hidden', transform: `translateX(${x}px)`}} c={<>
      <Img src={img('casa.jpg')} style={{position: 'absolute', left: -165, top: -60, maxWidth: 'none', transformOrigin: '700px 1500px', transform: `scale(${z})`, filter: 'saturate(1.25) contrast(1.08)'}} />
      <Img src={img('folhas.jpg')} style={{position: 'absolute', left: -240, top: -100, width: 1500, height: 2200, mixBlendMode: 'multiply', opacity: 0.55, transform: `translate(${-190 + 14 * Math.sin(t * 1.9)}px,0) rotate(${1.1 * Math.sin(t * 1.55)}deg)`}} />
      {sai < 1 && <MaoCelular x={545 + 1300 * sai} y={kf(t, [[M.casa, 2500], [M.casa + 0.46, 1095, 'crashIn'], [M.fim, 1070, 'cruise']])} s={kf(t, [[M.casa, 1.02], [M.fim, 1.09, 'cruise']])} r={9 * (1 - ent) + 1 - 2 * seg(t, M.casa + 0.5, M.fim, 0, 1, 'cruise') + 16 * sai} brilho={seg(t, M.casa + 0.4, M.casa + 1.1, 0, 1, 'softInOut')}>
        <Conversa t={t} msgs={MSGS} />
      </MaoCelular>}
      {s > 0 && <Sacola x={-420 + 1010 * s} y={820 + 60 * (1 - s)} s={0.95} r={-3} bal={9 * (1 - s) + bal(t, M.sacola + 0.2, -8, 8, 2.4)} sombra={1.6} />}
    </>} />
  );
};

const Fim: React.FC<{t: number}> = ({t}) => {
  if (t < M.fim) return null;
  const n = seg(t, M.numero, M.numero + 0.32, 0, 1, 'crashIn'), pulso = 1 + 0.018 * Math.max(0, Math.sin((t - 21.1) * 6.5)) * (t > 21.1 ? 1 : 0);
  return (
    <Rolo p={seg(t, M.fim, M.fim + 0.42, 0, 1, 'softInOut')} w={1080} style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920}}>
      <Parede cor="vermelho" t={t} folha={0.6}>
        <Rolo p={seg(t, T('Ultra', 2) - 0.12, T('Ultra', 2) + 0.24, 0, 1, 'glide')} w={1080} style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 860}}><Img src={img('logo-letras.png')} style={{position: 'absolute', left: 60, top: -122, width: 960}} /></Rolo>
        <Letreiro t={t} y={748} {...vm} linhas={[L('CHAME NO WHATSAPP', T('Chame') - 0.04, {cor: COR.ouro})]} />
      </Parede>
      <Chaves x={905} y={1176} s={0.58} r={bal(t, M.fim + 0.3, 17, 6.2, 0.75)} sombra={0.9} />
      <div style={{position: 'absolute', left: 885, top: 1152, width: 40, height: 40, borderRadius: 20, background: 'radial-gradient(circle at 34% 30%, #fff, #B9BDC2 34%, #55595E 78%)', boxShadow: '12px 14px 14px rgba(40,0,0,.55)', opacity: seg(t, M.fim + 0.2, M.fim + 0.3)}} />
      <Sacola x={kf(t, [[M.fim + 0.25, -500], [M.fim + 0.62, 372, 'whip'], [23, 380, 'cruise']])} y={1230} s={0.74} r={-2} bal={bal(t, M.fim + 0.5, -6, 6, 1.4)} />
      <div style={{position: 'absolute', left: 60, right: 60, top: 944, height: 176, borderRadius: 88, background: '#fff', boxShadow: '0 26px 44px rgba(50,0,0,.55)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 22, transform: `scale(${n * pulso})`}}>
        <svg width="108" height="108" viewBox="0 0 24 24"><path d={GLIFO} fill={COR.zap} /></svg>
        <div style={{font: `900 ${WHATSAPP ? 150 : 104}px/1 Muro`, color: '#B4000A', whiteSpace: 'nowrap'}}>{WHATSAPP ?? 'NÚMERO DA LOJA AQUI'}</div>
      </div>
    </Rolo>
  );
};

/** S amostras por quadro: o scripts/render.py tira a média delas, como o obturador de uma câmera. */
export const Filme: React.FC<{S: number}> = ({S}) => {
  const n = useCurrentFrame(), t = (Math.floor(n / S) + ((n % S) / S) * OBTURADOR) / FPS, k = tranco(t);
  return (
    <AbsoluteFill style={{background: '#8d0008'}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, transform: `translate(${k * 0.5}px, ${k}px) scale(${1.012 + Math.abs(k) * 0.0012})`}}>
        {t < M.equipe + 0.32 && <Muros t={t} />}
        <Troca t={t} />
        <Equipe t={t} />
        <Rua t={t} />
        <Casa t={t} />
        <Fim t={t} />
      </div>
    </AbsoluteFill>
  );
};
