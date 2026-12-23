import React from 'react';
import {Img, staticFile, useCurrentFrame} from 'remotion';
import {anim, press} from '../lib/motion';
import {COR} from '../config';

/* Celular com a conversa do WhatsApp, desenhado numa tela de 600 px de largura. */
const MOLDURA = {w: 505, h: 1039, furo: {x: 25, y: 20, w: 454}};
const TELA = {w: 600, h: 1318, r: 80};
const K = TELA.w / MOLDURA.furo.w;
const W = MOLDURA.w * K;
const H = MOLDURA.h * K;
export const CELULAR = {proporcao: MOLDURA.w / MOLDURA.h};

const UI = '"Helvetica Neue", Roboto, Arial, sans-serif';
const WA = {topo: '#008069', fundo: '#EFEAE2', saida: '#D9FDD3', verde: '#00A884', tinta: '#111B21', mudo: '#667781', lido: '#53BDEB', risco: '#E3DACB'};
const TECLADO = 742;

/** Cruz do logo: cinco quadradinhos arredondados. */
export const Cruz: React.FC<{t: number; cor?: string}> = ({t, cor = COR.ouro}) => (
  <svg width={t} height={t} viewBox="0 0 32 32" style={{display: 'block'}}>
    {[[11, 0], [0, 11], [11, 11], [22, 11], [11, 22]].map(([x, y]) => <rect key={`${x}-${y}`} x={x} y={y} width="10" height="10" rx="1.8" fill={cor} />)}
  </svg>
);

const Papel: React.FC = () => (
  <svg width={TELA.w} height={TELA.h} style={{position: 'absolute', inset: 0}}>
    <defs>
      <pattern id="papel-wa" width="190" height="190" patternUnits="userSpaceOnUse" patternTransform="rotate(-12)">
        <g fill="none" stroke={WA.risco} strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="32" cy="34" r="16" /><path d="M32 24v10l7 5" />
          <path d="M84 24h40v26h-24l-10 10v-10h-6z" />
          <path d="M160 26c-6-9-19-3-15 7 3 7 15 14 15 14s12-7 15-14c4-10-9-16-15-7z" />
          <path d="M20 94h30v22a10 10 0 0 1-10 10H30a10 10 0 0 1-10-10zM50 100h7a7 7 0 0 1 0 14h-7" />
          <path d="M92 90l28 14-28 14 5-14z" />
          <rect x="146" y="88" width="30" height="36" rx="5" /><path d="M154 98h14M154 107h14" />
          <path d="M22 166l12-12 12 12v14H22z" />
          <circle cx="100" cy="164" r="13" /><path d="M94 167q6 6 12 0" />
          <path d="M150 158q8-10 16 0t16 0" />
        </g>
      </pattern>
    </defs>
    <rect width="100%" height="100%" fill="url(#papel-wa)" />
  </svg>
);

const Checks: React.FC<{lido: boolean}> = ({lido}) => (
  <svg width="38" height="24" viewBox="0 0 26 16" style={{marginLeft: 5}}>
    <path d="M1.5 8.5l4 4L13 4M9.5 12.2l.4.3L18 4" stroke={lido ? WA.lido : '#8696A0'} strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const LINHAS = ['qwertyuiop', 'asdfghjklç', 'zxcvbnm'];
const Teclado: React.FC = () => (
  <div style={{position: 'absolute', left: 0, right: 0, top: TECLADO, bottom: 0, background: '#D8DBE0', paddingTop: 18}}>
    {LINHAS.map((l) => (
      <div key={l} style={{display: 'flex', justifyContent: 'center', gap: 9, marginBottom: 18}}>
        {l.split('').map((c) => (
          <div key={c} style={{width: 48, height: 74, borderRadius: 9, background: '#fff', boxShadow: '0 2px 0 #A9AEB6', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: UI, fontSize: 34, color: WA.tinta}}>{c}</div>
        ))}
      </div>
    ))}
  </div>
);

export type TemposConversa = {digita: [number, number]; envia: number; lido: number};

const Tela: React.FC<{mensagem: string; hora: string; t: TemposConversa}> = ({mensagem, hora, t}) => {
  const f = useCurrentFrame();
  const n = Math.floor(anim(f, {from: 0, to: mensagem.length + 0.99, start: t.digita[0], frames: t.digita[1] - t.digita[0], ease: 'cruise'}));
  const escrito = f < t.envia ? mensagem.slice(0, n) : '';
  const pop = anim(f, {from: 0, to: 1, start: t.envia, frames: 13, ease: 'popOver'});
  return (
    <div style={{position: 'absolute', inset: 0, background: WA.fundo}}>
      <Papel />
      <div style={{position: 'absolute', left: 0, right: 0, top: 206, display: 'flex', justifyContent: 'center'}}>
        <div style={{background: '#fff', borderRadius: 14, padding: '9px 22px', fontFamily: UI, fontSize: 26, color: '#54656F', boxShadow: '0 1.5px 1px rgba(11,20,26,.13)'}}>Hoje</div>
      </div>
      {f >= t.envia && (
        <div
          style={{
            position: 'absolute', right: 26, top: 300 + anim(f, {from: 240, to: 0, start: t.envia, frames: 8, ease: 'whip'}), width: 440, boxSizing: 'border-box',
            padding: '20px 24px 14px', borderRadius: 26, borderTopRightRadius: 6, background: WA.saida, boxShadow: '0 2px 2px rgba(11,20,26,.16)',
            fontFamily: UI, fontSize: 52, lineHeight: 1.18, letterSpacing: '-0.01em', color: WA.tinta, transformOrigin: '100% 100%', transform: `scale(${0.55 + 0.45 * pop})`,
          }}
        >
          <svg width="22" height="26" viewBox="0 0 22 26" style={{position: 'absolute', right: -15, top: 0}}><path d="M0 0h18q5 0 2 5L6 24H0z" fill={WA.saida} /></svg>
          {mensagem}
          <div style={{display: 'flex', justifyContent: 'flex-end', alignItems: 'center', fontSize: 26, letterSpacing: 0, color: WA.mudo, marginTop: 4}}>
            {hora}<Checks lido={f >= t.lido} />
          </div>
        </div>
      )}
      <div style={{position: 'absolute', left: 14, right: 14, top: TECLADO - 100, height: 84, display: 'flex', gap: 10}}>
        <div style={{flex: 1, borderRadius: 42, background: '#fff', display: 'flex', alignItems: 'center', overflow: 'hidden', padding: '0 26px', boxShadow: '0 1.5px 2px rgba(11,20,26,.14)'}}>
          <div style={{flex: 1, display: 'flex', justifyContent: escrito.length > 16 ? 'flex-end' : 'flex-start', alignItems: 'center', overflow: 'hidden', whiteSpace: 'pre', fontFamily: UI, fontSize: 44, color: escrito ? WA.tinta : '#8696A0'}}>
            {escrito && <span>{escrito}</span>}
            <span style={{width: 4, height: 48, background: WA.verde, flexShrink: 0, margin: '0 3px'}} />
            {!escrito && <span>Mensagem</span>}
          </div>
        </div>
        <div style={{width: 84, borderRadius: 42, background: WA.verde, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${press(f, t.envia - 2, 0.8)})`}}>
          <svg width="40" height="40" viewBox="0 0 24 24"><path d="M3 20.5l18-8.5L3 3.5l.01 6.6L15 12 3.01 13.9z" fill="#fff" /></svg>
        </div>
      </div>
      <Teclado />
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 184, background: WA.topo}}>
        <div style={{position: 'absolute', left: 58, top: 24, fontFamily: UI, fontWeight: 600, fontSize: 28, color: '#fff'}}>{hora}</div>
        <svg width="96" height="28" viewBox="0 0 96 28" style={{position: 'absolute', right: 48, top: 25}}>
          {[8, 13, 18, 23].map((h, i) => <rect key={h} x={i * 9} y={25 - h} width="6" height={h} rx="1.5" fill="#fff" />)}
          <rect x="48" y="4" width="40" height="20" rx="6" fill="none" stroke="#fff" strokeWidth="2.5" /><rect x="52" y="8" width="27" height="12" rx="3" fill="#fff" /><rect x="90" y="10" width="4" height="8" rx="2" fill="#fff" />
        </svg>
        <div style={{position: 'absolute', left: 12, right: 20, top: 78, height: 92, display: 'flex', alignItems: 'center'}}>
          <svg width="40" height="40" viewBox="0 0 24 24"><path d="M20 12H5M11 5.5L4.5 12l6.5 6.5" stroke="#fff" strokeWidth="2.3" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
          <div style={{width: 82, height: 82, borderRadius: 41, background: '#fff', margin: '0 16px 0 6px', display: 'flex', alignItems: 'center', justifyContent: 'center'}}><Cruz t={52} /></div>
          <div style={{flex: 1, fontFamily: UI, fontWeight: 600, fontSize: 39, letterSpacing: '-0.015em', color: '#fff', whiteSpace: 'nowrap'}}>Multifarma Quatiguá</div>
          <svg width="10" height="40" viewBox="0 0 10 40">{[6, 20, 34].map((y) => <circle key={y} cx="5" cy={y} r="3.8" fill="#fff" />)}</svg>
        </div>
      </div>
    </div>
  );
};

/** `largura` em pixels do lugar onde for colocado; o aparelho começa no canto superior esquerdo do pai. */
export const Celular: React.FC<{largura: number; mensagem: string; hora: string; t: TemposConversa}> = ({largura, ...tela}) => (
  <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, transformOrigin: '0 0', transform: `scale(${largura / W})`}}>
    <div style={{position: 'absolute', inset: 4, borderRadius: W * 0.165, background: '#2B2B2E', transform: 'translate(-13px, 5px)', boxShadow: '-14px 26px 60px rgba(120,78,0,.42)'}} />
    <div style={{position: 'absolute', left: MOLDURA.furo.x * K - 3, top: MOLDURA.furo.y * K - 3, width: TELA.w + 6, height: TELA.h + 6, borderRadius: TELA.r + 3, overflow: 'hidden'}}>
      <Tela {...tela} />
    </div>
    <Img src={staticFile('obj/celular-frente.png')} style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}} />
  </div>
);
