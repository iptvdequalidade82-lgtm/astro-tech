import React, {useEffect, useRef, useState} from 'react';
import {continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {HEIGHT, WIDTH} from './config';
import {criarMundo} from './mundo/mundo';
const abrir = (f: string) => new Promise<HTMLImageElement>((ok, erro) => {const i = new Image(); i.onload = () => ok(i); i.onerror = erro; i.src = staticFile(f);});
export const Mundo3D: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null), t = useCurrentFrame() / useVideoConfig().fps, [mundo, pronto] = useState<ReturnType<typeof criarMundo> | null>(null), [espera] = useState(() => delayRender('mundo 3D', {timeoutInMilliseconds: 120000}));
  useEffect(() => {Promise.all([abrir('img/logo.png'), abrir('img/selo.png'), document.fonts.load("800 40px 'Baloo 2'"), document.fonts.load("700 40px 'Baloo 2'")]).then(([logo, selo]) => pronto(criarMundo(ref.current!, {logo, selo})));}, []);
  React.useLayoutEffect(() => {if (mundo) {mundo.atualizar(t); continueRender(espera);}}, [mundo, t]);
  return <canvas ref={ref} width={WIDTH} height={HEIGHT} style={{position: 'absolute', inset: 0}} />;
};
