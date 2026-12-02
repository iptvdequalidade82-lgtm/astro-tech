import React from 'react';
import {Composition, registerRoot} from 'remotion';
import '@fontsource-variable/archivo/wdth.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/600.css';
import {DURATION, FPS, HEIGHT, WIDTH} from './config';
import {Main} from './Main';

const Root: React.FC = () => React.createElement(Composition, {id: 'IdealFarma10', component: Main, durationInFrames: DURATION, fps: FPS, width: WIDTH, height: HEIGHT});
registerRoot(Root);
