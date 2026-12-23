import React from 'react';
import {AbsoluteFill, Easing, Img, staticFile} from 'remotion';
import {C, CUT, W} from '../config';
import {Center, Rise, Slam, Txt, type Cena} from '../kit/base';
import {S3} from './S3-Marca';
import {LuzSirene, luz} from '../kit/sirene';
import {EASE, clamp01, lerp, pop, prog, settle, tw} from '../lib/motion';

const CX = 540;
const CY = 890;
const RC = 396; // raio do aro
const VINTE = W('vinte') - 3;
const HORAS = W('horas') - 3;
const SEMPRE = W('sempre');
/** Do meio-dia à meia-noite: uma volta inteira do ponteiro das horas, que termina no "24". */
const G0 = W('aqui') - 2;
const VOLTA = Easing.bezier(0.42, 0, 0.58, 1);
const voltaDe = (f: number) => prog(f, G0, VINTE - 2, VOLTA);
const faixa = (v: number, a: number, b: number) => clamp01((v - a) / (b - a));
/* ------------------------------------------------------------------ cenário: interior real de farmácia (foto), do dia para a noite */
/** Ponto de fuga do corredor na foto: a câmera avança para ele. */
const FUGA = '540px 992px';
const Farmacia: React.FC<{f: number; h: number; noite: number}> = ({f, h, noite}) => {
  const avanco = 1.03 + 0.1 * prog(f, CUT.s4 - 7, CUT.s5 + 20, VOLTA) + 0.025 * prog(f, VINTE, VINTE + 14);
  const tarde = faixa(h, 14.2, 17) * (1 - faixa(h, 18.2, 20.4));
  const sol = faixa(h, 12, 19);
  const foto = (n: string, opacity: number) => <Img src={staticFile(`real/${n}.jpg`)} style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, opacity}} />;
  return (
    <AbsoluteFill style={{transformOrigin: FUGA, transform: `scale(${avanco})`}}>
      {foto('farmacia-dia', 1)}
      {/* sol da vitrine andando no piso, como num time-lapse */}
      {noite < 1 && (
        <div style={{position: 'absolute', left: 0, top: 1230, width: 1080, height: 760, overflow: 'hidden', opacity: 0.75 * (1 - noite) * (1 - 0.3 * sol), WebkitMaskImage: 'linear-gradient(180deg, transparent 0, #000 34%)', maskImage: 'linear-gradient(180deg, transparent 0, #000 34%)'}}>
          {[0, 1, 2].map((i) => (
            <div key={i} style={{position: 'absolute', top: -40, height: 860, width: 210, left: lerp(760, -520, sol) + i * 262, transform: `skewX(${lerp(-34, 40, sol)}deg)`, background: `linear-gradient(90deg, rgba(255,255,255,0), ${tarde > 0 ? 'rgba(255,214,196,0.75)' : 'rgba(255,255,255,0.75)'} 16%, rgba(255,255,255,0.75) 84%, rgba(255,255,255,0))`}} />
          ))}
        </div>
      )}
      {/* fim de tarde: a luz de fora fica vermelha */}
      {tarde > 0 && (
        <>
          <AbsoluteFill style={{opacity: tarde * 0.5, background: `linear-gradient(180deg, ${C.redDeep} 0%, ${C.red} 38%, rgba(224,7,12,0) 62%)`}} />
          <AbsoluteFill style={{opacity: tarde * 0.92, mixBlendMode: 'multiply', background: 'linear-gradient(180deg, #E8707A 0%, #FF8A78 45%, #FF9C80 75%, #D9604F 100%)'}} />
        </>
      )}
      {noite > 0 && foto('farmacia-noite', noite)}
      {/* as luminárias não apagam nunca */}
      <Img src={staticFile('real/farmacia-luzes.jpg')} style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, mixBlendMode: 'screen'}} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ relógio de parede real, em peças */
/** Relógio na tela: aro com raio RC; o pino do mostrador cai exatamente em (CX, CY). */
const ER = (RC * 2) / 1164;
const PINO = {x: 583, y: 594};
/** Peça do ponteiro (metade da resolução): furo do eixo em px do arquivo e escala na tela. */
const HORA = {n: 'hora', w: 87, h: 441, ex: 38.3, ey: 393.8, k: 0.53};
const MINUTO = {n: 'min', w: 83, h: 535, ex: 36, ey: 489, k: 0.625};

const Ponteiro: React.FC<{p: typeof HORA; ang: number; opacity?: number; sombra?: number}> = ({p, ang, opacity = 1, sombra = 0}) => {
  const base = (q: number): React.CSSProperties => ({position: 'absolute', maxWidth: 'none', width: (p.w + q * 2) * p.k, height: (p.h + q * 2) * p.k, left: CX - (p.ex + q) * p.k, top: CY - (p.ey + q) * p.k, transformOrigin: `${(p.ex + q) * p.k}px ${(p.ey + q) * p.k}px`});
  // A sombra cai sempre para o mesmo lado, não importa o ângulo.
  return sombra > 0 ? (
    <Img src={staticFile(`real/ponteiro-${p.n}-sombra.png`)} style={{...base(24), opacity: sombra * opacity, transform: `translate(7px, 13px) rotate(${ang}deg)`}} />
  ) : (
    <Img src={staticFile(`real/ponteiro-${p.n}-limpo.png`)} style={{...base(0), opacity, transform: `rotate(${ang}deg)`}} />
  );
};

const Relogio: React.FC<{f: number; noite: number}> = ({f, noite}) => {
  const id = React.useId().replace(/:/g, '');
  const v = voltaDe(f);
  const vel = (voltaDe(f) - voltaDe(f - 1)) * 4320;
  const l = luz(f);
  // O relógio escurece com a sala; no "24" apaga de vez para o número ser o herói.
  const apaga = Math.max(noite * 0.5, prog(f, VINTE - 6, VINTE + 2, EASE.in));
  const anel = prog(f, VINTE, VINTE + 44, EASE.soft);
  const ang = -90 + anel * 360;
  const R = RC + 7;
  const ponta = {x: CX + Math.cos((ang * Math.PI) / 180) * R, y: CY + Math.sin((ang * Math.PI) / 180) * R};
  const arco = `M${CX} ${CY - R}A${R} ${R} 0 0 1 ${CX} ${CY + R}`;
  const arco2 = `M${CX} ${CY + R}A${R} ${R} 0 0 1 ${CX} ${CY - R}`;
  const q1 = {pathLength: 1, strokeDasharray: '1 2', strokeDashoffset: 1 - clamp01(anel * 2)};
  const q2 = {pathLength: 1, strokeDasharray: '1 2', strokeDashoffset: 1 - clamp01(anel * 2 - 1)};
  const corpo: React.CSSProperties = {position: 'absolute', left: CX - PINO.x * ER, top: CY - PINO.y * ER, width: 1164 * ER, height: 1186 * ER, maxWidth: 'none'};
  const n = Math.min(32, Math.round(vel / 1.5));
  return (
    <>
      {/* sombra e luz de LED atrás do relógio */}
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
        <defs>
          <radialGradient id={`s${id}`}><stop offset="0.7" stopColor="#120001" stopOpacity="0.62" /><stop offset="0.86" stopColor="#120001" stopOpacity="0.22" /><stop offset="1" stopColor="#120001" stopOpacity="0" /></radialGradient>
          <radialGradient id={`p${id}`}><stop offset="0" stopColor="#fff" /><stop offset="0.3" stopColor="#fff" stopOpacity="0.7" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></radialGradient>
        </defs>
        <circle cx={CX + 14} cy={CY + 44} r={RC + 96} fill={`url(#s${id})`} />
        {anel > 0 && (
          <g fill="none" strokeLinecap="round">
            {[[74, 0.1], [50, 0.16], [32, 0.3]].map(([w, o]) => (
              <React.Fragment key={w}>
                <path d={arco} {...q1} stroke={C.cyan} strokeWidth={w} opacity={o * (0.8 + l.ciano * 0.6)} />
                {anel > 0.5 && <path d={arco2} {...q2} stroke={C.redHi} strokeWidth={w} opacity={o * (1.1 + l.vermelho * 0.7)} />}
              </React.Fragment>
            ))}
            <path d={arco} {...q1} stroke={C.cyanHi} strokeWidth="17" />
            {anel > 0.5 && <path d={arco2} {...q2} stroke="#FF4A40" strokeWidth="17" />}
          </g>
        )}
      </svg>
      <div style={{position: 'absolute', inset: 0, isolation: 'isolate'}}>
        <Img src={staticFile('real/relogio-hd.png')} style={corpo} />
        <Ponteiro p={HORA} ang={v * 360} sombra={0.42} />
        <Ponteiro p={MINUTO} ang={v * 4320} sombra={0.42 / (1 + vel / 14)} />
        <Ponteiro p={HORA} ang={v * 360} />
        {/* rastro de obturador do ponteiro dos minutos */}
        {n > 1 && Array.from({length: n}).map((_, i) => <Ponteiro key={i} p={MINUTO} ang={v * 4320 - (vel * 0.9 * (i + 1)) / n} opacity={Math.min(0.2, 2.2 / n) * (1 - i / n)} />)}
        <Ponteiro p={MINUTO} ang={v * 4320} opacity={1 / (1 + vel / 90)} />
        <Img src={staticFile('real/relogio-hd.png')} style={{...corpo, clipPath: `circle(21px at ${PINO.x * ER}px ${PINO.y * ER}px)`, transformOrigin: `${PINO.x * ER}px ${PINO.y * ER}px`, transform: 'scale(0.86)'}} />
        <div style={{position: 'absolute', left: CX - RC - 1, top: CY - RC - 8, width: RC * 2 + 2, height: RC * 2 + 16, borderRadius: '50%', mixBlendMode: 'multiply', opacity: apaga, background: 'radial-gradient(circle at 50% 34%, #8E2A2C 0%, #571013 55%, #3A080B 100%)'}} />
        {/* o aro pega a cor da luz */}
        {anel > 0 && (
          <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, overflow: 'visible'}} fill="none">
            <path d={`M${CX} ${CY - RC + 9}A${RC - 9} ${RC - 9} 0 0 1 ${CX} ${CY + RC - 9}`} {...q1} stroke="#0E7FA6" strokeWidth="13" opacity={0.85} />
            {anel > 0.5 && <path d={`M${CX} ${CY + RC - 9}A${RC - 9} ${RC - 9} 0 0 1 ${CX} ${CY - RC + 9}`} {...q2} stroke="#B80D10" strokeWidth="13" opacity={0.85} />}
          </svg>
        )}
      </div>
      {anel > 0 && anel < 1 && (
        <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
          <circle cx={ponta.x} cy={ponta.y} r="70" fill={`url(#p${id})`} />
        </svg>
      )}
    </>
  );
};

/* ------------------------------------------------------------------ cena */
export const S4: Cena = ({f}) => {
  const h = 12 + voltaDe(f) * 12;
  const noite = faixa(h, 18.4, 20.6);
  // A sirene acende assim que escurece e não apaga mais.
  const liga = noite * tw(f, VINTE - 30, VINTE - 8, 0, 1, EASE.soft);
  const forca = liga * (0.5 + 0.3 * prog(f, VINTE, VINTE + 6));
  const iris = prog(f, CUT.s4 - 7, CUT.s4 + 10, EASE.inOut);
  const nasce = pop(f, CUT.s4 - 7, {damping: 15, stiffness: 170, mass: 0.9});
  const sobe = prog(f, SEMPRE - 15, SEMPRE + 3, EASE.inOut);
  const tremor = f >= VINTE && f < VINTE + 14 ? Math.sin((f - VINTE) * 2.4) * (14 - (f - VINTE)) * 0.9 : 0;
  const onda = prog(f, VINTE, VINTE + 24);
  const respira = 1 + settle(f, SEMPRE + 4, 14) * 0.025;
  const saiTexto = prog(f, SEMPRE - 17, SEMPRE - 7, EASE.in);
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: C.redMid}}>
      {iris < 1 && <S3 f={f} />}
      <AbsoluteFill style={{clipPath: iris < 1 ? `circle(${lerp(130, 1420, iris)}px at ${CX}px ${CY}px)` : undefined}}>
        <Farmacia f={f} h={h} noite={noite} />
        {liga > 0 && <LuzSirene f={f} on={forca * 0.8} y={-160} feixes={0.7} />}
        {/* a sala recua para as palavras */}
        <AbsoluteFill style={{opacity: noite, background: 'linear-gradient(180deg, rgba(24,1,2,0.2) 0%, rgba(24,1,2,0) 26%, rgba(24,1,2,0) 74%, rgba(24,1,2,0.6) 100%)'}} />
        {sobe > 0 && <AbsoluteFill style={{opacity: sobe, background: 'linear-gradient(180deg, rgba(30,1,3,0) 44%, rgba(30,1,3,0.84) 57%, rgba(30,1,3,0.84) 69%, rgba(30,1,3,0.25) 84%)'}} />}
      </AbsoluteFill>
      {iris < 1 && (
        <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
          <circle cx={CX} cy={CY} r={lerp(130, 1420, iris)} fill="none" stroke="#fff" strokeWidth={26} />
        </svg>
      )}

      {/* emblema: relógio + 24 + HORAS. No "sempre" ele sobe e abre espaço para a frase. */}
      <div style={{position: 'absolute', inset: 0, transformOrigin: `${CX}px ${CY}px`, transform: `translate(${tremor}px, ${lerp(0, -272, sobe)}px) scale(${lerp(1, 0.76, sobe) * respira})`}}>
        <div style={{position: 'absolute', inset: 0, transformOrigin: `${CX}px ${CY}px`, transform: `scale(${lerp(0.25, 1, nasce)}) rotate(${(1 - nasce) * -40}deg)`}}>
          <Relogio f={f} noite={noite} />
        </div>
        {f >= VINTE && onda < 1 && (
          <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
            <circle cx={CX} cy={CY} r={RC + 10 + onda * 420} fill="none" stroke="#fff" strokeWidth={26 * (1 - onda)} opacity={1 - onda} />
          </svg>
        )}
        <Center y={CY - 372}>
          <Slam f={f} at={VINTE} from={1.6}>
            <Txt size={620} color={C.white} extrude={C.redMid} track={-0.05} style={{paddingRight: 30}}>24</Txt>
          </Slam>
        </Center>
        <Center y={CY + 236}>
          <Slam f={f} at={HORAS} from={1.5}>
            <div style={{position: 'relative', padding: '26px 66px 30px 58px'}}>
              <div style={{position: 'absolute', inset: 0, transform: 'skewX(-11deg)', borderRadius: 26, background: `linear-gradient(180deg, ${C.redHi}, ${C.redMid})`, boxShadow: `0 10px 0 ${C.redDeep}, 0 34px 40px rgba(20,0,2,0.55), inset 0 4px 0 rgba(255,255,255,0.35)`}} />
              <Txt size={172} color={C.white} style={{position: 'relative'}}>HORAS</Txt>
            </div>
          </Slam>
        </Center>
      </div>

      {saiTexto < 1 && (
        <Center y={246 - saiTexto * 110} style={{opacity: 1 - saiTexto, textShadow: '0 3px 6px rgba(20,0,4,0.45), 0 6px 26px rgba(20,0,4,0.55)'}}>
          <div style={{display: 'flex', gap: 17}}>
            {(['aqui', 'voce', 'conta', 'com'] as const).map((k, i) => (
              <Rise key={k} f={f} at={W(k) - 4} dur={14}><Txt size={62} color={C.white}>{['AQUI', 'VOCÊ', 'CONTA', 'COM'][i]}</Txt></Rise>
            ))}
          </div>
          <Rise f={f} at={W('atendimento') - 4} dur={14} style={{marginTop: -4}}><Txt size={104} color={C.white}>ATENDIMENTO</Txt></Rise>
        </Center>
      )}
      <Center y={1096}>
        <Slam f={f} at={SEMPRE - 2} from={1.12}><Txt size={100} color={C.cyanHi} extrude={C.night}>SEMPRE PRONTO</Txt></Slam>
        <div style={{height: 22}} />
        <div style={{display: 'flex', gap: 24}}>
          {(['para2', 'atender', 'voce2'] as const).map((k, i) => (
            <Rise key={k} f={f} at={W(k) - 4} dur={14}><Txt size={78} color={C.white}>{['PARA', 'ATENDER', 'VOCÊ!'][i]}</Txt></Rise>
          ))}
        </div>
      </Center>
    </AbsoluteFill>
  );
};
