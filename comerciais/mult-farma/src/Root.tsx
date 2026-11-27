import React from 'react';
import {Composition} from 'remotion';
import '@fontsource/montserrat/800.css';
import '@fontsource/montserrat/900.css';
import '@fontsource/montserrat/900-italic.css';
import '@fontsource/inter/400.css';
import '@fontsource/inter/600.css';
import '@fontsource/inter/700.css';
import {DURATION, FPS, HEIGHT, WIDTH} from './config';
import {Commercial} from './Commercial';

export const Root: React.FC = () => (
  <>
    <Composition id="MultFarma" component={Commercial} durationInFrames={DURATION} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{guides: false}} />
    <Composition id="MultFarma-Guias" component={Commercial} durationInFrames={DURATION} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{guides: true}} />
  </>
);
