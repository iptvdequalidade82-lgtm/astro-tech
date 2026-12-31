import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {DURATION, FPS, HEIGHT, WIDTH} from './config';
import './fonts.css';
import {Main} from './Main';
registerRoot(() => React.createElement(Composition, {id: 'CompreCerto', component: Main as unknown as React.FC<Record<string, unknown>>, width: WIDTH, height: HEIGHT, durationInFrames: DURATION, fps: FPS}));
