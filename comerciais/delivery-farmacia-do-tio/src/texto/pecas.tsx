import React from 'react';
import {COR} from '../config';
import {compor, type Peso} from '../marca/tipo';

export type Pose = {x?: number; y?: number; giro?: number; sx?: number; sy?: number; s?: number; skew?: number; op?: number};
/** Grupo com transformação em torno de (cx, cy). */
export const G: React.FC<Pose & {cx?: number; cy?: number; children?: React.ReactNode}> = ({x = 0, y = 0, giro = 0, sx = 1, sy = 1, s = 1, skew = 0, op = 1, cx = 0, cy = 0, children}) =>
  op <= 0.001 ? null : <g opacity={op < 1 ? op : undefined} transform={`translate(${cx + x} ${cy + y}) rotate(${giro}) skewX(${skew}) scale(${sx * s} ${sy * s}) translate(${-cx} ${-cy})`}>{children}</g>;

type LinhaProps = {
  texto: string; peso?: Peso; tam: number; track?: number;
  x: number; y: number; ancora?: 'e' | 'm' | 'd'; // y = linha de base; x = esquerda, meio ou direita da TINTA
  cor?: string; contorno?: string | null; traco?: number;
  letra?: (i: number, n: number) => Pose;
};
/** Linha de texto em vetor, letra a letra. O contorno de todas as letras fica atrás de todas elas. */
export const Linha: React.FC<LinhaProps> = ({texto, peso = 900, tam, track = 0, x, y, ancora = 'm', cor = COR.azul, contorno = COR.branco, traco = 30, letra}) => {
  const c = compor(texto, peso, tam, track), e = c.escala, x0 = x - (ancora === 'm' ? c.largura / 2 : ancora === 'd' ? c.largura : 0);
  const camada = (tipo: 'c' | 't') => c.letras.map((l, i) => {
    const p = letra ? letra(i, c.letras.length) : {};
    const mx = ((l.bb[0] + l.bb[2]) / 2) * e, my = -c.versal * 0.4;
    return <G key={tipo + i} {...p} x={x0 + l.x * e + (p.x ?? 0)} y={y + (p.y ?? 0)}>
      <g transform={`translate(${mx} ${my})`}><g transform={`translate(${-mx} ${-my}) scale(${e})`}>
        {tipo === 'c' ? <path d={l.d} fill={contorno!} stroke={contorno!} strokeWidth={traco / e} strokeLinejoin="round" /> : <path d={l.d} fill={cor} />}
      </g></g>
    </G>;
  });
  return <>{contorno ? camada('c') : null}{camada('t')}</>;
};

type TarjaProps = {
  texto: string; tam: number; cx: number; cy: number; cor?: string; base?: string; tinta?: string; peso?: Peso; track?: number;
  px?: number; py?: number; abre?: number; afunda?: number; letra?: LinhaProps['letra']; antes?: React.ReactNode; folgaE?: number; borda?: string | null;
};
/** Medidas externas de uma tarja (para conferir margens). */
export const medidaTarja = (texto: string, tam: number, px = tam * 0.26, folgaE = 0, peso: Peso = 900, track = 0) => compor(texto, peso, tam, track).largura + 2 * px + folgaE;
/** Tarja das artes da farmácia: bloco cheio com um "calço" escuro embaixo. abre 0→1 desenrola da esquerda. afunda = px que o topo cede no meio. */
export const Tarja: React.FC<TarjaProps> = ({texto, tam, cx, cy, cor = COR.azul, base = COR.azulEscuro, tinta = COR.amarelo, peso = 900, track = 0, px = tam * 0.26, py = tam * 0.2, abre = 1, afunda = 0, letra, antes, folgaE = 0, borda = COR.branco}) => {
  const c = compor(texto, peso, tam, track), w = c.largura + 2 * px + folgaE, desc = /[gjpqy,]/.test(texto) ? tam * 0.1 : 0, h = c.versal + 2 * py + desc, r = Math.min(26, h * 0.2);
  const e = cx - w / 2, wa = Math.max(2 * r, w * abre), d = e + wa, top = cy - h / 2, bot = cy + h / 2;
  const forma = (dy: number) => `M${e + r} ${top + dy}Q${(e + d) / 2} ${top + dy + afunda * 2} ${d - r} ${top + dy}Q${d} ${top + dy} ${d} ${top + dy + r}V${bot + dy - r}Q${d} ${bot + dy} ${d - r} ${bot + dy}H${e + r}Q${e} ${bot + dy} ${e} ${bot + dy - r}V${top + dy + r}Q${e} ${top + dy} ${e + r} ${top + dy}Z`;
  if (abre <= 0.001) return null;
  return <>
    {borda ? <path d={forma(0)} fill={borda} stroke={borda} strokeWidth={20} strokeLinejoin="round" /> : null}
    {borda ? <path d={forma(12)} fill={borda} stroke={borda} strokeWidth={20} strokeLinejoin="round" /> : null}
    <path d={forma(12)} fill={base} />
    <path d={forma(0)} fill={cor} />
    {antes}
    <Linha texto={texto} peso={peso} tam={tam} track={track} ancora="e" x={e + px + folgaE} y={cy + (c.versal - desc) / 2 + afunda} cor={tinta} contorno={null} letra={letra} />
  </>;
};
