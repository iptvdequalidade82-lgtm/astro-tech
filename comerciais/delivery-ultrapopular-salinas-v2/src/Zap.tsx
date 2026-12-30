import React from 'react';
import {Img} from 'remotion';
import {seg} from './lib/tempo';
import {img} from './Muro';
/* Conversa do WhatsApp no iPhone, em 600 x 1240 (escala 1,54 do iOS). */
const UI = 'Inter, "Helvetica Neue", Arial, sans-serif';
const C = {barra: '#F6F6F6', aviso: '#FFF3D3', fundo: '#F2ECE4', saida: '#D9FDD3', tinta: '#0B0B0C', mudo: '#6F7A80', lido: '#34B7F1', azul: '#0A7CFF', risco: '#E4DACC'};
export const GLIFO = 'M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2zm5.8 14.02c-.24.68-1.4 1.3-1.95 1.35-.5.05-1.13.07-1.82-.11-.42-.13-.96-.31-1.65-.61-2.9-1.25-4.8-4.17-4.94-4.37-.15-.19-1.18-1.57-1.18-3s.75-2.13 1.01-2.42c.27-.29.58-.36.78-.36l.56.01c.18.01.42-.07.66.5.24.59.83 2.02.9 2.16.07.15.12.32.02.51-.1.2-.15.32-.29.49-.15.17-.31.38-.44.51-.15.15-.3.31-.13.6.17.29.75 1.24 1.61 2.01 1.11.99 2.04 1.29 2.33 1.44.29.15.46.12.63-.07.17-.2.73-.85.92-1.14.2-.29.39-.24.66-.15.27.1 1.7.8 1.99.95.29.15.49.22.56.34.07.12.07.7-.17 1.36z';
export const Checks: React.FC<{lido?: boolean; k?: number}> = ({lido, k = 1}) => (
  <svg width={32 * k} height={20 * k} viewBox="0 0 26 16" style={{marginLeft: 4 * k}}><path d="M1.5 8.5l4 4L13 4M9.5 12.2l.4.3L18 4" stroke={lido ? C.lido : '#8A979E'} strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
);
export const Bolha: React.FC<{eu?: boolean; hora: string; lido?: boolean; tam?: number; children: React.ReactNode; style?: React.CSSProperties}> = ({eu, hora, lido, tam = 33, children, style}) => (
  <div style={{position: 'relative', boxSizing: 'border-box', padding: `${tam * 0.36}px ${tam * 0.52}px ${tam * 0.26}px`, borderRadius: tam * 0.68, [eu ? 'borderBottomRightRadius' : 'borderBottomLeftRadius']: tam * 0.12, background: eu ? C.saida : '#fff', boxShadow: '0 1.5px 1.5px rgba(11,20,26,.18)', font: `400 ${tam}px/1.24 ${UI}`, letterSpacing: '-0.015em', color: C.tinta, ...style}}>
    <svg width={tam * 0.6} height={tam * 0.6} viewBox="0 0 20 20" style={{position: 'absolute', bottom: 0, [eu ? 'right' : 'left']: -tam * 0.24, transform: eu ? undefined : 'scaleX(-1)'}}><path d="M4 0v20h15c-5-2-8-6-8-13V0z" fill={eu ? C.saida : '#fff'} /></svg>
    {children}
    <div style={{display: 'flex', justifyContent: 'flex-end', alignItems: 'center', fontSize: tam * 0.62, letterSpacing: 0, color: C.mudo, marginTop: tam * 0.02}}>{hora}{eu && <Checks lido={lido} k={tam / 33} />}</div>
  </div>
);
const Papel = () => (
  <svg width="600" height="1240" style={{position: 'absolute'}}>
    <defs><pattern id="papel" width="172" height="172" patternUnits="userSpaceOnUse" patternTransform="rotate(-12)"><g fill="none" stroke={C.risco} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="28" cy="30" r="14" /><path d="M28 21v9l6 4M76 22h36v23H90l-9 9v-9h-5zM145 24c-5-8-17-3-13 6 2 7 13 13 13 13s11-6 13-13c4-9-8-14-13-6zM18 86h27v20a9 9 0 0 1-9 9h-9a9 9 0 0 1-9-9zM84 82l25 13-25 12 5-12z" /><rect x="132" y="80" width="27" height="33" rx="5" /><path d="M140 89h12M140 97h12M20 150l11-11 11 11v12H20zM136 144q7-9 14 0t14 0" /><circle cx="92" cy="148" r="12" /><path d="M86 151q6 5 12 0" />
    </g></pattern></defs>
    <rect width="100%" height="100%" fill="url(#papel)" />
  </svg>
);
export type Msg = {eu?: boolean; at: number; hora: string; n: number; corpo: string};
/** Mensagens empilhadas de baixo para cima, como no aplicativo: a nova empurra as antigas. */
export const Conversa: React.FC<{t: number; msgs: Msg[]; digitando?: [number, number][]; rascunho?: string; online?: string}> = ({t, msgs, digitando = [], rascunho = '', online = 'online'}) => {
  const vis = msgs.filter((m) => t >= m.at), dig = digitando.some(([a, b]) => t >= a && t < b);
  let y = 1122;
  const pos = [...vis].reverse().map((m, i, v) => {
    const cresce = seg(t, m.at, m.at + 0.22, 0, 1, 'whip'), emp = (50 + 44.6 * m.n + (i > 0 && v[i - 1].eu !== m.eu ? 16 : 8)) * cresce; y -= emp;
    return {m, y, c: cresce};
  });
  const total = 1122 - y, desce = Math.max(0, 760 - total);  // conversa curta começa no alto
  return (
    <div style={{position: 'absolute', inset: 0, background: C.fundo, overflow: 'hidden'}}>
      <Papel />
      <div style={{position: 'absolute', left: 50, right: 50, top: 190 - Math.max(0, total - 760), display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, fontFamily: UI, color: '#5B6469'}}>
        <div style={{background: '#fff', borderRadius: 11, padding: '6px 18px', fontSize: 21, fontWeight: 500, boxShadow: '0 1px 1px rgba(11,20,26,.14)'}}>Hoje</div>
        <div style={{background: C.aviso, borderRadius: 14, padding: '11px 18px', fontSize: 20.5, lineHeight: 1.28, textAlign: 'center', boxShadow: '0 1px 1px rgba(11,20,26,.14)'}}>
          <svg width="17" height="20" viewBox="0 0 16 19" style={{verticalAlign: '-2px', marginRight: 6}}><path d="M4 8V5.5a4 4 0 0 1 8 0V8" fill="none" stroke="#5B6469" strokeWidth="2" /><rect x="1.5" y="8" width="13" height="10" rx="2.2" fill="#5B6469" /></svg>
          As mensagens e ligações são protegidas com a criptografia de ponta a ponta. Toque para saber mais.
        </div>
      </div>
      {pos.map(({m, y, c}) => (
        <div key={m.at} style={{position: 'absolute', [m.eu ? 'right' : 'left']: 22, top: y - desce, transformOrigin: m.eu ? '100% 100%' : '0 100%', transform: `scale(${0.7 + 0.3 * c})`, opacity: Math.min(1, c * 3)}}>
          <Bolha tam={36} eu={m.eu} hora={m.hora} lido={t > m.at + 0.5}><div style={{whiteSpace: 'pre'}}>{m.corpo}</div></Bolha>
        </div>
      ))}
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 172, background: C.barra, borderBottom: '1px solid rgba(0,0,0,.14)', fontFamily: UI, color: C.tinta}}>
        <div style={{position: 'absolute', left: 58, top: 20, fontWeight: 600, fontSize: 25}}>{vis.length > 1 ? vis[vis.length - 1].hora : '14:30'}</div>
        <svg width="96" height="26" viewBox="0 0 96 26" style={{position: 'absolute', right: 40, top: 23}}>
          {[7, 11, 15, 19].map((h, i) => <rect key={h} x={i * 7.5} y={22 - h} width="5" height={h} rx="1.4" />)}
          <path d="M37 11a12 12 0 0 1 17 0M40.500 15a7 7 0 0 1 10 0" fill="none" stroke="#000" strokeWidth="2.6" strokeLinecap="round" /><circle cx="45.500" cy="19.500" r="2.200" />
          <rect x="61" y="4" width="28" height="17" rx="5" fill="none" stroke="#000" strokeOpacity=".4" strokeWidth="1.6" /><rect x="63.500" y="6.500" width="19" height="12" rx="3" />
        </svg>
        <div style={{position: 'absolute', left: 12, right: 24, top: 76, height: 84, display: 'flex', alignItems: 'center'}}>
          <svg width="26" height="40" viewBox="0 0 14 22"><path d="M11.500 2L3 11l8.500 9" stroke={C.azul} strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
          <div style={{width: 66, height: 66, margin: '0 13px 0 12px', borderRadius: 33, overflow: 'hidden', background: '#C8101A', flexShrink: 0, position: 'relative'}}><Img src={img('logo-letras.png')} style={{position: 'absolute', left: 0, top: 1, width: 66}} /></div>
          <div style={{flex: 1, lineHeight: 1.18}}>
            <div style={{fontWeight: 600, fontSize: 28, letterSpacing: '-0.025em', whiteSpace: 'nowrap'}}>Ultra Popular Salinas</div>
            <div style={{fontSize: 21, color: C.mudo}}>{dig ? 'digitando...' : online}</div>
          </div>
          <svg width="40" height="36" viewBox="0 0 26 24"><rect x="1.500" y="5" width="15.500" height="14" rx="4" fill="none" stroke={C.azul} strokeWidth="1.900" /><path d="M17 10.500l5.600-3.400v9.800L17 13.500z" fill="none" stroke={C.azul} strokeWidth="1.900" strokeLinejoin="round" /></svg>
          <svg width="33" height="33" viewBox="0 0 24 24" style={{marginLeft: 22}}><path d="M7.200 3.500l2.600 4.600-1.900 2c1 2.400 3.600 5 6 6l2-1.900 4.600 2.600c.3 2.200-1.600 4-3.800 3.900C9.600 20.300 3.700 14.400 3.300 7.300 3.200 5.100 5 3.200 7.200 3.500z" fill="none" stroke={C.azul} strokeWidth="1.900" strokeLinejoin="round" /></svg>
        </div>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 112, background: C.barra, borderTop: '1px solid rgba(0,0,0,.1)', display: 'flex', alignItems: 'flex-start', gap: 14, padding: '12px 18px', boxSizing: 'border-box'}}>
        <svg width="36" height="52" viewBox="0 0 24 34"><path d="M12 8v18M3 17h18" stroke={C.azul} strokeWidth="2.200" strokeLinecap="round" /></svg>
        <div style={{flex: 1, height: 52, borderRadius: 26, background: '#fff', border: '1.500px solid rgba(0,0,0,.13)', boxSizing: 'border-box', display: 'flex', alignItems: 'center', padding: '0 20px', font: `400 27px/1 ${UI}`, color: C.tinta, whiteSpace: 'pre', overflow: 'hidden'}}>{rascunho}<span style={{width: 3, height: 32, background: C.azul, opacity: t % 1 < 0.6 ? 1 : 0}} /></div>
        {rascunho ? <div style={{width: 52, height: 52, borderRadius: 26, background: '#1DAA61', display: 'flex', alignItems: 'center', justifyContent: 'center'}}><svg width="27" height="27" viewBox="0 0 24 24" style={{marginLeft: 3}}><path d="M3 20.500l18-8.500L3 3.500v6.600L15 12 3 13.900z" fill="#fff" /></svg></div>
          : <><svg width="38" height="52" viewBox="0 0 24 34"><path d="M3 12h4l1.800-3h6.400L17 12h4v13H3z" fill="none" stroke={C.azul} strokeWidth="1.900" strokeLinejoin="round" /><circle cx="12" cy="18" r="3.800" fill="none" stroke={C.azul} strokeWidth="1.900" /></svg><svg width="32" height="52" viewBox="0 0 20 34"><rect x="6.500" y="6" width="7" height="13" rx="3.500" fill="none" stroke={C.azul} strokeWidth="1.900" /><path d="M2.500 16a7.500 7.500 0 0 0 15 0M10 23.500V28" fill="none" stroke={C.azul} strokeWidth="1.900" strokeLinecap="round" /></svg></>}
        <div style={{position: 'absolute', left: 200, bottom: 9, width: 200, height: 7, borderRadius: 4, background: '#0B0B0C'}} />
      </div>
    </div>
  );
};
