import React from 'react';
import {Img, staticFile} from 'remotion';
import {ASSETS} from '../config';

/** Logo oficial sobre placa branca: o vermelho com sombra verde perde leitura direto no verde. */
export const LogoCard: React.FC<{width: number; shine?: number}> = ({width, shine = -1}) => {
  const h = width * 0.4;
  const s = shine * 140 - 30;
  return (
    <div
      style={{
        position: 'relative',
        width,
        height: h,
        borderRadius: width * 0.08,
        background: 'linear-gradient(180deg, #FFFFFF 0%, #F1F5F2 100%)',
        boxShadow: '0 30px 70px rgba(0,25,10,0.45), inset 0 -4px 0 rgba(0,90,42,0.12)',
        overflow: 'hidden',
      }}
    >
      <Img
        src={staticFile(ASSETS.logo)}
        style={{position: 'absolute', left: width * 0.06, top: h * 0.06, width: width * 0.88, height: h * 0.88, objectFit: 'contain'}}
      />
      {shine >= 0 && shine <= 1 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: `linear-gradient(105deg, rgba(255,255,255,0) ${s - 12}%, rgba(255,255,255,0.7) ${s}%, rgba(255,255,255,0) ${s + 12}%)`,
          }}
        />
      )}
    </div>
  );
};
