import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {DURATION, FPS, HEIGHT, WIDTH} from './config';
import './fonts.css';
import {Main} from './Main';

const Root: React.FC = () =>
  React.createElement(Composition, {id: 'DeliveryMultifarma', component: Main, durationInFrames: DURATION, fps: FPS, width: WIDTH, height: HEIGHT});
registerRoot(Root);
