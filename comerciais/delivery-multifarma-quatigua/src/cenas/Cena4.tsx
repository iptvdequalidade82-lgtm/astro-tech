import React from 'react';
import {Img, staticFile, useCurrentFrame} from 'remotion';
import {CENA, COR, T} from '../config';
import {anim, keys} from '../lib/motion';
import {Borrao, borrao, Mundo, afunda} from '../Palco';
import {Casa} from '../pecas/Casa';
import {Frase} from '../pecas/Frase';
import {Fundo} from '../pecas/Fundo';
import type {Cena} from '../tipos';

const INI = CENA.c4;
const FIM = CENA.c5;

/** A moto já vem chegando no fim da cena 3. */
export const CHEGA = INI - 7;
export const FREIA = CHEGA + 13;
export const LANCA = FREIA + 3;
export const POUSA = LANCA + 14;
const PARTE = FREIA + 9;
const CONFORTO = T('conforto');
export const TELHADO = T('casa') + 1;

const MOTO = {w: 940, h: 940 * (594 / 639), chao: 1196};
const ASSENTO = 1262;

const Moto: React.FC = () => {
  const f = useCurrentFrame();
  if (f < CHEGA || f > PARTE + 16) return null;
  const onde = (g: number) => keys(g, [[CHEGA, -1150], [FREIA, 250, 'whip'], [PARTE - 3, 262, 'cruise'], [PARTE, 226, 'glide'], [PARTE + 15, 2300, 'gentleIn']]);
  const x = onde(f);
  const vel = onde(f + 0.5) - onde(f - 0.5);
  // Salta como quem passa numa lombada, bate no chão e segue.
  const y = keys(f, [[CHEGA, 40], [CHEGA + 5, -120, 'glide'], [CHEGA + 10, 0, 'gentleIn'], [CHEGA + 12, 16, 'glide'], [CHEGA + 17, 0, 'softInOut'], [PARTE, 0], [PARTE + 6, -26, 'glide'], [PARTE + 12, 0, 'gentleIn']]);
  const freio = keys(f, [[CHEGA, -13], [CHEGA + 8, -5, 'softInOut'], [FREIA, 9, 'glide'], [FREIA + 6, 0, 'softInOut'], [PARTE, 0]]);
  const empina = keys(f, [[PARTE - 3, 0], [PARTE + 4, -13, 'glide'], [PARTE + 15, -3, 'softInOut']]);
  const motor = Math.sin(f * 2.4) * 1.6;
  const rastro = f < FREIA ? anim(f, {from: 1, to: 0, start: FREIA - 6, frames: 6, ease: 'accelExit'}) : anim(f, {from: 0, to: 1, start: PARTE + 5, frames: 4});
  return (
    <Mundo>
      <Borrao id="borrao-moto" x={vel} y={0} />
      <div style={{position: 'absolute', left: -3000, top: -2000, width: 7000, height: 2000 + ASSENTO, overflow: 'hidden'}}>
        <div style={{position: 'absolute', left: 3000 + x - MOTO.w / 2, top: 2000 + MOTO.chao - MOTO.h + y + motor, width: MOTO.w, height: MOTO.h}}>
          {[[0.3, 420, 20], [0.45, 620, 26], [0.62, 340, 18]].map(([v, l, h]) => (
            <div key={v} style={{position: 'absolute', right: MOTO.w * 1.02, top: MOTO.h * v, width: l * rastro, height: h, borderRadius: h, background: '#fff'}} />
          ))}
          <div style={{position: 'absolute', inset: 0, filter: borrao('borrao-moto', vel, 0), transformOrigin: '13% 95%', transform: `rotate(${empina}deg)`}}>
            <Img src={staticFile('obj/moto.png')} style={{width: '100%', height: '100%', transformOrigin: '87% 95%', transform: `rotate(${freio}deg)`}} />
          </div>
        </div>
      </div>
    </Mundo>
  );
};

const SACOLA = {w: 216, h: 216 * (941 / 564), x: 1088, base: 1226};

const Sacola: React.FC = () => {
  const f = useCurrentFrame();
  if (f < LANCA || f >= FIM) return null;
  const t = Math.min(1, (f - LANCA) / (POUSA - LANCA));
  const onde = (g: number) => keys(g, [[LANCA, 60], [POUSA, SACOLA.x, 'whip']]);
  const x = onde(f);
  // Parábola: sai do baú, passa abaixo do texto e cai no assento já do lado dela, sem cruzar o rosto.
  const y = 640 + (SACOLA.base - 640) * t - 4 * 330 * t * (1 - t);
  const vx = f < POUSA ? onde(f + 0.5) - onde(f - 0.5) : 0;
  const vy = f < POUSA ? (SACOLA.base - 640 - 4 * 330 * (1 - 2 * t)) / (POUSA - LANCA) : 0;
  const gira = keys(f, [[LANCA, -30], [POUSA, 360, 'glide'], [POUSA + 3, 366, 'glide'], [POUSA + 13, 363, 'popOver']]);
  const amassa = keys(f, [[LANCA, 0.12], [POUSA, 0.1, 'cruise'], [POUSA + 2, -0.24, 'glide'], [POUSA + 6, 0.1, 'softInOut'], [POUSA + 11, 0, 'softInOut']]);
  const tam = anim(f, {from: 0.5, to: 1, start: LANCA, frames: 8, ease: 'glide'});
  const pousou = f >= POUSA;
  return (
    <Mundo>
      <Borrao id="borrao-sacola" x={vx} y={vy} />
      {pousou && <Img src={staticFile('img/sacola-sombra.png')} style={{position: 'absolute', left: -210, top: 936, width: 1500, height: 504}} />}
      {pousou && <div style={{position: 'absolute', left: SACOLA.x - 135, top: SACOLA.base - 20, width: 280, height: 34, borderRadius: '50%', background: 'radial-gradient(closest-side, rgba(70,0,0,.6), rgba(70,0,0,0))'}} />}
      <div style={{position: 'absolute', left: x - SACOLA.w / 2, top: y - SACOLA.h + afunda(f) * 14, width: SACOLA.w, height: SACOLA.h, filter: borrao('borrao-sacola', vx, vy), transformOrigin: '50% 100%', transform: `scale(${(1 - amassa * 0.7) * tam}, ${(1 + amassa) * tam})`}}>
        <Img src={staticFile('obj/sacola-frente.png')} style={{width: '100%', height: '100%', transformOrigin: pousou ? '50% 100%' : '50% 55%', transform: `rotate(${gira}deg)`}} />
      </div>
    </Mundo>
  );
};

const Atras: React.FC = () => {
  const f = useCurrentFrame();
  if (f < CHEGA || f >= FIM) return null;
  return (
    <>
      {f >= INI && <Fundo cor="amarelo" />}
      {f >= INI && <Mundo><Casa t={{sobe: CONFORTO, janela: CONFORTO + 11, porta: CONFORTO + 15, quadro: T('da') + 1, telhado: TELHADO}} /></Mundo>}
      <Moto />
    </>
  );
};

const Frente: React.FC = () => {
  const f = useCurrentFrame();
  if (f < INI - 6 || f >= FIM) return null;
  // Grande e no alto enquanto a sacola voa; recua junto com a câmera para dentro da casa.
  const y = keys(f, [[POUSA - 3, 232], [CONFORTO + 14, 388, 'softInOut']]);
  const tam = keys(f, [[POUSA - 3, 1.26], [CONFORTO + 14, 1, 'softInOut']]);
  return (
    <div style={{position: 'absolute', inset: 0, fontSize: 110}}>
      <Sacola />
      <div style={{position: 'absolute', inset: 0, transformOrigin: '50% 0', transform: `translateY(${y}px) scale(${tam})`}}>
      <Frase
        y={0}
        tamanho={106}
        linhas={[
          [{t: 'e', f: T('receba') - 1}, {t: 'receba', f: T('receba')}],
          [{t: 'no', f: CONFORTO - 2}, {t: 'conforto', f: CONFORTO, escala: 1.08}],
          [{t: 'da', f: T('sua') - 2, escala: 1.24}, {t: 'sua', f: T('sua'), escala: 1.24}, {t: 'casa', f: T('casa'), cor: COR.vermelho, escala: 1.24}],
        ]}
      />
      </div>
    </div>
  );
};

export const cena4: Cena = {
  poses: [{f: POUSA, pose: 'rindo'}],
  camera: [
    {f: FREIA - 1, x: 420, y: 692, z: 0.88, ease: 'softInOut'},
    {f: PARTE + 1, x: 520, y: 688, z: 0.86, ease: 'softInOut'},
    {f: CONFORTO + 14, x: 540, y: 601, z: 0.615, ease: 'softInOut'},
    {f: TELHADO, x: 540, y: 601, z: 0.622, ease: 'cruise'},
    {f: TELHADO + 2, x: 540, y: 588, z: 0.62, ease: 'glide'},
    {f: TELHADO + 8, x: 540, y: 601, z: 0.626, ease: 'softInOut'},
    {f: FIM - 1, x: 540, y: 602, z: 0.636, ease: 'cruise'},
  ],
  impulsos: [{f: POUSA, forca: 0.35}, {f: TELHADO, forca: 0.22}],
  Atras,
  Frente,
};
