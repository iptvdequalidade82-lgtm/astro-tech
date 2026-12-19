import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {TYPE} from '../config';
import {EASE, clamp01, lerp, prog, settle, tw} from '../lib/motion';
import {f, T} from './cues';
import {Blur, Fenda, Fita, Flip, FlipCard, FundoNavy, Laco, P, popS} from './kit';

/* ---------------------------------------------------------------------------
 * CENA 1 — "Tá chegando a hora!" → "30 de dezembro" → "10 anos" → "o presente é você"
 * Uma plaqueta de calendário split-flap conta os dias até cravar o 30 (círculo de
 * marcador vermelho). O 3 vira 1: 30 → 10 anos. A plaqueta é embrulhada como presente
 * (fita na emenda e no vão entre as palhetas, laço no cruzamento). No "Já imaginou"
 * o laço é puxado, a fita sai e a câmera atravessa a plaqueta.
 * ------------------------------------------------------------------------- */

const CW = 300;
const CH = 420;
const BX = 540;
const BY = 970; // centro da plaqueta
const GAP = 40;

const DIAS = [1, 4, 8, 12, 15, 18, 21, 24, 26, 28, 29, 30];
const seqs = (() => {
  const a = f(0.22);
  const b = f(T.trinta);
  const esq: Flip[] = [{v: '0', at: -1}];
  const dir: Flip[] = [{v: '1', at: -1}];
  DIAS.forEach((d, i) => {
    if (i === 0) return;
    const at = Math.round(a + (b - a) * EASE.out(i / (DIAS.length - 1)) * 1) - 6;
    const s = String(d).padStart(2, '0');
    const prevS = String(DIAS[i - 1]).padStart(2, '0');
    if (s[0] !== prevS[0]) esq.push({v: s[0], at});
    if (s[1] !== prevS[1]) dir.push({v: s[1], at});
  });
  esq.push({v: '1', at: f(T.dez) - 4});
  return {esq, dir};
})();

/** Círculo de marcador desenhado à mão (duas voltas, levemente irregular). */
const Marcador: React.FC<{cx: number; cy: number; rx: number; ry: number; p: number; op?: number; larg?: number; rot?: number}> = ({cx, cy, rx, ry, p, op = 1, larg = 12, rot = -4}) => {
  if (p <= 0 || op <= 0) return null;
  const pts: string[] = [];
  const N = 90;
  for (let i = 0; i <= N; i++) {
    const t = (i / N) * Math.PI * 2 * 1.18 - Math.PI * 0.62;
    const k = 1 + 0.035 * Math.sin(t * 3.1) + (i / N) * 0.06;
    pts.push(`${(cx + Math.cos(t) * rx * k).toFixed(1)},${(cy + Math.sin(t) * ry * k).toFixed(1)}`);
  }
  const d = `M${pts.join(' L')}`;
  const L = 2 * Math.PI * Math.sqrt((rx * rx + ry * ry) / 2) * 1.25;
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, opacity: op, transform: `rotate(${rot}deg)`, transformOrigin: `${cx}px ${cy}px`, overflow: 'visible'}}>
      <path d={d} fill="none" stroke={P.red} strokeWidth={larg} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={L} strokeDashoffset={L * (1 - p)} style={{filter: 'drop-shadow(0 6px 8px rgba(0,6,24,0.45))'}} />
    </svg>
  );
};

export const CenaAbertura: React.FC<{F: number}> = ({F}) => {
  if (F > f(9.5)) return null;
  // câmera
  const entra = settle(F, 0, 90);
  const unwrap = prog(F, f(8.32), f(8.8), EASE.inOut);
  const atravessa = prog(F, f(8.7), f(9.35), EASE.in);
  const giftTilt = prog(F, f(5.8), f(6.6), EASE.inOut) * (1 - unwrap);
  const escala = lerp(1.18, 1, entra) * (1 + 0.035 * prog(F, f(1.4), f(5.8), EASE.soft)) * lerp(1, 0.93, giftTilt) * lerp(1, 7, atravessa);
  const rx = lerp(26, 0, entra) + 6 * giftTilt;
  const ry = -10 * giftTilt + 4 * Math.sin(F / 70);
  const yBoard = lerp(240, 0, entra);
  const blurBoard = atravessa * 18;

  // fita e laço
  const fitaV = prog(F, f(5.85), f(6.3), EASE.out) * (1 - prog(F, f(8.3), f(8.62), EASE.in));
  const fitaH = prog(F, f(6.05), f(6.5), EASE.out) * (1 - prog(F, f(8.36), f(8.7), EASE.in));
  const brilho = tw(F, f(6.4), f(8.2), -0.2, 1.3, EASE.soft);
  const lacoS = popS(F, f(T.presente) - 4);
  const lacoSai = prog(F, f(8.3), f(8.75), EASE.in);

  // marcador no 30
  const circ = prog(F, f(T.trinta) + 2, f(T.trinta) + 30, EASE.inOut);
  const circOut = 1 - prog(F, f(3.95), f(4.3), EASE.in);

  const logoS = popS(F, f(T.ideal) - 2) * (1 - prog(F, f(5.65), f(5.95), EASE.in));

  return (
    <AbsoluteFill>
      <FundoNavy gy={50} glow={1 - atravessa} />
      {/* textos do topo */}
      <Fenda f={F} a={f(0.02)} out={f(1.4)} txt="TÁ CHEGANDO" y={330} fs={150} />
      <Fenda f={F} a={f(0.72)} out={f(1.44)} txt="A HORA!" y={480} fs={200} />
      <Fenda f={F} a={f(T.noDia)} out={f(3.0)} txt="NO DIA" y={640} fs={48} estilo="label" cor="#9CC9E8" />
      {logoS > 0.01 && (
        <Img
          src={staticFile('brand/logo-ideal-farma.png')}
          style={{position: 'absolute', left: 540 - 135, top: 380, width: 270, height: 270, transform: `scale(${logoS}) translateY(${(1 - Math.min(1, logoS)) * 40}px)`, filter: 'drop-shadow(0 18px 30px rgba(0,6,24,0.5))'}}
        />
      )}
      <Fenda f={F} a={f(T.quem)} out={f(8.3)} txt="QUEM PODE GANHAR" y={460} fs={46} estilo="label" cor="#9CC9E8" />
      <Fenda f={F} a={f(T.presente) - 6} out={f(8.32)} txt="O PRESENTE" y={520} fs={172} />

      {/* plaqueta */}
      <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, perspective: 1800, opacity: 1 - prog(F, f(9.0), f(9.35))}}>
        <Blur bx={blurBoard} by={blurBoard} style={{position: 'absolute', inset: 0}}>
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              width: 1080,
              height: 1920,
              transformOrigin: `${BX}px ${BY}px`,
              transform: `translateY(${yBoard}px) scale(${escala}) rotateX(${rx}deg) rotateY(${ry}deg)`,
            }}
          >
            {/* sombra no "chão" */}
            <div style={{position: 'absolute', left: BX - 380, top: BY + CH / 2 + 30, width: 760, height: 60, borderRadius: '50%', background: 'radial-gradient(ellipse at center, rgba(0,4,18,0.6), rgba(0,4,18,0) 70%)', filter: 'blur(6px)'}} />
            <div style={{position: 'absolute', left: BX - GAP / 2 - CW, top: BY - CH / 2}}>
              <FlipCard f={F} seq={seqs.esq} w={CW} h={CH} fs={370} />
            </div>
            <div style={{position: 'absolute', left: BX + GAP / 2, top: BY - CH / 2}}>
              <FlipCard f={F} seq={seqs.dir} w={CW} h={CH} fs={370} />
            </div>
            <Fita dir="v" x={BX} y={BY - CH / 2 - 16} comp={CH + 32} larg={64} p={fitaV} brilho={brilho} />
            <Fita dir="h" x={BX - GAP / 2 - CW - 16} y={BY} comp={CW * 2 + GAP + 32} larg={64} p={fitaH} brilho={brilho} />
            <Laco cx={BX} cy={BY - 6} w={340} s={lacoSai > 0 ? 0 : lacoS} rot={(1 - Math.min(1, lacoS)) * -12} brilho={brilho} />
          </div>
        </Blur>
      </div>
      {/* o laço puxado sai do quadro por cima */}
      <div style={{position: 'absolute', inset: 0, transform: `translateY(${-lacoSai * lacoSai * 1500}px)`, opacity: lacoSai > 0 ? 1 : 0}}>
        {lacoSai > 0 && <Laco cx={BX} cy={BY - 6} w={340} s={1.25} rot={lacoSai * 38} brilho={brilho} />}
      </div>

      <Marcador cx={BX} cy={BY} rx={385} ry={265} p={circ} op={circOut} larg={13} />

      {/* rótulos sob a plaqueta */}
      <Fenda f={F} a={f(T.dezembro)} out={f(4.5)} txt="DE DEZEMBRO" y={1225} fs={60} estilo="label" />
      <Fenda f={F} a={f(T.anos)} out={f(5.75)} txt="ANOS DE HISTÓRIA" y={1225} fs={60} estilo="label" />
      <Fenda f={F} a={f(T.voce)} out={f(8.32)} txt="É VOCÊ!" y={1235} fs={240} />
    </AbsoluteFill>
  );
};

/* ---------------------------------------------------------------------------
 * CENA 2 — "Já imaginou começar 2027 de moto elétrica novinha?" + "É muito fácil participar"
 * 2026 → o último dígito rola para 7 (vermelho). A moto entra de perfil, freia
 * (o nariz mergulha e assenta) na frente do ano. Sai acelerando.
 * ------------------------------------------------------------------------- */
const MOTO_P = {w: 1544, h: 1243};

export const CenaAno: React.FC<{F: number}> = ({F}) => {
  if (F < f(8.6) || F > f(14.3)) return null;
  const ent = prog(F, f(8.75), f(9.3), EASE.out);
  const saiTudo = prog(F, f(13.95), f(14.25), EASE.in);
  const op = ent * (1 - saiTudo);

  // ano
  const anoSai = prog(F, f(12.38), f(12.8), EASE.in);
  const rola = prog(F, f(T.sete) - 2, f(T.sete) + 14, EASE.snap);
  const vRola = Math.sin(rola * Math.PI) * 14;
  const FS = 280;
  const dig = (ch: string, i: number) => {
    const p = prog(F, f(T.ano) - 8 + i * 4, f(T.ano) + 10 + i * 4, EASE.snap);
    return (
      <div key={i} style={{height: FS * 1.02, overflow: 'hidden', display: 'inline-block'}}>
        <Blur by={(1 - p) * 10}>
          <div style={{transform: `translateY(${(1 - p) * 105}%)`}}>{ch}</div>
        </Blur>
      </div>
    );
  };

  // moto
  const W = 860;
  const H = (W * MOTO_P.h) / MOTO_P.w;
  const BOTTOM = 1236;
  const chega = prog(F, f(T.moto) - 8, f(T.moto) + 22, EASE.snap);
  const parte = prog(F, f(12.4), f(12.95), EASE.in);
  const dx = lerp(1250, 0, chega) - parte * 1500;
  const dChega = chega > 0 && chega < 1 ? (1 - chega) * 40 : 0;
  const dParte = parte > 0 && parte < 1 ? parte * 60 : 0;
  const bx = dChega + dParte;
  const freio = F > f(T.moto) + 14 ? Math.exp(-(F - f(T.moto) - 14) / 14) * Math.sin((F - f(T.moto) - 14) / 6) : 0;
  const pitch = -2.4 * freio + parte * 1.4;
  const motoVis = chega > 0 && parte < 1;

  const linhas = clamp01(bx / 20);

  return (
    <AbsoluteFill style={{opacity: op}}>
      <FundoNavy gy={46} />
      {/* piso */}
      <div style={{position: 'absolute', left: 0, right: 0, top: BOTTOM - 40, height: 700, background: 'linear-gradient(180deg, rgba(0,96,160,0.22) 0%, rgba(0,20,63,0) 60%)'}} />
      <div style={{position: 'absolute', left: 80, right: 80, top: BOTTOM - 2, height: 2, background: 'linear-gradient(90deg, rgba(120,190,240,0), rgba(120,190,240,0.45), rgba(120,190,240,0))'}} />

      <Fenda f={F} a={f(T.ja)} out={f(12.36)} txt="JÁ IMAGINOU COMEÇAR" y={232} fs={44} estilo="label" cor="#9CC9E8" />
      {/* ano */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          width: 1080,
          top: 300 - anoSai * 520,
          textAlign: 'center',
          ...TYPE.display,
          fontSize: FS,
          lineHeight: `${FS * 1.02}px`,
          letterSpacing: -4,
          color: P.white,
          opacity: 1 - anoSai,
          transform: `scale(${1 + 0.04 * prog(F, f(9.4), f(12.3), EASE.soft)})`,
          textShadow: '0 20px 50px rgba(0,8,30,0.6)',
          whiteSpace: 'nowrap',
        }}
      >
        {dig('2', 0)}
        {dig('0', 1)}
        {dig('2', 2)}
        <div style={{height: FS * 1.02, overflow: 'hidden', display: 'inline-block', position: 'relative'}}>
          {(() => {
            const p = prog(F, f(T.ano) + 4, f(T.ano) + 22, EASE.snap);
            return (
              <Blur by={(1 - p) * 10 + vRola}>
                <div style={{transform: `translateY(${(1 - p) * 105 - rola * 50}%)`}}>
                  <div>6</div>
                  <div style={{color: '#FF2E33'}}>7</div>
                </div>
              </Blur>
            );
          })()}
        </div>
      </div>

      {/* linhas de velocidade */}
      {linhas > 0.02 &&
        new Array(9).fill(0).map((_, i) => {
          const yy = 720 + i * 58 + ((i * 37) % 23);
          const ww = 300 + ((i * 131) % 380);
          const xx = ((i * 211 + F * 46) % 1600) - 300;
          return <div key={i} style={{position: 'absolute', left: parte > 0 ? 1080 - xx : xx, top: yy, width: ww, height: 3 + (i % 3), borderRadius: 3, background: 'linear-gradient(90deg, rgba(160,210,250,0), rgba(160,210,250,0.55), rgba(160,210,250,0))', opacity: linhas * 0.8}} />;
        })}

      {motoVis && (
        <>
          <div style={{position: 'absolute', left: 540 - W * 0.42 + dx, top: BOTTOM - 26, width: W * 0.84, height: 52, borderRadius: '50%', background: 'radial-gradient(ellipse at center, rgba(0,3,14,0.75), rgba(0,3,14,0) 70%)', filter: 'blur(5px)'}} />
          <Blur bx={bx} style={{position: 'absolute', left: 540 - W / 2 + dx, top: BOTTOM - H, width: W, height: H}}>
            <div style={{width: W, height: H, transformOrigin: '78% 96%', transform: `rotate(${pitch}deg)`}}>
              <Img src={staticFile('moto/perfil-esq.png')} style={{width: W, height: H, filter: 'drop-shadow(0 0 30px rgba(0,128,192,0.25))'}} />
            </div>
          </Blur>
          {/* reflexo no piso */}
          <div style={{position: 'absolute', left: 540 - W / 2 + dx, top: BOTTOM - 4, width: W, height: H * 0.35, overflow: 'hidden', opacity: 0.16, transform: 'scaleY(-1)', transformOrigin: '50% 0%', maskImage: 'linear-gradient(0deg, rgba(0,0,0,1), rgba(0,0,0,0) 70%)', WebkitMaskImage: 'linear-gradient(0deg, rgba(0,0,0,1), rgba(0,0,0,0) 70%)'}}>
            <Img src={staticFile('moto/perfil-esq.png')} style={{width: W, height: H, position: 'absolute', bottom: 0}} />
          </div>
        </>
      )}

      <Fenda f={F} a={f(T.moto) + 2} out={f(12.36)} txt="DE MOTO ELÉTRICA" y={1270} fs={112} />
      <Fenda f={F} a={f(T.novinha) - 4} out={f(12.36)} txt="NOVINHA?" y={1385} fs={196} />
      <Fenda f={F} a={f(T.facil) + 22} out={f(13.92)} txt="É MUITO FÁCIL" y={780} fs={56} estilo="label" cor="#9CC9E8" />
      <Fenda f={F} a={f(T.participar) - 4} out={f(13.92)} txt="PARTICIPAR" y={850} fs={220} />
    </AbsoluteFill>
  );
};
