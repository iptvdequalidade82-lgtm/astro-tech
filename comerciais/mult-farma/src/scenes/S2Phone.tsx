import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {ASSETS, COLORS, FONT_DISPLAY, FONT_UI} from '../config';
import {EASE, lerp, pop, prog, settle, tw} from '../lib/motion';
import {BEZEL, HEADER_H, SCREEN, SCREEN_BOX, STATUS_H} from '../lib/geom';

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

const Bubble: React.FC<{
  side: 'in' | 'out';
  p: number;
  h: number;
  time: string;
  read?: number;
  children: React.ReactNode;
}> = ({side, p, h, time, read = 0, children}) => {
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
          opacity: Math.min(1, p * 2),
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
const ChatScreen: React.FC<{f: number}> = ({f}) => {
  const collapse = prog(f, T.coverCollapse[0], T.coverCollapse[1], EASE.inOut);
  const coverH = lerp(SCREEN.h, STATUS_H + HEADER_H, collapse);
  const avatar = pop(f, 40, {damping: 12});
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
        <div style={{display: 'flex', justifyContent: 'center', margin: '0 0 auto', paddingTop: 22}}>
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
        {m1 > 0.001 && (
          <Bubble side="out" p={m1} h={104} time="10:31" read={prog(f, T.msg2 - 30, T.msg2 - 20)}>
            {INPUT_TEXT}
          </Bubble>
        )}
        {typingP > 0.001 && <TypingDots f={f} p={typingP} />}
        {m2 > 0.001 && (
          <Bubble side="in" p={m2} h={148} time="10:31">
            Fazemos sim!
            <br />
            Como podemos ajudar?
          </Bubble>
        )}
        {m3 > 0.001 && (
          <Bubble side="out" p={m3} h={148} time="10:32" read={prog(f, T.msg3 + 30, T.msg3 + 36)}>
            Preciso de um repelente
            <br />
            pro bebê e um shampoo.
          </Bubble>
        )}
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

/* ---------- Corpo 3D do celular ---------- */
const PHONE_W = SCREEN.w + BEZEL * 2;
const PHONE_H = SCREEN.h + BEZEL * 2;
const DEPTH = 30;

export const S2Phone: React.FC = () => {
  const f = useCurrentFrame();

  const visible = f >= T.bodyIn - 2;
  const body = prog(f, T.bodyIn, T.bodyIn + 18);

  // rotação de entrada (spring) + deriva lenta + retorno para frente na saída
  const r = settle(f, T.rotIn, 70);
  const exitP = prog(f, T.exit[0], T.exit[1], EASE.inOut);
  const drift = Math.sin(f / 70) * 2.2;
  const rotY = lerp(lerp(0, -22, r) + drift + tw(f, 150, 244, 0, 9, EASE.soft), 0, exitP);
  const rotX = lerp(lerp(0, 9, r) + Math.cos(f / 85) * 1.2, 0, exitP);
  const rotZ = lerp(lerp(0, -3.5, r), 0, exitP);
  const sc = lerp(lerp(1, 0.87, r), 3.3, exitP);
  const ty = lerp(lerp(0, 150, r) + Math.sin(f / 45) * 6, 0, exitP);
  const tx = lerp(lerp(0, 36, r), 0, exitP);

  // título cinético
  const lines = [
    {txt: 'NA PALMA', at: 58, color: COLORS.greenInk},
    {txt: 'DA SUA MÃO.', at: 68, color: COLORS.green},
  ];
  const titleExit = prog(f, T.exit[0] - 6, T.exit[0] + 16, EASE.in);

  const greenCover = prog(f, T.exit[0] + 6, T.exit[1] - 4, EASE.inOut);
  const bgIn = f >= 24 ? 1 : 0;

  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <AbsoluteFill
        style={{
          opacity: bgIn,
          background: 'radial-gradient(ellipse 75% 55% at 50% 58%, #FFFFFF 0%, #EEF3EE 55%, #DDE7DF 100%)',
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
                  fontWeight: 900,
                  fontStyle: 'italic',
                  fontSize: 120,
                  letterSpacing: -4,
                  lineHeight: '132px',
                  color: l.color,
                  transform: `translateY(${(1 - p) * 110 - titleExit * 160}%) skewX(${(1 - p) * -10}deg)`,
                }}
              >
                {l.txt}
              </div>
            </div>
          );
        })}
      </div>

      {/* sombra de contato */}
      <div
        style={{
          position: 'absolute',
          left: 540 - 300 + tx * 1.4,
          top: SCREEN.cy + ty + PHONE_H * 0.4 * sc + 40,
          width: 600,
          height: 90,
          borderRadius: '50%',
          background: 'radial-gradient(ellipse at center, rgba(10,46,26,0.38), rgba(10,46,26,0) 70%)',
          filter: 'blur(14px)',
          opacity: visible ? body * (1 - exitP) : 0,
          transform: `scaleX(${0.75 + r * 0.35})`,
        }}
      />

      {/* celular */}
      {visible && (
        <AbsoluteFill style={{perspective: 2600, perspectiveOrigin: '50% 45%'}}>
          <div
            style={{
              position: 'absolute',
              left: SCREEN.cx - PHONE_W / 2,
              top: SCREEN.cy - PHONE_H / 2,
              width: PHONE_W,
              height: PHONE_H,
              transformStyle: 'preserve-3d',
              transform: `translate3d(${tx}px, ${ty}px, 0) scale(${sc}) rotateX(${rotX}deg) rotateY(${rotY}deg) rotateZ(${rotZ}deg)`,
            }}
          >
            {/* espessura: camadas empilhadas em Z */}
            {Array.from({length: 14}, (_, i) => {
              const z = -(i + 1) * (DEPTH / 14);
              const shade = 30 + Math.round((i / 14) * 18);
              return (
                <div
                  key={i}
                  style={{
                    position: 'absolute',
                    inset: 0,
                    borderRadius: SCREEN.r + BEZEL,
                    background: `rgb(${shade - 6},${shade},${shade - 4})`,
                    transform: `translateZ(${z}px)`,
                    opacity: body,
                  }}
                />
              );
            })}
            {/* aro metálico */}
            <div
              style={{
                position: 'absolute',
                inset: -3,
                borderRadius: SCREEN.r + BEZEL + 3,
                background: `linear-gradient(${120 + rotY * 3}deg, #6E7A73, #1C2420 35%, #9AA59F 52%, #1C2420 70%, #4E5953)`,
                transform: 'translateZ(-1px)',
                opacity: body,
              }}
            />
            {/* moldura frontal */}
            <div
              style={{
                position: 'absolute',
                inset: lerp(BEZEL, 0, body),
                borderRadius: SCREEN.r + BEZEL * body,
                background: '#0A0D0B',
              }}
            />
            {/* tela */}
            <div
              style={{
                position: 'absolute',
                left: BEZEL,
                top: BEZEL,
                width: SCREEN.w,
                height: SCREEN.h,
                borderRadius: SCREEN.r,
                overflow: 'hidden',
                transform: 'translateZ(0.5px)',
              }}
            >
              <ChatScreen f={f} />
              {/* ilha da câmera */}
              <div
                style={{
                  position: 'absolute',
                  top: 14,
                  left: SCREEN.w / 2 - 70,
                  width: 140,
                  height: 36,
                  borderRadius: 18,
                  background: '#050706',
                  opacity: body,
                }}
              />
              {/* reflexo do vidro, acompanha a rotação */}
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  background: `linear-gradient(${115 + rotY}deg, rgba(255,255,255,0) ${30 + rotY * 1.5}%, rgba(255,255,255,0.16) ${40 + rotY * 1.5}%, rgba(255,255,255,0) ${52 + rotY * 1.5}%)`,
                  opacity: body,
                  pointerEvents: 'none',
                }}
              />
              {/* verde que toma a tela no push para a cena de produtos */}
              <div style={{position: 'absolute', inset: 0, background: COLORS.green, opacity: greenCover}} />
            </div>
            {/* botões laterais */}
            {[
              {top: 300, h: 150},
              {top: 480, h: 90},
            ].map((b, i) => (
              <div
                key={i}
                style={{
                  position: 'absolute',
                  right: -6,
                  top: b.top,
                  width: 8,
                  height: b.h,
                  borderRadius: 4,
                  background: 'linear-gradient(90deg,#3a443f,#7b8780)',
                  transform: `translateZ(${-DEPTH / 2}px)`,
                  opacity: body,
                }}
              />
            ))}
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
