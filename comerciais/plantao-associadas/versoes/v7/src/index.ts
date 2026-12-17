import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {DURATION, FPS, HEIGHT, WIDTH} from './config';
import './fonts.css';
import {Main} from './Main';

const comp = Main as unknown as React.FC<Record<string, unknown>>;
const base = {component: comp, durationInFrames: DURATION, fps: FPS, width: WIDTH, height: HEIGHT};
const Root: React.FC = () =>
  React.createElement(
    React.Fragment,
    null,
    React.createElement(Composition, {...base, id: 'Plantao', defaultProps: {sirene: true}}),
    React.createElement(Composition, {...base, id: 'PlantaoSemSirene', defaultProps: {sirene: false}}),
  );

registerRoot(Root);
