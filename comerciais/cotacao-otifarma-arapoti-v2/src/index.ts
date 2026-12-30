import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {DUR, FPS, HEIGHT, WIDTH} from './config';
import './fonts.css';
import {Main} from './Main';
registerRoot(() => React.createElement(Composition, {id: "CotacaoOtifarma", component: Main, durationInFrames: Math.round(DUR * FPS), fps: FPS, width: WIDTH, height: HEIGHT}));
