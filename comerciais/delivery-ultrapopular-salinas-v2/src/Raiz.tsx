import React from 'react';
import {Composition, continueRender, delayRender, staticFile} from 'remotion';
import {DUR, FPS, HEIGHT, WIDTH} from './config';
import {Filme} from './Filme';
const carrega = (f: FontFace, n = 0): Promise<FontFace> => f.load().catch((e) => { if (n > 5) throw e; return new Promise<void>((r) => setTimeout(r, 300)).then(() => carrega(f, n + 1)); });
const h = delayRender('fontes', {timeoutInMilliseconds: 80000});
Promise.all([
  new FontFace('Muro', `url(${staticFile('fonts/sofia-sans-extra-condensed-latin-900-normal.woff2')})`, {weight: '900'}),
  ...[400, 500, 600].map((w) => new FontFace('Inter', `url(${staticFile(`fonts/inter-latin-${w}-normal.woff2`)})`, {weight: String(w)})),
].map((f) => carrega(f).then((x) => (document.fonts as any).add(x)))).then(() => continueRender(h));
export const Raiz: React.FC = () => <Composition id="Salinas" component={Filme} defaultProps={{S: 1}} calculateMetadata={({props}) => ({durationInFrames: Math.round(DUR * FPS) * props.S})} fps={FPS} width={WIDTH} height={HEIGHT} />;
