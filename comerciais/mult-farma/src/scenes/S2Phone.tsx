import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {ASSETS, COLORS, FONT_DISPLAY, FONT_UI} from '../config';
import {EASE, lerp, pop, prog, settle, tw} from '../lib/motion';
import {HEADER_H, SCREEN, STATUS_H} from '../lib/geom';
import {PHONE_H, PHONE_W, PhoneMockup, PhoneShadow} from '../components/PhoneMockup';

/**
 * CENA 02 — "Na palma da sua mão"
 * Celular 3D com espessura real (camadas em Z), reflexo que acompanha a rotação,
 * sombra de contato e uma conversa de WhatsApp construída e animada em tempo real.
 */

const INPUT_TEXT = 'Oi! Vocês fazem entregas?';
const T = {
  bodyIn: 22,
  coverCollapse: [26, 58] as const,
  rotIn: 34,
  typeStart: 52,
  typeEnd: 88,
  send1: 93,
  typing2: [104, 150] as const,
  msg2: 153,
  msg3: 207,
  exit: [244, 274] as const,
};

/* ---------- Pequenos elementos de interface ---------- */
const Ticks: React.FC<{color: string}> = ({color}) => (
  <svg width="26" height="16" viewBox="0 0 26 16" style={{marginLeft: 6}}>
    <path d="M1 8.5l4.2 4.2L13 4.5" stroke={color} strokeWidth="2.2" fill="none" strokeLinecap="round" />
    <path d="M9 12.7l.4.4L17 4.5" stroke={color} strokeWidth="2.2" fill="none" strokeLinecap="round" />
  </svg>
);

export const Bubble: React.FC<{
  side: 'in' | 'out';
  p: number;
  h: number;
  time: string;
  read?: number;
  vis?: number;
  children: React.ReactNode;
}> = ({side, p, h, time, read = 0, vis = 1, children}) => {
  const out = side === 'out';
  return (
    <div style={{height: h * Math.min(1, p), flexShrink: 0, position: 'relative'}}>
      <div
        style={{
          position: 'absolute',
          bottom: 10,
          [out ? 'right' : 'left']: 22,
          maxWidth: 500,
          padding: '14px 18px 12px',
          borderRadius: 22,
          [out ? 'borderTopRightRadius' : 'borderTopLeftRadius']: 6,
          background: out ? COLORS.waOut : '#fff',
          boxShadow: '0 1.5px 1px rgba(11,20,26,0.13)',
          fontFamily: FONT_UI,
          fontSize: 31,
          lineHeight: 1.3,
          color: '#111B21',
          transform: `translateY(${(1 - p) * 40}px) scale(${0.7 + 0.3 * p})`,
          transformOrigin: out ? '100% 100%' : '0% 100%',
          opacity: Math.min(1, p * 2) * vis,
        }}
      >
        {children}
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            float: 'right',
            margin: '10px 0 -4px 14px',
            fontSize: 18,
            color: '#667781',
          }}
        >
          {time}
          {out && <Ticks color={read > 0.5 ? '#53BDEB' : '#8696A0'} />}
        </span>
      </div>
    </div>
  );
};

const TypingDots: React.FC<{f: number; p: number}> = ({f, p}) => (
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
        <div
          key={i}
          style={{
            width: 13,
            height: 13,
            borderRadius: 7,
            background: '#8696A0',
            transform: `translateY(${Math.sin((f - i * 6) / 5) * -5}px)`,
            opacity: 0.55 + 0.45 * Math.max(0, Math.sin((f - i * 6) / 5)),
          }}
        />
      ))}
    </div>
  </div>
);

/* ---------- Conteúdo da tela ---------- */
export const ChatScreen: React.FC<{f: number; extra?: React.ReactNode; vis?: number[]}> = ({f, extra, vis = [1, 1, 1]}) => {
  const collapse = prog(f, T.coverCollapse[0], T.coverCollapse[1], EASE.inOut);
  const coverH = lerp(SCREEN.h, STATUS_H + HEADER_H, collapse);
  const avatar = f < 30 ? 1 : 1; // o símbolo já chega da abertura (continuidade)
  const nameIn = prog(f, 46, 70);

  const typed = Math.floor(tw(f, T.typeStart, T.typeEnd, 0, INPUT_TEXT.length, (t) => t));
  const inputText = f < T.send1 ? INPUT_TEXT.slice(0, typed) : '';
  const sendPress = f >= T.send1 - 4 && f < T.send1 + 4 ? 0.88 : 1;

  const m1 = settle(f, T.send1, 210);
  const typingP =
    prog(f, T.typing2[0], T.typing2[0] + 12) * (1 - prog(f, T.typing2[1], T.typing2[1] + 6, EASE.in));
  const m2 = settle(f, T.msg2, 210);
  const m3 = settle(f, T.msg3, 210);
  const status = f >= T.typing2[0] && f < T.msg2 ? 'digitando…' : 'online';

  return (
    <AbsoluteFill style={{background: COLORS.waBg, overflow: 'hidden', borderRadius: SCREEN.r - 4}}>
      {/* textura sutil do fundo do chat */}
      <AbsoluteFill
        style={{
          backgroundImage:
            'radial-gradient(rgba(0,90,42,0.07) 2px, transparent 2.5px), radial-gradient(rgba(0,90,42,0.05) 1.5px, transparent 2px)',
          backgroundSize: '46px 46px, 46px 46px',
          backgroundPosition: '0 0, 23px 23px',
        }}
      />

      {/* mensagens */}
      <div
        style={{
          position: 'absolute',
          top: STATUS_H + HEADER_H,
          bottom: 116,
          left: 0,
          right: 0,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'flex-end',
          overflow: 'hidden',
        }}
      >
        <div style={{display: 'flex', justifyContent: 'center', margin: 0, paddingTop: 22}}>
          <div
            style={{
              background: '#fff',
              borderRadius: 12,
              padding: '7px 18px',
              fontFamily: FONT_UI,
              fontSize: 17,
              fontWeight: 600,
              color: '#54656F',
              opacity: prog(f, 60, 80),
            }}
          >
            HOJE
          </div>
        </div>
        <div style={{display: 'flex', justifyContent: 'center', margin: '14px 40px auto'}}>
          <div
            style={{
              background: '#FFF3C4',
              borderRadius: 14,
              padding: '12px 18px',
              fontFamily: FONT_UI,
              fontSize: 17,
              lineHeight: 1.35,
              color: '#54656F',
              textAlign: 'center',
              opacity: prog(f, 66, 86),
            }}
          >
            🔒 As mensagens e as ligações são protegidas com a criptografia de ponta a ponta.
          </div>
        </div>
        {m1 > 0.001 && (
          <Bubble side="out" p={m1} h={104} time="10:31" vis={vis[0]} read={prog(f, T.msg2 - 30, T.msg2 - 20)}>
            {INPUT_TEXT}
          </Bubble>
        )}
        {typingP > 0.001 && <TypingDots f={f} p={typingP} />}
        {m2 > 0.001 && (
          <Bubble side="in" p={m2} h={148} time="10:31" vis={vis[1]}>
            Fazemos sim!
            <br />
            Como podemos ajudar?
          </Bubble>
        )}
        {m3 > 0.001 && (
          <Bubble side="out" p={m3} h={148} time="10:32" vis={vis[2]} read={prog(f, T.msg3 + 30, T.msg3 + 36)}>
            Preciso de um repelente
            <br />
            pro bebê e um shampoo.
          </Bubble>
        )}
        {extra}
      </div>

      {/* barra de digitação */}
      <div
        style={{
          position: 'absolute',
          left: 16,
          right: 16,
          bottom: 30,
          height: 72,
          display: 'flex',
          gap: 12,
          alignItems: 'center',
        }}
      >
        <div
          style={{
            flex: 1,
            height: 72,
            borderRadius: 36,
            background: '#fff',
            display: 'flex',
            alignItems: 'center',
            padding: '0 26px',
            fontFamily: FONT_UI,
            fontSize: 29,
            color: inputText ? '#111B21' : '#8696A0',
            boxShadow: '0 1px 1px rgba(11,20,26,0.1)',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
          }}
        >
          {inputText || 'Mensagem'}
          {inputText && f % 40 < 24 && (
            <span style={{width: 3, height: 32, background: COLORS.green, marginLeft: 2, display: 'inline-block'}} />
          )}
        </div>
        <div
          style={{
            width: 72,
            height: 72,
            borderRadius: 36,
            background: COLORS.green,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transform: `scale(${sendPress})`,
          }}
        >
          {inputText ? (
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

      {/* cabeçalho: nasce do verde da abertura que colapsa para o topo */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: coverH,
          background: collapse < 1 ? `linear-gradient(180deg, ${COLORS.waHeader}, ${COLORS.green})` : COLORS.waHeader,
        }}
      >
        {/* status bar */}
        <div
          style={{
            height: STATUS_H,
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'space-between',
            padding: '0 44px 4px',
            fontFamily: FONT_UI,
            fontWeight: 600,
            fontSize: 19,
            color: '#fff',
            opacity: nameIn,
          }}
        >
          <span>10:31</span>
          <span style={{display: 'flex', gap: 6, alignItems: 'flex-end'}}>
            {[8, 12, 16, 20].map((h, i) => (
              <span key={i} style={{width: 5, height: h, background: '#fff', borderRadius: 1.5}} />
            ))}
            <span
              style={{
                width: 34,
                height: 17,
                border: '2px solid #fff',
                borderRadius: 5,
                marginLeft: 8,
                padding: 2,
                boxSizing: 'border-box',
              }}
            >
              <span style={{display: 'block', width: '70%', height: '100%', background: '#fff', borderRadius: 2}} />
            </span>
          </span>
        </div>
        <div
          style={{
            position: 'absolute',
            top: STATUS_H,
            height: HEADER_H,
            left: 0,
            right: 0,
            display: 'flex',
            alignItems: 'center',
            padding: '0 0 0 26px',
          }}
        >
          <svg width="38" height="38" viewBox="0 0 24 24" style={{opacity: nameIn}}>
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
              transform: `scale(${avatar})`,
              boxShadow: '0 4px 10px rgba(0,0,0,0.18)',
            }}
          >
            <Img src={staticFile(ASSETS.symbol)} style={{width: 50, height: 56, objectFit: 'contain'}} />
          </div>
          <div style={{marginLeft: 18, fontFamily: FONT_UI, color: '#fff', overflow: 'hidden'}}>
            <div
              style={{
                fontWeight: 700,
                fontSize: 29,
                transform: `translateY(${(1 - nameIn) * 30}px)`,
                opacity: nameIn,
              }}
            >
              Mult Farma Jacarezinho
            </div>
            <div
              style={{
                fontSize: 20,
                opacity: 0.85 * prog(f, 54, 76),
                transform: `translateY(${(1 - prog(f, 54, 76)) * 20}px)`,
              }}
            >
              {status}
            </div>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};


/* balões que saltam para fora da tela (extrapolam o aparelho) */
const PopOut: React.FC<{f: number; at: number; out: number; side: 'in' | 'out'; x: number; y: number; children: React.ReactNode}> = ({f, at, out, side, x, y, children}) => {
  if (f < at || f > out + 14) return null;
  const p = pop(f, at, {damping: 13, stiffness: 150});
  const o = prog(f, out, out + 14, EASE.inOut); // volta para dentro do aparelho
  const isOut = side === 'out';
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        transform: `translate(${(1 - p) * (isOut ? -160 : 160) + o * (isOut ? -120 : 140)}px, ${(1 - p) * 220 + o * 260}px) scale(${(0.45 + 0.55 * p) * (1 - o * 0.55)}) rotate(${(1 - p) * (isOut ? 8 : -8)}deg)`,
        transformOrigin: isOut ? '100% 100%' : '0% 100%',
        opacity: Math.min(1, p * 1.6) * (1 - prog(f, out + 8, out + 14)),
        maxWidth: 640,
        padding: '26px 34px 22px',
        borderRadius: 36,
        [isOut ? 'borderBottomRightRadius' : 'borderBottomLeftRadius']: 10,
        background: isOut ? COLORS.waOut : '#FFFFFF',
        boxShadow: '0 18px 40px rgba(0,40,15,0.16)',
        fontFamily: FONT_UI,
        fontWeight: 500,
        fontSize: 46,
        lineHeight: 1.22,
        color: '#111B21',
      }}
    >
      {children}
    </div>
  );
};

/* ---------- Cena ---------- */
const HAND = {k: 2.56, left: 333 - 230 * 2.56, top: 1250 - 430 * 2.56};
export const S2Phone: React.FC = () => {
  const f = useCurrentFrame();

  const visible = f >= T.bodyIn - 2;
  const body = prog(f, T.bodyIn, T.bodyIn + 20, EASE.out);

  // coreografia de câmera: plano aberto → close na digitação → médio na resposta → close na mensagem → mergulho
  type K = {f: number; sc: number; tx: number; ty: number; ry: number; rx: number; rz: number};
  const KEYS: K[] = [
    {f: 22, sc: 1, tx: 0, ty: 0, ry: 0, rx: 0, rz: 0},
    {f: 56, sc: 0.86, tx: 30, ty: 170, ry: -24, rx: 10, rz: -4},
    {f: 98, sc: 1.42, tx: -20, ty: -640, ry: -10, rx: 7, rz: -2},
    {f: 112, sc: 1.42, tx: -30, ty: -650, ry: -6, rx: 6, rz: -1},
    {f: 140, sc: 1.16, tx: 20, ty: -170, ry: 16, rx: 4, rz: 2},
    {f: 196, sc: 1.2, tx: 10, ty: -220, ry: 10, rx: 3, rz: 1},
    {f: 232, sc: 1.34, tx: -10, ty: -470, ry: -12, rx: 5, rz: -2},
    {f: 244, sc: 1.36, tx: -10, ty: -480, ry: -12, rx: 5, rz: -2},
    {f: 274, sc: 3.4, tx: 0, ty: 0, ry: 0, rx: 0, rz: 0},
  ];
  const cam = (() => {
    let i = 0;
    while (i < KEYS.length - 2 && f > KEYS[i + 1].f) i++;
    const A = KEYS[i];
    const B = KEYS[i + 1];
    const k = i === 0 ? settle(f, A.f, 70) : prog(f, A.f, B.f, EASE.inOut);
    const L = (x: keyof K) => lerp(A[x], B[x], Math.min(1, k));
    return {sc: L('sc'), tx: L('tx'), ty: L('ty'), ry: L('ry'), rx: L('rx'), rz: L('rz')};
  })();
  const r = settle(f, T.rotIn, 70);
  const exitP = prog(f, T.exit[0], T.exit[1], EASE.inOut);
  const breath = 1 - exitP;
  const rotY = cam.ry + Math.sin(f / 70) * 2 * breath;
  const rotX = cam.rx + Math.cos(f / 85) * 1.2 * breath;
  const rotZ = cam.rz;
  const sc = cam.sc;
  const ty = cam.ty + Math.sin(f / 45) * 5 * breath;
  const tx = cam.tx;

  const lines = [
    {txt: 'Na palma', at: 34, color: COLORS.greenInk},
    {txt: 'da sua mão.', at: 42, color: COLORS.green},
  ];
  const handIn = settle(f, 40, 90);
  const titleExit = prog(f, 80, 94, EASE.in); // sai quando a câmera desce para a digitação
  const greenCover = prog(f, T.exit[0] + 6, T.exit[1] - 4, EASE.inOut);
  const bgIn = f >= 24 ? 1 : 0;

  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <AbsoluteFill
        style={{
          opacity: bgIn,
          background: '#FFFFFF',
        }}
      />
      {/* grande halo verde atrás do aparelho: separa figura e fundo */}
      <div
        style={{
          position: 'absolute',
          left: 540 - 520 + tx,
          top: SCREEN.cy + ty - 520,
          width: 1040,
          height: 1040,
          borderRadius: '50%',
          background: 'transparent',
          opacity: body * (1 - exitP),
        }}
      />

      {/* título */}
      <div style={{position: 'absolute', top: 236, left: 0, right: 0, textAlign: 'center'}}>
        {lines.map((l, i) => {
          const p = prog(f, l.at, l.at + 30, EASE.snap);
          return (
            <div key={i} style={{overflow: 'hidden', height: 132, padding: '0 20px'}}>
              <div
                style={{
                  fontFamily: FONT_DISPLAY,
                  fontWeight: 800,
                                    fontSize: 120,
                  letterSpacing: -4,
                  lineHeight: '132px',
                  color: l.color,
                  transform: `translateY(${(1 - p) * 110 - titleExit * 160}%)`,
                }}
              >
                {l.txt}
              </div>
            </div>
          );
        })}
      </div>

      <PhoneShadow
        x={540 + tx * 1.6}
        y={SCREEN.cy + ty + (PHONE_H / 2) * sc + 50}
        w={PHONE_W * sc}
        spread={0.8 + r * 0.25}
        opacity={visible ? body * (1 - exitP) * (1 - handIn) : 0}
      />

      {visible && (
        <AbsoluteFill style={{perspective: 2400, perspectiveOrigin: '50% 45%'}}>
          <div
            style={{
              position: 'absolute',
              left: SCREEN.cx - PHONE_W / 2,
              top: SCREEN.cy - PHONE_H / 2,
              width: PHONE_W,
              height: PHONE_H,
              transformStyle: 'preserve-3d',
              transform: `translate3d(${tx}px, ${ty}px, 0) scale(${sc})`,
            }}
          >
            <PhoneMockup
              rotX={rotX}
              rotY={rotY}
              rotZ={rotZ}
              build={body}
              behind={
                <div
                  style={{
                    position: 'absolute',
                    left: HAND.left,
                    top: HAND.top + (1 - handIn) * 900,
                    width: 419 * HAND.k,
                    height: 1021 * HAND.k,
                    opacity: handIn * (1 - exitP),
                    filter: 'drop-shadow(-4px 8px 14px rgba(0,30,12,0.12))',
                  }}
                >
                  <Img src={staticFile('flow/mao.png')} style={{width: '100%', height: '100%'}} />
                </div>
              }
              overlay={<div style={{position: 'absolute', inset: 0, background: '#F7F9F7', opacity: greenCover}} />}
            >
              <ChatScreen
                f={f}
                vis={[
                  f < T.send1 + 2 || f > 152 ? 1 : 0,
                  f < T.msg2 + 2 || f > 212 ? 1 : 0,
                  f < T.msg3 + 2 || f > 254 ? 1 : 0,
                ]}
              />
            </PhoneMockup>
          </div>
        </AbsoluteFill>
      )}
      <PopOut f={f} at={T.send1 + 2} out={138} side="out" x={330} y={560}>
        Oi! Vocês fazem entregas?
      </PopOut>
      <PopOut f={f} at={T.msg2 + 2} out={198} side="in" x={60} y={430}>
        Fazemos sim!
        <br />
        Como podemos ajudar?
      </PopOut>
      <PopOut f={f} at={T.msg3 + 2} out={240} side="out" x={250} y={470}>
        Preciso de um repelente pro bebê e um shampoo.
      </PopOut>
    </AbsoluteFill>
  );
};
