import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {DURATION, FPS, HEIGHT, WIDTH} from './config';
import './fonts.css';
import {Main} from './Main';

const Root: React.FC = () =>
  React.createElement(Composition, {id: 'DeliveryDrogacentro', component: Main as unknown as React.FC<Record<string, unknown>>, durationInFrames: DURATION, fps: FPS, width: WIDTH, height: HEIGHT});
registerRoot(Root);
