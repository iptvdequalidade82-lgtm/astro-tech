import React from 'react';
import {Img} from 'remotion';
import {Cam, Camada, COR, foto, Letreiro, Luz, Penumbra, seg, tremor, Tudo, Vinheta} from '../pecas/base';
import {fala, T} from '../tempos';
/** Rua em avanço contínuo: duas cópias em zoom, uma sempre entrando enquanto a outra some. */
const Rua: React.FC<{t: number; vel: number}> = ({t, vel}) => {
  const W = 3000, vx = 0.135 * W, vy = 0.545 * 1995;
  return <Tudo style={{background: '#2a3350'}}>{[0, 0.5].map((f) => {
    const p = (((t * vel + f) % 1) + 1) % 1, z = 1.02 * Math.pow(1.75, p), o = f === 0 ? 1 : Math.min(1, Math.sin(p * Math.PI) * 1.5);
    return <Img key={f} src={foto('rua-zoom.jpg')} style={{position: 'absolute', left: 0, top: 0, width: W, maxWidth: 'none', opacity: o, transformOrigin: `${vx}px ${vy}px`, transform: `translate(${330 - vx}px, ${1080 - vy}px) scale(${z})`}} />;
  })}</Tudo>;
};
/** 0 a 6 s: ela no sofá, o sofá dispara pela rua, "Calma!", e tudo volta para a sala. */
export const Sofa: React.FC<{t: number}> = ({t}) => {
  const vai = seg(t, T.rua, T.rua + 0.42, 0, 1, 'crashOut'), volta = seg(t, T.freia, T.freia + 0.34, 0, 1, 'whip'), fora = vai * (1 - volta);
  const sala = t < T.rua + 0.42 || t > T.freia;
  const naRua = t >= T.rua && t < T.freia + 0.34;
  const tr = tremor(t, 9 * fora), freada = seg(t, T.freia, T.freia + 0.16, 0, 1, 'whip') - seg(t, T.freia + 0.16, T.freia + 0.75, 0, 1, 'popOver');
  const z = 0.5 + seg(t, 0, 0.7, 0.75, 0, 'snapSettle') - seg(t, 0.7, T.rua, 0, 0.02, 'cruise') - 0.03 * fora + seg(t, T.freia, T.freia + 0.4, 0, 0.14, 'snapSettle') + seg(t, T.freia + 0.4, fala('Você') - 0.1, 0, 0.02, 'cruise') - seg(t, fala('Você') - 0.12, fala('Você') + 0.7, 0, 0.08, 'softInOut');
  const pulo = (u: number) => fora * [2.42, 2.98, 3.44].reduce((q, b) => q + (u > b && u < b + 0.3 ? Math.sin((u - b) / 0.3 * Math.PI) : 0), 0);
  const cam: Cam = {x: 2330 + seg(t, 0, 0.7, -60, 0, 'snapSettle'), y: 2846 - 960 / z + seg(t, 0, 0.7, -420, 0, 'snapSettle') - 30 * freada, z, dx: Math.sin(t * 1.1) * 12 + tr.x, dy: tr.y};
  const zs = (0.79 + (z - 0.5) * 0.5) * (1 + 2.4 * fora), camS: Cam = {x: 1470 + seg(t, 0, 6, 0, 60, 'cruise'), y: 2130 - 680 / zs, z: zs, dx: -(cam.dx ?? 0) * 0.6};
  return (
    <Tudo>
      {naRua && <Rua t={t} vel={1.15} />}
      {sala && <Tudo style={{opacity: seg(fora, 0.3, 0.85, 1, 0, 'softInOut'), filter: fora > 0.02 ? `blur(${fora * 18}px)` : undefined}}><Camada src="mulher-sala.jpg" w={3840} h={2860} cam={camS} par={1} /></Tudo>}
      {naRua && <div style={{position: 'absolute', inset: 0, opacity: fora * 0.5, background: 'linear-gradient(180deg, rgba(255,240,200,0) 40%, rgba(255,214,120,.5) 100%)', mixBlendMode: 'soft-light'}} />}
      <Penumbra h={880 - 200 * fora} o={0.78 - 0.22 * fora} />
      <Letreiro t={t} sai={T.rua - 0.02} y={236} tam={226} linhas={[[{t: -0.2, p: 'Atenção,'}]]} />
      {t > T.freia - 0.02 && <Letreiro t={t} sai={fala('Você') - 0.02} y={262} tam={340} rot={-3} x={0} linhas={[[{t: fala('Calma'), p: 'Calma!', cor: COR.amarelo}]]} />}
      <div style={{position: 'absolute', inset: 0, transformOrigin: '50% 100%', transform: `rotate(${fora * (2.2 * Math.sin(t * 6.5) + 1.2 * Math.sin(t * 11)) + 3 * freada}deg) scale(1.04)`}}>
      <Camada src="mulher-sofa.png" w={3840} h={1020} oy={1840} cam={{...cam, dy: (cam.dy ?? 0) - 46 * pulo(t) + 105 * fora}} par={1} />
      <Camada src="mulher-gente.png" w={2300} h={2160} ox={1200} oy={700} cam={{...cam, dy: (cam.dy ?? 0) - 74 * pulo(t - 0.05) + 84 * fora + 6 * Math.sin(t * 2.2)}} par={1.3} />
      </div>
      {/* sombras das árvores e postes passando enquanto o sofá corre */}
      {naRua && <div style={{position: 'absolute', inset: '-20% -60%', opacity: fora * 0.38, mixBlendMode: 'multiply', background: 'repeating-linear-gradient(105deg, rgba(20,30,80,0) 0 260px, rgba(20,30,80,.75) 330px 420px, rgba(20,30,80,0) 520px 760px)', transform: `translateX(${((t * 2600) % 760) - 380}px)`}} />}
      <Luz x={200 + 90 * t} y={420} o={0.3} />
      <Letreiro t={t} sai={T.rua - 0.02} y={470} tam={204} rot={-3} x={0} linhas={[[{t: T.carlopolis, p: 'Carlópolis!', cor: COR.amarelo}]]} sombra="0 8px 40px rgba(10,20,60,.75), 0 2px 6px rgba(10,20,60,.5)" />
      <Letreiro t={t} sai={T.freia + 0.06} y={226} tam={138} linhas={[[{t: fala('Está'), p: 'Está'}, {t: fala('precisando'), p: 'precisando'}], [{t: fala('ir'), p: 'ir'}, {t: fala('até'), p: 'até a'}], [{t: fala('farmácia'), p: 'farmácia?', cor: COR.amarelo, tam: 218}]]} />
      <Letreiro t={t} y={236} tam={168} linhas={[[{t: fala('Você'), p: 'Você'}, {t: fala('não'), p: 'não'}], [{t: fala('precisa'), p: 'precisa'}, {t: fala('nem'), p: 'nem'}]]} />
      <Vinheta />
    </Tudo>
  );
};
