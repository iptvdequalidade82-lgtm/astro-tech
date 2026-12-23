import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {CENA, COR, T} from '../config';
import {anim} from '../lib/motion';
import {CruzAbre} from '../pecas/CruzAbre';
import {Fala} from '../pecas/Fala';
import {Fundo} from '../pecas/Fundo';
import {GOLPE, Orbita} from '../pecas/Orbita';
import {afunda, type PoseQueCai} from '../Palco';
import type {Cena} from '../tipos';

const FIM = CENA.c3;
const CAI = GOLPE + 3;
const POUSO = CAI + 6;
const PERNAS = T('precisa');

/** O texto fica atrás dela: ela cai na frente de "Calma!" e a perna sobe na frente da frase. */
const Atras: React.FC = () => {
  const f = useCurrentFrame();
  if (f < GOLPE || f >= FIM) return null;
  const a = afunda(f);
  const calma = anim(f, {from: 0.55, to: 1, start: GOLPE - 1, frames: 10, ease: 'crashIn'});
  const sai = anim(f, {from: 0, to: 1, start: T('Você') - 11, frames: 6, ease: 'accelExit'});
  return (
    <>
      <CruzAbre em={GOLPE} x={540} y={700}>
        <Fundo cor="amarelo" />
      </CruzAbre>
      <Orbita camada="voo" />
      <CruzAbre em={GOLPE} x={540} y={700}>
        {sai < 1 && (
        <AbsoluteFill style={{opacity: 1 - sai, transformOrigin: '540px 520px', transform: `translateY(${a * 26 - sai * 90}px) scale(${calma + (f - GOLPE) * 0.0015})`}}>
          <Fala y={370} tamanho={292} x={-100} cor={COR.vermelho} linhas={[[{t: 'Calma!', f: GOLPE - 12}]]} />
        </AbsoluteFill>
      )}
      </CruzAbre>
      <Fala
        y={236}
        tamanho={118}
        x={72}
        alinhar="right"
        linhas={[
          [{t: 'Você', f: T('Você')}, {t: 'não', f: T('Você') + 3}, {t: 'precisa', f: T('precisa')}],
          [{t: 'nem', f: T('nem')}, {t: 'sair', f: T('sair') - 4}, {t: 'do', f: T('do') - 4}],
          [{t: 'sofá!', f: T('sofá'), cor: COR.vermelho, escala: 2.2}],
        ]}
      />
    </>
  );
};

const Frente: React.FC = () => null;

const poses: PoseQueCai[] = [
  {f: CAI, pose: 'deitada', queda: {de: 1250, frames: POUSO - CAI}},
  {f: PERNAS, pose: 'pernasProAlto'},
];

export const cena2: Cena = {
  poses,
  impulsos: [{f: POUSO, forca: 1.5}, {f: PERNAS, forca: 0.35}, {f: T('sofá'), forca: 0.3}],
  camera: [
    {f: GOLPE, x: 540, y: 872, z: 1.02},
    {f: CAI + 2, x: 540, y: 790, z: 0.94, ease: 'glide'},
    {f: POUSO + 2, x: 560, y: 945, z: 1.16, ease: 'gentleIn'},
    {f: POUSO + 11, x: 552, y: 895, z: 1.09, ease: 'softLand'},
    {f: PERNAS - 1, x: 550, y: 893, z: 1.12, ease: 'cruise'},
    {f: PERNAS + 9, x: 545, y: 838, z: 1.03, ease: 'softLand'},
    {f: T('sofá') - 2, x: 545, y: 838, z: 1.06, ease: 'cruise'},
    {f: T('sofá') + 6, x: 545, y: 850, z: 1.14, ease: 'snapSettle'},
    {f: FIM - 1, x: 545, y: 852, z: 1.155, ease: 'cruise'},
  ],
  Atras,
  Frente,
};
