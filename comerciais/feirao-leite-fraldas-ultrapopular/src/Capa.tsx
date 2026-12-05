import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, FONT, INFO} from './config';
import {S1_Abertura} from './scenes/S1_Abertura';
import {Type3D} from './components/Type3D';
import {Pill} from './components/Decor';

/** Capa do Reel (renderizar o frame 150): bebê rompendo o papel + evento + datas. Conteúdo-chave dentro do recorte 3:4 do perfil. */
export const Capa: React.FC = () => (
  <AbsoluteFill style={{background: C.redNight}}>
    <S1_Abertura noType />
    <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(94,3,10,0.55) 0%, rgba(94,3,10,0) 32%, rgba(94,3,10,0) 70%, rgba(94,3,10,0.6) 100%)'}} />
    <Type3D text="FEIRÃO" size={200} face="yellow" f={999} start={0} style={{top: 250}} rx={8} />
    <Type3D text="DO LEITE E FRALDAS" size={88} face="white" f={999} start={0} style={{top: 462}} rx={8} />
    <div style={{position: 'absolute', left: 0, right: 0, top: 1350, display: 'flex', justifyContent: 'center'}}>
      <div style={{transform: 'rotate(-2deg)'}}>
        <Pill size={104} tone="yellow">7 E 8 DE DEZEMBRO</Pill>
      </div>
    </div>
    <div style={{position: 'absolute', left: 0, right: 0, top: 1510, textAlign: 'center', fontFamily: FONT.display, fontWeight: 800, fontSize: 52, color: '#fff', letterSpacing: 1, textShadow: `0 4px 0 ${C.maroon}, 0 8px 18px rgba(40,0,4,0.6)`}}>
      {INFO.loja.toUpperCase()} · {INFO.cidade.toUpperCase()}
    </div>
  </AbsoluteFill>
);
