import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, CUT, W} from '../config';
import {Center, Slam, Txt, type Cena} from '../kit/base';
import {CasaTotal, MotoTotal, Sacola} from '../kit/entrega';
import {Clarao, luz} from '../kit/sirene';
import {EASE, clamp01, lerp, pop, prog, tw} from '../lib/motion';

const CHAO = 1240;
/** Percurso que falta até a casa (px). Velocidade constante e freada suave que termina em PARA. */
const FREIA = W('entregamos') - 6;
const PARA = W('conforto') + 2;
const V = 34;
const falta = (f: number) => {
  const T = PARA - FREIA;
  if (f <= FREIA) return (V * T) / 2 + V * (FREIA - f);
  const u = clamp01((f - FREIA) / T);
  return ((V * T) / 2) * (1 - u) * (1 - u);
};
/** Posição de um elemento repetido que corre para a esquerda. */
const corre = (i: number, passo: number, total: number, d: number) => (((i * passo + d) % total) + total) % total;

const Vizinhanca: React.FC<{d: number; cor: string; alto: number; seed: number; luzes?: boolean}> = ({d, cor, alto, seed, luzes}) => {
  const total = 2700;
  return (
    <>
      {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => {
        const x = corre(i, 300, total, d) - 800;
        const h = alto * (0.72 + 0.4 * Math.abs(Math.sin(i * 2.3 + seed)));
        const w = 250 + 50 * Math.sin(i * 1.7 + seed);
        const arv = (i + seed) % 3 === 1;
        return arv ? (
          <g key={i} fill={cor}>
            <rect x={x + 92} y={CHAO - h * 0.6} width={18} height={h * 0.6} />
            <circle cx={x + 100} cy={CHAO - h * 0.85} r={h * 0.32} />
            <circle cx={x + 50} cy={CHAO - h * 0.62} r={h * 0.24} />
            <circle cx={x + 152} cy={CHAO - h * 0.64} r={h * 0.25} />
          </g>
        ) : (
          <g key={i}>
            <path d={`M${x} ${CHAO}V${CHAO - h * 0.7}L${x + w / 2} ${CHAO - h * 1.1}L${x + w} ${CHAO - h * 0.7}V${CHAO}Z`} fill={cor} />
            {luzes && <rect x={x + w * 0.36} y={CHAO - h * 0.55} width={w * 0.24} height={h * 0.2} rx={5} fill="#FFB7A6" opacity={0.75} />}
          </g>
        );
      })}
    </>
  );
};

export const S5: Cena = ({f}) => {
  const d = falta(f);
  const cam = prog(f, FREIA - 4, FREIA + 30, EASE.inOut);
  const ini = prog(f, CUT.s5 - 6, CUT.s5 + 16, EASE.out);
  const S = lerp(1.62, 1, cam) * (1 + tw(f, PARA, CUT.s6, 0, 0.015, EASE.soft));
  const tx = lerp(250, 0, cam) + (1 - ini) * -620;
  const ty = lerp(200, 0, cam);
  const vel = clamp01(d / 500);
  const freio = prog(f, PARA - 24, PARA - 6, EASE.soft) * (1 - pop(f, PARA - 4, {damping: 10, stiffness: 220}));
  const tampa = prog(f, PARA + 4, PARA + 14) * (1 - prog(f, PARA + 34, PARA + 46, EASE.soft));
  // sacola: sai do baú, faz o arco e pousa na soleira
  const b0 = PARA + 9;
  const b1 = W('sua') - 2;
  const b = prog(f, b0, b1, EASE.soft);
  const bx = lerp(76, 566, b);
  const by = lerp(CHAO - 236, CHAO - 118, b) - Math.sin(b * Math.PI) * 330;
  const quica = f >= b1 ? Math.exp(-(f - b1) / 6) * Math.sin((f - b1) * 0.55) : 0;
  const porta = prog(f, W('casa') - 8, W('casa') + 8, EASE.out);
  const l = luz(f);
  const sai = prog(f, FREIA - 6, FREIA + 3, EASE.in);
  const selo = W('conforto') - 5;
  const sp = pop(f, selo, {damping: 15, stiffness: 240, mass: 0.7});
  // passa por trás do entregador na subida e pela frente na descida
  const sacola = f >= b0 && (
          <div style={{position: 'absolute', left: bx, top: by, transformOrigin: '50% 100%', transform: `rotate(${Math.sin(b * Math.PI) * 14}deg) scale(${lerp(0.5, 1, clamp01(b * 3)) * (1 + quica * 0.1)}, ${lerp(0.5, 1, clamp01(b * 3)) * (1 - quica * 0.16)})`}}>
            {b >= 1 && <div style={{position: 'absolute', left: -14, bottom: -8, width: 130, height: 20, borderRadius: '50%', background: 'rgba(20,0,2,0.45)'}} />}
            <Sacola width={98} style={{position: 'relative'}} />
          </div>
  );
  return (
    <AbsoluteFill style={{background: `linear-gradient(180deg, ${C.night} 0%, #4A0305 24%, #A90608 47%, #F0332E 63%, #FF9C8C 68%)`, overflow: 'hidden'}}>
      {Array.from({length: 22}).map((_, i) => (
        <div key={i} style={{position: 'absolute', left: (i * 397) % 1080, top: 30 + ((i * 173) % 560), width: 3 + (i % 3) * 2, height: 3 + (i % 3) * 2, borderRadius: 9, background: C.white, opacity: 0.25 + 0.3 * Math.abs(Math.sin(f * 0.04 + i))}} />
      ))}
      <Clarao cor="vermelho" x={0} y={700} size={1700} opacity={0.4 * l.vermelho} />
      <Clarao cor="ciano" x={1080} y={700} size={1700} opacity={0.28 * l.ciano} />
      <div style={{position: 'absolute', inset: 0, transformOrigin: `290px ${CHAO + 24}px`, transform: `translate(${tx}px, ${ty}px) scale(${S})`}}>
        <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', overflow: 'visible'}}>
          <defs>
            <linearGradient id="s5rua" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#5A0B10" />
              <stop offset="0.25" stopColor="#35060A" />
              <stop offset="1" stopColor="#160103" />
            </linearGradient>
            <linearGradient id="s5cone" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#E9FBFF" stopOpacity="0.6" />
              <stop offset="1" stopColor="#E9FBFF" stopOpacity="0" />
            </linearGradient>
          </defs>
          <Vizinhanca d={d * 0.25} cor="#B51513" alto={330} seed={2} />
          <Vizinhanca d={d * 0.5 + 140} cor="#780A0D" alto={250} seed={4} luzes />
          <rect x={-900} y={CHAO - 4} width={3000} height={34} fill="#D98079" />
          <rect x={-900} y={CHAO - 4} width={3000} height={8} fill="#FFC9C0" />
          <rect x={-900} y={CHAO + 30} width={3000} height={12} fill="#7A1A1C" />
          <rect x={-900} y={CHAO + 42} width={3000} height={900} fill="url(#s5rua)" />
          {Array.from({length: 9}).map((_, i) => (
            <path key={i} d={`M${corre(i, 320, 2880, d) - 900} ${CHAO + 336}h170l-18 22h-170Z`} fill="#FFDAD4" opacity={0.5} />
          ))}
          {/* postes */}
          {[0, 1].map((i) => {
            const x = corre(i, 1500, 3000, d + 650) - 900;
            return (
              <g key={i}>
                <rect x={x} y={CHAO - 400} width={12} height={400} fill="#3A0508" />
                <path d={`M${x + 6} ${CHAO - 395}q4 -34 54 -34h40`} stroke="#3A0508" strokeWidth={11} fill="none" />
                <rect x={x + 72} y={CHAO - 436} width={62} height={16} rx={8} fill="#DDF9FF" />
              </g>
            );
          })}
        </svg>
        <CasaTotal width={560} aberta={porta} style={{position: 'absolute', left: 508 + d, top: CHAO - 579 + 4}} />
        {/* riscos de velocidade */}
        {vel > 0.05 &&
          [0, 1, 2, 3, 4].map((i) => (
            <div key={i} style={{position: 'absolute', left: corre(i, 330, 1650, d * 1.7) - 420, top: CHAO - 330 + ((i * 137) % 320), width: 190 * vel, height: 7, borderRadius: 9, background: `linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,0.75))`, opacity: vel}} />
          ))}
        <svg width={1080} height={400} viewBox="0 0 1080 400" style={{position: 'absolute', top: CHAO - 200, overflow: 'visible'}}>
          <path d="M452 6L980 150V236H620Z" fill="url(#s5cone)" opacity={0.5 * (1 - 0.6 * prog(f, PARA, PARA + 20))} />
        </svg>
        {b < 0.5 && sacola}
        <MotoTotal f={f} width={500} giro={-d / 0.77} vel={vel} freio={freio} tampa={tampa} style={{position: 'absolute', left: 34, top: CHAO + 24 - 391}} />
        {b >= 0.5 && sacola}
      </div>

      {f < FREIA + 3 && (
        <Center y={330} style={{opacity: 1 - sai, transform: `translateY(${-90 * sai}px)`}}>
          <Slam f={f} at={W('ese') - 5}>
            <Txt size={132} extrude={C.redDeep}>E SE</Txt>
          </Slam>
          <Slam f={f} at={W('preferir') - 4} from={1.25} style={{marginTop: 14}}>
            <Txt size={166} color={C.cyan} extrude="#064A60">PREFERIR,</Txt>
          </Slam>
        </Center>
      )}
      <Center y={240}>
        <Slam f={f} at={W('entregamos') - 3} from={1.25}>
          <Txt size={118} extrude={C.redDeep}>ENTREGAMOS</Txt>
        </Slam>
        <Slam f={f} at={W('no') - 3} from={1.3} style={{marginTop: 18}}>
          <Txt size={104} color={C.cyan} extrude="#064A60">NO CONFORTO</Txt>
        </Slam>
        <Slam f={f} at={W('sua') - 4} from={1.3} style={{marginTop: 14}}>
          <Txt size={104} extrude={C.redDeep}>DA SUA CASA.</Txt>
        </Slam>
      </Center>

      {f >= selo && (
        <Center y={1298}>
          <div style={{transform: `translateY(${(1 - sp) * 130}px) scale(${lerp(0.6, 1, sp)}) rotate(${(1 - sp) * -5}deg)`, opacity: clamp01((f - selo) / 4), width: 900, borderRadius: 38, overflow: 'hidden', background: C.white, boxShadow: `0 10px 0 ${C.redDeep}, 0 30px 50px rgba(0,0,0,0.5)`}}>
            <div style={{height: 112, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(180deg,#fff,#FFECE8)'}}>
              <Txt size={84} color={C.red}>ENTREGA GRÁTIS</Txt>
            </div>
            <div style={{height: 80, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 20, background: `linear-gradient(180deg, ${C.cyanHi}, ${C.cyan})`}}>
              <svg width={50} height={50} viewBox="0 0 50 50">
                <circle cx={25} cy={25} r={21} fill="none" stroke={C.ink} strokeWidth={6} />
                <path d="M25 13V26L34 31" stroke={C.ink} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <Txt size={58} color={C.ink}>DAS 7H ÀS 22H</Txt>
            </div>
          </div>
        </Center>
      )}
    </AbsoluteFill>
  );
};
