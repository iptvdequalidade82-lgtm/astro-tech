import React from 'react';
import {AbsoluteFill, Audio, staticFile} from 'remotion';
import {Mundo3D} from './Mundo3D';
import {Textos} from './texto/Textos';
export const Main: React.FC = () => <AbsoluteFill style={{background: '#46578B'}}><Mundo3D /><Textos /><Audio src={staticFile('audio/narracao.wav')} /></AbsoluteFill>;
