import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {C, CUT, W} from '../config';
import {Center, Slam, Txt, type Cena} from '../kit/base';
import {Foto} from '../kit/real';
import {Clarao, luz} from '../kit/sirene';
import {EASE, clamp01, lerp, pop, prog, tw} from '../lib/motion';

/**
 * Dois planos em foto real: a rua (entregador em panorâmica) e a porta de casa (sacola na soleira).
 * A moto arranca para a direita, a câmera vai atrás e freia já na porta.
 */
const real = (n: string) => staticFile(`real/${n}`);

/** Troca de plano: chicote da câmera, com a porta assentando no "entregamos". */
const VAI = W('entregamos') - 14;
const CHEGA = W('entregamos') + 6;

/** Rua: tira de 4200x1400 que emenda nela mesma, correndo para a esquerda. */
const RUA_W = 4950;
const RUA_H = 1650;
const RUA_Y = 140;
const Rua: React.FC<{d: number}> = ({d}) => (
  <>
    <div style={{position: 'absolute', left: 0, top: RUA_Y, width: 1080, height: RUA_H, backgroundImage: `url(${real('rua-noite.jpg')})`, backgroundSize: `${RUA_W}px ${RUA_H}px`, backgroundPosition: `${-(d % RUA_W)}px 0px`, backgroundRepeat: 'repeat-x'}} />
    <AbsoluteFill style={{background: `linear-gradient(180deg, ${C.night} 0%, ${C.night} 6%, rgba(36,2,3,0.82) 22%, rgba(36,2,3,0.4) 38%, rgba(36,2,3,0) 50%, rgba(20,1,2,0) 72%, rgba(20,1,2,0.7) 86%, #140102 92.5%)`}} />
  </>
);

const Entregador: React.FC<{f: number; x: number; y: number; w: number; rot: number}> = ({f, x, y, w, rot}) => {
  const h = (w * 1296) / 1700;
  const treme = Math.sin(f * 1.9) * 1.6 + Math.sin(f * 0.83) * 1.8;
  return (
    <div style={{position: 'absolute', left: x, top: y}}>
      {/* sombra no asfalto: larga e macia, mais o contato de cada pneu */}
      <div style={{position: 'absolute', left: -w * 0.42, top: -h * 0.055, width: w * 0.94, height: h * 0.13, background: 'radial-gradient(closest-side, rgba(10,0,1,0.92), rgba(10,0,1,0.55) 55%, rgba(10,0,1,0))'}} />
      {[-0.205, 0.39].map((k) => (
        <div key={k} style={{position: 'absolute', left: w * k - w * 0.09, top: -h * 0.018, width: w * 0.18, height: h * 0.036, background: 'radial-gradient(closest-side, rgba(5,0,1,1), rgba(5,0,1,0))'}} />
      ))}
      {/* luz do farol no chão */}
      <div style={{position: 'absolute', left: w * 0.36, top: -h * 0.06, width: w * 0.95, height: h * 0.17, background: 'radial-gradient(closest-side, rgba(255,232,220,0.55), rgba(255,170,150,0.22) 50%, rgba(255,150,130,0))'}} />
      <div style={{position: 'absolute', transformOrigin: `${-w * 0.2}px 0px`, transform: `translateY(${treme}px) rotate(${rot + Math.sin(f * 1.3) * 0.18}deg)`}}>
        <Img src={real('entregador-moto.png')} style={{position: 'absolute', left: -w / 2, top: -h, width: w, maxWidth: 'none', filter: 'contrast(1.05) saturate(1.06)'}} />
        <Clarao cor="vermelho" x={-w * 0.29} y={-h * 0.43} size={w * 0.34} opacity={0.75} />
        <Clarao cor="branco" x={w * 0.415} y={-h * 0.4} size={w * 0.62} opacity={0.72 + 0.06 * Math.sin(f * 0.7)} />
      </div>
    </div>
  );
};

/** Porta: foto 1900x2850; o ponto de apoio da sacola (0.5, 0.803) fica preso na tela. */
const SOLO = 1262;
const Porta: React.FC<{larg: number; dx: number; borrao: number}> = ({larg, dx, borrao}) => {
  const alt = larg * 1.5;
  const st: React.CSSProperties = {position: 'absolute', left: 540 - larg * 0.5 + dx, top: SOLO - alt * 0.803, width: larg, height: alt, maxWidth: 'none'};
  return (
    <>
      <Img src={real('porta-noite.jpg')} style={st} />
      {borrao > 0.01 && <Img src={real('porta-noite-arrasto.jpg')} style={{...st, opacity: borrao}} />}
    </>
  );
};

export const S5: Cena = ({f}) => {
  const l = luz(f);
  const ini = prog(f, CUT.s5 - 6, CUT.s5 + 16, EASE.out);
  // rua
  const arranca = prog(f, VAI - 4, VAI + 14, EASE.in);
  const d = (f - CUT.s5) * 46 + (1 - ini) * -900 + arranca * 900;
  // chicote
  const pan = prog(f, VAI, CHEGA, EASE.inOut);
  const dx = (1 - pan) * 1500;
  const borrao = 1 - prog(f, VAI + 13, CHEGA + 5, EASE.soft);
  const naPorta = f >= VAI;
  // porta: a câmera se aproxima até o corte
  const larg = lerp(1270, 1420, prog(f, VAI + 6, W('no') + 6, EASE.out)) * (1 + 0.055 * tw(f, CHEGA, CUT.s6, 0, 1, EASE.soft));
  const aconchego = prog(f, W('casa') - 8, W('casa') + 12, EASE.soft);
  // sacola pousa na soleira
  const cai = W('entregamos') + 5;
  const pousa = cai + 11;
  const q = prog(f, cai, pousa, EASE.in);
  const t = f - pousa;
  const mola = t >= 0 ? Math.exp(-t / 7) * Math.cos(t * 0.42) : 0;
  const hs = (larg * 475) / 1420;
  const mascara = pan < 1 ? `linear-gradient(90deg, transparent ${1040 - larg / 2}px, #000 ${1440 - larg / 2}px)` : undefined;

  const sai = prog(f, W('entregamos') - 12, W('entregamos') - 3, EASE.in);
  const selo = W('conforto') - 5;
  const sp = pop(f, selo, {damping: 15, stiffness: 240, mass: 0.7});
  return (
    <AbsoluteFill style={{background: C.night, overflow: 'hidden'}}>
      {pan < 1 && (
        <>
          <Rua d={d} />
          <Clarao cor="vermelho" x={0} y={760} size={1500} opacity={0.35 * l.vermelho} />
          <Clarao cor="ciano" x={1080} y={700} size={1500} opacity={0.3 * l.ciano} />
          <Entregador f={f} x={lerp(-330, 536, ini) + tw(f, CUT.s5 + 10, VAI, 0, 14, EASE.soft) + arranca * 1500} y={1478} w={975} rot={-1.6 * (1 - ini) - 2.4 * arranca} />
          {/* luzes da rua passando na frente da lente */}
          {[0, 1, 2].map((i) => (
            <div key={i} style={{position: 'absolute', left: 1500 - ((((f - CUT.s5) * (88 + i * 14) + i * 1130) % 3300) + 3300) % 3300, top: [1562, 1632, 1016][i], width: [900, 560, 700][i], height: [16, 5, 7][i], borderRadius: 20, opacity: [0.35, 0.5, 0.32][i], background: `linear-gradient(90deg, rgba(255,190,170,0), ${i === 1 ? 'rgba(190,244,255,0.95)' : 'rgba(255,200,184,0.95)'} 45%, rgba(255,190,170,0))`}} />
          ))}
        </>
      )}

      {naPorta && (
        <div style={{position: 'absolute', inset: 0, left: -500 + dx, width: 2080, overflow: 'hidden', WebkitMaskImage: mascara, maskImage: mascara}}>
          <div style={{position: 'absolute', left: 500, top: 0, width: 1080, height: 1920}}>
            <Porta larg={larg} dx={0} borrao={borrao} />
            {/* a luz da entrada respira e cresce no "casa" */}
            <div style={{position: 'absolute', left: -60, top: 420, width: 1200, height: 1010, mixBlendMode: 'screen', opacity: (0.5 + 0.38 * aconchego) * (1 + 0.04 * Math.sin(f * 0.21)), background: 'radial-gradient(closest-side, rgba(255,120,62,0.55), rgba(230,60,34,0.26) 50%, rgba(200,20,16,0))'}} />
            <Clarao cor="vermelho" x={60} y={1080} size={1300} opacity={0.24 * l.vermelho} />
            <Clarao cor="ciano" x={1040} y={1080} size={1300} opacity={0.2 * l.ciano} />
            {/* escurece onde o texto mora e o pé do quadro */}
            <div style={{position: 'absolute', left: -500, width: 2080, top: 0, height: 1920, background: 'linear-gradient(180deg, rgba(24,1,2,0.3) 0%, rgba(24,1,2,0.56) 11%, rgba(24,1,2,0.54) 28%, rgba(24,1,2,0.08) 38%, rgba(24,1,2,0) 44%, rgba(22,1,3,0) 70%, rgba(22,1,3,0.6) 78%, #160103 84.5%)'}} />
            {f >= cai && (
              <>
                <div style={{position: 'absolute', left: 540 - hs * 0.62, top: SOLO - hs * 0.13, width: hs * 1.24, height: hs * 0.21, opacity: q * 0.95, transform: `scale(${lerp(1.5, 1, q)})`, background: 'radial-gradient(closest-side, rgba(8,0,1,0.95), rgba(8,0,1,0.6) 55%, rgba(8,0,1,0))'}} />
                <div style={{position: 'absolute', left: 0, top: -780 * (1 - q), transformOrigin: `540px ${SOLO}px`, transform: `rotate(${lerp(-7, 0, q) + (t >= 0 ? mola * 1.1 : 0)}deg) scale(${1 + mola * 0.035}, ${1 - mola * 0.05})`}}>
                  <Foto src="sacola-total" x={540} y={SOLO} h={hs} sombra={0} />
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {f < W('entregamos') - 3 && (
        <Center y={300} style={{opacity: 1 - sai, transform: `translateX(${-420 * sai}px)`}}>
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
