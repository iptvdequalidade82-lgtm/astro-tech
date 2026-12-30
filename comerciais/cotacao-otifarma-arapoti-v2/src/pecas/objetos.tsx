import React from 'react';
import {Img} from 'remotion';
import {matriz} from '../lib/homografia';
import {real} from './base';
export type Pose = {x: number; y: number; s: number; r: number};
/** Recorte de foto preso por um ponto (cx, cy da foto original) à pose da tela, com a sombra projetada atrás. */
const Recorte: React.FC<{n: string; w: number; h: number; cx: number; cy: number; pose: Pose; pad: number; sombra?: [number, number, number]; atras?: React.ReactNode; children?: React.ReactNode}> = ({n, w, h, cx, cy, pose, pad, sombra = [40, 60, 0.5], atras, children}) => {
  const base: React.CSSProperties = {position: 'absolute', left: pose.x - cx, top: pose.y - cy, width: w, height: h, transformOrigin: `${cx}px ${cy}px`, transform: `rotate(${pose.r}deg) scale(${pose.s})`};
  return (<>
    {sombra[2] > 0 && <div style={{...base, left: (base.left as number) + sombra[0], top: (base.top as number) + sombra[1]}}><Img src={real(`${n}-sombra.png`)} style={{position: 'absolute', left: -pad, top: -pad, width: w + 2 * pad, height: h + 2 * pad, opacity: sombra[2]}} /></div>}
    <div style={base}>{atras}<Img src={real(`${n}.png`)} style={{position: 'absolute', left: 0, top: 0, width: w, height: h}} />{children}</div>
  </>);
};
const PAPEL = matriz(678, 957, [[381, 575.9], [1043.2, 425.6], [1236.6, 1391.4], [567, 1513.4]]);
export const MaoPapel: React.FC<{pose: Pose; children: React.ReactNode; preso?: React.ReactNode; sombra?: [number, number, number]}> = ({pose, children, preso, sombra}) => (
  <Recorte n="papel-mao" w={1500} h={1998} cx={808} cy={976} pose={pose} pad={102} sombra={sombra}>
    <div style={{position: 'absolute', left: 0, top: 0, width: 678, height: 957, transformOrigin: '0 0', transform: PAPEL, mixBlendMode: 'multiply'}}>{children}</div>
    <Img src={real('papel-dedos.png')} style={{position: 'absolute', left: 0, top: 0, width: 1500, height: 1998}} />{preso}
  </Recorte>
);
const ZT = 2.4, TELA = matriz(393 * ZT, 852 * ZT, [[846.75, 1005], [1560.75, 1002], [1557.75, 2568], [837, 2556.75]]);
export const MaoIphone: React.FC<{pose: Pose; children: React.ReactNode; sombra?: [number, number, number]; brilho?: number}> = ({pose, children, sombra, brilho = 0.5}) => (
  <Recorte n="iphone-mao" w={2400} h={3600} cx={1201} cy={1783} pose={pose} pad={138} sombra={sombra} atras={
    <div style={{position: 'absolute', left: 0, top: 0, width: 393 * ZT, height: 852 * ZT, transformOrigin: '0 0', transform: TELA, background: '#000', overflow: 'hidden', borderRadius: 40 * ZT}}>
      <div style={{width: 393, height: 852, zoom: ZT, position: 'relative', overflow: 'hidden'} as React.CSSProperties}>{children}<div style={{position: 'absolute', left: 134, top: 12, width: 125, height: 36, borderRadius: 18, background: '#05060A'}}><div style={{position: 'absolute', right: 11, top: 12, width: 12, height: 12, borderRadius: 6, background: 'radial-gradient(circle at 40% 40%, #26345c, #0a0d16 70%)'}} /></div></div>
      <div style={{position: 'absolute', inset: 0, opacity: brilho, background: 'linear-gradient(118deg, rgba(255,255,255,.20) 0%, rgba(255,255,255,.05) 26%, rgba(255,255,255,0) 26.4%)'}} />
    </div>} />
);
export const MaoSacola: React.FC<{pose: Pose; sombra?: [number, number, number]}> = (p) => <Recorte n="sacola-mao" w={1800} h={2400} cx={900} cy={860} pad={120} {...p} />;
/** Etiqueta kraft pendurada: gira pelo ponto em que o barbante prende. `fio` = barbante à mostra, em px da foto. */
export const Etiqueta: React.FC<{x: number; y: number; s: number; r: number; fio: number; children: React.ReactNode; sombra?: number}> = ({x, y, s, r, fio, children, sombra = 0.5}) => { const topo = 1470 - fio; return (
  <div style={{position: 'absolute', left: x - 345, top: y, width: 695, height: 2571 - topo, transformOrigin: '345px 0', transform: `scale(${s}) rotate(${r}deg)`}}>
    <div style={{position: 'absolute', left: 0, top: 0, width: 695, height: 2571 - topo, overflow: 'visible', transform: 'translate(16px,24px)', opacity: sombra, clipPath: 'inset(0 -80px -120px -80px)'}}><Img src={real('etiqueta-sombra.png')} style={{position: 'absolute', left: -42, top: -42 - topo, width: 695 + 84, height: 2571 + 84}} /></div>
    <div style={{position: 'absolute', inset: 0, overflow: 'hidden'}}><Img src={real('etiqueta.png')} style={{position: 'absolute', left: 0, top: -topo, width: 695, height: 2571}} /></div>
    <div style={{position: 'absolute', left: 83, top: 1640 - topo, width: 530, height: 800, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', mixBlendMode: 'multiply'}}>{children}</div>
  </div>); };
