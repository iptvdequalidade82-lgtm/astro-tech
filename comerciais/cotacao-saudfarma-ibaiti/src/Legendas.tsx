import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {C, FPS, INSTAGRAM, P, T, WHATSAPP, type Palavra} from './config';
import {seg} from './tempo';
/** [palavra da fala que faz entrar, texto, destaque] por linha. */
type L = [Palavra, string, boolean?][];
type Frase = {l: L[]; ate: number; y: number; claro: boolean; tam?: number};
const F: Frase[] = [
  {l: [[['quando', 'Quando'], ['receita', 'a receita'], ['tem', 'tem']], [['tres', 'três'], ['ou', 'ou'], ['quatro', 'quatro']], [['medic', 'medicamentos,']]].map((q, i) => q.map(([p, s]) => [p, s, i === 1] as [Palavra, string, boolean])), ate: P.e1 - 0.03, y: 250, claro: false},
  {l: [[['e1', 'é o'], ['total', 'total', true], ['da', 'da compra']]], ate: P.que - 0.03, y: 270, claro: false},
  {l: [[['que', 'que'], ['faz', 'faz'], ['dif', 'diferença']], [['no', 'no'], ['bolso', 'bolso.', true]]], ate: T.logo + 0.12, y: 250, claro: false},
  {l: [[['em1', 'em'], ['ibaiti', 'Ibaiti', true]]], ate: P.voce - 0.3, y: 1330, claro: false},
  {l: [[['voce', 'você pode'], ['consultar', 'consultar']], [['esse', 'esse'], ['valor', 'valor', true]]], ate: P.sem - 0.03, y: 250, claro: true},
  {l: [[['sem', 'sem sair'], ['sair', 'de'], ['casa', 'casa.', true]]], ate: P.mande - 0.05, y: 230, claro: true},
  {l: [[['mande', 'Mande'], ['sua', 'sua'], ['lista', 'lista', true]], [['pelo', 'pelo'], ['whats', 'WhatsApp.']]], ate: P.a2 - 0.05, y: 250, claro: true},
  {l: [[['a2', 'A equipe'], ['verifica', 'verifica']], [['o', 'o que está'], ['disp', 'disponível,', true]]], ate: P.passa - 0.03, y: 240, claro: true, tam: 98},
  {l: [[['passa', 'passa'], ['os', 'os'], ['precos', 'preços', true]]], ate: P.e2 + 0.12, y: 270, claro: true},
  {l: [[['combina', 'e combina'], ['a3', 'a']], [['entrega', 'entrega', true], ['com', 'com você.']]], ate: T.receita, y: 240, claro: true, tam: 116},
  {l: [[['com2', 'Está com a'], ['receita2', 'receita']], [['em2', 'em'], ['maos', 'mãos?', true]]], ate: P.mande2 - 0.1, y: 225, claro: false},
  {l: [[['mande2', 'Mande'], ['uma', 'uma'], ['foto', 'foto', true]]], ate: T.foto, y: 205, claro: false},
];
export const Legendas: React.FC = () => {
  const t = useCurrentFrame() / FPS, fl = t < T.foto ? 0 : 1 - seg(t, T.fim + 0.02, T.fim + 0.34, 0, 1, 'softInOut'), br = 1 - seg(t, P.voce + 0.02, P.voce + 0.3), bb = t < P.voce - 0.08 ? 0 : t < P.voce + 0.02 ? seg(t, P.voce - 0.08, P.voce) : br;
  const kb = seg(t, P.peca + 0.02, P.peca + 0.4, 0, 1, 'popOver'), ki = seg(t, P.sua2, P.sua2 + 0.35), pul = 1 + 0.025 * Math.max(0, Math.sin((t - P.fim) * 7)) * (t > P.fim ? 1 : 0);
  return <AbsoluteFill style={{fontFamily: 'Figtree', fontWeight: 900}}>
    {F.map((f, n) => { const a = P[f.l[0][0][0]] - 0.06; if (t < a || t > f.ate) return null; const sai = seg(t, f.ate - 0.13, f.ate, 0, 1, 'accelExit');
      return <div key={n} style={{position: 'absolute', left: 60, right: 60, top: f.y, textAlign: 'center', transform: `translateY(${-26 * sai}px)`, opacity: 1 - sai, letterSpacing: '-0.025em', lineHeight: 1.02}}>
        {f.l.map((li, i) => <div key={i}>{li.map(([p, s, d], j) => { const k = seg(t, P[p] - 0.06, P[p] + 0.22), kp = d ? seg(t, P[p] - 0.06, P[p] + 0.26, 0, 1, 'popOver') : k;
          return <span key={j} style={{display: 'inline-block', margin: '0 0.13em', fontSize: d ? f.tam ?? 132 : f.tam ? 84 : 92, color: d ? (f.claro ? C.vermelho : '#FFD25A') : f.claro ? C.tinta : '#fff', opacity: Math.min(1, k * 1.6), transform: `translateY(${46 * (1 - k)}px) scale(${d ? 0.7 + 0.3 * kp : 1})`, textShadow: f.claro ? 'none' : '0 6px 22px rgba(60,0,0,.45)'}}>{s}</span>; })}</div>)}
      </div>; })}
    {t > P.peca && <div style={{position: 'absolute', left: 0, right: 0, top: 1082, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 24, background: '#1DAA55', color: '#fff', borderRadius: 90, padding: '26px 54px 28px 46px', fontSize: 72, letterSpacing: '-0.02em', transform: `scale(${(0.5 + 0.5 * kb) * pul})`, opacity: Math.min(1, kb * 2), boxShadow: '0 16px 40px rgba(60,0,0,.45)'}}>
        <svg width="80" height="80" viewBox="0 0 80 80"><path d="M40 7a33 33 0 0 0-28.300 50L8 73l16.500-4.200A33 33 0 1 0 40 7z" fill="none" stroke="#fff" strokeWidth="6" strokeLinejoin="round" /><path d="M29 23c-2 0-5 2.500-5 7.500 0 11 14.500 25.500 25.500 25.500 5 0 7.500-3 7.500-5.500 0-1.500-.5-2-2-2.800l-6.500-3.200c-1.500-.7-2.300-.4-3.200.8l-2 2.600c-.7.9-1.500 1-2.600.5-4.500-2-8-5.500-10-9.800-.4-1-.3-1.700.5-2.500l2-2.200c.8-.9.9-1.700.4-2.900l-2.500-6.100C31.200 23.400 30.500 23 29 23z" fill="#fff" /></svg>Peça sua cotação</div>
      <div style={{color: '#fff', fontWeight: 800, fontSize: 50, opacity: ki, transform: `translateY(${24 * (1 - ki)}px)`, textShadow: '0 4px 16px rgba(60,0,0,.5)'}}>{WHATSAPP ?? INSTAGRAM}</div>
    </div>}
    <AbsoluteFill style={{background: '#FBEBD6', opacity: bb}} /><AbsoluteFill style={{background: '#fff', opacity: fl}} />
  </AbsoluteFill>;
};
