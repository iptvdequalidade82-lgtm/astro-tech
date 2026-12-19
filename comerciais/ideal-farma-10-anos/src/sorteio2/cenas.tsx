import React from 'react';
import {T} from '../sorteio/cues';
import {AnelHUD, Faiscas, Fitas, Flare, Fogos, Grade, Letreiro, Marcador, Onda, Raios, Selo, Velocidade} from './extras';
import {BY, s, TY, ZERO} from './tema';

/* Elementos de apoio: um por batida, ligado à frase. */
/* ---------- elementos de apoio atrás do herói (um por batida) ---------- */
export const Apoio: React.FC<{F: number}> = ({F}) => (
  <>
    {/* "tá chegando a hora": anel de relógio com marcas acendendo */}
    <AnelHUD f={F} a={2} out={s(1.42)} cx={540} cy={860} r={400} cor="#8CC4EC" acento="#FF2E33" varre={[s(0.1), s(1.35)]} />
    {/* "o presente é você": leque de raios */}
    <Raios f={F} a={s(T.presente) - 6} out={s(8.28)} cx={540} cy={880} cor="rgba(110,180,255,0.55)" />
    {/* "é muito fácil": prancheta + visor */}
    <Grade f={F} a={s(T.facil)} out={s(17.9)} cor="#0B3584" caixa={{x: 250, y: 380, w: 580, h: 1000}} cantosAte={s(T.cada) - 8} />
    {/* "superpremiação": raios + fogos */}
    <Raios f={F} a={s(T.super)} out={s(19.1)} cx={540} cy={860} cor="rgba(140,200,255,0.6)" n={22} />
    {/* "venha fazer suas compras": letreiro em contorno */}
    <Letreiro f={F} a={s(T.venha)} out={s(22.72)} txt="IDEAL FARMA" y={600} fs={330} cor="rgba(140,196,236,0.34)" vel={11} />
    {/* "10 anos de história": selo girando em volta do 10 */}
    <Selo f={F} a={s(T.dezAnos) + 6} out={s(30.98)} cx={540} cy={478} r={400} txt="10 ANOS DE HISTÓRIA • MUITOS MOTIVOS PARA COMEMORAR • " cor="#8CC4EC" fs={30} />
    {/* final: raios suaves */}
    <Raios f={F} a={s(T.um)} out={s(40)} cx={540} cy={900} cor="rgba(100,170,255,0.35)" n={20} forca={0.8} />
  </>
);

/** Elementos na frente do herói (luz e linhas). */
export const Frente: React.FC<{F: number}> = ({F}) => (
  <>
    {/* corrida: linhas de velocidade na saída e na volta */}
    <Velocidade f={F} a={s(8.8)} out={s(9.32)} dir={-1} />
    <Velocidade f={F} a={s(T.moto) - 8} out={s(T.moto) + 20} dir={-1} />
    {/* "elétrica": faíscas no piso e em volta da palavra */}
    <Faiscas f={F} a={s(T.moto) + 14} out={s(11.4)} zonas={[{x: 90, y: 1410, w: 900, h: 150}, {x: 230, y: 1300, w: 620, h: 90}]} />
    {/* fogos de luz */}
    <Fogos f={F} a={s(T.super) + 4} cx={250} cy={620} cores={['#FFFFFF', '#8CC4EC', '#FF2E33']} seed="s1" />
    <Fogos f={F} a={s(T.super) + 16} cx={830} cy={520} cores={['#FFFFFF', '#FF2E33', '#8CC4EC']} seed="s2" />
    <Fogos f={F} a={s(18.5)} cx={540} cy={330} cores={['#FFFFFF', '#8CC4EC']} raio={360} seed="s3" />
    <Fogos f={F} a={s(T.celebrar) + 6} cx={240} cy={560} cores={['#FFFFFF', '#8CC4EC', '#FF2E33']} seed="c1" />
    <Fogos f={F} a={s(T.celebrar) + 20} cx={850} cy={640} cores={['#FFFFFF', '#FF2E33']} seed="c2" />
    <Fogos f={F} a={s(T.gente)} cx={540} cy={420} cores={['#FFFFFF', '#8CC4EC', '#FF2E33']} raio={380} seed="c3" />
    <Fogos f={F} a={s(T.comemorar) + 4} cx={200} cy={980} cores={['#FFFFFF', '#8CC4EC']} raio={320} seed="m1" />
    <Fogos f={F} a={s(T.comemorar) + 14} cx={880} cy={940} cores={['#FFFFFF', '#FF2E33']} raio={320} seed="m2" />
  </>
);

/** Impactos sobre tudo: ondas de choque e o círculo da agenda. */
export const Impactos: React.FC<{F: number}> = ({F}) => (
  <>
    <Onda f={F} a={s(T.dez) + 4} cx={ZERO.x - 80} cy={ZERO.y} cor="#8CC4EC" r={560} />
    <Onda f={F} a={s(T.voce) + 8} cx={540} cy={BY + 110} cor="#FFFFFF" r={520} />
    <Onda f={F} a={s(T.cupom) + 4} cx={540} cy={490} cor="#DE1011" r={600} />
    <Onda f={F} a={s(T.super) + 8} cx={540} cy={TY + 100} cor="#FFFFFF" r={560} />
    <Marcador f={F} a={s(T.trintaDoze) + 16} out={s(21.36)} cx={540} cy={498} rx={455} ry={215} cor="#FF2E33" />
  </>
);

/** "Participe": fitas diagonais atrás do herói. */
export const FitasParticipe: React.FC<{F: number}> = ({F}) => (
  <Fitas
      f={F}
      a={s(T.participe) - 2}
      out={s(24.5)}
      itens={[
        {y: 860, ang: -9, txt: 'PARTICIPE • ', fundo: '#FFFFFF', cor: '#DE1011', vel: 9},
        {y: 1060, ang: 7, txt: '30/12 • IDEAL FARMA • 10 ANOS • ', fundo: '#002060', cor: '#FFFFFF', vel: -7},
      ]}
    />
);

/** Riscos de luz anamórficos (por cima de tudo). */
export const Flares: React.FC<{F: number}> = ({F}) => (
  <>
    <Flare f={F} a={s(0.15)} y={860} dur={60} />
    <Flare f={F} a={s(T.trinta) - 6} y={500} dur={36} dir={-1} />
    <Flare f={F} a={s(T.sete) - 4} y={520} dur={34} />
    <Flare f={F} a={s(T.um) - 2} y={900} dur={50} dir={-1} />
  </>
);
