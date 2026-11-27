import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {ASSETS, COLORS, FONT_DISPLAY} from '../config';
import {EASE, lerp, pop, prog, settle, tw} from '../lib/motion';
import {PHONE_H, PHONE_W, PhoneMockup} from '../components/PhoneMockup';
import {Bubble, ChatScreen} from './S2Phone';

/**
 * CENA 05 — "Seu cuidado, onde você estiver."
 * Fecha a história no mesmo lugar onde ela começou: a conversa.
 * 1) a cabeça verde do pino (vista de cima) se expande e vira o fundo;
 * 1b) a sacola da entrega cai no centro, assenta com mola e voa para dentro do chat;
 * 2) o celular atravessa o espaço girando (mostra a traseira) e pousa em 3/4;
 * 3) a Mult Farma confirma a entrega no chat;
 * 4) a frase se monta em camadas de profundidade — atrás e na frente do aparelho —
 *    com a câmera orbitando (parallax real entre as camadas);
 * 5) dolly-in: a câmera atravessa a tipografia e mergulha no verde da assinatura.
 */
const PIN_D = 600;
const BG = `radial-gradient(ellipse 90% 60% at 50% 42%, #0FA14E 0%, ${COLORS.green} 45%, ${COLORS.greenDeep} 100%)`;
const BG_END = `radial-gradient(ellipse 90% 60% at 50% 38%, #14A856 0%, ${COLORS.green} 46%, ${COLORS.greenDeep} 100%)`;

const T = {
  expand: [0, 24] as const,
  phoneIn: 50,
  bagDrop: 12,
  bagAway: [38, 54] as const,
  msg: 78,
  l1: 84,
  l2: 98,
  l3: 108,
  dolly: [146, 184] as const,
};

const Line: React.FC<{
  f: number;
  at: number;
  txt: React.ReactNode;
  y: number;
  z: number;
  size: number;
  color: string;
  fromZ: number;
  stroke?: boolean;
}> = ({f, at, txt, y, z, size, color, fromZ, stroke}) => {
  const p = settle(f, at, 120);
  const mask = prog(f, at, at + 26, EASE.snap);
  if (f < at - 1) return null;
  return (
    <div
      style={{
        position: 'absolute',
        top: y,
        left: -200,
        width: 1480,
        textAlign: 'center',
        transform: `translateZ(${lerp(fromZ, z, p)}px)`,
        opacity: Math.min(1, mask * 1.6),
      }}
    >
      <div style={{overflow: 'hidden', display: 'inline-block', padding: '0 30px'}}>
        <div
          style={{
            fontFamily: FONT_DISPLAY,
            fontWeight: 800,
                        fontSize: size,
            letterSpacing: -size * 0.035,
            lineHeight: 1.05,
            whiteSpace: 'nowrap',
            color: stroke ? 'transparent' : color,
            WebkitTextStroke: stroke ? `3px ${color}` : undefined,
            textShadow: stroke ? undefined : '0 6px 18px rgba(0,40,18,0.18)',
            transform: `translateY(${(1 - mask) * 100}%)`,
          }}
        >
          {txt}
        </div>
      </div>
    </div>
  );
};

export const S5Confirm: React.FC = () => {
  const f = useCurrentFrame();

  // 1) pino → fundo
  const ex = prog(f, T.expand[0], T.expand[1], EASE.inOut);
  const pinR = lerp(PIN_D / 2, 1500, ex);
  const dot = 1 - prog(f, 2, 16, EASE.in);

  // 2) celular voando
  const fly = settle(f, T.phoneIn, 62);
  const spin = settle(f, T.phoneIn, 48);
  const rotY = lerp(205, -20, spin) + Math.sin(f / 50) * 2;
  const rotX = lerp(-18, 8, fly);
  const rotZ = lerp(28, -5, fly);
  const sc = lerp(0.18, 0.52, fly);
  const py = lerp(420, -70, fly);

  // 4) órbita de câmera + 5) dolly
  const orbit = tw(f, 40, 190, 9, -9, EASE.soft);
  const dolly = tw(f, T.dolly[0], T.dolly[1], 0, 1450, EASE.in);
  const toGreen = prog(f, 162, 180, EASE.inOut);

  const msgP = settle(f, T.msg, 200);

  // sacola: cai, assenta (squash) e voa encolhendo até o balão do chat
  const bagFall = settle(f, T.bagDrop, 160);
  const bagSq = pop(f, T.bagDrop + 9, {damping: 9, stiffness: 220});
  const away = prog(f, T.bagAway[0], T.bagAway[1], EASE.inOut);
  const bagX = lerp(540, 470, away);
  const bagY = lerp(lerp(-500, 1000, bagFall), 1130, away);
  const bagS = lerp(1, 0.08, away);
  const bagOp = f < T.bagDrop ? 0 : 1 - prog(f, T.bagAway[1] - 6, T.bagAway[1]);
  const squash = f > T.bagDrop + 9 ? 1 + (1 - bagSq) * 0.12 : 1;

  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      {/* fundo verde nasce do pino */}
      <AbsoluteFill style={{background: BG, clipPath: `circle(${pinR}px at 540px 960px)`}} />
      {/* miolo branco do pino some */}
      <div
        style={{
          position: 'absolute',
          left: 540 - 120 * dot,
          top: 960 - 120 * dot,
          width: 240 * dot,
          height: 240 * dot,
          borderRadius: '50%',
          background: '#fff',
        }}
      />
      {/* luz de fundo que gira lentamente */}
      <AbsoluteFill
        style={{
          background:
            'conic-gradient(from 210deg at 50% 45%, rgba(255,255,255,0) 0deg, rgba(255,255,255,0.09) 22deg, rgba(255,255,255,0) 46deg, rgba(255,255,255,0) 170deg, rgba(255,255,255,0.07) 196deg, rgba(255,255,255,0) 222deg)',
          transform: `rotate(${f * 0.12}deg) scale(1.7)`,
          opacity: ex,
        }}
      />

      {/* sacola da entrega */}
      {bagOp > 0 && (
        <>
          <div
            style={{
              position: 'absolute',
              left: 540 - 170,
              top: 1238,
              width: 340,
              height: 60,
              borderRadius: '50%',
              background: 'radial-gradient(ellipse at center, rgba(0,30,12,0.35), rgba(0,30,12,0) 70%)',
              filter: 'blur(8px)',
              opacity: bagFall * (1 - away),
              transform: `scaleX(${0.5 + 0.5 * bagFall})`,
            }}
          />
          <div
            style={{
              position: 'absolute',
              left: bagX - 145,
              top: bagY - 275,
              width: 290,
              height: 535,
              transformOrigin: '50% 100%',
              transform: `scale(${bagS * (2 - squash)}, ${bagS * squash}) rotate(${lerp(-8, 0, bagFall) + away * 20}deg)`,
              opacity: bagOp,
            }}
          >
            <Img src={staticFile('flow/sacola.png')} style={{width: '100%', height: '100%'}} />
            {/* sacola personalizada: símbolo + marca impressos na face frontal */}
            <div style={{position: 'absolute', left: '7%', width: '58%', top: '44%', display: 'flex', flexDirection: 'column', alignItems: 'center', mixBlendMode: 'multiply'}}>
              <Img src={staticFile(ASSETS.symbol)} style={{width: 74, height: 84, objectFit: 'contain'}} />
              <Img src={staticFile(ASSETS.logo)} style={{width: '100%', height: 48, objectFit: 'contain', marginTop: 8}} />
            </div>
          </div>
        </>
      )}

      {/* três planos com a mesma câmera: trás, aparelho, frente (ordem garantida) */}
      <AbsoluteFill style={{perspective: 1600, perspectiveOrigin: '50% 48%'}}>
        <div
          style={{
            position: 'absolute',
            inset: 0,
            transformStyle: 'preserve-3d',
            transform: `translateZ(${dolly}px) rotateY(${orbit}deg) rotateX(2deg)`,
          }}
        >
          {/* atrás do aparelho */}
          <Line f={f} at={T.l1} txt="SEU CUIDADO," y={300} z={-160} fromZ={-900} size={128} color="#FFFFFF" />

        </div>
      </AbsoluteFill>

      <AbsoluteFill style={{perspective: 1600, perspectiveOrigin: '50% 48%'}}>
        <div
          style={{
            position: 'absolute',
            inset: 0,
            transformStyle: 'preserve-3d',
            transform: `translateZ(${dolly}px) rotateY(${orbit}deg) rotateX(2deg)`,
          }}
        >
          {/* celular */}
          <div
            style={{
              position: 'absolute',
              left: 540 - PHONE_W / 2,
              top: 990 - PHONE_H / 2,
              width: PHONE_W,
              height: PHONE_H,
              transformStyle: 'preserve-3d',
              transform: `translate3d(0, ${py}px, 0) scale(${sc})`,
              opacity: f < T.phoneIn ? 0 : 1,
            }}
          >
            <PhoneMockup rotX={rotX} rotY={rotY} rotZ={rotZ}>
              <ChatScreen
                f={400}
                extra={
                  msgP > 0.001 ? (
                    <Bubble side="in" p={msgP} h={148} time="">
                      Pedido entregue!
                      <br />
                      Conte sempre com a gente.
                    </Bubble>
                  ) : null
                }
              />
            </PhoneMockup>
          </div>

        </div>
      </AbsoluteFill>

      <AbsoluteFill style={{perspective: 1600, perspectiveOrigin: '50% 48%'}}>
        <div
          style={{
            position: 'absolute',
            inset: 0,
            transformStyle: 'preserve-3d',
            transform: `translateZ(${dolly}px) rotateY(${orbit}deg) rotateX(2deg)`,
          }}
        >
          {/* na frente do aparelho */}
          <Line f={f} at={T.l2} txt="ONDE VOCÊ" y={1262} z={120} fromZ={900} size={120} color="#FFFFFF" />
          <Line
            f={f}
            at={T.l3}
            txt={
              <>
                ESTIVER<span style={{color: COLORS.red}}>.</span>
              </>
            }
            y={1380}
            z={140}
            fromZ={1000}
            size={120}
            color="#FFFFFF"
          />
        </div>
      </AbsoluteFill>

      {/* mergulho no verde da assinatura */}
      <AbsoluteFill style={{opacity: toGreen, background: BG_END}}>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
