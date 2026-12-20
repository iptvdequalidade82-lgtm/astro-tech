import React from 'react';
import {T} from '../sorteio/cues';
import {AnelHUD, BrilhoHorizonte, Fitas, Flare, Fogos, Grade, Marcador, Onda, Raios, Selo, Velocidade} from './extras';
import {HORIZONTE} from './kit';
import {s, TY, ZERO} from './tema';

/* Elementos de apoio: um por batida, ligado à frase. Sem efeito repetido; end card (31–35 s) limpo. */
/* ---------- elementos de apoio atrás do herói (um por batida) ---------- */
export const Apoio: React.FC<{F: number}> = ({F}) => (
  <>
    {/* "tá chegando a hora": anel de relógio com marcas acendendo */}
    <AnelHUD f={F} a={2} out={s(1.42)} cx={540} cy={860} r={400} cor="#8CC4EC" acento="#FF2E33" varre={[s(0.1), s(1.35)]} />
    {/* "o presente é você": leque de raios (único uso de raios no filme) */}
    <Raios f={F} a={s(T.presente) - 6} out={s(8.28) - 14} cx={540} cy={820} n={16} cor="rgba(110,180,255,0.55)" />
    {/* "elétrica": brilho correndo na linha do horizonte, atrás da moto */}
    <BrilhoHorizonte f={F} a={s(T.moto) + 14} y={HORIZONTE} dur={24} />
    {/* "é muito fácil": grade discreta + cantoneiras de visor */}
    <Grade f={F} a={s(T.facil)} out={s(17.9)} cor="#0B3584" caixa={{x: 250, y: 470, w: 580, h: 830}} cantosAte={s(T.cada) - 8} />
    {/* "venha fazer suas compras": sem letreiro (no still de 22 s a palavra lia cortada, "AL FARM") */}
    {/* "10 anos de história": selo girando em volta do 10 */}
    <Selo f={F} a={s(T.dezAnos) + 6} out={s(30.98)} cx={540} cy={600} r={330} txt="10 ANOS DE HISTÓRIA • MUITOS MOTIVOS PARA COMEMORAR • " cor="#A9D4F2" fs={36} />
  </>
);

/** Elementos na frente do herói (luz e linhas). */
export const Frente: React.FC<{F: number}> = ({F}) => (
  <>
    {/* corrida: linhas de velocidade na saída e na volta */}
    <Velocidade f={F} a={s(8.8)} out={s(9.32)} dir={-1} />
    <Velocidade f={F} a={s(T.sete) - 10} out={s(T.sete) + 18} dir={-1} />
    {/* "celebrar": dois estouros de luz, e só */}
    <Fogos f={F} a={s(T.celebrar) + 6} cx={540} cy={520} raio={400} cores={['#FFFFFF', '#8CC4EC', '#FF2E33']} seed="c1" />
    <Fogos f={F} a={s(T.celebrar) + 18} cx={820} cy={640} raio={300} cores={['#FFFFFF', '#FF2E33']} seed="c2" />
  </>
);

/** Impactos sobre tudo: ondas de choque e o círculo da agenda. */
export const Impactos: React.FC<{F: number}> = ({F}) => (
  <>
    <Onda f={F} a={s(T.dez) + 4} cx={ZERO.x - 80} cy={ZERO.y} cor="#8CC4EC" r={560} />
    <Onda f={F} a={s(T.cupom) + 4} cx={540} cy={490} cor="#DE1011" r={600} />
    <Onda f={F} a={s(T.super) + 8} cx={540} cy={TY + 100} cor="#FFFFFF" r={560} />
    {/* acompanha o 30/12 reposicionado (+70) */}
    <Marcador f={F} a={s(T.trintaDoze) + 16} out={s(21.2)} cx={540} cy={568} rx={455} ry={215} cor="#FF2E33" />
  </>
);

/** "Participe": faixa branca lisa + fita navy com texto, atrás do herói. */
export const FitasParticipe: React.FC<{F: number}> = ({F}) => (
  <Fitas
      f={F}
      a={s(T.participe) - 2}
      out={s(24.5)}
      itens={[
        {y: 860, ang: -9, txt: '', fundo: '#FFFFFF', cor: '#DE1011', vel: 9, alt: 70},
        {y: 1060, ang: 7, txt: '30/12 • IDEAL FARMA • 10 ANOS • ', fundo: '#002060', cor: '#FFFFFF', vel: -7},
      ]}
    />
);

/** Riscos de luz anamórficos (por cima de tudo). Nenhum no end card. */
export const Flares: React.FC<{F: number}> = ({F}) => (
  <>
    <Flare f={F} a={s(0.15)} y={860} dur={60} />
    <Flare f={F} a={s(T.trinta) - 6} y={500} dur={36} dir={-1} />
    <Flare f={F} a={s(T.sete) - 4} y={520} dur={34} />
  </>
);
