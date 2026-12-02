import React from 'react';
import {Composition, registerRoot} from 'remotion';
import '@fontsource/inter-tight/600.css';
import '@fontsource/inter-tight/700.css';
import '@fontsource/inter-tight/800.css';
import {DURATION, FPS, HEIGHT, WIDTH} from './config';
import {Main} from './Main';

const Root: React.FC = () => React.createElement(Composition, {id: 'IdealFarma10', component: Main, durationInFrames: DURATION, fps: FPS, width: WIDTH, height: HEIGHT});
registerRoot(Root);
