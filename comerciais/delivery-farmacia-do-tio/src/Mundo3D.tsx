import React, {useLayoutEffect, useRef} from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {HEIGHT, WIDTH} from './config';
import {criarMundo} from './mundo/mundo';

export const Mundo3D: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const mundo = useRef<ReturnType<typeof criarMundo> | null>(null);
  const t = useCurrentFrame() / useVideoConfig().fps;
  useLayoutEffect(() => {
    mundo.current = criarMundo(ref.current!);
    return () => {mundo.current?.destruir(); mundo.current = null;};
  }, []);
  useLayoutEffect(() => {mundo.current?.atualizar(t);}, [t]);
  return <canvas ref={ref} width={WIDTH} height={HEIGHT} style={{position: 'absolute', inset: 0, width: WIDTH, height: HEIGHT}} />;
};
