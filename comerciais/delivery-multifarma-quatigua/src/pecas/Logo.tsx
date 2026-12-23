import React from 'react';
import {Img, staticFile} from 'remotion';

/** Logo oficial em alta, fundo transparente. `branco` = texto branco e cruz ouro, para usar sobre vermelho. */
export const Logo: React.FC<{largura: number; branco?: boolean; style?: React.CSSProperties}> = ({largura, branco = false, style}) => (
  <Img src={staticFile(branco ? 'img/logo-branco.png' : 'img/logo.png')} style={{width: largura, height: (largura * 245) / 750, ...style}} />
);
