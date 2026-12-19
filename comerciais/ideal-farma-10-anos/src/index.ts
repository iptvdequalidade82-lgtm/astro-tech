import React from 'react';
import {Composition, registerRoot} from 'remotion';
import '@fontsource-variable/archivo/wdth.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/600.css';
import {FPS, HEIGHT, s, WIDTH} from './config';
import {VERSOES} from './versao';
import {Main} from './Main';
import {SorteioMain} from './sorteio/Main';
import {DURACAO} from './sorteio/cues';

const Root: React.FC = () =>
  React.createElement(
    React.Fragment,
    null,
    ...VERSOES.map((v) => React.createElement(Composition, {key: v.id, id: v.id, component: Main as unknown as React.FC<Record<string, unknown>>, durationInFrames: s(v.cues.fim), fps: FPS, width: WIDTH, height: HEIGHT, defaultProps: {versao: v}})),
    React.createElement(Composition, {key: 'sorteio', id: 'IdealFarma10-Sorteio', component: SorteioMain, durationInFrames: DURACAO, fps: FPS, width: WIDTH, height: HEIGHT}),
  );
registerRoot(Root);
