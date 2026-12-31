import React from 'react';
import {Composition, registerRoot, Still} from 'remotion';
import {DURATION, FPS, HEIGHT, WIDTH} from './config';
import {FONTES} from './fontes';
import {Logo} from './Logo';
import {Main} from './Main';
import {Tela} from './Tela';
registerRoot(() => <>
  <Composition id="Final" component={Main as unknown as React.FC<Record<string, unknown>>} defaultProps={{fundo: 'r'}} durationInFrames={DURATION} fps={FPS} width={WIDTH} height={HEIGHT} />
  <Composition id="Tela" component={Tela} durationInFrames={DURATION} fps={FPS} width={590} height={1278} />
  {/* face da etiqueta do plano s9: a faixa de cima fica atrás do ilhós */}
  <Still id="Etiqueta" component={() => <div style={{width: 1700, height: 1710, background: '#fff', position: 'relative'}}><style>{FONTES.map(([w, d]) => `@font-face{font-family:Figtree;font-weight:${w};font-display:block;src:url(data:font/woff2;base64,${d}) format('woff2')}`).join('')}</style><div style={{position: 'absolute', left: 130, top: 560}}><Logo w={1440} placa /></div></div>} width={1700} height={1710} />
</>);
