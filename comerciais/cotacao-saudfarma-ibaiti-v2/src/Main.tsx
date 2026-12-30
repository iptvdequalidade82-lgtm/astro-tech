import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {C, FPS, INSTAGRAM, N0, P, PLANOS, s, WHATSAPP, type Palavra} from './config';
import {FONTES} from './fontes';
import {seg} from './tempo';
const css = FONTES.map(([w, d]) => `@font-face{font-family:Figtree;font-weight:${w};font-display:block;src:url(data:font/woff2;base64,${d}) format('woff2')}`).join('');
/** Letreiro: cada palavra sobe de trás de uma linha, no instante em que é falada. */
type W = [Palavra, string, boolean?];
type Bloco = {l: W[][]; de?: Palavra; ate: number; y: number; claro?: boolean; tam?: number; forte?: number};
const B: Bloco[] = [
  {l: [[['quando', 'Quando'], ['receita', 'a receita'], ['tem', 'tem']]], ate: P.tres - 0.05, y: 250, tam: 84},
  {l: [[['tres', 'três'], ['ou', 'ou'], ['quatro', 'quatro']], [['medic', 'medicamentos,', true]]], ate: P.e1 - 0.03, y: 205, tam: 96, forte: 122},
  {l: [[['e1', 'é o'], ['total', 'total', true], ['da', 'da compra']]], ate: P.que - 0.03, y: 1420, tam: 92, forte: 128},
  {l: [[['que', 'que faz'], ['dif', 'diferença', true]]], ate: P.no - 0.04, y: 1420, tam: 92, forte: 128},
  {l: [[['no', 'no'], ['bolso', 'bolso.', true]]], ate: P.aqui - 0.14, y: 270, tam: 110, forte: 196},
  {l: [[['em1', 'em'], ['ibaiti', 'Ibaiti', true]]], ate: P.voce - 0.06, y: 1395, tam: 104, forte: 150},
  {l: [[['voce', 'você pode'], ['consultar', 'consultar']], [['esse', 'esse'], ['valor', 'valor', true]]], ate: P.sem - 0.04, y: 215, claro: true, tam: 88, forte: 142},
  {l: [[['sem', 'sem sair']], [['sair', 'de'], ['casa', 'casa.', true]]], ate: P.mande - 0.07, y: 215, claro: true, tam: 88, forte: 142},
  {l: [[['mande', 'Mande'], ['sua', 'sua'], ['lista', 'lista', true]], [['pelo', 'pelo'], ['whats', 'WhatsApp.', true]]], ate: P.a2 - 0.07, y: 205, claro: true, tam: 84, forte: 112},
  {l: [[['a2', 'A equipe'], ['verifica', 'verifica']], [['o', 'o que está'], ['disp', 'disponível,', true]]], ate: P.passa - 0.07, y: 190, claro: true, tam: 82, forte: 100},
  {l: [[['passa', 'passa'], ['os', 'os'], ['precos', 'preços', true]]], ate: P.e2 + 0.01, y: 185, claro: true, tam: 98, forte: 140},
  {l: [[['combina', 'e combina'], ['a3', 'a']], [['entrega', 'entrega', true], ['com', 'com você.']]], ate: P.esta2 - 0.13, y: 215, claro: true, tam: 88, forte: 128},
  {l: [[['com2', 'Está com a receita']], [['em2', 'em'], ['maos', 'mãos?', true]]], ate: P.mande2 - 0.1, y: 185, claro: true, tam: 88, forte: 136},
  {l: [[['mande2', 'Mande'], ['uma', 'uma'], ['foto', 'foto', true]]], ate: P.foto + 0.29, y: 200, claro: true, tam: 96, forte: 146},
];
const Zap: React.FC<{t: number}> = ({t}) => <svg width={t} height={t} viewBox="0 0 80 80" style={{flexShrink: 0}}><path d="M40 7a33 33 0 0 0-28.300 50L8 73l16.500-4.200A33 33 0 1 0 40 7z" fill="none" stroke="#fff" strokeWidth="6" strokeLinejoin="round" /><path d="M29 23c-2 0-5 2.500-5 7.500 0 11 14.500 25.500 25.500 25.500 5 0 7.500-3 7.500-5.500 0-1.500-.5-2-2-2.800l-6.500-3.200c-1.500-.7-2.300-.4-3.200.8l-2 2.600c-.7.9-1.500 1-2.600.5-4.500-2-8-5.500-10-9.800-.4-1-.3-1.700.5-2.500l2-2.200c.8-.9.9-1.700.4-2.900l-2.500-6.100C31.200 23.400 30.500 23 29 23z" fill="#fff" /></svg>;
const Letreiro: React.FC<{t: number}> = ({t}) => <>{B.map((b, n) => {
  /* No plano do celular subindo, o fundo passa por preto e vermelho: texto branco com sombra. */
  const escuro = b.l[0][0][0] === 'voce', tinta = escuro ? '#fff' : C.tinta;
  const a = P[b.l[0][0][0]] - 0.08; if (t < a || t >= b.ate) return null; const sai = seg(t, b.ate - 0.12, b.ate, 0, 1, 'accelExit'), vida = 1 + 0.02 * seg(t, a, b.ate, 0, 1, 'cruise');
  return <div key={n} style={{position: 'absolute', left: 50, right: 50, top: b.y, textAlign: 'center', letterSpacing: '-.035em', lineHeight: 1.04, opacity: 1 - sai, filter: escuro ? 'drop-shadow(0 2px 5px rgba(40,0,0,.5)) drop-shadow(0 6px 22px rgba(40,0,0,.55))' : undefined, transform: `translateY(${-22 * sai}px) scale(${vida})`}}>
    {b.l.map((li, i) => <div key={i} style={{display: 'flex', justifyContent: 'center', alignItems: 'baseline', gap: '0 24px'}}>{li.map(([p, txt, d], j) => {
      const k = seg(t, P[p] - 0.08, P[p] + 0.26, 0, 1, d ? 'popOver' : 'softLand'), tam = d ? b.forte ?? 130 : b.tam ?? 88;
      if (d && b.claro) return <span key={j} style={{display: 'inline-block', fontSize: tam * 0.92, color: '#fff', background: 'linear-gradient(#DE0C11, #B50308)', borderRadius: tam * 0.2, padding: '0.02em 0.2em 0.1em', margin: '0.03em 0', boxShadow: '0 12px 26px rgba(90,0,0,.32)', opacity: t < P[p] - 0.08 ? 0 : 1, transform: `scale(${0.55 + 0.45 * k}) rotate(${-7 * (1 - k)}deg)`}}>{txt}</span>;
      return <span key={j} style={{display: 'inline-block', overflow: 'hidden', padding: '0.06em 0.05em 0.17em', margin: '-0.06em -0.05em -0.17em', fontSize: tam}}><span style={{display: 'inline-block', color: d ? (b.claro ? '#D3070C' : C.ouro) : b.claro ? tinta : '#fff', opacity: t < P[p] - 0.08 ? 0 : 1, transform: `translateY(${115 * (1 - k)}%) rotate(${5 * (1 - k)}deg)`, transformOrigin: '0 100%', filter: b.claro ? undefined : 'drop-shadow(0 4px 14px rgba(70,0,0,.5))'}}>{txt}</span></span>;
    })}</div>)}
  </div>; })}</>;
const Fim: React.FC<{t: number}> = ({t}) => { const a = P.peca - 0.05; if (t < a) return null; const k = seg(t, a, a + 0.42, 0, 1, 'popOver'), c = seg(t, a + 0.1, a + 0.42), v = seg(t, P.sua2, P.sua2 + 0.36), br = seg(t, P.cotacao + 0.15, P.cotacao + 0.85, -40, 140, 'softInOut'), pul = 1 + 0.022 * Math.max(0, Math.sin((t - P.fim) * 6.500)) * (t > P.fim ? 1 : 0);
  return <><div style={{position: 'absolute', left: 0, right: 0, top: 902, display: 'flex', justifyContent: 'center'}}><div style={{position: 'relative', overflow: 'hidden', display: 'flex', alignItems: 'center', gap: 22, height: 116, boxSizing: 'border-box', padding: '0 54px 4px 40px', borderRadius: 80, background: 'linear-gradient(#25C866, #149A49)', color: '#fff', fontSize: 62, letterSpacing: '-.03em', boxShadow: '0 22px 50px rgba(50,0,0,.55), inset 0 3px 0 rgba(255,255,255,.35)', transform: `scale(${(0.6 + 0.4 * k) * pul})`, opacity: Math.min(1, k * 3)}}><Zap t={68} /><span style={{clipPath: `inset(-20% ${100 - 100 * c}% -20% 0)`, whiteSpace: 'nowrap'}}>Peça sua cotação</span><div style={{position: 'absolute', top: -40, bottom: -40, width: 90, left: `${br}%`, background: 'linear-gradient(90deg, transparent, rgba(255,255,255,.5), transparent)', transform: 'rotate(18deg)'}} /></div></div>
    <div style={{position: 'absolute', left: 0, right: 0, top: 1030, textAlign: 'center', color: '#fff', fontWeight: 900, fontSize: WHATSAPP ? 78 : 54, letterSpacing: '-.02em', opacity: v, transform: `translateY(${26 * (1 - v)}px)`, textShadow: '0 4px 16px rgba(60,0,0,.7)'}}>{WHATSAPP ?? INSTAGRAM}</div></>; };
/** Clarão da foto: branco cobre o corte para a assinatura. */
export const Main: React.FC<{fundo?: string}> = ({fundo = 'r'}) => { const f = useCurrentFrame(), t = f / FPS, corte = PLANOS.s7 / FPS;
  const clarao = t < corte ? seg(t, P.foto + 0.16, corte, 0, 1, 'gentleIn') : 1 - seg(t, corte, corte + 0.36, 0, 1, 'softLand');
  return <AbsoluteFill style={{background: '#8C0004', fontFamily: 'Figtree', fontWeight: 900}}><style>{css}</style>
    <Img src={staticFile(`${fundo}/${String(f).padStart(4, '0')}.jpg`)} style={{width: '100%', height: '100%'}} />
    <AbsoluteFill style={{background: 'radial-gradient(ellipse 75% 62% at 50% 50%, transparent 55%, rgba(30,0,0,.30))', opacity: t > P.voce - 0.04 && t < corte ? 0.35 : 1}} />
    <Letreiro t={t} /><Fim t={t} /><AbsoluteFill style={{background: '#fff', opacity: clarao}} /><Sequence from={s(N0)}><Audio src={staticFile('audio/voz.wav')} /></Sequence>
  </AbsoluteFill>; };
