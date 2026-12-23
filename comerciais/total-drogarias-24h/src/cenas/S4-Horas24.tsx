import React from 'react';
import {AbsoluteFill, Easing, Img, staticFile} from 'remotion';
import {C, CUT, HEAVY, W} from '../config';
import {Center, Rise, Slam, Txt, type Cena} from '../kit/base';
import {FundoNoite} from '../kit/fundos';
import {S3} from './S3-Marca';
import {Clarao, LuzSirene, luz} from '../kit/sirene';
import {EASE, clamp01, lerp, pop, prog, settle, tw} from '../lib/motion';

const CX = 540;
const CY = 890;
const RC = 396; // aro
const RF = 346; // mostrador
const VINTE = W('vinte') - 3;
const HORAS = W('horas') - 3;
const SEMPRE = W('sempre');
/** Do meio-dia à meia-noite: uma volta inteira do ponteiro das horas, que termina no "24". */
const G0 = W('aqui') - 2;
const VOLTA = Easing.bezier(0.42, 0, 0.58, 1);
const voltaDe = (f: number) => prog(f, G0, VINTE - 2, VOLTA);
const faixa = (v: number, a: number, b: number) => clamp01((v - a) / (b - a));
const rnd = (i: number, n: number) => Math.abs((Math.sin((i + 1) * 91.7 + n * 47.3) * 43758.5453) % 1);

/* ------------------------------------------------------------------ céu */
const Nuvem: React.FC<{x: number; y: number; w: number; cor: string; opacity: number}> = ({x, y, w, cor, opacity}) => (
  <svg width={w} height={w * 0.42} viewBox="0 0 240 100" style={{position: 'absolute', left: x, top: y, opacity, overflow: 'visible'}}>
    <path d="M34 96a30 30 0 0 1-2-60 44 44 0 0 1 80-16 34 34 0 0 1 58 14 31 31 0 0 1 38 62Z" fill={cor} />
  </svg>
);

const Ceu: React.FC<{f: number; h: number; noite: number}> = ({f, h, noite}) => {
  const tarde = faixa(h, 14.6, 16.2);
  const pSol = faixa(h, 12, 19.2);
  const sol = {x: lerp(858, 965, pSol), y: lerp(500, 1560, Math.pow(pSol, 1.25))};
  const lua = pop(f, VINTE - 26, {damping: 18, stiffness: 90, mass: 1});
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: `linear-gradient(180deg, ${C.capsulaDeep} 0%, ${C.capsula} 34%, ${C.cyan} 64%, #D9F9FF 88%)`}} />
      <AbsoluteFill style={{opacity: tarde, background: `linear-gradient(180deg, ${C.redDeep} 0%, ${C.red} 38%, #FF6A5C 64%, #FFE2DA 90%)`}} />
      {noite < 1 && (
        <>
          <Clarao cor="branco" x={sol.x} y={sol.y} size={900} opacity={0.85 * (1 - noite)} />
          <div style={{position: 'absolute', left: sol.x - 74, top: sol.y - 74, width: 148, height: 148, borderRadius: '50%', background: 'radial-gradient(circle at 40% 35%, #FFFFFF 40%, #FFEDE8 100%)', opacity: 1 - noite}} />
          {[[-60, 560, 300, 7], [820, 700, 260, 5], [420, 1330, 360, 4], [-420, 1180, 300, 8]].map(([x, y, w, v], i) => (
            <Nuvem key={i} x={x + (f - CUT.s4) * v} y={y} w={w} cor={tarde > 0.5 ? '#FFD3CB' : '#FFFFFF'} opacity={0.85 * (1 - noite)} />
          ))}
        </>
      )}
      {noite > 0 && (
        <AbsoluteFill style={{opacity: noite}}>
          <FundoNoite f={f} />
          {Array.from({length: 46}).map((_, i) => {
            const s = 3 + rnd(i, 3) * 5;
            return <div key={i} style={{position: 'absolute', left: rnd(i, 1) * 1080, top: 50 + rnd(i, 2) * 960, width: s, height: s, borderRadius: '50%', background: C.paper, opacity: 0.35 + 0.5 * Math.abs(Math.sin(f / 26 + i * 1.7))}} />;
          })}
        </AbsoluteFill>
      )}
      {f > VINTE - 26 && (
        <svg width={112} height={112} viewBox="0 0 100 100" style={{position: 'absolute', left: 70, top: lerp(760, 478, lua), opacity: noite}}>
          <path d="M62 8A44 44 0 1 0 94 66 36 36 0 0 1 62 8Z" fill={C.paper} />
          <path d="M50 14A38 38 0 0 0 20 70" stroke="#E9C9C4" strokeWidth="5" strokeLinecap="round" fill="none" opacity="0.7" />
        </svg>
      )}
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ rua */
const CHAO = 1770;
/** Casas: acendem no fim da tarde e apagam uma a uma; só a farmácia continua acesa. */
const CASAS: [number, number, number][] = [
  [-40, 150, 170], [96, 120, 238], [846, 126, 214], [962, 160, 166],
];
const Rua: React.FC<{f: number; h: number; noite: number}> = ({f, h, noite}) => {
  const tarde = faixa(h, 14.6, 16.2);
  const l = luz(f);
  const acende = faixa(h, 16.4, 18.4);
  const corCasa = (dia: string, tar: string) => (
    <>
      <span style={{background: dia, opacity: 1}} />
      <span style={{background: tar, opacity: tarde}} />
      <span style={{background: '#150102', opacity: noite}} />
    </>
  );
  const sobe = prog(f, CUT.s4 - 2, CUT.s4 + 20, EASE.snap);
  return (
    <div style={{position: 'absolute', inset: 0, transform: `translateY(${(1 - sobe) * 420}px)`}}>
      <style>{'.casa24 > span{position:absolute;inset:0}'}</style>
      {CASAS.map(([x, w, alt], i) => {
        const apaga = 1 - prog(f, HORAS - 14 + i * 9, HORAS - 8 + i * 9, EASE.soft);
        return (
          <div key={i} style={{position: 'absolute', left: x, top: CHAO - alt, width: w, height: alt + 4}}>
            <div className="casa24" style={{position: 'absolute', left: -14, right: -14, top: -62, bottom: 0, clipPath: `polygon(0 62px, 50% 0, 100% 62px, calc(100% - 14px) 62px, calc(100% - 14px) 100%, 14px 100%, 14px 62px)`}}>{corCasa('#0F5A88', '#6E0507')}</div>
            {[0, 1].map((k) => (
              <div key={k} style={{position: 'absolute', left: w / 2 - 38 + k * 44, top: 34, width: 32, height: 42, borderRadius: 4, background: '#FFE9E4', opacity: 0.16 + 0.8 * acende * apaga}} />
            ))}
          </div>
        );
      })}
      {/* chão */}
      <div className="casa24" style={{position: 'absolute', left: 0, right: 0, top: CHAO, bottom: 0}}>{corCasa('#0B4468', '#4A0304')}</div>
      {/* farmácia */}
      <div style={{position: 'absolute', left: 226, top: CHAO - 258, width: 628, height: 258}}>
        <div style={{position: 'absolute', left: 14, right: 14, top: 104, bottom: 0, background: 'linear-gradient(180deg, #FFFFFF, #E4DEE2)'}} />
        <div style={{position: 'absolute', left: 14, right: 14, top: 104, bottom: 0, background: '#4A0A10', opacity: 0.45 * noite}} />
        {[[38, 190], [400, 190]].map(([x, w]) => (
          <div key={x} style={{position: 'absolute', left: x, top: 128, width: w, height: 98, borderRadius: 6, background: 'linear-gradient(180deg, #FFFFFF 0%, #D6F8FF 100%)', boxShadow: `0 0 0 6px ${C.redMid}, 0 0 ${60 * noite}px ${18 * noite}px rgba(190,245,255,0.55)`, overflow: 'hidden'}}>
            {[34, 68].map((y) => (
              <React.Fragment key={y}>
                {Array.from({length: 7}).map((_, i) => (
                  <div key={i} style={{position: 'absolute', left: 10 + i * 25, bottom: 98 - y, width: 17, height: 14 + rnd(i + y, 4) * 10, borderRadius: 3, background: [C.red, C.capsula, C.cyan][(i + y) % 3]}} />
                ))}
                <div style={{position: 'absolute', left: 0, right: 0, top: y, height: 4, background: '#9FB9C6'}} />
              </React.Fragment>
            ))}
          </div>
        ))}
        <div style={{position: 'absolute', left: 258, top: 122, width: 112, height: 136, borderRadius: '6px 6px 0 0', background: 'linear-gradient(180deg, #FFFFFF 0%, #BFF3FF 100%)', boxShadow: `0 0 0 6px ${C.redMid}, 0 0 ${60 * noite}px ${20 * noite}px rgba(190,245,255,0.55)`}}>
          <div style={{position: 'absolute', left: 54, top: 0, bottom: 0, width: 4, background: C.redMid}} />
        </div>
        <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 104, borderRadius: 12, background: `linear-gradient(180deg, ${C.redHi}, ${C.redMid})`, boxShadow: '0 10px 18px rgba(20,0,2,0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
          <Img src={staticFile('img/wordmark.svg')} style={{width: 520}} />
        </div>
      </div>
      {/* luz da porta no chão */}
      <div style={{position: 'absolute', left: 190, top: CHAO, width: 700, height: 150, clipPath: 'polygon(14% 0, 86% 0, 100% 100%, 0 100%)', background: 'linear-gradient(180deg, rgba(200,247,255,0.7), rgba(200,247,255,0))', opacity: 0.25 + 0.6 * noite}} />
      <Clarao cor="vermelho" x={300} y={CHAO - 250} size={760} opacity={noite * l.vermelho * 0.9} />
      <Clarao cor="ciano" x={780} y={CHAO - 250} size={760} opacity={noite * l.ciano * 0.8} />
    </div>
  );
};

/* ------------------------------------------------------------------ relógio */
const ponteiro = (len: number, w: number, cauda: number) => `M${-w / 2} ${cauda}L${-w * 0.36} ${-len + w}Q0 ${-len - w * 0.4} ${w * 0.36} ${-len + w}L${w / 2} ${cauda}Q0 ${cauda + w * 0.7} ${-w / 2} ${cauda}Z`;

const Relogio: React.FC<{f: number; noite: number}> = ({f, noite}) => {
  const id = React.useId().replace(/:/g, '');
  const v = voltaDe(f);
  const vel = (voltaDe(f) - voltaDe(f - 1)) * 4320;
  const some = tw(f, VINTE - 5, VINTE + 2, 1, 0, EASE.in);
  const l = luz(f);
  // Depois do "24" a luz dá a volta no aro, metade vermelha e metade ciano, e fica acesa.
  const anel = prog(f, VINTE, VINTE + 44, EASE.soft);
  const ang = -90 + anel * 360;
  const ponta = {x: CX + Math.cos((ang * Math.PI) / 180) * (RC - 22), y: CY + Math.sin((ang * Math.PI) / 180) * (RC - 22)};
  const arco = (r: number) => `M${CX} ${CY - r}A${r} ${r} 0 0 1 ${CX} ${CY + r}`;
  const arco2 = (r: number) => `M${CX} ${CY + r}A${r} ${r} 0 0 1 ${CX} ${CY - r}`;
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
      <defs>
        <linearGradient id={`c${id}`} x1="0" y1="0" x2="0.4" y2="1"><stop offset="0" stopColor="#FF5A54" /><stop offset="0.35" stopColor={C.red} /><stop offset="1" stopColor={C.redDeep} /></linearGradient>
        <radialGradient id={`f${id}`} cx="0.5" cy="0.4" r="0.62"><stop offset="0" stopColor="#FFFFFF" /><stop offset="0.75" stopColor="#F6F3F5" /><stop offset="1" stopColor="#D8D0D6" /></radialGradient>
        <radialGradient id={`n${id}`} cx="0.5" cy="0.35" r="0.7"><stop offset="0" stopColor="#6A0709" /><stop offset="0.6" stopColor="#3A0405" /><stop offset="1" stopColor="#1C0102" /></radialGradient>
        <radialGradient id={`s${id}`}><stop offset="0.72" stopColor="#1A0102" stopOpacity="0.5" /><stop offset="1" stopColor="#1A0102" stopOpacity="0" /></radialGradient>
        <radialGradient id={`p${id}`}><stop offset="0" stopColor="#fff" /><stop offset="0.3" stopColor="#fff" stopOpacity="0.7" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></radialGradient>
      </defs>
      <circle cx={CX} cy={CY + 34} r={RC + 44} fill={`url(#s${id})`} />
      <circle cx={CX} cy={CY} r={RC} fill={`url(#c${id})`} />
      <circle cx={CX} cy={CY} r={RC - 7} fill="none" stroke="#fff" strokeOpacity="0.35" strokeWidth="4" />
      {/* canaleta do aro */}
      <circle cx={CX} cy={CY} r={RC - 22} fill="none" stroke="#4A0203" strokeOpacity="0.75" strokeWidth="16" />
      <circle cx={CX} cy={CY} r={RF + 6} fill="#5E0204" />
      <circle cx={CX} cy={CY} r={RF} fill={`url(#f${id})`} />
      <circle cx={CX} cy={CY} r={RF} fill={`url(#n${id})`} opacity={noite} />
      {Array.from({length: 60}).map((_, i) => {
        const a = (i * 6 * Math.PI) / 180;
        const g = i % 5 === 0;
        const r0 = RF - (g ? 46 : 26);
        const r1 = RF - 16;
        const q = {x1: CX + Math.sin(a) * r0, y1: CY - Math.cos(a) * r0, x2: CX + Math.sin(a) * r1, y2: CY - Math.cos(a) * r1, strokeWidth: g ? 10 : 3.5, strokeLinecap: 'round' as const};
        return (
          <React.Fragment key={i}>
            <line {...q} stroke={g ? C.ink : '#A79CA2'} opacity={1 - noite} />
            <line {...q} stroke={g ? C.paper : '#C98F8C'} opacity={noite} />
          </React.Fragment>
        );
      })}
      {[12, 3, 6, 9].map((n) => {
        const a = (n * 30 * Math.PI) / 180;
        const r = RF - 96;
        return <text key={n} x={CX + Math.sin(a) * r} y={CY - Math.cos(a) * r + 27} textAnchor="middle" fontFamily={HEAVY} fontWeight={900} fontSize={76} letterSpacing="-3" fill={noite > 0.5 ? C.paper : C.ink} opacity={some}>{n}</text>;
      })}
      {some > 0 && (
        <g opacity={clamp01(some * 1.6)}>
          {/* rastro do ponteiro dos minutos */}
          {vel > 4 && Array.from({length: 16}).map((_, i) => (
            <path key={i} d={ponteiro(278, 20, 0)} fill={C.red} opacity={0.2 * (1 - i / 16)} transform={`translate(${CX} ${CY}) rotate(${v * 4320 - (vel * 1.1 * (i + 1)) / 16})`} />
          ))}
          {([[196, 34, 46, v * 360, noite > 0.5 ? C.white : C.ink], [280, 20, 58, v * 4320, C.red]] as const).map(([len, w, cauda, rot, cor], i) => (
            <g key={i}>
              <path d={ponteiro(len * some, w, cauda * some)} fill="#1A0102" opacity="0.25" transform={`translate(${CX + 5} ${CY + 11}) rotate(${rot})`} />
              <path d={ponteiro(len * some, w, cauda * some)} fill={cor} transform={`translate(${CX} ${CY}) rotate(${rot})`} />
            </g>
          ))}
          <circle cx={CX} cy={CY} r={26 * some} fill={C.redMid} />
          <circle cx={CX} cy={CY} r={9 * some} fill="#fff" />
        </g>
      )}
      {anel > 0 && (
        <g fill="none" strokeLinecap="round">
          <path d={arco(RC - 22)} pathLength={1} strokeDasharray="1 2" strokeDashoffset={1 - clamp01(anel * 2)} stroke={C.cyan} strokeWidth="34" opacity={0.2 + l.ciano * 0.2} />
          <path d={arco(RC - 22)} pathLength={1} strokeDasharray="1 2" strokeDashoffset={1 - clamp01(anel * 2)} stroke={C.cyanHi} strokeWidth="13" />
          {anel > 0.5 && (
            <>
              <path d={arco2(RC - 22)} pathLength={1} strokeDasharray="1 2" strokeDashoffset={1 - clamp01(anel * 2 - 1)} stroke="#FF6A5C" strokeWidth="34" opacity={0.25 + l.vermelho * 0.25} />
              <path d={arco2(RC - 22)} pathLength={1} strokeDasharray="1 2" strokeDashoffset={1 - clamp01(anel * 2 - 1)} stroke="#FFFFFF" strokeWidth="13" />
            </>
          )}
          {anel < 1 && <circle cx={ponta.x} cy={ponta.y} r="70" fill={`url(#p${id})`} />}
        </g>
      )}
      {/* vidro */}
      <path d={`M${CX - RF * 0.82} ${CY - RF * 0.2}A${RF * 0.86} ${RF * 0.86} 0 0 1 ${CX - RF * 0.12} ${CY - RF * 0.84}`} fill="none" stroke="#fff" strokeOpacity={lerp(0.9, 0.18, noite)} strokeWidth="15" strokeLinecap="round" />
    </svg>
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
        <Ceu f={f} h={h} noite={noite} />
        {liga > 0 && <LuzSirene f={f} on={forca} y={1500} feixes={0.9} />}
        <Rua f={f} h={h} noite={noite} />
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
        <Center y={246 - saiTexto * 110} style={{opacity: 1 - saiTexto}}>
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
