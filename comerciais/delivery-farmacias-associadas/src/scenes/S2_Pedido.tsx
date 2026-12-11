import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, FONT_UI, W} from '../config';
import {EASE, lerp, pop, prog, settle, tw} from '../lib/motion';
import {HEADER_H, SCREEN, STATUS_H} from '../lib/geom';
import {PHONE_H, PHONE_W, PhoneMockup, PhoneShadow} from '../components/PhoneMockup';
import {Line} from '../components/Kit';
import {Logo, Simbolo} from '../brand/Logo';

/**
 * CENA 2 — "Nas Farmácias Associadas, você pede sem sair de casa"
 * Íris laranja→creme abre a partir do gancho. Logo se monta no topo; o celular 3D sobe girando
 * e a conversa acontece em tempo real (digita → envia em "pede" → resposta).
 * Em "sem sair de casa" o logo sai e a frase ocupa o topo.
 */

const MSG_OUT = 'Oi! Quero fazer um pedido.';
const MSG_IN = 'Oi, amigo! A gente leva até você.';

const Ticks: React.FC<{blue: boolean}> = ({blue}) => (
  <svg width="26" height="16" viewBox="0 0 26 16" style={{marginLeft: 6}}>
    <path d="M1 8.5l4.2 4.2L13 4.5" stroke={blue ? '#53BDEB' : '#8696A0'} strokeWidth="2.2" fill="none" strokeLinecap="round" />
    <path d="M9 12.7l.4.4L17 4.5" stroke={blue ? '#53BDEB' : '#8696A0'} strokeWidth="2.2" fill="none" strokeLinecap="round" />
  </svg>
);

const Bubble: React.FC<{out: boolean; p: number; time: string; blue?: boolean; children: React.ReactNode}> = ({out, p, time, blue = false, children}) => (
  <div style={{display: 'flex', justifyContent: out ? 'flex-end' : 'flex-start', padding: '0 22px', height: 104 * Math.min(1, p), overflow: 'visible'}}>
    <div
      style={{
        alignSelf: 'flex-end',
        maxWidth: 480,
        padding: '14px 18px 12px',
        borderRadius: 22,
        [out ? 'borderTopRightRadius' : 'borderTopLeftRadius']: 6,
        background: out ? C.waOut : '#fff',
        boxShadow: '0 1.5px 1px rgba(11,20,26,0.13)',
        fontFamily: FONT_UI,
        fontSize: 31,
        lineHeight: 1.3,
        color: '#111B21',
        transform: `translateY(${(1 - p) * 40}px) scale(${0.7 + 0.3 * p})`,
        transformOrigin: out ? '100% 100%' : '0% 100%',
        opacity: Math.min(1, p * 2),
      }}
    >
      {children}
      <span style={{display: 'inline-flex', alignItems: 'center', float: 'right', margin: '10px 0 -4px 14px', fontSize: 18, color: '#667781'}}>
        {time}
        {out && <Ticks blue={blue} />}
      </span>
    </div>
  </div>
);

const Chat: React.FC<{f: number}> = ({f}) => {
  const typeA = W('Associadas') + 8;
  const sent = W('pede') + 4;
  const typeB = W('sair');
  const reply = W('casa') - 4;
  const n = Math.floor(tw(f, typeA, sent - 8, 0, MSG_OUT.length, (x) => x));
  const typed = f < sent ? MSG_OUT.slice(0, n) : '';
  const pOut = f >= sent ? settle(f, sent, 220) : 0;
  const pIn = f >= reply ? settle(f, reply, 220) : 0;
  const dots = f >= typeB && f < reply;
  const pressed = f >= sent - 3 && f < sent + 4;
  return (
    <div style={{position: 'absolute', inset: 0, background: C.waBg, fontFamily: FONT_UI}}>
      {/* status + cabeçalho */}
      <div style={{height: STATUS_H, background: C.waHeader}} />
      <div style={{height: HEADER_H, background: C.waHeader, display: 'flex', alignItems: 'center', padding: '0 26px', gap: 18, color: '#fff'}}>
        <svg width="22" height="34" viewBox="0 0 22 34"><path d="M18 3L4 17l14 14" stroke="#fff" strokeWidth="3.6" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
        <div style={{width: 80, height: 80, borderRadius: 40, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
          <Simbolo size={56} />
        </div>
        <div style={{display: 'flex', flexDirection: 'column'}}>
          <div style={{fontSize: 33, fontWeight: 600, letterSpacing: -0.2}}>Farmácias Associadas</div>
          <div style={{fontSize: 22, opacity: 0.8, marginTop: 2}}>{dots ? 'digitando…' : 'online'}</div>
        </div>
      </div>
      {/* mensagens */}
      <div style={{position: 'absolute', left: 0, right: 0, top: STATUS_H + HEADER_H, bottom: 118, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', paddingBottom: 18}}>
        <div style={{alignSelf: 'center', margin: '0 0 26px', padding: '8px 18px', background: '#fff', borderRadius: 12, fontSize: 20, color: '#54656F', boxShadow: '0 1px 1px rgba(0,0,0,0.08)'}}>HOJE</div>
        {f >= sent && (
          <Bubble out p={pOut} time="10:42" blue={f > reply - 10}>
            {MSG_OUT}
          </Bubble>
        )}
        {dots && (
          <div style={{padding: '0 22px', height: 86}}>
            <div style={{display: 'inline-flex', gap: 8, padding: '22px 24px', background: '#fff', borderRadius: 22, borderTopLeftRadius: 6, boxShadow: '0 1.5px 1px rgba(11,20,26,0.13)'}}>
              {[0, 1, 2].map((i) => (
                <div key={i} style={{width: 12, height: 12, borderRadius: 6, background: '#8696A0', transform: `translateY(${Math.sin((f - typeB) / 5 - i * 1.1) * 4}px)`}} />
              ))}
            </div>
          </div>
        )}
        {f >= reply && (
          <Bubble out={false} p={pIn} time="10:42">
            {MSG_IN}
          </Bubble>
        )}
      </div>
      {/* campo de texto */}
      <div style={{position: 'absolute', left: 14, right: 14, bottom: 22, height: 84, display: 'flex', gap: 12, alignItems: 'center'}}>
        <div style={{flex: 1, height: 84, borderRadius: 42, background: '#fff', display: 'flex', alignItems: 'center', padding: '0 28px', fontSize: 30, color: typed ? '#111B21' : '#8696A0', boxShadow: '0 1px 1px rgba(0,0,0,0.08)', whiteSpace: 'nowrap', overflow: 'hidden'}}>
          {typed || 'Mensagem'}
          {f >= typeA && f < sent && Math.floor(f / 15) % 2 === 0 && <span style={{width: 3, height: 36, background: '#00A884', marginLeft: 2}} />}
        </div>
        <div style={{width: 84, height: 84, borderRadius: 42, background: '#00A884', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pressed ? 0.86 : 1})`}}>
          <svg width="36" height="36" viewBox="0 0 24 24"><path fill="#fff" d="M2 21l20-9L2 3v7l14 2-14 2z" /></svg>
        </div>
      </div>
    </div>
  );
};

export const S2_Pedido: React.FC<{f: number}> = ({f}) => {
  const t0 = W('Nas') - 14;
  const tSem = W('sem');
  // íris: anel laranja + creme abrindo a partir do gancho
  const r1 = tw(f, t0 - 12, t0 + 8, 0, 2300, EASE.in);
  const r2 = tw(f, t0 - 7, t0 + 12, 0, 2300, EASE.in);

  // celular
  const up = settle(f, t0 + 2, 90);
  const rotY = lerp(38, -7, up) + Math.sin((f - t0) / 50) * 2.5;
  const rotX = lerp(22, 6, up);
  const rotZ = lerp(-12, 2, up);
  const cy = lerp(2300, 1150, up);
  const sc = 0.88;
  // push final: o aparelho cresce e a tela "engole" a câmera (vira a cena do cronômetro)
  const push = prog(f, W('em') - 14, W('em') + 2, EASE.in);

  // logo no topo até "sem"
  const lp = (a: number) => prog(f, a, a + 18, EASE.snap);
  const logoOut = prog(f, tSem - 14, tSem, EASE.in);

  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: HOOKX - r1, top: HOOKY - r1, width: r1 * 2, height: r1 * 2, borderRadius: '50%', background: C.orange}} />
      <div style={{position: 'absolute', left: HOOKX - r2, top: HOOKY - r2, width: r2 * 2, height: r2 * 2, borderRadius: '50%', background: C.paper, overflow: 'hidden'}}>
        <div style={{position: 'absolute', left: r2 - HOOKX, top: r2 - HOOKY, width: 1080, height: 1920}}>
          {/* luz de fundo */}
          <div style={{position: 'absolute', left: -300, top: 700, width: 1700, height: 1700, borderRadius: '50%', background: `radial-gradient(circle, ${C.tealSoft} 0%, rgba(247,245,242,0) 62%)`}} />
          {/* símbolos gigantes em tinta 20% girando devagar */}
          <div style={{position: 'absolute', left: -260, top: 1280, opacity: 0.55}}>
            <Simbolo size={620} color={C.tealSoft} rot={(f - t0) * 0.25} />
          </div>
          <div style={{position: 'absolute', left: 780, top: 520, opacity: 0.6}}>
            <Simbolo size={440} color={C.orangeSoft} rot={-(f - t0) * 0.3} />
          </div>

          {/* logo */}
          <div style={{position: 'absolute', left: 140, top: 230 - logoOut * 60, opacity: 1 - logoOut}}>
            <Logo width={800} versao="cor" pFarm={lp(W('Nas') - 4)} pAssoc={lp(W('Associadas') - 6)} pSym={pop(f, W('Associadas') + 6, {damping: 12})} />
          </div>
          {/* celular */}
          <div style={{position: 'absolute', left: 540 - PHONE_W / 2, top: cy - PHONE_H / 2, width: PHONE_W, height: PHONE_H, transform: `scale(${sc * lerp(1, 7, push)})`, transformOrigin: '50% 46%'}}>
            <PhoneShadow x={PHONE_W / 2} y={PHONE_H + 40} w={PHONE_W} spread={1} opacity={up * (1 - push)} />
            <div style={{position: 'absolute', inset: 0, perspective: 2400}}>
              <PhoneMockup rotX={rotX * (1 - push)} rotY={rotY * (1 - push)} rotZ={rotZ * (1 - push)}>
                <Chat f={f} />
                <div style={{position: 'absolute', inset: 0, background: C.teal, opacity: prog(f, W('em') - 8, W('em'), EASE.in)}} />
              </PhoneMockup>
            </div>
          </div>
          {/* frase */}
          <div style={{position: 'absolute', left: 0, right: 0, top: 205, opacity: 1 - prog(f, W('em') - 6, W('em'), EASE.in)}}>
            <Line f={f} at={tSem - 2} size={128} color={C.teal} stretch={116}>
              SEM SAIR
            </Line>
            <Line f={f} at={W('casa') - 8} size={128} color={C.orange} stretch={116}>
              DE CASA.
            </Line>
          </div>

        </div>
      </div>
    </AbsoluteFill>
  );
};

const HOOKX = 780;
const HOOKY = 900;
void SCREEN;
