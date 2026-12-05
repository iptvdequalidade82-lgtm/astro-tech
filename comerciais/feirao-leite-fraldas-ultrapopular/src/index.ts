import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {DURATION, FPS, HEIGHT, WIDTH} from './config';
import {loadFonts} from './fonts';
import {Main} from './Main';
import {Capa} from './Capa';

loadFonts();

const C = (id: string, component: React.FC, durationInFrames: number) =>
  React.createElement(Composition, {key: id, id, component: component as unknown as React.FC<Record<string, unknown>>, durationInFrames, fps: FPS, width: WIDTH, height: HEIGHT});

const Root: React.FC = () => React.createElement(React.Fragment, null, C('FeiraoLeiteFraldas', Main, DURATION), C('Capa', Capa, 160));

registerRoot(Root);
