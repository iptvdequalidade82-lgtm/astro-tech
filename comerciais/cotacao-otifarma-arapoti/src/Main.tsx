import React, {useLayoutEffect, useRef, useState} from 'react';
import {continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {HEIGHT, WIDTH} from './config';
import {criarMundo} from './mundo/mundo';
const img = (n: string) => new Promise<HTMLImageElement>((ok, no) => {const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = staticFile(n);});
export const Main: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const mundo = useRef<ReturnType<typeof criarMundo> | null>(null);
  const [h] = useState(() => delayRender('mundo', {timeoutInMilliseconds: 120000}));
  const t = useCurrentFrame() / useVideoConfig().fps;
  const agora = useRef(t); agora.current = t;
  useLayoutEffect(() => {
    Promise.all([img('img/logo-circulo.png'), document.fonts.load('900 40px Mont'), document.fonts.load('800 40px Mont')]).then(([logo]) => {
      mundo.current = criarMundo(ref.current!, logo); mundo.current.atualizar(agora.current); continueRender(h);
    });
    return () => {mundo.current?.destruir(); mundo.current = null;};
  }, [h]);
  useLayoutEffect(() => {mundo.current?.atualizar(t);}, [t]);
  return <canvas ref={ref} width={WIDTH} height={HEIGHT} style={{position: 'absolute', inset: 0, width: WIDTH, height: HEIGHT}} />;
};
