import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {DURATION, FPS, HEIGHT, WIDTH} from './config';
import './fonts.css';
import {Main} from './Main';
const C = {component: Main as unknown as React.FC<Record<string, unknown>>, width: WIDTH, height: HEIGHT};
registerRoot(() => React.createElement(React.Fragment, null,
  React.createElement(Composition, {id: 'Jeremias', ...C, durationInFrames: DURATION, fps: FPS})));
