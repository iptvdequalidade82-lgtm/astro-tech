import React from 'react';
import {Img, staticFile} from 'remotion';
import {seg} from '../lib/tempo';
import {press} from '../lib/motion';
import {real} from './base';
import {Folha, Mesa, Receita} from './papeis';
const Status: React.FC<{cor: string; hora?: string}> = ({cor, hora = '10:24'}) => (<>
  <div style={{position: 'absolute', left: 48, top: 19, fontFamily: 'UI', fontWeight: 600, fontSize: 17, lineHeight: '22px', color: cor}}>{hora}</div>
  <svg width={78} height={14} viewBox="0 0 78 14" style={{position: 'absolute', right: 29, top: 23}} fill={cor}>{[4, 6.5, 9, 12].map((h, i) => <rect key={h} x={i * 5} y={13 - h} width={3.4} height={h} rx={1} />)}<path d="M33 2.200c3 0 5.700 1.200 7.700 3.100l-1.500 1.600a9 9 0 0 0-12.400 0l-1.500-1.600A11.200 11.200 0 0 1 33 2.200zm0 4c1.900 0 3.600.700 4.900 1.900l-1.600 1.700a4.800 4.800 0 0 0-6.600 0l-1.600-1.700A7.100 7.100 0 0 1 33 6.200zm0 3.900c.800 0 1.600.300 2.200.800L33 13.200l-2.200-2.300c.600-.500 1.400-.800 2.200-.800z" /><rect x={49.500} y={1} width={24} height={12} rx={3.800} fill="none" stroke={cor} strokeOpacity={0.4} /><rect x={51.200} y={2.700} width={18} height={8.600} rx={2.300} /><path d="M75 5v4c.900-.300 1.500-1.100 1.500-2S75.900 5.300 75 5z" opacity={0.5} /></svg></>);
/** Câmera do iPhone apontada para a mesa. `alvo`: 0 = lista, 1 = receita. */
export const Camera: React.FC<{t: number; alvo: number; cliques: number[]; fps: number}> = ({t, alvo, cliques, fps}) => {
  const k = 0.62, cx = 318 + (790 - 318) * alvo, cy = 1040 + 80 * alvo, r = 7 + (-5 - 7) * alvo, ult = [...cliques].reverse().find((c) => t >= c), pisca = ult !== undefined ? 1 - seg(t, ult + 0.02, ult + 0.13, 0, 1, 'softInOut') : 0;
  const bt = cliques.reduce((s, c) => s * press(t * 30, (c - 0.05) * 30, 0.8), 1);
  return (
    <div style={{position: 'absolute', inset: 0, background: '#000'}}>
      <div style={{position: 'absolute', left: 0, top: 108, width: 393, height: 524, overflow: 'hidden'}}>
        <div style={{position: 'absolute', left: 196 - cx, top: 262 - cy, width: 1080, height: 1920, transformOrigin: `${cx}px ${cy}px`, transform: `rotate(${r * 0.75}deg) scale(${k})`}}><Img src={real('f-mesa.jpg')} style={{position: 'absolute', left: -90, top: -160, width: 1260, height: 2240}} /><Mesa /></div>
        <div style={{position: 'absolute', inset: 0, background: '#000', opacity: pisca}} />
        <svg width={393} height={524} style={{position: 'absolute', inset: 0, opacity: 0.85}}><path d="M104 74H78v26M289 74h26v26M104 450H78v-26M289 450h26v-26" fill="none" stroke="#FFD60A" strokeWidth={2.4} /></svg>
      </div>
      <Status cor="#fff" />
      <div style={{position: 'absolute', left: 0, right: 0, top: 646, textAlign: 'center', fontFamily: 'UI', fontWeight: 600, fontSize: 14, letterSpacing: '.03em', color: '#FFD60A'}}>FOTO</div>
      <div style={{position: 'absolute', left: 94, top: 647, fontFamily: 'UI', fontWeight: 500, fontSize: 13, color: '#fff'}}>VÍDEO</div><div style={{position: 'absolute', left: 246, top: 647, fontFamily: 'UI', fontWeight: 500, fontSize: 13, color: '#fff'}}>RETRATO</div>
      <div style={{position: 'absolute', left: 159, top: 690, width: 75, height: 75, boxSizing: 'border-box', borderRadius: 40, border: '4.5px solid #fff'}}><div style={{position: 'absolute', inset: 3, borderRadius: 40, background: '#fff', transform: `scale(${bt})`}} /></div>
      <div style={{position: 'absolute', left: 32, top: 702, width: 50, height: 50, borderRadius: 8, overflow: 'hidden', background: '#7b6350'}}>{ult !== undefined && <div style={{position: 'absolute', left: 25 - 540, top: 25 - 960, width: 1080, height: 1920, transform: 'scale(.085)'}}><Folha x={540} y={960} r={-6} w={420} de={[678, 957]}>{null}</Folha></div>}</div>
      <div style={{position: 'absolute', right: 32, top: 703, width: 48, height: 48, borderRadius: 24, background: '#2a2a2c', display: 'flex', alignItems: 'center', justifyContent: 'center'}}><svg width={26} height={26} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={1.800} strokeLinecap="round" strokeLinejoin="round"><path d="M4.500 12a7.500 7.500 0 0 1 13-5.100M19.500 12a7.500 7.500 0 0 1-13 5.100M17.800 3.500v3.600h-3.600M6.200 20.500v-3.600h3.600" /></svg></div>
    </div>
  );
};
const WA = {saida: '#D9FDD3', entrada: '#FFFFFF', tinta: '#0A0A0A', mudo: '#667781', lido: '#34B7F1', verde: '#1DAA61'};
const Checks: React.FC<{lido: boolean}> = ({lido}) => <svg width={18} height={11} viewBox="0 0 18 11" style={{marginLeft: 3}}><path d="M1 6l3.200 3.200L10.500 1.800M7.300 8.400l.900.800L14.800 1.800" stroke={lido ? WA.lido : '#8696A0'} strokeWidth={1.500} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>;
type Msg = {em: number; de: 'eu' | 'loja'; h: number; w: number; hora: string; corpo: React.ReactNode; foto?: boolean};
const Balao: React.FC<{m: Msg; y: number; t: number}> = ({m, y, t}) => {
  if (t < m.em) return null; const eu = m.de === 'eu', k = seg(t, m.em, m.em + 0.34, 0, 1, 'popOver'), cor = eu ? WA.saida : WA.entrada;
  return (
    <div style={{position: 'absolute', top: y, [eu ? 'right' : 'left']: 16, width: m.w, height: m.h, transformOrigin: eu ? '100% 100%' : '0% 100%', transform: `translateY(${(1 - Math.min(1, k)) * 60}px) scale(${0.6 + 0.4 * k})`, background: cor, borderRadius: 15, [eu ? 'borderBottomRightRadius' : 'borderBottomLeftRadius']: 4, boxShadow: '0 1px 1px rgba(11,20,26,.16)', fontFamily: 'UI', color: WA.tinta}}>
      <svg width={14} height={18} viewBox="0 0 14 18" style={{position: 'absolute', bottom: 0, [eu ? 'right' : 'left']: -7, transform: eu ? undefined : 'scaleX(-1)'}}><path d="M0 0c0 9 4 14.500 13 17.200C8 18.600 3 18 0 16z" fill={cor} /></svg>
      {m.corpo}
      <div style={{position: 'absolute', right: 9, bottom: 5, display: 'flex', alignItems: 'center', fontSize: 12, color: WA.mudo}}>{m.hora}{eu && <Checks lido={t > m.em + 0.45} />}</div>
    </div>
  );
};
export type Tempos = {foto: number; pedido: number; digita: number; resposta: number; gostei: number; combina: number; fecha: number};
export const Chat: React.FC<{t: number; q: Tempos; hora?: string}> = ({t, q, hora}) => {
  const p: React.CSSProperties = {fontSize: 23, lineHeight: '29px', letterSpacing: '-.018em', padding: '10px 14px'};
  const M: Msg[] = [
    {em: q.foto, de: 'eu', w: 238, h: 268, hora: '10:24', corpo: <div style={{position: 'absolute', left: 4, top: 4, width: 230, height: 238, borderRadius: 11, overflow: 'hidden'}}><div style={{position: 'absolute', left: 115 - 790, top: 124 - 1120, width: 1080, height: 1920, transformOrigin: '790px 1120px', transform: 'rotate(-3deg) scale(.36)'}}><Img src={real('f-mesa.jpg')} style={{position: 'absolute', left: -90, top: -160, width: 1260, height: 2240}} /><Mesa /></div></div>},
    {em: q.pedido, de: 'eu', w: 292, h: 90, hora: '10:24', corpo: <div style={p}>Pode fazer a cotação dessa receita?</div>},
    {em: q.resposta, de: 'loja', w: 322, h: 208, hora: '10:31', corpo: <div style={p}><div style={{display: 'flex', alignItems: 'center', gap: 8, fontWeight: 600}}><svg width={26} height={26} viewBox="0 0 26 26"><rect width={26} height={26} rx={6} fill="#22B364" /><path d="M6.500 13.500l4.500 4.500L19.500 8.500" fill="none" stroke="#fff" strokeWidth={3.200} strokeLinecap="round" strokeLinejoin="round" /></svg>Itens conferidos</div><div style={{marginTop: 9}}>Total da sua compra:</div><div style={{marginTop: 8, height: 76, borderRadius: 11, background: '#F0F4F2', display: 'flex', alignItems: 'center', gap: 10, padding: '0 16px', fontWeight: 700, fontSize: 45, letterSpacing: '-.03em', color: '#0E7A43'}}>R$<span style={{filter: 'blur(9px)', transform: 'scaleX(1.1)', transformOrigin: '0 50%'}}>{t < q.fecha ? [0, 1, 2, 3, 4].map((i) => String((Math.floor(t * 20) * (3 + i * 2) + i * 5) % 10)).join('').replace(/(..)$/, ',$1') : '888,88'}</span></div></div>},
    {em: q.gostei, de: 'eu', w: 306, h: 90, hora: '10:32', corpo: <div style={p}>Gostei do valor! Pode confirmar o pedido</div>},
    {em: q.combina, de: 'loja', w: 312, h: 90, hora: '10:32', corpo: <div style={p}>Combinado! Vamos acertar a entrega?</div>},
  ];
  let y = 122; const ys = M.map((m, i) => { const v = y; y += m.h + (M[i + 1]?.de === m.de ? 5 : 12); return v; });
  const rol = seg(t, q.digita - 0.02, q.digita + 0.02, 0, 150) + seg(t, q.resposta - 0.05, q.resposta + 0.28, 0, 70, 'softLand') + seg(t, q.gostei - 0.04, q.gostei + 0.26, 0, 96, 'softLand') + seg(t, q.combina - 0.04, q.combina + 0.26, 0, 96, 'softLand'), dig = t >= q.digita && t < q.resposta;
  return (
    <div style={{position: 'absolute', inset: 0, background: '#F3EDE4'}}>
      <svg width={393} height={852} style={{position: 'absolute', inset: 0}}><defs><pattern id="wa" width={118} height={118} patternUnits="userSpaceOnUse" patternTransform="rotate(-12)"><g fill="none" stroke="#E2D8C8" strokeWidth={1.900} strokeLinecap="round" strokeLinejoin="round"><circle cx={20} cy={21} r={10} /><path d="M20 15v6l4 3M52 15h25v16H62l-6 6v-6h-4zM99 16c-4-6-12-2-9 4 2 4 9 9 9 9s7-5 9-9c3-6-5-10-9-4zM12 58h19v14a6 6 0 0 1-6 6h-7a6 6 0 0 1-6-6zM31 62h4a4 4 0 0 1 0 9h-4M57 56l17 9-17 9 3-9zM91 55h19v22H91zM96 61h9M96 67h9M14 103l7-7 7 7v9H14zM58 111q4 4 8 0M93 98q5-6 10 0t10 0" /><circle cx={62} cy={102} r={8} /></g></pattern></defs><rect width="100%" height="100%" fill="url(#wa)" /></svg>
      <div style={{position: 'absolute', inset: 0, transform: `translateY(${-rol}px)`}}>
        <div style={{position: 'absolute', left: 0, right: 0, top: 0}} />
        {M.map((m, i) => <Balao key={i} m={m} y={ys[i]} t={t} />)}
        {dig && <div style={{position: 'absolute', left: 16, top: ys[2], width: 74, height: 42, borderRadius: 15, borderBottomLeftRadius: 4, background: '#fff', display: 'flex', gap: 6, alignItems: 'center', justifyContent: 'center', boxShadow: '0 1px 1px rgba(11,20,26,.16)'}}>{[0, 1, 2].map((i) => <div key={i} style={{width: 9, height: 9, borderRadius: 5, background: '#9AA5AC', transform: `translateY(${-5 * Math.max(0, Math.sin((t - q.digita) * 11 - i * 0.9))}px)`}} />)}</div>}
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 108, background: 'rgba(249,248,246,.97)', borderBottom: '.6px solid rgba(0,0,0,.14)'}}>
        <Status cor="#000" hora={hora} />
        <div style={{position: 'absolute', left: 6, right: 16, top: 54, height: 50, display: 'flex', alignItems: 'center', fontFamily: 'UI', color: '#000'}}>
          <svg width={24} height={30} viewBox="0 0 24 30"><path d="M15 6l-9 9 9 9" stroke="#000" strokeWidth={2.500} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
          <Img src={staticFile('img/logo-circulo.png')} style={{width: 40, height: 40, margin: '0 10px 0 2px'}} />
          <div style={{flex: 1, minWidth: 0}}><div style={{fontWeight: 600, fontSize: 18, lineHeight: '21px', letterSpacing: '-.025em', whiteSpace: 'nowrap'}}>Otifarma Arapoti</div><div style={{fontSize: 13, lineHeight: '16px', color: dig ? WA.verde : '#6b6b6b'}}>{dig ? 'digitando…' : 'online'}</div></div>
          <svg width={28} height={20} viewBox="0 0 28 20" fill="none" stroke="#000" strokeWidth={1.700} strokeLinejoin="round"><rect x={1.500} y={2} width={17} height={16} rx={4.500} /><path d="M18.500 8.500l6.800-4v11l-6.800-4z" /></svg>
          <svg width={23} height={23} viewBox="0 0 24 24" style={{marginLeft: 18}} fill="none" stroke="#000" strokeWidth={1.700} strokeLinejoin="round"><path d="M7.200 3.500l2.600 4.600-1.900 2c1 2.400 3.600 5 6 6l2-1.900 4.600 2.600c.3 2.200-1.600 4-3.800 3.900C9.600 20.300 3.700 14.400 3.300 7.300 3.200 5.100 5 3.200 7.200 3.500z" /></svg>
        </div>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 88, background: 'rgba(249,248,246,.97)', borderTop: '.6px solid rgba(0,0,0,.12)', display: 'flex', alignItems: 'flex-start', padding: '9px 14px', boxSizing: 'border-box', gap: 11}}>
        <svg width={28} height={36} viewBox="0 0 28 36"><path d="M14 9v18M5 18h18" stroke="#000" strokeWidth={2} strokeLinecap="round" /></svg><div style={{flex: 1, height: 36, borderRadius: 18, background: '#fff', border: '.7px solid rgba(0,0,0,.16)', boxSizing: 'border-box'}} />
        <svg width={27} height={36} viewBox="0 0 27 36" fill="none" stroke="#000" strokeWidth={1.800} strokeLinejoin="round"><path d="M3 13.500a3 3 0 0 1 3-3h2.500l2-2.700h6l2 2.700H21a3 3 0 0 1 3 3V24a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3z" /><circle cx={13.500} cy={18.500} r={4.600} /></svg><svg width={22} height={36} viewBox="0 0 22 36" fill="none" stroke="#000" strokeWidth={1.800} strokeLinecap="round"><rect x={7.500} y={8} width={7} height={13} rx={3.500} /><path d="M3.500 17.500a7.500 7.500 0 0 0 15 0M11 25v4" /></svg>
      </div>
    </div>
  );
};
