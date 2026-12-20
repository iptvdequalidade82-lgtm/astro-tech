import React from 'react';
import {Img, staticFile} from 'remotion';
import {TYPE} from '../config';
import {EASE, lerp, prog} from '../lib/motion';
import {T} from '../sorteio/cues';
import {s} from './tema';

/* Marca e assinatura final.
 * A marca é sempre o cartão branco recortado do PNG oficial (public/brand/logo-ideal-farma-cartao.png:
 * recorte x100 y200 w960 h725 do logo-ideal-farma.png, cantos preenchidos de branco). Nada redesenhado,
 * nada recolorido: sem filtros de cor, sem fantasma RGB. */

const CARTAO = staticFile('brand/logo-ideal-farma-cartao.png');
const PROP = 725 / 960; // altura / largura do cartão
const ENTRA = 14; // quadros da revelação
const SAI = 8; // quadros da saída

/* ---------- marca (cartão) ---------- */
export const Marca: React.FC<{
  F: number;
  a: number; // quadro em que a revelação começa
  out?: number; // quadro em que a saída começa
  w: number; // largura do cartão
  cx: number; // centro horizontal
  top: number; // topo do cartão
  brilho?: boolean; // uma faixa de luz atravessa o cartão depois do pouso
}> = ({F, a, out, w, cx, top, brilho}) => {
  if (F < a) return null;
  const o = out === undefined ? 0 : prog(F, out, out + SAI, EASE.in);
  if (o >= 1) return null;
  const p = prog(F, a, a + ENTRA, EASE.out); // 0→1, sem overshoot; depois fica exatamente 1
  const h = Math.round(w * PROP);
  const r = Math.round(0.06 * w);
  const ins = (1 - p) * 50; // % recortado de cada lado
  const blur = (1 - p) * 6 + o * 6;
  // faixa de luz: começa 8 quadros depois do pouso, 30 quadros, EASE.inOut
  const q = brilho ? prog(F, a + ENTRA + 8, a + ENTRA + 38, EASE.inOut) : 0;
  const faixa = w * 0.34;
  return (
    <div
      style={{
        position: 'absolute',
        left: cx - w / 2,
        top,
        width: w,
        height: h,
        transform: `translateY(${-20 * o}px) scale(${lerp(0.96, 1, p)})`,
        opacity: 1 - o,
        filter: `blur(${blur}px)`,
      }}
    >
      {/* sombra + aro: acompanham o retângulo revelado (o clip-path cortaria a sombra) */}
      <div
        style={{
          position: 'absolute',
          left: (w * (1 - p)) / 2,
          top: (h * (1 - p)) / 2,
          width: w * p,
          height: h * p,
          borderRadius: r,
          boxShadow: '0 10px 24px rgba(0,6,24,0.45), 0 0 0 2px rgba(0,128,192,0.35)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          overflow: 'hidden',
          borderRadius: r,
          background: '#FFFFFF',
          clipPath: `inset(${ins}% ${ins}% ${ins}% ${ins}% round ${r}px)`,
        }}
      >
        <Img src={CARTAO} style={{position: 'absolute', left: 0, top: 0, width: w, height: h}} />
        {q > 0 && q < 1 && (
          <div
            style={{
              position: 'absolute',
              top: -h * 0.1,
              height: h * 1.2,
              width: faixa,
              left: lerp(-0.2, 1.2, q) * w - faixa / 2,
              transform: 'skewX(-14deg)',
              background: 'linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.5) 50%, rgba(255,255,255,0) 100%)',
            }}
          />
        )}
      </div>
    </div>
  );
};

/* ---------- logo (mantido por compatibilidade: agora é o cartão) ---------- */
export const Logo: React.FC<{F: number; a: number; out?: number; x: number; y: number; size: number}> = ({F, a, out, x, y, size}) => (
  <Marca F={F} a={a} out={out} w={size} cx={x} top={y} />
);

/* ---------- rodapé da assinatura ---------- */
const Linha: React.FC<{F: number; a: number; children: React.ReactNode; h: number}> = ({F, a, children, h}) => {
  const p = prog(F, a, a + 12, EASE.out);
  return (
    <div style={{height: h, overflow: 'hidden'}}>
      <div style={{transform: `translateY(${(1 - p) * 105}%)`, whiteSpace: 'nowrap'}}>{children}</div>
    </div>
  );
};

const RF = 44; // corpo das linhas de regra (baixar para 42 se passar de 840 px)
const forte: React.CSSProperties = {fontWeight: 850, color: '#FFFFFF'};

export const Rodape: React.FC<{F: number}> = ({F}) => {
  const a = s(33.45);
  if (F < a) return null;
  const fio = prog(F, a + 2, a + 16, EASE.out);
  return (
    <div style={{position: 'absolute', left: 120, right: 120, top: 1040, display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center'}}>
      <Linha F={F} a={a} h={120}>
        <div style={{...TYPE.display, fontSize: 120, lineHeight: '120px', color: '#FFFFFF', letterSpacing: -1}}>
          30<span style={{color: '#FF2E33'}}>/</span>12
        </div>
      </Linha>
      <div style={{width: 520, height: 2, marginTop: 20, marginBottom: 24, background: 'rgba(140,196,236,0.35)', transform: `scaleX(${fio})`}} />
      <div style={{fontFamily: TYPE.text.fontFamily, fontStretch: '88%', fontWeight: 600, fontSize: RF, lineHeight: '54px', color: '#DCEBF8'}}>
        <Linha F={F} a={a + 3} h={54}>
          A cada <span style={forte}>R$ 50,00</span> em compras,
        </Linha>
        <Linha F={F} a={a + 6} h={54}>
          você ganha <span style={forte}>1 cupom</span> para concorrer.
        </Linha>
      </div>
    </div>
  );
};

/** Todas as aparições da marca (o Main só renderiza isto). */
export const Assinaturas: React.FC<{F: number}> = ({F}) => (
  <>
    {/* 1 — "a Ideal Farma comemora": entre DE DEZEMBRO e ANOS DE HISTÓRIA */}
    <Marca F={F} a={s(T.ideal)} out={s(4.7)} w={340} cx={540} top={1220} />
    {/* 2 — "na Ideal Farma": sai antes do vermelho (23,64) */}
    <Marca F={F} a={s(T.idealF) - 8} out={s(23.6)} w={600} cx={540} top={640} brilho />
    {/* 3 — end card: entra em 33,25 s e fica 100% parada de 33,5 s até o fim */}
    <Marca F={F} a={s(33.25)} w={520} cx={540} top={560} />
    <Rodape F={F} />
  </>
);
