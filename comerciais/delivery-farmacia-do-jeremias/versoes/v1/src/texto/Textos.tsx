import React from 'react';
import {Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {COR, INSTAGRAM, WHATSAPP} from '../config';
import {seg} from '../lib/tempo';
import {fala, M, P} from '../tempos';
import {WHATS_PATH} from '../marca/whats';

const NAVY = '#1F2A55', AM = '#FFE233';
type Lin = {n: number; tam: number; cor?: string; zap?: boolean};
/** Cada bloco: primeira palavra (índice na narração), quando sai, topo em px e linhas (quantas palavras, tamanho). */
const BLOCOS: {i: number; sai: number; y: number; l: Lin[]; treme?: boolean}[] = [
  {i: 0, sai: M.bate + 0.1, y: 236, l: [{n: 1, tam: 190}]},
  {i: 2, sai: M.freia - 0.02, y: 236, l: [{n: 2, tam: 116}, {n: 3, tam: 116}, {n: 1, tam: 196, cor: AM}]},
  {i: 8, sai: M.volta - 0.04, y: 232, l: [{n: 1, tam: 300, cor: AM}], treme: true},
  {i: 9, sai: M.corteCelular, y: 236, l: [{n: 3, tam: 112}, {n: 3, tam: 112}, {n: 1, tam: 230, cor: AM}]},
  {i: 16, sai: M.corteFarmacia, y: 232, l: [{n: 4, tam: 104}, {n: 3, tam: 95, cor: AM}, {n: 2, tam: 128, zap: true}]},
  {i: 25, sai: M.corteMoto - 0.16, y: 236, l: [{n: 2, tam: 130}, {n: 1, tam: 220, cor: AM}]},
  {i: 28, sai: 14.5, y: 236, l: [{n: 3, tam: 112}, {n: 1, tam: 196, cor: AM}, {n: 3, tam: 112}]},
  {i: 35, sai: fala('Precisou') - 0.06, y: 236, l: [{n: 2, tam: 130}, {n: 2, tam: 210, cor: AM}]},
  {i: 39, sai: M.corteFinal, y: 262, l: [{n: 1, tam: 218, cor: AM}]},
];
const contorno = (tam: number): React.CSSProperties => ({WebkitTextStroke: `${tam * 0.17}px ${NAVY}`, paintOrder: 'stroke fill', textShadow: `0 ${tam * 0.07}px 0 ${NAVY}`});
const base: React.CSSProperties = {fontFamily: "'Baloo 2'", fontWeight: 800, lineHeight: 0.98, whiteSpace: 'nowrap', letterSpacing: '-0.01em'};
export const Zap: React.FC<{t: number}> = ({t}) => <svg width={t} height={t} viewBox="0 0 24 24" style={{flex: 'none'}}><path d={WHATS_PATH} fill="#fff" /></svg>;

const Palavra: React.FC<{t: number; em: number; tam: number; cor?: string; txt: string}> = ({t, em, tam, cor = '#fff', txt}) => {
  const e = t < em - 0.03 ? 0 : seg(t, em - 0.03, em + 0.24, 0.35, 1, 'crashIn');
  return <span style={{display: 'inline-block', color: cor, transform: `translateY(${(1 - Math.min(1, e)) * 60}px) scale(${e}) rotate(${(1 - Math.min(1, e)) * -7}deg)`, transformOrigin: '50% 80%', visibility: e ? 'visible' : 'hidden', ...contorno(tam)}}>{txt}</span>;
};
export const Textos: React.FC = () => {
  const t = useCurrentFrame() / useVideoConfig().fps, f = 'Farmácia';
  const cLogo = fala(f, 2) - 0.02, e = t < cLogo ? 0 : seg(t, cLogo, cLogo + 0.3, 1.9, 1, 'snapSettle'), bate = t > cLogo ? Math.exp(-(t - cLogo) * 9) * Math.sin((t - cLogo) * 40) : 0, pulsa = 1 + 0.03 * Math.max(0, Math.sin((t - M.logo) * 9)) * Math.exp(-Math.max(0, t - M.logo) * 3) * (t > M.logo ? 1 : 0);
  const iN = P.findIndex(([, w]) => w === 'Nosso'), barra = 20.95, b = t < barra ? 0 : seg(t, barra, barra + 0.4, 0, 1, 'popOver');
  return <div style={{position: 'absolute', inset: 0, overflow: 'hidden'}}>
    {BLOCOS.map((bl) => {
      const ini = P[bl.i][0] - 0.05; if (t < ini || t >= bl.sai) return null; const s = seg(t, bl.sai - 0.13, bl.sai, 1, 0, 'accelExit'); let k = bl.i;
      const tr = bl.treme ? Math.exp(-(t - ini) * 5) * 16 : 0;
      return <div key={bl.i} style={{...base, position: 'absolute', top: bl.y, left: 0, width: 1080, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: s, transform: `translate(${tr * Math.sin(t * 71)}px, ${tr * Math.cos(t * 57) - 40 * (1 - s)}px) scale(${1 + 0.02 * (t - ini)})`}}>
        {bl.l.map((l, j) => {
          const ps = P.slice(k, k + l.n); k += l.n; const em0 = ps[0][0];
          if (l.zap) {const z = ps[ps.length - 1][0], ez = t < z - 0.03 ? 0 : seg(t, z - 0.03, z + 0.26, 0.4, 1, 'crashIn'); return <div key={j} style={{display: 'flex', alignItems: 'center', gap: 22, marginTop: 14}}><span style={{fontSize: 92}}><Palavra t={t} em={em0} tam={92} txt={ps[0][1]} /></span>
            <span style={{display: 'flex', alignItems: 'center', gap: 16, background: '#12A150', borderRadius: 30, padding: '8px 30px 0 24px', fontSize: 104, height: 122, color: '#fff', transform: `scale(${ez}) rotate(-2deg)`, visibility: ez ? 'visible' : 'hidden', boxShadow: `0 0 0 9px ${NAVY}, 0 16px 0 ${NAVY}`}}><span style={{marginTop: -10, height: 88}}><Zap t={88} /></span>{ps[1][1]}</span></div>;}
          return <div key={j} style={{fontSize: l.tam, display: 'flex', gap: l.tam * 0.24, marginTop: j ? -l.tam * 0.04 : 0}}>{ps.map(([em, w], q) => <Palavra key={q} t={t} em={em} tam={l.tam} cor={l.cor} txt={w} />)}</div>;
        })}
      </div>;
    })}
    {t >= fala('Chama') - 0.05 && t < cLogo + 0.05 ? <div style={{...base, position: 'absolute', top: 330, width: 1080, textAlign: 'center', fontSize: 190}}>{['Chama', 'a'].map((w, i) => <span key={i} style={{marginRight: i ? 0 : 44}}><Palavra t={t} em={fala('Chama') + i * 0.36} tam={190} txt={w} /></span>)}</div> : null}
    {e ? <Img src={staticFile('img/logo.png')} style={{position: 'absolute', left: 70, top: 226, width: 940, transform: `scale(${e * pulsa}) rotate(${bate * 1.6}deg)`, filter: 'drop-shadow(0 14px 18px rgba(12,18,48,.45))'}} /> : null}
    {t >= M.assina - 0.05 ? <div style={{...base, position: 'absolute', top: 652, width: 1080, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
      <div style={{fontSize: 92, display: 'flex', gap: 22}}>{[0, 1].map((q) => <Palavra key={q} t={t} em={P[iN + q][0]} tam={92} txt={P[iN + q][1]} />)}</div>
      <div style={{fontSize: 107, display: 'flex', gap: 26, marginTop: -6}}><Palavra t={t} em={P[iN + 2][0]} tam={107} cor={AM} txt="facilita" />{[3, 4, 5].map((q) => <Palavra key={q} t={t} em={P[iN + q][0]} tam={107} cor={AM} txt={P[iN + q][1]} />)}</div>
    </div> : null}
    {b ? <div style={{...base, position: 'absolute', top: 1362, width: 1080, display: 'flex', flexDirection: 'column', alignItems: 'center', transform: `translateY(${(1 - b) * 90}px) scale(${0.7 + 0.3 * b})`, opacity: Math.min(1, b * 2)}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 20, background: '#12A150', color: '#fff', fontSize: WHATSAPP ? 84 : 78, height: 116, padding: '0 44px 0 32px', borderRadius: 58, boxShadow: `0 0 0 8px #fff, 0 18px 30px rgba(10,15,40,.45)`}}><Zap t={78} /><span style={{marginTop: 12}}>{WHATSAPP ?? 'Chama no WhatsApp!'}</span></div>
      <div style={{fontSize: 40, fontWeight: 700, color: '#fff', marginTop: 26, letterSpacing: 0, WebkitTextStroke: `7px ${NAVY}`, paintOrder: 'stroke fill'}}>{INSTAGRAM}</div>
    </div> : null}
  </div>;
};
void COR;
