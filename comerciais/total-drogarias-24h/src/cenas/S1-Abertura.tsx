import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, CUT, W} from '../config';
import {Center, type Cena} from '../kit/base';
import {FundoNoite} from '../kit/fundos';
import {Aneis, Carimbo, Clarao, Fita, Grito, Impacto, LuzSirene, Risco, Vinheta, acende, luz, tremor} from '../kit/sirene';
import {EASE, clamp01, lerp, prog, tw} from '../lib/motion';

/** A lâmpada liga aqui, falha uma vez e firma. */
const LIGA = 14;
/** As fitas abrem caminho para o título. */
const ABRE = W('atencao') - 15;

/** Silhueta da cidade ao pé da tela; as janelas acendem quando ela é chamada. */
const CASAS = [
  // x, largura, altura da parede, altura do telhado (0 = laje)
  [-30, 170, 150, 62], [128, 130, 232, 0], [246, 176, 128, 70], [408, 120, 290, 0], [516, 190, 158, 74],
  [694, 128, 214, 0], [812, 168, 138, 66], [968, 150, 250, 0],
] as const;
const CHAO = 1800;
const Cidade: React.FC<{f: number; on: number}> = ({f, on}) => {
  const l = luz(f);
  const palma = (x: number, h: number, k: number) => (
    <g key={x} transform={`translate(${x} ${CHAO - h}) rotate(${Math.sin(f / 34 + x) * 1.6})`} fill="none" stroke="#150102" strokeLinecap="round">
      <path d={`M0 0Q${10 * k} ${h / 2} 0 ${h}`} strokeWidth={10} />
      {[-196, -170, -142, -112, -84, -52, -20, 12].map((g, i) => {
        const a = (g * Math.PI) / 180;
        const r = (96 + (i % 3) * 14) * k;
        const cx = Math.cos(a) * r;
        const cy = Math.sin(a) * r * 0.62 + 30;
        const mx = Math.cos(a) * r * 0.55;
        const my = Math.sin(a) * r * 0.72 - 20;
        return <path key={i} d={`M0 0Q${mx} ${my - 11} ${cx} ${cy}Q${mx * 0.9} ${my + 17} 0 0Z`} fill="#150102" strokeWidth={3} strokeLinejoin="round" />;
      })}
    </g>
  );
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', left: 0, top: 0}}>
      <defs>
        <linearGradient id="s1casa" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2A0305" />
          <stop offset="1" stopColor="#0C0001" />
        </linearGradient>
      </defs>
      {palma(232, 372, 1)}
      {palma(676, 330, 0.9)}
      {palma(1010, 400, 1.05)}
      {CASAS.map(([x, w, h, t], i) => {
        const topo = CHAO - h;
        const contorno = t ? `M${x - 12} ${topo}L${x + w / 2} ${topo - t}L${x + w + 12} ${topo}` : `M${x} ${topo}H${x + w}`;
        const janelas: React.ReactNode[] = [];
        const cols = w > 150 ? 3 : 2;
        const rows = Math.max(1, Math.floor((h - 60) / 72));
        for (let r = 0; r < rows; r++)
          for (let c = 0; c < cols; c++) {
            const s = Math.abs(Math.sin((i + 1) * 17.3 + r * 5.1 + c * 9.7));
            if (s < 0.22) continue;
            const at = W('sena') + 2 + s * 34;
            const a = prog(f, at, at + 5);
            janelas.push(<rect key={`${r}-${c}`} x={x + ((c + 0.5) * w) / cols - 13} y={topo + 26 + r * 72} width={26} height={34} rx={3} fill={s > 0.72 ? C.cyan : C.paper} opacity={0.07 + a * 0.78} />);
          }
        return (
          <g key={i}>
            <path d={`${contorno}V${CHAO + 130}H${x}Z`} fill="url(#s1casa)" />
            <path d={contorno} fill="none" stroke={C.redHi} strokeWidth={4} strokeLinejoin="round" opacity={l.vermelho * on * 0.9} />
            <path d={contorno} fill="none" stroke={C.cyan} strokeWidth={4} strokeLinejoin="round" opacity={l.ciano * on * 0.9} />
            {janelas}
          </g>
        );
      })}
    </svg>
  );
};

export const S1: Cena = ({f}) => {
  const on = acende(f, LIGA);
  const l = luz(f);
  const abre = prog(f, ABRE, ABRE + 20, EASE.snap);
  const t = [tremor(f, W('atencao'), 0.8), tremor(f, W('sena'), 1.1), tremor(f, W('madureira'), 1.3)];
  const sx = t.reduce((a, b) => a + b.x, 0);
  const sy = t.reduce((a, b) => a + b.y, 0);
  const push = tw(f, W('atencao'), CUT.s2 + 20, 1, 1.045, EASE.soft);
  const ruim = 0.14 * (1 - on); // penumbra antes da luz
  return (
    <AbsoluteFill style={{background: C.night, overflow: 'hidden'}}>
      <FundoNoite f={f} />
      <AbsoluteFill style={{transform: `translate(${sx * 0.5}px, ${sy * 0.5}px)`}}>
        <Clarao cor="vermelho" x={540} y={1050} size={2200} opacity={0.3 * on} />
        <LuzSirene f={f} on={on} />
        <Aneis f={f} at={LIGA + 8} y={880} cada={40} />
        <Cidade f={f} on={on} />
      </AbsoluteFill>
      <Risco cor="vermelho" x={330} y={880} w={2000} opacity={Math.pow(l.vermelho, 5) * on * 0.7} />
      <Risco cor="ciano" x={750} y={880} w={2000} opacity={Math.pow(l.ciano, 5) * on * 0.7} />

      <AbsoluteFill style={{transform: `translate(${sx}px, ${sy}px) scale(${push})`, transformOrigin: '540px 880px'}}>
        <Clarao cor="branco" x={540} y={900} size={1500} opacity={0.34 * tw(f, W('madureira') + 2, W('madureira') + 18, 1, 0) * (f >= W('madureira') + 2 ? 1 : 0)} />
        <Impacto f={f} at={W('atencao') + 2} y={640} rx={450} ry={90} />
        <Impacto f={f} at={W('sena') + 2} y={870} rx={440} ry={140} />
        <Impacto f={f} at={W('madureira') + 2} y={1075} rx={460} ry={90} n={28} alcance={230} />
        <Center y={560}>
          <Carimbo f={f} at={W('atencao')}>
            <Grito size={160} f={f} on={on}>ATENÇÃO,</Grito>
          </Carimbo>
        </Center>
        <Center y={716}>
          <Carimbo f={f} at={W('sena')} de={1.9} rot={4}>
            <Grito size={312} cor="ciano" f={f} on={on * 0.6} prof={0.06}>SENA</Grito>
          </Carimbo>
        </Center>
        <Center y={1010}>
          <Carimbo f={f} at={W('madureira')} de={1.8} rot={-3}>
            <Grito size={135} cor="ciano" f={f} on={on * 0.6}>MADUREIRA!</Grito>
          </Carimbo>
        </Center>
      </AbsoluteFill>

      <Vinheta k={0.55} />
      {/* fitas: fecham a passagem no primeiro quadro e correm para as bordas quando a voz chama */}
      <Fita f={f * 1.8 + 60} dir={-1} y={lerp(790, 1790, abre)} h={lerp(170, 150, abre)} rot={lerp(15, -4, abre)} enter={1} c1={C.cyan} c2={C.ink} texto="ATENÇÃO" corTexto={C.cyan} />
      <Fita f={f * 1.8} y={lerp(790, -38, abre)} h={lerp(170, 150, abre)} rot={lerp(-15, -4, abre)} enter={lerp(0.52, 1, prog(f, -2, 13, EASE.out))} texto="ATENÇÃO" />
      <AbsoluteFill style={{background: '#0A0001', opacity: ruim}} />
      <Clarao cor="branco" x={540} y={-60} size={2200} opacity={0.5 * clamp01(1 - (f - LIGA) / 7) * (f >= LIGA ? 1 : 0)} />
    </AbsoluteFill>
  );
};
