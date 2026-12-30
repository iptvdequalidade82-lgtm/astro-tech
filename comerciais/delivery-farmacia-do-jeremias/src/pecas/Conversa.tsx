import React from 'react';
import {Img, staticFile} from 'remotion';
import {seg} from '../lib/tempo';
import {T} from '../tempos';
/* Tela do WhatsApp no iPhone, 600 x 1260. */
export const TELA = {w: 600, h: 1260};
const UI = 'Inter, "Helvetica Neue", Arial, sans-serif';
const C = {topo: '#F6F5F3', fundo: '#EFEAE2', sai: '#D9FDD3', verde: '#1DAB61', tinta: '#0A0A0A', mudo: '#667781', lido: '#53BDEB', risco: '#E2D9CB'};
const Papel: React.FC = () => (
  <svg width={600} height={1260} style={{position: 'absolute', inset: 0}}>
    <defs><pattern id="papel" width="170" height="170" patternUnits="userSpaceOnUse" patternTransform="rotate(-12)"><g fill="none" stroke={C.risco} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="28" cy="30" r="14" /><path d="M28 21v9l6 4" /><path d="M75 21h36v23H89l-9 9v-9h-5z" /><path d="M143 23c-5-8-17-3-13 6 3 6 13 13 13 13s11-7 13-13c4-9-8-14-13-6z" /><path d="M18 84h27v20a9 9 0 0 1-9 9h-9a9 9 0 0 1-9-9z" /><path d="M82 80l25 13-25 13 4-13z" /><rect x="130" y="79" width="27" height="32" rx="5" /><path d="M20 148l11-11 11 11v12H20z" /><circle cx="90" cy="147" r="12" /><path d="M134 141q7-9 14 0t14 0" />
    </g></pattern></defs><rect width="100%" height="100%" fill="url(#papel)" />
  </svg>
);
const Ticks: React.FC<{lido: boolean}> = ({lido}) => <svg width="30" height="19" viewBox="0 0 26 16" style={{marginLeft: 4}}><path d="M1.5 8.500l4 4L13 4M9.5 12.200l.4.3L18 4" stroke={lido ? C.lido : '#8696A0'} strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>;
type Msg = {t: number; eu: boolean; txt: string; h: number; w: number};
/** Conversa de exemplo: h = altura do balão, para o rolar ser exato. */
export const MSGS: Msg[] = [
  {t: T.msg1, eu: true, txt: 'Oi! Vocês entregam em casa?', h: 116, w: 372},
  {t: T.msg2, eu: false, txt: 'Oi! Entregamos sim. Pode mandar o pedido!', h: 116, w: 420},
  {t: T.msg3, eu: true, txt: 'Fralda M, shampoo e protetor solar', h: 116, w: 390},
];
const HORA = '19:42';
const Balao: React.FC<{m: Msg; t: number; y: number}> = ({m, t, y}) => {
  const k = seg(t, m.t, m.t + 0.32, 0, 1, 'popOver'), sobe = seg(t, m.t, m.t + 0.26, m.eu ? 150 : 40, 0, 'whip');
  return (
    <div style={{position: 'absolute', [m.eu ? 'right' : 'left']: 24, top: y + sobe, width: m.w, height: m.h, boxSizing: 'border-box', padding: '12px 18px 8px', borderRadius: 22, [m.eu ? 'borderTopRightRadius' : 'borderTopLeftRadius']: 5, background: m.eu ? C.sai : '#fff', boxShadow: '0 1.500px 1.500px rgba(11,20,26,.16)', fontFamily: UI, fontSize: 32, lineHeight: 1.2, letterSpacing: '-0.02em', color: C.tinta, transformOrigin: m.eu ? '100% 100%' : '0 100%', transform: `scale(${0.6 + 0.4 * k})`}}>
      <svg width="18" height="21" viewBox="0 0 22 26" style={{position: 'absolute', [m.eu ? 'right' : 'left']: -12, top: 0, transform: m.eu ? undefined : 'scaleX(-1)'}}><path d="M0 0h18q5 0 2 5L6 24H0z" fill={m.eu ? C.sai : '#fff'} /></svg>
      {m.txt}
      <div style={{position: 'absolute', right: 14, bottom: 6, display: 'flex', alignItems: 'center', fontSize: 19, letterSpacing: 0, color: C.mudo}}>{HORA}{m.eu && <Ticks lido={t > m.t + 0.4} />}</div>
    </div>
  );
};
const LIN = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'];
const Tecla: React.FC<{c: React.ReactNode; w: number; cinza?: boolean; on?: boolean; f?: number}> = ({c, w, cinza, on, f = 33}) => <div style={{width: w, height: 62, borderRadius: 9, background: on ? '#A9AEB8' : cinza ? '#B3B8C2' : '#fff', boxShadow: '0 1.500px 0 #898C92', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: UI, fontWeight: 400, fontSize: f, color: C.tinta}}>{c}</div>;
/** Até onde cada mensagem do cliente já foi digitada. */
const digitando = (t: number) => {
  if (t < T.msg1) {const x = MSGS[0].txt; return x.slice(0, Math.floor(seg(t, T.chat + 0.2, T.msg1 - 0.14, 0, x.length + 0.9, 'cruise')));}
  if (t > T.msg2 + 0.2 && t < T.msg3) {const x = MSGS[2].txt; return x.slice(0, Math.floor(seg(t, T.msg2 + 0.28, T.msg3 - 0.1, 0, x.length + 0.9, 'cruise')));}
  return '';
};
/** Instantes em que o polegar toca a tela. */
export const toca = (t: number) => {const d = digitando(t).length, e = [T.msg1, T.msg3].some((m) => t > m - 0.12 && t < m + 0.05); return e || (d > 0 && d % 4 < 2);};
export const Conversa: React.FC<{t: number}> = ({t}) => {
  const txt = digitando(t), on = txt.slice(-1).toLowerCase();
  const TEC = 868, BAR = TEC - 84, BASE = BAR - 16;
  // rola a lista: a última mensagem fica logo acima da barra
  const vis = MSGS.filter((m) => t >= m.t); let alt = 0; const pos: number[] = []; MSGS.forEach((m) => {pos.push(alt); alt += m.h + 14;});
  const ALTO = 330; let rola = 0; MSGS.forEach((m, i) => {const fim = ALTO + pos[i] + m.h; if (fim > BASE) rola += (fim - BASE - rola) * seg(t, m.t, m.t + 0.26, 0, 1, 'whip');});
  const pens = t > T.dig1 && t < T.msg2 || t > T.msg3 + 0.16;
  return (
    <div style={{position: 'absolute', width: TELA.w, height: TELA.h, background: C.fundo, overflow: 'hidden'}}>
      <Papel />
      <div style={{position: 'absolute', inset: 0, transform: `translateY(${-rola}px)`}}>
        <div style={{position: 'absolute', left: 0, right: 0, top: 172, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, fontFamily: UI, color: '#54656F'}}>
          <div style={{background: '#fff', borderRadius: 12, padding: '5px 17px', fontSize: 21, fontWeight: 500, boxShadow: '0 1px 1px rgba(11,20,26,.13)'}}>Hoje</div>
          <div style={{width: 508, boxSizing: 'border-box', background: '#FFF0D4', borderRadius: 14, padding: '9px 16px', fontSize: 20.5, lineHeight: 1.25, textAlign: 'center', boxShadow: '0 1px 1px rgba(11,20,26,.13)'}}>As mensagens e ligações são protegidas com a criptografia de ponta a ponta. Toque para saber mais.</div>
        </div>
        {vis.map((m, i) => <Balao key={i} m={m} t={t} y={ALTO + pos[i]} />)}
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 152, background: C.topo, borderBottom: '1px solid rgba(17,27,33,.14)'}}>
        <div style={{position: 'absolute', left: 48, top: 18, fontFamily: UI, fontWeight: 600, fontSize: 25, color: C.tinta}}>{HORA}</div>
        <svg width="86" height="25" viewBox="0 0 96 28" style={{position: 'absolute', right: 34, top: 20}}>{[8, 13, 18, 23].map((h, i) => <rect key={h} x={i * 9} y={25 - h} width="6" height={h} rx="1.5" fill={C.tinta} />)}<rect x="48" y="4" width="40" height="20" rx="6" fill="none" stroke={C.tinta} strokeOpacity=".45" strokeWidth="2" /><rect x="51" y="7" width="29" height="14" rx="3.5" fill={C.tinta} /><rect x="90" y="10" width="3.5" height="8" rx="1.75" fill={C.tinta} fillOpacity=".45" /></svg>
        <div style={{position: 'absolute', left: 12, right: 26, top: 60, height: 82, display: 'flex', alignItems: 'center'}}>
          <svg width="29" height="38" viewBox="0 0 18 24"><path d="M12.5 4L4.5 12l8 8" stroke={C.tinta} strokeWidth="2.3" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
          <Img src={staticFile('img/selo.svg')} style={{width: 66, height: 66, borderRadius: 33, margin: '0 13px 0 8px'}} />
          <div style={{flex: 1, fontFamily: UI, color: C.tinta, whiteSpace: 'nowrap'}}><div style={{fontWeight: 600, fontSize: 29, letterSpacing: '-0.025em'}}>Farmácia do Jeremias</div><div style={{fontSize: 21, color: C.mudo, marginTop: 1}}>{pens ? 'digitando…' : 'online'}</div></div>
          <svg width="42" height="38" viewBox="0 0 26 24"><rect x="1.5" y="5" width="15.5" height="14" rx="4" fill="none" stroke={C.tinta} strokeWidth="1.8" /><path d="M17 10.500l5.6-3.400v9.800L17 13.500z" fill="none" stroke={C.tinta} strokeWidth="1.8" strokeLinejoin="round" /></svg>
          <svg width="33" height="33" viewBox="0 0 24 24" style={{marginLeft: 16}}><path d="M7.2 3.500l2.6 4.6-1.9 2c1 2.4 3.6 5 6 6l2-1.9 4.6 2.600c.3 2.2-1.6 4-3.8 3.900C9.6 20.3 3.7 14.4 3.3 7.3 3.2 5.1 5 3.2 7.2 3.500z" fill="none" stroke={C.tinta} strokeWidth="1.8" strokeLinejoin="round" /></svg>
        </div>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: BAR, height: 84, background: C.topo, boxSizing: 'border-box', padding: '0 14px', display: 'flex', alignItems: 'center', gap: 12}}>
        <svg width="34" height="34" viewBox="0 0 24 24"><path d="M12 4v16M4 12h16" stroke={C.tinta} strokeWidth="1.9" strokeLinecap="round" /></svg>
        <div style={{flex: 1, minWidth: 0, height: 58, borderRadius: 29, background: '#fff', border: '1.500px solid rgba(17,27,33,.13)', display: 'flex', alignItems: 'center', padding: '0 20px', overflow: 'hidden', justifyContent: txt.length > 22 ? 'flex-end' : 'flex-start', whiteSpace: 'pre', fontFamily: UI, fontSize: 31, letterSpacing: '-0.02em', color: txt ? C.tinta : '#8696A0'}}>{txt}<span style={{width: 3, height: 36, background: C.verde, borderRadius: 2, flexShrink: 0, margin: '0 3px', opacity: txt || t % 1 < 0.55 ? 1 : 0}} />{!txt && 'Mensagem'}</div>
        <div style={{width: 58, height: 58, borderRadius: 29, background: C.verde, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{txt ? <svg width="29" height="29" viewBox="0 0 24 24" style={{marginLeft: 4}}><path d="M3 20.500l18-8.500L3 3.500l.01 6.600L15 12 3.01 13.900z" fill="#fff" /></svg> : <svg width="33" height="33" viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11.5" rx="3" fill="#fff" /><path d="M5.8 11.500a6.2 6.2 0 0 0 12.4 0M12 17.700V21" fill="none" stroke="#fff" strokeWidth="1.9" strokeLinecap="round" /></svg>}</div>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: TEC, bottom: 0, background: '#D1D4DB', paddingTop: 14, display: 'flex', flexDirection: 'column', gap: 16, alignItems: 'center'}}>
        {LIN.map((l, i) => <div key={l} style={{display: 'flex', gap: 9}}>{i === 2 && <Tecla c={<svg width="30" height="30" viewBox="0 0 24 24"><path d="M12 4l8 8h-4.500v7h-7v-7H4z" fill="none" stroke="#0A0A0A" strokeWidth="1.7" strokeLinejoin="round" /></svg>} w={64} cinza />}{l.split('').map((c) => <Tecla key={c} c={c} w={49} on={c === on} />)}{i === 2 && <Tecla c="⌫" w={64} cinza f={28} />}</div>)}
        <div style={{display: 'flex', gap: 9}}><Tecla c="123" w={140} cinza f={25} /><Tecla c="espaço" w={280} on={on === ' '} f={25} /><Tecla c="retorno" w={140} cinza f={25} /></div>
      </div>
    </div>
  );
};
