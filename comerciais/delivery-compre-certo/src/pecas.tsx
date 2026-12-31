import React from 'react';
import {Img, staticFile} from 'remotion';
import {VERDE} from './config';
import {cantos, E, vai} from './mov';
export const img = (n: string) => staticFile(`img/${n}`);
export const Camada: React.FC<{s?: React.CSSProperties; children?: React.ReactNode}> = ({s, children}) => <div style={{position: 'absolute', inset: 0, ...s}}>{children}</div>;

const TAM = {pe: [580, 1305], novi: [930, 805], aten: [460, 865], cont: [560, 1160], ofer: [850, 700]} as const;
/** Mascote. (x, y) é onde cai o ponto (ax, ay) do recorte; escala em torno dele. Pisca nos tempos dados. */
export const Mascote: React.FC<{t: number; pose: keyof typeof TAM; x: number; y: number; k: number; ax: number; ay: number; rot?: number; sx?: number; sy?: number; pisca?: number[]; filtro?: string; op?: number; recorte?: string}> = ({t, pose, x, y, k, ax, ay, rot = 0, sx = 1, sy = 1, pisca = [], filtro, op = 1, recorte}) => {
  const [w, h] = TAM[pose]; let e = 0;
  for (const p of pisca) {const d = t - p; if (d >= 0 && d < 0.2) e = d < 0.034 ? 1 : d < 0.134 ? 2 : 1;}
  const resp = 1 + 0.007 * Math.sin(t * 3.1);
  return <div style={{position: 'absolute', left: x - ax, top: y - ay, width: w, height: h, transformOrigin: `${ax}px ${ay}px`, transform: `rotate(${rot}deg) scale(${k * sx},${k * sy * resp})`, filter: filtro, opacity: op, clipPath: recorte}}>
    {[0, 1, 2].map((i) => <Img key={i} src={img(`${pose}${i}.png`)} style={{position: 'absolute', inset: 0, width: w, height: h, visibility: i === e ? 'visible' : 'hidden'}} />)}
  </div>;
};

/** Texto pintado no asfalto. y0/y1: faixa na tela (perto/longe); larg: largura na tela, medida no meio. */
export const Pintura: React.FC<{t: number; txt: string; em: number; ate?: number; y0: number; y1: number; larg: number; cor?: string; h0?: number; cx?: number}> = ({t, txt, em, ate = 99, y0, y1, larg, cor = '#fff', h0 = 960, cx = 540}) => {
  if (t < em || t > ate + 0.2) return null;
  const W = 1000, H = 190, ym = (y0 + y1) / 2, r = (y: number) => (y - h0) / (ym - h0), l = (y: number) => (larg / 2) * r(y);
  const m = cantos(W, H, [[cx - l(y1), y1], [cx + l(y1), y1], [cx + l(y0), y0], [cx - l(y0), y0]]);
  const p = vai(t, em, 0.24, 0, 104, E.cruza), out = vai(t, ate, 0.16, 0, 104, E.sai);
  return <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, transformOrigin: '0 0', transform: m, clipPath: `inset(-12% ${100 - p}% -14% ${out}%)`}}>
    <div style={{position: 'absolute', inset: '-24px 0 -26px 0', WebkitMaskImage: `url(${img('desgaste.png')})`, WebkitMaskSize: '620px 300px', opacity: 0.96}}>
      <svg width={W} height={H + 50} viewBox={`0 -24 ${W} ${H + 50}`}><text x={0} y={166} textLength={W} lengthAdjust="spacingAndGlyphs" fontFamily="Pop" fontWeight={900} fontSize={205} fill={cor}>{txt}</text></svg>
    </div>
  </div>;
};

/** Poeira real de batida: nuvens que abrem e somem. */
export const Poeira: React.FC<{t: number; em: number; x: number; y: number; k?: number}> = ({t, em, x, y, k = 1}) => {
  const d = t - em; if (d < 0 || d > 1.3) return null;
  return <>{[-1, -0.62, -0.28, 0.3, 0.66, 1].map((s, i) => {
    const a = vai(d, 0, 1.0, 0.1, 1), w = (150 + 270 * a) * k * (0.8 + 0.25 * ((i * 7) % 3));
    return <Img key={i} src={img(`po${i % 3}.png`)} style={{position: 'absolute', width: w * 1.5, height: w * 0.72, left: x + s * (120 + 330 * a) * k - w * 0.75, top: y - w * 0.52 - 26 * a, opacity: 0.85 * (1 - vai(d, 0.12, 1.1, 0, 1, E.deriva)), transform: `scaleX(${s < 0 ? -1 : 1})`}} />;
  })}</>;
};

export const Logo: React.FC<{w: number; cor: 'navy' | 'white'; giro?: number}> = ({w, cor, giro = 0}) => <div style={{width: w, textAlign: 'center'}}>
  <Img src={img('cmark.png')} style={{width: w * 0.62, display: 'block', margin: '0 auto', transform: `rotate(${giro}deg)`}} />
  <Img src={img(`lt_${cor}.png`)} style={{width: w, display: 'block', marginTop: w * 0.01}} />
</div>;

/** Sublinhado de pincel, igual ao dos posts da loja. */
export const Traco: React.FC<{w: number; p: number; cor?: string; s?: React.CSSProperties}> = ({w, p, cor = VERDE, s}) => <svg width={w} height={w * 0.07} viewBox="0 0 600 42" style={{display: 'block', clipPath: `inset(-20% ${100 - p * 100}% -20% 0)`, ...s}}><path d="M4 34 C150 6 430 0 596 20 C430 14 170 20 12 40 C2 42 -2 38 4 34Z" fill={cor} /></svg>;
