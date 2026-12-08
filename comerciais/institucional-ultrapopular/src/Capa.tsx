import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {C, FONT, INFO} from './config';
import {Type3D} from './components/Type3D';
import {Pill, RedStage} from './components/Decor';
import {PinIcon, WhatsIcon} from './components/Extra';

/** Capa do Reel: selo + "O MELHOR PREÇO DA CIDADE É AQUI!" + WhatsApp. Conteúdo-chave dentro do recorte 3:4 do perfil. */
export const Capa: React.FC = () => (
  <AbsoluteFill style={{background: C.redNight}}>
    <RedStage cy={700} glow={1.3} />
    <div style={{position: 'absolute', left: 540 - 190, top: 250, width: 380, height: 380}}>
      <div style={{position: 'absolute', inset: 6, borderRadius: '50%', boxShadow: '0 24px 40px rgba(40,0,4,0.55)'}} />
      <Img src={staticFile('brand/logo-ultra-popular-uruana.png')} style={{width: '100%', height: '100%', position: 'relative'}} />
    </div>
    <Type3D text="O MELHOR PREÇO" size={124} face="white" f={999} start={0} style={{top: 690}} />
    <Type3D text="DA CIDADE" size={190} face="yellow" f={999} start={0} style={{top: 850}} />
    <div style={{position: 'absolute', left: 0, right: 0, top: 1090, display: 'flex', justifyContent: 'center'}}>
      <div style={{transform: 'rotate(-2deg)'}}>
        <Pill size={120} tone="yellow">É AQUI!</Pill>
      </div>
    </div>
    <div style={{position: 'absolute', left: 0, right: 0, top: 1310, display: 'flex', justifyContent: 'center'}}>
      <Pill size={74} tone="white" style={{gap: 18, paddingLeft: 28}}>
        <WhatsIcon size={70} />
        {INFO.telefone}
      </Pill>
    </div>
    <div style={{position: 'absolute', left: 0, right: 0, top: 1460, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 12, fontFamily: FONT.round, fontWeight: 800, fontSize: 40, color: '#fff', letterSpacing: 3, textShadow: '0 6px 16px rgba(40,0,4,0.6)'}}>
      <PinIcon w={34} fill={C.yellow} dot={C.red} />
      {INFO.cidade.toUpperCase()}
    </div>
  </AbsoluteFill>
);
