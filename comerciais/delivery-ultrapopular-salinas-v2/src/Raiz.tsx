import React from 'react';
import {Composition, continueRender, delayRender} from 'remotion';
import {DUR, FPS, HEIGHT, WIDTH} from './config';
import {I400, I500, I600, MURO} from './fontes';
import {Filme} from './Filme';
// Fontes embutidas por CSS; o relógio deste delayRender não é zerado no Remotion 4.0.300, por isso o prazo enorme.
const css = document.createElement('style');
css.textContent = `@font-face{font-family:Muro;font-weight:900;font-display:block;src:url(${MURO}) format('woff2')}` + ([[400, I400], [500, I500], [600, I600]] as const).map(([w, u]) => `@font-face{font-family:Inter;font-weight:${w};font-display:block;src:url(${u}) format('woff2')}`).join('');
document.head.appendChild(css);
const h = delayRender('fontes', {timeoutInMilliseconds: 3600000});
Promise.race([Promise.all(['900 40px Muro', '400 40px Inter', '500 40px Inter', '600 40px Inter'].map((f) => document.fonts.load(f))), new Promise((r) => setTimeout(r, 6000))]).then(() => continueRender(h));
export const Raiz: React.FC = () => <Composition id="Salinas" component={Filme} defaultProps={{S: 1}} calculateMetadata={({props}) => ({durationInFrames: Math.round(DUR * FPS) * props.S})} fps={FPS} width={WIDTH} height={HEIGHT} />;
