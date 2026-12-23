import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import medidas from '../../public/obj/medidas.json';
import {C, CIDADE, CORTE, FONT_DISPLAY, W} from '../config';
import {Bg, CenaProps, sombra} from '../kit';
import {EASE, lerp, pop, prog, tw} from '../lib/motion';

/* ---------------------------------------------------------------- geometria da loja (medidas gravadas pelo render) */
type Ret = {x: number; y: number; largura: number; altura: number};
type LojaM = {largura: number; altura: number; apoio: number[]; vao: {x0: number; y0: number; x1: number; y1: number}; porta_fechada: Record<string, Ret>; porta_abre_dx: number};
const M = (medidas as unknown as {loja: LojaM}).loja;
const LW = 350 / (M.vao.x1 - M.vao.x0), LH = (LW * M.altura) / M.largura;
const CHAO = 1430; // linha da calçada na tela com câmera 1
const EIXO = (M.vao.x0 + M.vao.x1) / 2;
const ESQ = 540 - EIXO * LW, TOPO = CHAO - M.apoio[1] * LH;
const vao = {x: ESQ + M.vao.x0 * LW, y: TOPO + M.vao.y0 * LH, w: (M.vao.x1 - M.vao.x0) * LW, h: (M.vao.y1 - M.vao.y0) * LH};
const alvo = {x: 540, y: vao.y + vao.h * 0.72}; // a câmera anda na direção do vão

const ABRE = W('hoje') + 1, ABERTA = W('mesmo') + 8;
/** Câmera: chegada, caminhada lenta com o letreiro em quadro, mais perto no "consulte", arranque final para atravessar a porta. */
const zoom = (f: number) => {
  const a = CORTE.s6, b = CORTE.s7, c = W('consulte');
  return tw(f, a - 4, a + 16, 0.84, 1, EASE.land) * tw(f, a + 6, b - 4, 1, 1.14, EASE.cruise) * tw(f, c - 14, b + 2, 1, 1.09, EASE.soft) * tw(f, b - 13, b + 3, 1, 3.6, (t) => t ** 2.1);
};
/** No "consulte" o quadro desce um pouco: o letreiro continua legível abaixo das faixas. */
const desce = (f: number) => tw(f, W('consulte') - 14, CORTE.s7 - 4, 0, 90, EASE.soft);
const Folha: React.FC<{nome: 'porta-esq' | 'porta-dir'; dx: number}> = ({nome, dx}) => {
  const r = M.porta_fechada[nome];
  return <Img src={staticFile(`obj/${nome}.png`)} style={{position: 'absolute', left: ESQ + (r.x + dx) * LW, top: TOPO + r.y * LH, width: r.largura * LW, height: r.altura * LH}} />;
};

/* ---------------------------------------------------------------- faixa de texto, como nos posts da loja */
const Faixa: React.FC<{f: number; em: number; out: number; size: number; x?: number; rot?: number; cor?: string; txt?: string; children: string}> = ({f, em, out, size, x = 0, rot = -3, cor = C.orange, txt = C.white, children}) => {
  const p = prog(f, em, em + 10), q = prog(f, out, out + 7, EASE.exit), t = prog(f, em + 2, em + 13);
  const ch = <div style={{height: size * 1.2}} />;
  if (f < em || q >= 1) return ch;
  return (
    <div style={{height: size * 1.2, display: 'flex', justifyContent: 'center'}}>
      <div style={{position: 'relative', height: size * 1.17, transform: `translateX(${x + Math.sin(f / 18 + size) * 2.5}px) rotate(${rot + (1 - p) * -3}deg)`}}>
        <div style={{position: 'absolute', inset: 0, background: cor, boxShadow: sombra('paper', 0.9), transform: `scaleX(${q > 0 ? 1 - q : p})`, transformOrigin: q > 0 ? '100% 50%' : '0 50%'}} />
        <div style={{position: 'relative', padding: `0 ${size * 0.26}px`, overflow: 'hidden', clipPath: q > 0 ? `inset(0 0 0 ${q * 100}%)` : `inset(0 ${(1 - p) * 100}% 0 0)`}}>
          <div style={{fontFamily: FONT_DISPLAY, fontStyle: 'italic', fontWeight: 900, fontStretch: '108%', letterSpacing: '-0.02em', fontSize: size, lineHeight: 1.17, color: txt, whiteSpace: 'nowrap', transform: `translate(${(1 - t) * -70}px, ${size * 0.02}px)`}}>{children}</div>
        </div>
      </div>
    </div>
  );
};
const Bloco: React.FC<{top: number; children: React.ReactNode}> = ({top, children}) => <div style={{position: 'absolute', left: 0, right: 0, top}}>{children}</div>;

/** S6: a fachada chega, a porta corre, a câmera anda para dentro; o recado troca nas faixas laranja. */
export const S6: React.FC<CenaProps> = ({f, a, b}) => {
  const z = zoom(f);
  const chega = pop(f, a - 5, {damping: 15, stiffness: 140});
  const porta = prog(f, ABRE, ABERTA, EASE.inOut);
  const [c1, ...c2] = CIDADE.toUpperCase().split(' ');
  const OUT1 = W('Primavera', 2) - 12, OUT2 = W('consulte') - 12, fim = b - 13;
  // transição: tiras inclinadas de papel com ponta turquesa varrem a tela, uma atrás da outra
  const N = 6, tiras = Array.from({length: N}, (_, i) => tw(f, a - 8 + i * 0.8, a + 0.5 + i * 0.8, 0, 1, EASE.inOut));
  const dentro = tiras.every((t) => t >= 1);
  const pt = (i: number, lado: number) => { // tira i, borda direita ou esquerda
    const h = 2300 / N, y0 = -190 + i * h, X = -420 + tiras[i] * 1960;
    return lado ? `${X}px ${y0 - 60}px, ${X - 130}px ${y0 + h + 2 - 60}px` : `${X}px ${y0}px`;
  };
  return (
    <AbsoluteFill>
      {!dentro && tiras.map((t, i) => t < 1 && t > 0 && (
        <div key={i} style={{position: 'absolute', left: -420 + t * 1960 - 60, top: -250 + (i * 2300) / N, width: 150, height: 2300 / N + 2, background: C.teal, transform: `skewX(${(-Math.atan2(130, 2300 / N) * 180) / Math.PI}deg) translateX(-20px)`}} />
      ))}
      <AbsoluteFill style={{clipPath: dentro ? undefined : `polygon(-900px -300px, ${tiras.map((_, i) => pt(i, 1)).join(', ')}, -900px 2300px)`}}>
        <Bg cor="paper">
          {/* céu claro, linha de casas ao longe, calçada */}
          <AbsoluteFill style={{transform: `translateY(${desce(f)}px) scale(${z})`, transformOrigin: `${alvo.x}px ${alvo.y}px`}}>
            <div style={{position: 'absolute', left: -600, top: -700, width: 2280, height: CHAO + 700, background: 'linear-gradient(#BFE9E8 0%, #DDF3F1 55%, #F7F5F2 100%)'}} />
            <div style={{position: 'absolute', left: -600, top: CHAO - 30, width: 2280, height: 900, background: 'linear-gradient(#D9D2C8 0%, #E9E3DA 24%, #CFC7BB 100%)'}}>
              {[-3, -2, -1, 0, 1, 2, 3].map((i) => <div key={i} style={{position: 'absolute', left: 1140 + i * 190, top: 0, width: 5, height: 900, background: 'rgba(92,58,40,.14)', transform: `skewX(${-i * 14}deg)`, transformOrigin: '50% 0'}} />)}
              {[70, 170, 320].map((y) => <div key={y} style={{position: 'absolute', left: 0, right: 0, top: y, height: 5, background: 'rgba(92,58,40,.14)'}} />)}
            </div>
            <div style={{position: 'absolute', left: ESQ - 40, top: CHAO - 60, width: LW + 120, height: 120, background: 'radial-gradient(50% 50%, rgba(92,58,40,.5), rgba(92,58,40,0))'}} />
            <div style={{position: 'absolute', inset: 0, transform: `translateY(${(1 - chega) * 260}px) scale(${lerp(0.94, 1, chega)})`, transformOrigin: `540px ${CHAO}px`}}>
              <Img src={staticFile('obj/loja.png')} style={{position: 'absolute', left: ESQ, top: TOPO, width: LW, height: LH}} />
              <Folha nome="porta-esq" dx={-porta * M.porta_abre_dx} />
              <Folha nome="porta-dir" dx={porta * M.porta_abre_dx} />
              {/* luz de dentro escorre pela calçada quando a porta abre */}
              <div style={{position: 'absolute', left: vao.x - 130, top: vao.y + vao.h - 4, width: vao.w + 260, height: 230, opacity: porta * 0.8, background: 'linear-gradient(rgba(255,248,225,.95), rgba(255,248,225,0))', clipPath: `polygon(${130 + (1 - porta) * vao.w * 0.5}px 0, ${130 + vao.w - (1 - porta) * vao.w * 0.5}px 0, 100% 100%, 0 100%)`}} />
            </div>
          </AbsoluteFill>
          <Bloco top={240}>
            <Faixa f={f} em={W('Passe') - 2} out={OUT1} size={120} x={-40}>PASSE HOJE</Faixa>
            <Faixa f={f} em={W('mesmo') - 2} out={OUT1 + 1} size={120} x={96}>MESMO!</Faixa>
          </Bloco>
          <Bloco top={240}>
            <Faixa f={f} em={W('Primavera', 2) - 2} out={OUT2} size={120} x={-40}>{c1}</Faixa>
            <Faixa f={f} em={W('Leste', 2) - 4} out={OUT2 + 1} size={120} x={86}>{c2.join(' ')}</Faixa>
          </Bloco>
          <Bloco top={240}>
            <Faixa f={f} em={W('consulte') - 2} out={fim} size={96} x={-120}>CONSULTE A</Faixa>
            <Faixa f={f} em={W('disponibilidade') - 1} out={fim} size={88}>DISPONIBILIDADE</Faixa>
            <Faixa f={f} em={W('seus', 2) - 2} out={fim} size={62} x={40} cor={C.white} txt={C.tealDeep}>dos seus medicamentos</Faixa>
          </Bloco>
        </Bg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
