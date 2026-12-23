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

const UI = 'Inter, "Helvetica Neue", Arial, sans-serif';
const WA = {topo: '#F6F5F3', aviso: '#FFF0D4', fundo: '#EFEAE2', saida: '#D9FDD3', verde: '#00A884', tinta: '#111B21', mudo: '#667781', lido: '#53BDEB', risco: '#E3DACB'};
const TECLADO = 706;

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
      <div style={{position: 'absolute', left: 0, right: 0, top: 197, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, fontFamily: UI, color: '#54656F'}}>
        <div style={{background: '#fff', borderRadius: 13, padding: '6px 20px', fontSize: 25, fontWeight: 500, boxShadow: '0 1.5px 1px rgba(11,20,26,.13)'}}>Hoje</div>
        <div style={{width: 520, boxSizing: 'border-box', background: WA.aviso, borderRadius: 16, padding: '12px 20px 13px', fontSize: 26, lineHeight: 1.27, letterSpacing: '-0.01em', textAlign: 'center', boxShadow: '0 1.5px 1px rgba(11,20,26,.13)'}}>
          <svg width="21" height="25" viewBox="0 0 16 19" style={{verticalAlign: '-3px', marginRight: 7}}>
            <path d="M4 8V5.5a4 4 0 0 1 8 0V8" fill="none" stroke="#54656F" strokeWidth="2" /><rect x="1.5" y="8" width="13" height="10" rx="2.2" fill="#54656F" />
          </svg>
          As mensagens e ligações são protegidas com a criptografia de ponta a ponta. Toque para saber mais.
        </div>
      </div>
      {f >= t.envia && (
        <div
          style={{
            position: 'absolute', right: 28, top: 399 + anim(f, {from: 190, to: 0, start: t.envia, frames: 8, ease: 'whip'}), width: 402, boxSizing: 'border-box',
            padding: '15px 22px 11px', borderRadius: 26, borderTopRightRadius: 5, background: WA.saida, boxShadow: '0 2px 2px rgba(11,20,26,.16)',
            fontFamily: UI, fontSize: 47, lineHeight: 1.16, letterSpacing: '-0.02em', color: WA.tinta, transformOrigin: '100% 100%', transform: `scale(${0.55 + 0.45 * pop})`,
          }}
        >
          <svg width="22" height="26" viewBox="0 0 22 26" style={{position: 'absolute', right: -15, top: 0}}><path d="M0 0h18q5 0 2 5L6 24H0z" fill={WA.saida} /></svg>
          {mensagem}
          <div style={{display: 'flex', justifyContent: 'flex-end', alignItems: 'center', fontSize: 24, letterSpacing: 0, color: WA.mudo, marginTop: 1}}>
            {hora}<Checks lido={f >= t.lido} />
          </div>
        </div>
      )}
      <div style={{position: 'absolute', left: 0, right: 0, top: TECLADO - 104, height: 104, background: WA.topo, borderTop: '1px solid rgba(17,27,33,.08)', boxSizing: 'border-box', padding: '0 14px', display: 'flex', alignItems: 'center', gap: 12}}>
        <svg width="42" height="42" viewBox="0 0 24 24" style={{flexShrink: 0}}><path d="M12 4v16M4 12h16" stroke={WA.tinta} strokeWidth="1.9" strokeLinecap="round" /></svg>
        <div style={{flex: 1, minWidth: 0, height: 74, boxSizing: 'border-box', borderRadius: 37, background: '#fff', border: '1.5px solid rgba(17,27,33,.12)', display: 'flex', alignItems: 'center', padding: '0 16px 0 24px'}}>
          <div style={{flex: 1, minWidth: 0, display: 'flex', justifyContent: escrito.length > 14 ? 'flex-end' : 'flex-start', alignItems: 'center', overflow: 'hidden', whiteSpace: 'pre', fontFamily: UI, fontSize: 42, letterSpacing: '-0.02em', color: escrito ? WA.tinta : '#8696A0'}}>
            {escrito && <span>{escrito}</span>}
            <span style={{width: 4, height: 46, borderRadius: 2, background: WA.verde, flexShrink: 0, margin: '0 3px'}} />
            {!escrito && <span>Mensagem</span>}
          </div>
          <svg width="38" height="38" viewBox="0 0 24 24" style={{flexShrink: 0, marginLeft: 8}}>
            <path d="M20 13V8a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v8a4 4 0 0 0 4 4h5zM20 13h-3a4 4 0 0 0-4 4v3" fill="none" stroke={WA.mudo} strokeWidth="1.7" strokeLinejoin="round" />
          </svg>
        </div>
        <div style={{width: 74, height: 74, borderRadius: 37, flexShrink: 0, background: WA.verde, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${press(f, t.envia - 2, 0.8)})`}}>
          {escrito || (f >= t.envia && f < t.envia + 3) ? (
            <svg width="37" height="37" viewBox="0 0 24 24" style={{marginLeft: 4}}><path d="M3 20.5l18-8.5L3 3.5l.01 6.6L15 12 3.01 13.9z" fill="#fff" /></svg>
          ) : (
            <svg width="40" height="40" viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11.5" rx="3" fill="#fff" /><path d="M5.8 11.5a6.2 6.2 0 0 0 12.4 0M12 17.700V21" fill="none" stroke="#fff" strokeWidth="1.9" strokeLinecap="round" /></svg>
          )}
        </div>
      </div>
      <Teclado />
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 186, boxSizing: 'border-box', background: WA.topo, borderBottom: '1.5px solid rgba(17,27,33,.1)'}}>
        <div style={{position: 'absolute', left: 58, top: 24, fontFamily: UI, fontWeight: 600, fontSize: 28, color: WA.tinta}}>{hora}</div>
        <svg width="96" height="28" viewBox="0 0 96 28" style={{position: 'absolute', right: 48, top: 25}}>
          {[8, 13, 18, 23].map((h, i) => <rect key={h} x={i * 9} y={25 - h} width="6" height={h} rx="1.5" fill={WA.tinta} />)}
          <rect x="48" y="4" width="40" height="20" rx="6" fill="none" stroke={WA.tinta} strokeOpacity=".45" strokeWidth="2" /><rect x="51" y="7" width="29" height="14" rx="3.5" fill={WA.tinta} /><rect x="90" y="10" width="3.5" height="8" rx="1.75" fill={WA.tinta} fillOpacity=".45" />
        </svg>
        <div style={{position: 'absolute', left: 10, right: 24, top: 80, height: 92, display: 'flex', alignItems: 'center'}}>
          <svg width="34" height="44" viewBox="0 0 18 24" style={{flexShrink: 0}}><path d="M12.5 4L4.5 12l8 8" stroke={WA.tinta} strokeWidth="2.3" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
          <div style={{width: 76, height: 76, borderRadius: 38, flexShrink: 0, background: '#fff', boxShadow: 'inset 0 0 0 1.5px rgba(17,27,33,.12)', margin: '0 14px 0 6px', display: 'flex', alignItems: 'center', justifyContent: 'center'}}><Cruz t={48} /></div>
          <div style={{flex: 1, fontFamily: UI, fontWeight: 600, fontSize: 34, letterSpacing: '-0.025em', color: WA.tinta, whiteSpace: 'nowrap'}}>Multifarma Quatiguá</div>
          <svg width="46" height="42" viewBox="0 0 26 24" style={{flexShrink: 0}}><rect x="1.5" y="5" width="15.5" height="14" rx="4" fill="none" stroke={WA.tinta} strokeWidth="1.8" /><path d="M17 10.5l5.6-3.4v9.8L17 13.5z" fill="none" stroke={WA.tinta} strokeWidth="1.8" strokeLinejoin="round" /></svg>
          <svg width="38" height="38" viewBox="0 0 24 24" style={{flexShrink: 0, marginLeft: 16}}><path d="M7.2 3.5l2.6 4.6-1.9 2c1 2.4 3.6 5 6 6l2-1.9 4.6 2.6c.3 2.2-1.6 4-3.8 3.9C9.6 20.3 3.7 14.4 3.3 7.3 3.2 5.1 5 3.2 7.2 3.5z" fill="none" stroke={WA.tinta} strokeWidth="1.8" strokeLinejoin="round" /></svg>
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
