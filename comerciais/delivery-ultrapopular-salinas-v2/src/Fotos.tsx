import React from 'react';
import {Img} from 'remotion';
import {img} from './Muro';
/** Sombra projetada no muro: a própria foto em preto, desfocada e deslocada pelo sol. */
const Sombra: React.FC<{src: string; w: number; h: number; dx: number; dy: number; b?: number; o?: number}> = ({src, w, h, dx, dy, b = 16, o = 0.42}) => (
  <Img src={img(src)} style={{position: 'absolute', left: 0, top: 0, width: w, height: h, transform: `translate(${dx}px,${dy}px)`, filter: `brightness(0) blur(${b}px)`, opacity: o}} />
);
type Pos = {x: number; y: number; s: number; r?: number};
const ponto = (p: Pos, px: number, py: number): React.CSSProperties => ({position: 'absolute', left: 0, top: 0, transformOrigin: `${px}px ${py}px`, transform: `translate(${p.x - px}px,${p.y - py}px) rotate(${p.r ?? 0}deg) scale(${p.s})`});

/** (x, y) é o ponto onde a argola fica pendurada. */
export const Chaves: React.FC<Pos & {sombra?: number}> = ({sombra = 1, ...p}) => (
  <div style={{...ponto(p, 299, 56), width: 600, height: 1000}}>
    {sombra > 0 && <Sombra src="chaves.png" w={600} h={1000} dx={70 * sombra} dy={60 * sombra} b={14} />}
    <Img src={img('chaves.png')} style={{position: 'absolute', filter: 'contrast(1.08) saturate(1.15) brightness(1.06)'}} />
  </div>
);
/** Mão segurando as chaves; `bal` é o ângulo do pêndulo. */
export const MaoChave: React.FC<Pos & {bal: number; semChave?: boolean}> = ({bal, semChave, ...p}) => (
  <div style={{...ponto(p, 1549, 616), width: 1700, height: 1100}}>
    <Sombra src="mao-chave.png" w={1700} h={1100} dx={80} dy={90} b={20} />
    {!semChave && <Chaves x={1549} y={616} s={1} r={bal} />}
    <Img src={img('mao-chave.png')} style={{position: 'absolute', filter: 'contrast(1.05) brightness(1.04)'}} />
  </div>
);
/** Mão com o iPhone. (x, y) é o centro do aparelho; r = 0 deixa o celular em pé. A tela recebe 600 x 1240. */
export const MaoCelular: React.FC<Pos & {children: React.ReactNode; brilho?: number}> = ({children, brilho = 0, ...p}) => (
  <div style={{...ponto(p, 0, 0)}}>
    <div style={{position: 'absolute', left: 0, top: 0, transform: 'scaleX(-1) rotate(-29deg)'}}>
      <div style={{position: 'absolute', left: -1293, top: -835, width: 2060, height: 1920}}>
        <Sombra src="mao-celular.png" w={2060} h={1920} dx={-109} dy={31} b={26} o={0.5} />
      </div>
    </div>
    <div style={{position: 'absolute', left: 0, top: 0, width: 600, height: 1240, transformOrigin: '0 0', transform: 'matrix3d(1.1767689,0.05226522,0,2.0101425e-05,0.014135597,1.1744215,0,-3.9633953e-05,0,0,1,0,-367.17831,-759.94232,0,1)', borderRadius: 74, overflow: 'hidden', background: '#000'}}>{children}</div>
    <div style={{position: 'absolute', left: 0, top: 0, transform: 'scaleX(-1) rotate(-29deg)'}}>
      <Img src={img('mao-celular.png')} style={{position: 'absolute', left: -1293, top: -835, maxWidth: 'none', filter: 'contrast(1.1) saturate(1.12) brightness(.97)'}} />
    </div>
    <div style={{position: 'absolute', left: 0, top: 0, width: 600, height: 1240, transformOrigin: '0 0', transform: 'matrix3d(1.1767689,0.05226522,0,2.0101425e-05,0.014135597,1.1744215,0,-3.9633953e-05,0,0,1,0,-367.17831,-759.94232,0,1)', borderRadius: 74, overflow: 'hidden', opacity: 0.55}}>
      <div style={{position: 'absolute', left: -740 + brilho * 1800, top: -250, width: 215, height: 1800, transform: 'rotate(24deg)', background: 'linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,.5), rgba(255,255,255,0))'}} />
    </div>
  </div>
);
/** Mão entregando a sacola com o adesivo da loja. (x, y) é o ponto da pegada. */
export const Sacola: React.FC<Pos & {bal?: number; sombra?: number}> = ({bal = 0, sombra = 1, ...p}) => (
  <div style={{...ponto({...p, r: (p.r ?? 0) + bal}, 800, 300), width: 1314, height: 1500}}>
    <Sombra src="sacola.png" w={1314} h={1500} dx={80 * sombra} dy={70 * sombra} b={24} o={0.45} />
    <Img src={img('sacola.png')} style={{position: 'absolute', filter: 'contrast(1.06) saturate(1.18) brightness(1.05)'}} />
  </div>
);
export const Produto: React.FC<Pos & {n: 'xampu' | 'dental' | 'hidratante' | 'curativo'; h: number; piso?: boolean; o?: number}> = ({n, h, piso, o = 1, ...p}) => {
  const w = h * {xampu: 387 / 1200, dental: 429 / 1200, hidratante: 428 / 1200, curativo: 659 / 710}[n];
  return (
    <div style={{...ponto(p, w / 2, piso ? h : h / 2), width: w, height: h, opacity: o}}>
      {piso ? <div style={{position: 'absolute', left: -w * 0.08, bottom: -h * 0.035, width: w * 1.3, height: h * 0.085, borderRadius: '50%', background: 'rgba(60,20,0,.62)', filter: 'blur(9px)'}} /> : <Sombra src={n + '.png'} w={w} h={h} dx={46} dy={46} b={18} o={0.38} />}
      <Img src={img(n + '.png')} style={{position: 'absolute', width: w, height: h}} />
    </div>
  );
};
