import React from 'react';
import {useCurrentFrame} from 'remotion';
import {CENA, COR, FONTE, T} from '../config';
import {anim, keys} from '../lib/motion';
import {Borrao, borrao, Mundo} from '../Palco';
import {Celular, CELULAR} from '../pecas/Conversa';
import {Frase} from '../pecas/Frase';
import {Fundo} from '../pecas/Fundo';
import type {Cena} from '../tipos';

const INI = CENA.c3;
const FIM = CENA.c4;

/** O celular sobe por trás do sofá, vira o herói e mergulha de volta quando a moto chega. */
export const SOBE = T('chamar') + 2;
export const MERGULHA = FIM - 10;
const ENVIA = T('Faça') + 7;
const LARG = 530;
const ALT = LARG / CELULAR.proporcao;
const NOME = T('Multifarma') - 1;
const ZAP = T('WhatsApp') - 3;
/** Vão entre o assento e o chão: nada que está atrás do sofá pode aparecer por baixo dele. */
const ASSENTO = 1262;

const Aparelho: React.FC = () => {
  const f = useCurrentFrame();
  if (f < SOBE || f > MERGULHA + 13) return null;
  const altura = (g: number) => keys(g, [[SOBE, 1300], [SOBE + 11, 334, 'whip'], [T('Faça') - 2, 325, 'cruise'], [MERGULHA, 318, 'cruise'], [MERGULHA + 3, 302, 'glide'], [MERGULHA + 12, 1300, 'accelExit']]);
  const topo = altura(f);
  const vel = altura(f + 0.5) - altura(f - 0.5);
  // Dá um passo à frente quando dizem o nome e vibra quando o balão pula de dentro dele.
  const tam = keys(f, [[NOME, 1], [NOME + 9, 1.055, 'popOver'], [ZAP - 2, 1.06, 'cruise'], [ZAP + 1, 1.03, 'glide'], [ZAP + 11, 1.075, 'popOver'], [MERGULHA, 1.085, 'cruise'], [MERGULHA + 6, 1, 'softInOut']]);
  const v = f - ZAP;
  const vibra = v < 0 || v > 16 ? 0 : 2.4 * Math.exp(-v / 5) * Math.sin(v * 1.9);
  const gira = vibra + keys(f, [[SOBE, 15], [SOBE + 18, -2.6, 'popOver'], [ENVIA, -1.4, 'cruise'], [ENVIA + 3, -3.2, 'glide'], [ENVIA + 12, -1.8, 'popOver'], [MERGULHA, -1.4, 'cruise'], [MERGULHA + 12, 9, 'accelExit']]);
  return (
    <Mundo>
      <Borrao id="borrao-celular" x={0} y={vel} />
      <div style={{position: 'absolute', left: -2000, top: -2000, width: 5000, height: 2000 + ASSENTO, overflow: 'hidden'}}>
        <div style={{position: 'absolute', left: 2000 - 84, top: 2000 + topo, width: LARG, height: ALT, filter: borrao('borrao-celular', 0, vel), transformOrigin: '40% 8%', transform: `rotate(${gira}deg) scale(${tam})`}}>
          <Celular largura={LARG} mensagem="Oi! Quero fazer um pedido." hora="10:24" t={{digita: [T('WhatsApp') + 9, ENVIA - 4], envia: ENVIA, lido: ENVIA + 9}} />
        </div>
      </div>
    </Mundo>
  );
};

const Atras: React.FC = () => {
  const f = useCurrentFrame();
  if (f < INI || f >= FIM + 4) return null;
  return (
    <>
      {f < FIM && <Fundo cor="amarelo" />}
      <Aparelho />
    </>
  );
};

/** "WhatsApp!" dentro de um balão verde, a palavra em destaque da cena. */
const BalaoWhats: React.FC<{sai: number}> = ({sai}) => {
  const f = useCurrentFrame();
  const de = ZAP;
  if (f < de || f >= sai) return null;
  const s = anim(f, {from: 0, to: 1, start: sai - 6, frames: 6, ease: 'accelExit'});
  const e = anim(f, {from: 0.5, to: 1, start: de, frames: 13, ease: 'popOver'});
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 344 - s * 60, display: 'flex', justifyContent: 'center', opacity: 1 - s}}>
      <div style={{position: 'relative', transformOrigin: '85% 100%', transform: `translate(${anim(f, {from: -190, to: 0, start: de, frames: 8, ease: 'whip'})}px, ${anim(f, {from: 250, to: 0, start: de - 1, frames: 7, ease: 'whip'})}px) rotate(${anim(f, {from: 7, to: -2, start: de, frames: 13, ease: 'popOver'})}deg) scale(${e})`, background: '#0E8F4C', color: '#fff', borderRadius: 46, padding: '10px 46px 20px', fontFamily: FONTE, fontWeight: 900, fontSize: 138, lineHeight: 1, letterSpacing: '-0.04em'}}>
        WhatsApp!
        <svg width="70" height="52" viewBox="0 0 70 52" style={{position: 'absolute', right: 58, bottom: -40}}><path d="M0 0h58q-2 26 12 44Q24 48 0 0z" fill="#0E8F4C" /></svg>
      </div>
    </div>
  );
};

const Frente: React.FC = () => {
  const f = useCurrentFrame();
  if (f < INI || f >= FIM) return null;
  const troca = T('pelo') - 3;
  const pedido = T('Faça') - 4;
  return (
    // O tamanho aqui dá a medida do espaço entre as palavras de Frase.
    <div style={{position: 'absolute', inset: 0, fontSize: 122}}>
      <Frase y={226} tamanho={122} sai={troca} linhas={[[{t: 'É', f: T('É')}, {t: 'só', f: T('É') + 3}, {t: 'chamar', f: T('chamar') - 5}], [{t: 'a', f: T('Multifarma')}, {t: 'Multifarma', f: T('Multifarma'), cor: COR.vermelho, escala: 1.12}]]} />
      <Frase y={226} tamanho={96} sai={pedido} linhas={[[{t: 'pelo', f: T('pelo')}]]} />
      <BalaoWhats sai={pedido} />
      <Frase y={226} tamanho={122} sai={MERGULHA + 7} linhas={[[{t: 'Faça', f: T('Faça')}, {t: 'seu', f: T('seu') - 5}], [{t: 'pedido', f: T('pedido'), cor: COR.vermelho, escala: 1.16}]]} />
    </div>
  );
};

export const cena3: Cena = {
  poses: [{f: CENA.c3, pose: 'celular'}],
  camera: [
    {f: INI + 11, x: 622, y: 872, z: 1.5, ease: 'whip'},
    {f: SOBE - 1, x: 614, y: 868, z: 1.53, ease: 'cruise'},
    {f: SOBE + 11, x: 410, y: 722, z: 0.98, ease: 'softInOut'},
    {f: T('Faça') - 4, x: 409, y: 722, z: 0.992, ease: 'cruise'},
    {f: ENVIA, x: 408, y: 722, z: 1.004, ease: 'softInOut'},
    {f: MERGULHA, x: 407, y: 722, z: 1.012, ease: 'cruise'},
  ],
  Atras,
  Frente,
};
