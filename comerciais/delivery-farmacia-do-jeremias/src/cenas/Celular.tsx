import React from 'react';
import {Cam, Camada, COR, Letreiro, Luz, Penumbra, seg, Tudo, Vinheta} from '../pecas/base';
import {Conversa, TELA, toca} from '../pecas/Conversa';
import {paraQuad} from '../lib/homografia';
import {fala, T} from '../tempos';
const QUAD: [number, number][] = [[731, 153], [1399, 153], [1415, 1545], [741, 1554]];
/** 6 a 12 s: do sofá, com o celular na mão, a conversa acontece. */
export const Celular: React.FC<{t: number}> = ({t}) => {
  const k = seg(t, T.chat - 0.5, T.chat + 0.45, 0, 1, 'softInOut'), sobe = seg(t, T.sofa - 0.06, T.sofa + 0.5, 620, 0, 'snapSettle');
  const bate = [T.msg1, T.msg2, T.msg3].reduce((s, m) => s + seg(t, m, m + 0.07, 0, 1, 'whip') - seg(t, m + 0.07, m + 0.4, 0, 1, 'softLand'), 0);
  const z = 0.62 + 0.35 * k + seg(t, T.chat + 0.45, 12.3, 0, 0.05, 'cruise') + 0.012 * bate;
  const px = 330 + (540 - 330) * k + Math.sin(t * 1.7) * 7, py = 1240 + (1350 - 1240) * k + Math.sin(t * 2.3) * 8 + sobe;
  const gira = 6 - 6 * k + Math.sin(t * 1.3) * 0.5;
  const mao: Cam = {x: 1573 - (px - 540) / z, y: 1500 - (py - 960) / z, z}, zf = 0.76 + 0.12 * k + 0.02 * (t - 6);
  const fundo: Cam = {x: 1870 - (px - 540) / zf + 60 * k, y: 2640 - 960 / zf, z: zf};
  const luz = seg(t, T.chat - 0.42, T.chat - 0.3, 0, 1, 'softInOut'), dedo = toca(t);
  return (
    <Tudo style={{background: '#1a2a5c'}}>
      <Camada src="maos-sala.jpg" w={3840} h={2660} cam={fundo} />
      <Penumbra h={900} o={0.82} />
      <Luz x={900} y={300} o={0.25} />
      <Letreiro t={t} sai={T.chat - 0.2} y={232} tam={178} linhas={[[{t: fala('sair'), p: 'sair do'}], [{t: fala('sofá'), p: 'sofá!', cor: COR.amarelo, tam: 330}]]} />
      <Letreiro t={t} sai={fala('Faça') - 0.05} y={226} tam={112} linhas={[[{t: fala('É'), p: 'É só'}, {t: fala('chamar'), p: 'chamar'}], [{t: fala('Farmácia', 1), p: 'a Farmácia do', tam: 98}, {t: fala('Jeremias'), p: 'Jeremias', cor: COR.amarelo, tam: 98}], [{t: fala('pelo'), p: 'pelo'}, {t: fala('WhatsApp'), p: 'WhatsApp!', cor: '#4BE07F'}]]} />
      <Letreiro t={t} sai={T.moto - 0.08} y={232} tam={216} linhas={[[{t: fala('Faça'), p: 'Faça seu', tam: 124}], [{t: fala('pedido'), p: 'pedido', cor: COR.amarelo}]]} />
      <div style={{position: 'absolute', inset: 0, transformOrigin: `${px}px ${py}px`, transform: `rotate(${gira}deg)`}}>
        <div style={{position: 'absolute', left: 0, top: 0, transformOrigin: '0 0', transform: `translate(${540 + (500 - mao.x) * z}px, ${960 + (650 - mao.y) * z}px) scale(${z})`}}>
          <div style={{position: 'absolute', left: 716, top: 120, width: 712, height: 1450, borderRadius: 90, boxShadow: '0 60px 120px rgba(8,14,50,.55)'}} />
          <div style={{position: 'absolute', left: 725, top: 145, width: 696, height: 1416, background: '#07080c'}} />
          <div style={{position: 'absolute', left: 0, top: 0, width: TELA.w, height: TELA.h, transformOrigin: '0 0', transform: paraQuad(TELA.w, TELA.h, QUAD), opacity: luz}}><Conversa t={t} /></div>
          <div style={{position: 'absolute', left: 725, top: 145, width: 696, height: 1416, background: 'linear-gradient(118deg, rgba(255,255,255,.13) 0%, rgba(255,255,255,.05) 26%, rgba(255,255,255,0) 26.3%)'}} />
        </div>
        <Camada src="maos3.png" w={2640} h={2010} ox={500} oy={650} cam={mao} style={{visibility: dedo ? 'hidden' : 'visible'}} />
        <Camada src="maos2.png" w={2640} h={2010} ox={500} oy={650} cam={mao} style={{visibility: dedo ? 'visible' : 'hidden'}} />
      </div>
      <Vinheta />
    </Tudo>
  );
};
