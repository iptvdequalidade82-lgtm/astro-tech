import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {C} from './config';
import {EASE, clamp01, pop, prog, settle} from './lib/motion';

/* Celular 3D (aro em render fotográfico, mesmo aparelho da peça Mult Farma) com uma conversa
   de WhatsApp montada e animada em tempo real: aviso de criptografia, digitação, ticks, "digitando…". */

const IMG = {w: 505, h: 1039, hole: {x: 25, y: 20, w: 454, h: 997}};
export const TELA = {w: 600, h: 1318, r: 80};
const K = TELA.w / IMG.hole.w;
export const CEL_W = Math.round(IMG.w * K);
export const CEL_H = Math.round(IMG.h * K);
const SX = Math.round(IMG.hole.x * K);
const SY = Math.round(IMG.hole.y * K);
const OUTER_R = Math.round(CEL_W * 0.165);
const DEPTH = 34;
const UI = 'Inter, "Helvetica Neue", Arial, sans-serif';

const WA = {header: '#0B6B3A', bg: '#EFEAE2', out: '#D9FDD3', green: '#25D366', ink: '#111B21', mute: '#667781'};
const STATUS_H = 44;
const HEADER_H = 128;

export const Aparelho: React.FC<{rotX: number; rotY: number; rotZ: number; children: React.ReactNode}> = ({rotX, rotY, rotZ, children}) => {
  const light = rotY * 2.2 + rotZ;
  const edge = clamp01(0.55 + Math.sin(((rotY + 20) * Math.PI) / 180) * 0.6);
  return (
    <div style={{position: 'absolute', inset: 0, transformStyle: 'preserve-3d', transform: `rotateX(${rotX}deg) rotateY(${rotY}deg) rotateZ(${rotZ}deg)`}}>
      {Array.from({length: 20}, (_, i) => {
        const t = i / 19;
        const band = Math.exp(-Math.pow((t - 0.5) / 0.22, 2));
        const c = Math.round(40 + band * 90 * edge + (1 - t) * 8);
        return (
          <div
            key={i}
            style={{position: 'absolute', inset: 3, borderRadius: OUTER_R, background: `rgb(${c},${c + 4},${c + 10})`, transform: `translateZ(${-1.5 - t * (DEPTH - 3)}px)`}}
          />
        );
      })}
      <div
        style={{
          position: 'absolute',
          left: SX - 2,
          top: SY - 2,
          width: TELA.w + 4,
          height: TELA.h + 4,
          borderRadius: TELA.r + 2,
          overflow: 'hidden',
          transform: 'translateZ(0.4px)',
          background: WA.bg,
        }}
      >
        <div style={{position: 'absolute', left: 2, top: 2, width: TELA.w, height: TELA.h}}>{children}</div>
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: `linear-gradient(${112 + rotY * 1.5}deg, rgba(255,255,255,0) ${22 + light * 0.6}%, rgba(255,255,255,0.14) ${31 + light * 0.6}%, rgba(255,255,255,0.03) ${37 + light * 0.6}%, rgba(255,255,255,0) ${46 + light * 0.6}%)`,
          }}
        />
        <div style={{position: 'absolute', inset: 0, boxShadow: 'inset 0 0 16px rgba(0,0,0,0.25)'}} />
      </div>
      <div style={{position: 'absolute', inset: 0, transform: 'translateZ(0.8px)'}}>
        <Img src={staticFile('flow/celular-frente.png')} style={{width: '100%', height: '100%'}} />
      </div>
    </div>
  );
};

/* ---------- interface do WhatsApp ---------- */
const Ticks: React.FC<{lido: boolean}> = ({lido}) => (
  <svg width="26" height="16" viewBox="0 0 26 16" style={{marginLeft: 6}}>
    <path d="M1 8.5l4.2 4.2L13 4.5" stroke={lido ? '#53BDEB' : '#8696A0'} strokeWidth="2.2" fill="none" strokeLinecap="round" />
    <path d="M9 12.7l.4.4L17 4.5" stroke={lido ? '#53BDEB' : '#8696A0'} strokeWidth="2.2" fill="none" strokeLinecap="round" />
  </svg>
);

const Cadeado: React.FC<{size: number; cor: string}> = ({size, cor}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{verticalAlign: '-0.15em', marginRight: 6}}>
    <rect x="5" y="10.5" width="14" height="10.5" rx="2.2" fill={cor} />
    <path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" stroke={cor} strokeWidth="2.4" fill="none" />
  </svg>
);

const Balao: React.FC<{lado: 'in' | 'out'; p: number; h: number; hora: string; lido?: boolean; children: React.ReactNode}> = ({lado, p, h, hora, lido = false, children}) => {
  const out = lado === 'out';
  return (
    <div style={{height: h * Math.min(1, p), flexShrink: 0, position: 'relative'}}>
      <div
        style={{
          position: 'absolute',
          bottom: 10,
          [out ? 'right' : 'left']: 22,
          maxWidth: 470,
          padding: '14px 18px 12px',
          borderRadius: 22,
          [out ? 'borderTopRightRadius' : 'borderTopLeftRadius']: 6,
          background: out ? WA.out : '#fff',
          boxShadow: '0 1.5px 1px rgba(11,20,26,0.13)',
          fontFamily: UI,
          fontSize: 31,
          lineHeight: 1.3,
          color: WA.ink,
          transform: `translateY(${(1 - p) * 40}px) scale(${0.7 + 0.3 * p})`,
          transformOrigin: out ? '100% 100%' : '0% 100%',
          opacity: Math.min(1, p * 2),
        }}
      >
        {children}
        <span style={{display: 'inline-flex', alignItems: 'center', float: 'right', margin: '10px 0 -4px 14px', fontSize: 18, color: WA.mute}}>
          {hora}
          {out && <Ticks lido={lido} />}
        </span>
      </div>
    </div>
  );
};

const Pontinhos: React.FC<{f: number; p: number}> = ({f, p}) => (
  <div style={{height: 78 * p, flexShrink: 0, position: 'relative'}}>
    <div
      style={{
        position: 'absolute',
        bottom: 10,
        left: 22,
        padding: '20px 22px',
        borderRadius: 22,
        borderTopLeftRadius: 6,
        background: '#fff',
        display: 'flex',
        gap: 8,
        transform: `scale(${0.6 + 0.4 * p})`,
        transformOrigin: '0 100%',
        opacity: p,
        boxShadow: '0 1.5px 1px rgba(11,20,26,0.13)',
      }}
    >
      {[0, 1, 2].map((i) => (
        <div key={i} style={{width: 13, height: 13, borderRadius: 7, background: '#8696A0', transform: `translateY(${Math.sin((f - i * 6) / 5) * -5}px)`}} />
      ))}
    </div>
  </div>
);

export type Roteiro = {
  entra: number; // nome/cabeçalho
  aviso: number; // HOJE + criptografia
  digita: [number, number];
  envia: number;
  lido: number;
  respDigita: number;
  resposta: number;
  msgCliente: string;
  msgFarmacia: React.ReactNode;
  hora: string;
};

export const Conversa: React.FC<{f: number; r: Roteiro}> = ({f, r}) => {
  const nome = prog(f, r.entra, r.entra + 20);
  const n = Math.floor(clamp01((f - r.digita[0]) / (r.digita[1] - r.digita[0])) * r.msgCliente.length);
  const digitando = f < r.envia ? r.msgCliente.slice(0, n) : '';
  const aperta = f >= r.envia - 4 && f < r.envia + 4 ? 0.86 : 1;
  const m1 = settle(f, r.envia, 210);
  const dots = prog(f, r.respDigita, r.respDigita + 10) * (1 - prog(f, r.resposta - 4, r.resposta + 2, EASE.in));
  const m2 = settle(f, r.resposta, 210);
  const status = f >= r.respDigita && f < r.resposta ? 'digitando…' : 'online';
  return (
    <AbsoluteFill style={{background: WA.bg, overflow: 'hidden'}}>
      <AbsoluteFill
        style={{
          backgroundImage: 'radial-gradient(rgba(0,90,42,0.07) 2px, transparent 2.5px), radial-gradient(rgba(0,90,42,0.05) 1.5px, transparent 2px)',
          backgroundSize: '46px 46px, 46px 46px',
          backgroundPosition: '0 0, 23px 23px',
        }}
      />
      <div style={{position: 'absolute', top: STATUS_H + HEADER_H, bottom: 116, left: 0, right: 0, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', overflow: 'hidden'}}>
        <div style={{display: 'flex', justifyContent: 'center', paddingTop: 22}}>
          <div style={{background: '#fff', borderRadius: 12, padding: '7px 18px', fontFamily: UI, fontSize: 17, fontWeight: 600, color: '#54656F', opacity: prog(f, r.aviso, r.aviso + 16)}}>HOJE</div>
        </div>
        <div style={{display: 'flex', justifyContent: 'center', margin: '14px 40px auto'}}>
          <div
            style={{
              background: '#FFF3C4',
              borderRadius: 14,
              padding: '12px 18px',
              fontFamily: UI,
              fontSize: 17,
              lineHeight: 1.35,
              color: '#54656F',
              textAlign: 'center',
              opacity: prog(f, r.aviso + 6, r.aviso + 22),
              transform: `translateY(${(1 - prog(f, r.aviso + 6, r.aviso + 22, EASE.out)) * 14}px)`,
            }}
          >
            <Cadeado size={18} cor="#54656F" />
            As mensagens e as ligações são protegidas com a criptografia de ponta a ponta.
          </div>
        </div>
        {m1 > 0.001 && (
          <Balao lado="out" p={m1} h={104} hora={r.hora} lido={f >= r.lido}>
            {r.msgCliente}
          </Balao>
        )}
        {dots > 0.001 && <Pontinhos f={f} p={dots} />}
        {m2 > 0.001 && (
          <Balao lado="in" p={m2} h={148} hora={r.hora}>
            {r.msgFarmacia}
          </Balao>
        )}
      </div>

      {/* barra de digitação */}
      <div style={{position: 'absolute', left: 16, right: 16, bottom: 30, height: 72, display: 'flex', gap: 12, alignItems: 'center'}}>
        <div
          style={{
            flex: 1,
            height: 72,
            borderRadius: 36,
            background: '#fff',
            display: 'flex',
            alignItems: 'center',
            padding: '0 26px',
            fontFamily: UI,
            fontSize: 29,
            color: digitando ? WA.ink : '#8696A0',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
          }}
        >
          {digitando || 'Mensagem'}
          {digitando && f % 30 < 18 && <span style={{width: 3, height: 32, background: WA.green, marginLeft: 2, display: 'inline-block'}} />}
        </div>
        <div style={{width: 72, height: 72, borderRadius: 36, background: WA.green, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${aperta})`}}>
          {digitando ? (
            <svg width="32" height="32" viewBox="0 0 24 24">
              <path d="M3 20.5l18-8.5L3 3.5l.01 6.6L15 12 3.01 13.9z" fill="#fff" />
            </svg>
          ) : (
            <svg width="30" height="30" viewBox="0 0 24 24">
              <rect x="9" y="3" width="6" height="11" rx="3" fill="#fff" />
              <path d="M6 11a6 6 0 0012 0M12 17v4" stroke="#fff" strokeWidth="2" fill="none" strokeLinecap="round" />
            </svg>
          )}
        </div>
      </div>

      {/* cabeçalho */}
      <div style={{position: 'absolute', top: 0, left: 0, right: 0, height: STATUS_H + HEADER_H, background: WA.header}}>
        <div style={{height: STATUS_H, display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', padding: '0 44px 4px', fontFamily: UI, fontWeight: 600, fontSize: 19, color: '#fff'}}>
          <span>{r.hora}</span>
          <span style={{display: 'flex', gap: 6, alignItems: 'flex-end'}}>
            {[8, 12, 16, 20].map((h, i) => (
              <span key={i} style={{width: 5, height: h, background: '#fff', borderRadius: 1.5}} />
            ))}
            <span style={{width: 34, height: 17, border: '2px solid #fff', borderRadius: 5, marginLeft: 8, padding: 2, boxSizing: 'border-box'}}>
              <span style={{display: 'block', width: '70%', height: '100%', background: '#fff', borderRadius: 2}} />
            </span>
          </span>
        </div>
        <div style={{position: 'absolute', top: STATUS_H, height: HEADER_H, left: 0, right: 0, display: 'flex', alignItems: 'center', padding: '0 0 0 26px'}}>
          <svg width="38" height="38" viewBox="0 0 24 24">
            <path d="M15 5l-7 7 7 7" stroke="#fff" strokeWidth="2.4" fill="none" strokeLinecap="round" />
          </svg>
          <div
            style={{
              width: 76,
              height: 76,
              borderRadius: 38,
              background: '#fff',
              marginLeft: 2,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transform: `scale(${pop(f, r.entra - 4, {damping: 12})})`,
            }}
          >
            <Img src={staticFile('img/fr.png')} style={{width: 58, objectFit: 'contain'}} />
          </div>
          <div style={{marginLeft: 18, fontFamily: UI, color: '#fff', overflow: 'hidden'}}>
            <div style={{fontWeight: 700, fontSize: 29, transform: `translateY(${(1 - nome) * 30}px)`, opacity: nome}}>Farmácia do Romildo</div>
            <div style={{fontSize: 20, opacity: 0.85 * nome}}>{status}</div>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* balão grande que salta para fora do aparelho, para ler sem esforço */
export const Salta: React.FC<{f: number; at: number; ate: number; lado: 'in' | 'out'; x: number; y: number; children: React.ReactNode}> = ({f, at, ate, lado, x, y, children}) => {
  if (f < at || f > ate + 14) return null;
  const p = pop(f, at, {damping: 13, stiffness: 150});
  const o = prog(f, ate, ate + 14, EASE.inOut);
  const out = lado === 'out';
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        transform: `translate(${(1 - p) * (out ? -160 : 160) + o * (out ? -120 : 140)}px, ${(1 - p) * 220 + o * 260}px) scale(${(0.45 + 0.55 * p) * (1 - o * 0.55)}) rotate(${(1 - p) * (out ? 8 : -8)}deg)`,
        transformOrigin: out ? '100% 100%' : '0% 100%',
        opacity: Math.min(1, p * 1.6) * (1 - prog(f, ate + 8, ate + 14)),
        maxWidth: 680,
        padding: '26px 34px 22px',
        borderRadius: 36,
        [out ? 'borderBottomRightRadius' : 'borderBottomLeftRadius']: 10,
        background: out ? WA.out : '#FFFFFF',
        boxShadow: '0 24px 50px rgba(0,0,0,0.35)',
        fontFamily: UI,
        fontWeight: 500,
        fontSize: 46,
        lineHeight: 1.22,
        color: WA.ink,
      }}
    >
      {children}
    </div>
  );
};

export {C};
