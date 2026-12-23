import React from 'react';
import {useCurrentFrame} from 'remotion';
import {CENA, COR, FONTE, T, WHATSAPP} from '../config';
import {anim, keys} from '../lib/motion';
import {Frase} from './Frase';
import {Logo} from './Logo';

const VERDE = '#0C9A4A';
const ZAP =
  'M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z';

/** Sem o número, logo e frase crescem e ocupam o espaço da pílula. */
const L = WHATSAPP
  ? {logo: 880, yLogo: 222, yPilula: 562, yFrase: 734, frase: 100}
  : {logo: 960, yLogo: 262, yPilula: 0, yFrase: 650, frase: 110};

/** Fechamento em coordenadas de tela, de CENA.fim até o fim. Tudo entre y=224 e y=930. */
export const CartaoFinal: React.FC = () => {
  const f = useCurrentFrame();
  const LOGO = T('Multifarma', 2) - 2;
  const PILULA = T('Multifarma', 2, true) - 8;
  const VIDA = T('vida', 1, true) + 4;
  if (f < CENA.fim) return null;
  const hLogo = (L.logo * 245) / 750;
  return (
    <>
      <Frase y={L.yLogo + 40} tamanho={190} x={0} sai={LOGO} linhas={[[{t: 'Chama', f: T('Chama')}, {t: 'a', f: Math.min(T('a', 2), T('Chama') + 4)}]]} />
      {f >= LOGO && (
        <div style={{position: 'absolute', left: 540 - L.logo / 2, top: L.yLogo, transformOrigin: `50% ${hLogo * 0.6}px`, transform: `scale(${anim(f, {from: 0.55, to: 1, start: LOGO - 1, frames: 13, ease: 'snapSettle'})})`}}>
          <Logo largura={L.logo} />
        </div>
      )}
      {WHATSAPP && f >= PILULA && (
        <div style={{position: 'absolute', left: 0, right: 0, top: L.yPilula, display: 'flex', justifyContent: 'center'}}>
          <div
            style={{
              display: 'flex', alignItems: 'center', gap: 22, height: 122, padding: '0 46px 0 34px', borderRadius: 61, backgroundColor: VERDE, color: '#FFF',
              fontFamily: FONTE, fontWeight: 900, fontSize: 80, letterSpacing: '-0.025em', lineHeight: 1, whiteSpace: 'nowrap',
              transform: `translateY(${anim(f, {from: 46, to: 0, start: PILULA - 1, frames: 11})}px) scale(${anim(f, {from: 0.8, to: 1, start: PILULA - 1, frames: 13, ease: 'popOver'})})`,
            }}
          >
            <svg width={78} height={78} viewBox="0 0 24 24" style={{transform: `rotate(${keys(f, [[PILULA + 8, 0], [PILULA + 11, -13, 'glide'], [PILULA + 15, 10, 'softInOut'], [PILULA + 19, -5, 'softInOut'], [PILULA + 23, 0, 'softLand'], [VIDA, 0], [VIDA + 3, -11, 'glide'], [VIDA + 7, 8, 'softInOut'], [VIDA + 11, -4, 'softInOut'], [VIDA + 15, 0, 'softLand']])}deg)`}}>
              <path fill="#FFF" d={ZAP} />
            </svg>
            <span>{WHATSAPP}</span>
          </div>
        </div>
      )}
      <Frase
        y={L.yFrase}
        tamanho={L.frase}
        x={0}
        linhas={[
          [{t: 'Nosso', f: T('Nosso')}, {t: 'delivery', f: T('delivery'), cor: COR.vermelho}],
          [{t: 'facilita', f: T('facilita')}, {t: 'a', f: T('a', 3) - 6}, {t: 'sua', f: T('sua', 2) - 6}, {t: 'vida!', f: T('vida') - 5, pulsa: T('vida', 1, true)}],
        ]}
      />
    </>
  );
};
