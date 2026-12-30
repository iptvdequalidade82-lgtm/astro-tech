import React from 'react';
import {Composition, registerRoot, Still} from 'remotion';
import {DURATION, FPS, HEIGHT, WIDTH} from './config';
import {Logo} from './Logo';
import {Tela} from './Tela';
registerRoot(() => <>
  <Composition id="Tela" component={Tela} durationInFrames={DURATION} fps={FPS} width={590} height={1278} />
  <Still id="LogoPlano" component={() => <Logo w={1480} />} width={1480} height={1380} />
</>);
