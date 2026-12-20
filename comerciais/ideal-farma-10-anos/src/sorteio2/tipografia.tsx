import React from 'react';
import {Easing} from 'remotion';
import {TYPE} from '../config';
import {EASE, clamp01, lerp, prog} from '../lib/motion';
import {Blur, Tema, TEMAS} from './kit';

/* ---------------- tipografia ---------------- */

/** Curvas locais da tipografia. */
const SLAM = Easing.bezier(0.05, 0.7, 0.1, 1); // stretch-slam: chega quase inteiro em 3 quadros e assenta
const SAI = Easing.bezier(0.3, 0, 0.8, 0.15); // saída: segura e some de uma vez

/** Kicker: Archivo larga e firme, tamanho fixo (legível no celular). */
export const KICKER_PX = 50;
const KICKER: React.CSSProperties = {fontFamily: '"Archivo Variable", sans-serif', fontStretch: '112%', fontWeight: 800};

export const ajusta = (txt: string, larg: number, max: number, k = 0.5) => Math.min(max, larg / (txt.length * k));
/** Largura estimada em em do display (Archivo 70%/850): 0.53em por caractere + 0.14em de wordSpacing por espaço. */
const emDisplay = (txt: string) => txt.length * 0.53 + (txt.split(' ').length - 1) * 0.14;
/** Coluna útil dos textos: 880 px centrados (x 100–980), dentro da margem de 90 px. */
const COLUNA = 880;

/**
 * Palavra grande. Entradas: rgb (padrão), letras, slam (stretch-slam da Archivo), mascara (barra varre).
 * Saídas por tipo: kicker colapsa o espaçamento, slam encolhe e some, mascara é varrida de volta
 * pela barra; o chicote lateral fica só para quem não tem saída própria (rgb e letras).
 * Caixa de recorte com folga de 0.12em em cima e embaixo, para acentos e cedilha não serem cortados.
 */
export type Modo = 'rgb' | 'letras' | 'slam' | 'mascara';
export const Palavra: React.FC<{
  f: number; a: number; out?: number; txt: string; y: number; fs?: number; max?: number; cor: string; rgb: 'screen' | 'multiply';
  dir?: 1 | -1; acento?: string; acentoCor?: string; label?: boolean; ls?: number; modo?: Modo; eco?: number; barra?: string; separa?: boolean;
}> = ({f, a, out, txt, y, fs, max = 220, cor, rgb, dir = 1, acento, acentoCor = '#FF2E33', label, ls, modo = 'rgb', eco = 0, barra = '#DE1011', separa}) => {
  const dur = label ? 13 : modo === 'slam' ? 10 : modo === 'letras' ? 13 + txt.length * 1.6 : modo === 'mascara' ? 20 : 13;
  const p = prog(f, a, a + dur, modo === 'slam' && !label ? SLAM : EASE.snap);
  const saida = label ? 'kicker' : modo === 'slam' ? 'slam' : modo === 'mascara' ? 'mascara' : 'chicote';
  const durSai = saida === 'slam' ? 6 : saida === 'chicote' ? 9 : 8;
  const curvaSai = saida === 'chicote' ? EASE.in : saida === 'mascara' ? EASE.inOut : SAI;
  const o = out === undefined ? 0 : prog(f, out, out + durSai, curvaSai);
  if (p <= 0 || o >= 1) return null;
  const size = fs ?? (label ? KICKER_PX : Math.min(max, COLUNA / emDisplay(txt)));
  const ch = saida === 'chicote' ? o : 0; // chicote lateral só como padrão
  const pe = modo === 'rgb' ? p : modo === 'slam' ? clamp01(p * 1.2) : 1;
  let sep = (1 - pe) * 22 + ch * 30;
  let x = (1 - pe) * 70 * dir - ch * 160 * dir;
  let yy = 0;
  let bx = (1 - pe) * 26 + ch * 40;
  let esc = modo === 'rgb' ? lerp(1.14, 1, p) : 1;
  let var_: React.CSSProperties = {};
  if (label) {
    // kicker: o espaçamento fecha na entrada e colapsa na saída; sem separação RGB
    sep = 0;
    x = 0;
    bx = (1 - p) * 8;
    esc = 1;
  } else if (modo === 'slam') {
    // stretch-slam: a palavra nasce larga e leve e "trava" condensada e pesada
    esc = lerp(1.25, 1, p) * lerp(1, 0.92, o);
    var_ = {fontStretch: `${lerp(100, 70, p).toFixed(2)}%`, fontWeight: Math.round(lerp(500, 850, p))};
    sep = separa ? (1 - p) * 40 : 0;
    x = 0;
    bx = (1 - p) * 10;
    const t = f - (a + dur);
    if (t > 0 && t < 24) {
      const k = Math.exp(-t / 6);
      x += Math.sin(t * 1.9) * 6 * k;
      yy += Math.cos(t * 2.3) * 4 * k;
    }
  } else if (modo === 'letras' || modo === 'mascara') {
    sep = ch * 30;
    x = -ch * 160 * dir;
    bx = ch * 40;
  }
  // kicker: 0.16em de espaçamento final, apertado só o necessário para caber na coluna (kicker longo);
  // a entrada abre até +0.18em sem passar de 960 px. Largura medida: ~0.728em por caractere sem espaçamento.
  const kFim = Math.min(0.16, COLUNA / (txt.length * size) - 0.728);
  const kIni = Math.min(kFim + 0.18, 960 / (txt.length * size) - 0.728);
  const spacing = label ? size * (o > 0 ? lerp(kFim, -0.04, o) : lerp(kIni, kFim, p)) : ls ?? (size > 200 ? -0.02 * size : -0.012 * size);
  const fonte: React.CSSProperties = label ? {...KICKER} : {...TYPE.display, wordSpacing: '0.14em', ...var_};
  const pinta = (trecho: string, ini: number, c?: string) => {
    if (modo !== 'letras') return trecho;
    return trecho.split('').map((ch_, k) => {
      const i = ini + k;
      const pc = prog(f, a + i * 1.6, a + i * 1.6 + 14, EASE.snap);
      return (
        <span key={i} style={{display: 'inline-block', transform: `translateY(${(1 - pc) * size * 0.95}px) rotate(${(1 - pc) * 8 * dir}deg)`, opacity: Math.min(1, pc * 2), filter: pc < 0.98 ? `blur(${(1 - pc) * 10}px)` : undefined, whiteSpace: 'pre', color: c}}>
          {ch_}
        </span>
      );
    });
  };
  const conteudo = (c?: string) => {
    if (!acento || c) return pinta(txt, 0, c);
    const i = txt.lastIndexOf(acento);
    if (i < 0) return pinta(txt, 0);
    return (
      <>
        {pinta(txt.slice(0, i), 0)}
        <span style={{color: acentoCor}}>{pinta(acento, i)}</span>
        {pinta(txt.slice(i + acento.length), i + acento.length)}
      </>
    );
  };
  // folga da caixa de recorte (acento em cima, cedilha embaixo)
  const folga = size * 0.12;
  const caixa = size * 1.36;
  // máscara: barra de cor varre e a palavra sobe por trás dela; na saída a barra varre de volta por cima
  const barraA = modo === 'mascara' ? prog(f, a, a + 9, EASE.inOut) : 0;
  const barraB = modo === 'mascara' ? prog(f, a + 9, a + 20, EASE.inOut) : 0;
  const sobe = modo === 'mascara' ? prog(f, a + 7, a + 20, EASE.snap) : 1;
  const larg = Math.min(1040, emDisplay(txt) * size + 40);
  const xE = 540 - larg / 2;
  const xD = 540 + larg / 2;
  // saída da máscara: borda da frente (cobre a palavra) e borda de trás (a barra vai embora), da direita para a esquerda
  const frente = saida === 'mascara' ? clamp01(o / 0.62) : 0;
  const tras = saida === 'mascara' ? clamp01((o - 0.38) / 0.62) : 0;
  const corteD = saida === 'mascara' && o > 0 ? xD - larg * frente : 1080; // a palavra só aparece à esquerda da barra
  const camada = (c: string | undefined, dx: number, op: number, blend?: string) => (
    <div
      style={{
        position: 'absolute',
        left: 0,
        width: 1080,
        top: 0,
        textAlign: 'center',
        ...fonte,
        fontSize: size,
        lineHeight: `${size * 1.1}px`,
        letterSpacing: spacing,
        color: c ?? cor,
        whiteSpace: 'nowrap',
        transform: `translateX(${dx}px)`,
        opacity: op,
        mixBlendMode: blend as React.CSSProperties['mixBlendMode'],
      }}
    >
      {conteudo(c)}
    </div>
  );
  const opEnt = modo === 'rgb' || label ? Math.min(1, p * 1.6) : modo === 'slam' ? Math.min(1, p * 3) : 1;
  const opSai = saida === 'mascara' ? 1 : 1 - o;
  const ecoP = prog(f, a + 4, a + 30, EASE.out);
  return (
    <>
      {eco > 0 &&
        new Array(eco).fill(0).map((_, j) => {
          const k = j + 1;
          const s = y < 960 ? -1 : 1; // eco cresce para fora do herói
          return (
            <div
              key={`e${j}`}
              style={{
                position: 'absolute',
                left: 0,
                width: 1080,
                top: y + s * k * size * 0.9 * lerp(0.2, 1, ecoP) + yy,
                textAlign: 'center',
                ...fonte,
                fontSize: size,
                lineHeight: `${size * 1.1}px`,
                letterSpacing: spacing,
                whiteSpace: 'nowrap',
                color: 'transparent',
                WebkitTextStroke: `2px ${cor}`,
                opacity: (0.5 / k) * ecoP * opSai,
                transform: `translateX(${x + s * k * 26 * (1 - ecoP)}px) scale(${esc})`,
              }}
            >
              {txt}
            </div>
          );
        })}
      <div style={{position: 'absolute', left: 0, top: y + yy - folga, width: 1080, height: caixa, transform: `translateX(${x}px) scale(${esc})`, transformOrigin: '50% 50%', opacity: opEnt * opSai, overflow: modo === 'letras' || modo === 'mascara' ? 'hidden' : undefined}}>
        <div style={{position: 'absolute', left: 0, top: 0, width: corteD, height: caixa, overflow: corteD < 1080 ? 'hidden' : undefined}}>
          <div style={{position: 'absolute', left: 0, width: 1080, top: folga, height: size * 1.1, transform: `translateY(${(1 - sobe) * caixa}px)`}}>
            <Blur bx={bx} style={{position: 'absolute', inset: 0}}>
              {sep > 0.6 && camada('#FF2B35', sep, 0.85 * (1 - pe + ch), rgb)}
              {sep > 0.6 && camada('#00C2FF', -sep, 0.85 * (1 - pe + ch), rgb)}
              {camada(undefined, 0, 1)}
            </Blur>
          </div>
        </div>
        {modo === 'mascara' && barraB < 1 && (
          <div style={{position: 'absolute', top: folga + size * 0.12, height: size * 0.86, left: xE + larg * barraB, width: larg * (barraA - barraB), background: barra}} />
        )}
        {saida === 'mascara' && o > 0 && tras < 1 && (
          <div style={{position: 'absolute', top: folga + size * 0.12, height: size * 0.86, left: xD - larg * frente, width: larg * (frente - tras), background: barra}} />
        )}
      </div>
    </>
  );
};

/**
 * Número gigante atrás do herói. Cada caractere pode "rolar" (odômetro) ou sair encolhendo.
 * pad: respiro à direita (em), cor: cor sólida própria do caractere.
 */
export type Car = {c: string[]; rolls?: number[]; sai?: number; acento?: boolean; corre?: [number, number]; pad?: number; cor?: string};
export const Gigante: React.FC<{f: number; a: number; out?: number; chars: Car[]; y: number; fs: number; tema: Tema; solido?: boolean; slam?: boolean}> = ({f, a, out, chars, y, fs, tema, solido, slam}) => {
  const ent = prog(f, a, a + 18, EASE.snap);
  const o = out === undefined ? 0 : prog(f, out, out + 10, EASE.in);
  if (ent <= 0 || o >= 1) return null;
  const g = TEMAS[tema].gig;
  const escEnt = slam ? lerp(1.08, 1, prog(f, a, a + 16, SLAM)) : lerp(1.22, 1, ent);
  const fill = (ac?: boolean, cor?: string): React.CSSProperties =>
    cor
      ? {color: cor}
      : solido
        ? {color: ac ? '#FF2E33' : TEMAS[tema].texto}
        : {
            backgroundImage: ac ? 'linear-gradient(180deg, #FF6A6A 0%, #E0121A 55%, #A0060E 100%)' : `linear-gradient(180deg, ${g[0]} 0%, ${g[1]} 55%, ${g[2]} 100%)`,
            WebkitBackgroundClip: 'text',
            backgroundClip: 'text',
            color: 'transparent',
          };
  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        width: 1080,
        top: y,
        display: 'flex',
        justifyContent: 'center',
        transform: `scale(${escEnt * lerp(1, 0.92, o)})`,
        opacity: (slam ? Math.min(1, ent * 2.5) : ent) * (1 - o),
        transformOrigin: '50% 60%',
        filter: 'drop-shadow(0 12px 28px rgba(0,6,24,0.55))',
      }}
    >
      {chars.map((ch, i) => {
        const pe = prog(f, a + i * 2, a + 16 + i * 2, EASE.snap);
        let idx = 0;
        let rolar = 0;
        (ch.rolls ?? []).forEach((r, k) => {
          const pr = prog(f, r, r + 14, EASE.snap);
          if (pr >= 1) idx = k + 1;
          else if (pr > 0) {
            idx = k;
            rolar = pr;
          }
        });
        let velC = 0;
        if (ch.corre) {
          const ult = ch.c.length - 1;
          const pos = (ff: number) => prog(ff, ch.corre![0], ch.corre![1], EASE.inOut) * ult;
          const pz = pos(f);
          idx = Math.floor(pz);
          rolar = pz - idx;
          if (idx >= ult) {
            idx = ult;
            rolar = 0;
          }
          velC = Math.min(34, Math.abs(pos(f + 1) - pz) * fs * 0.25);
          // nenhum valor intermediário pode ficar legível: enquanto corre, desfoque vertical mínimo de 40 px
          const corrida = pz > 0.001 && pz < ult - 0.02;
          if (corrida) velC = Math.max(velC, 40);
        }
        const sai = ch.sai === undefined ? 0 : prog(f, ch.sai, ch.sai + 14, EASE.inOut);
        const vel = (ch.corre ? velC : Math.sin(rolar * Math.PI) * 16) + (1 - pe) * (slam ? 8 : 18) + sai * 20;
        // dígito de passagem do odômetro: também perde forma na horizontal e fica translúcido
        const passa = ch.corre ? Math.sin(prog(f, ch.corre[0], ch.corre[1], EASE.inOut) * Math.PI) : 0;
        return (
          <div key={i} style={{height: fs * 0.98, overflow: 'hidden', maxWidth: `${(1 - sai) * 0.75}em`, fontSize: fs, opacity: (1 - sai) * (1 - passa * 0.45), paddingRight: ch.pad ? fs * ch.pad * (1 - sai) : undefined}}>
            <Blur by={vel} bx={sai * 24 + passa * 8}>
              <div style={{transform: `translateY(${(1 - pe) * (slam ? 16 : 40) - (idx + rolar) * fs * 0.98}px)`}}>
                {ch.c.map((cc, k) => (
                  <div key={k} style={{...TYPE.display, fontSize: fs, lineHeight: `${fs * 0.98}px`, height: fs * 0.98, letterSpacing: -fs * 0.03, ...fill(!!ch.acento && k === ch.c.length - 1, ch.cor)}}>
                    {cc}
                  </div>
                ))}
              </div>
            </Blur>
          </div>
        );
      })}
    </div>
  );
};
