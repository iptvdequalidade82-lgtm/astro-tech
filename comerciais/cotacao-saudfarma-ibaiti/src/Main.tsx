import React, {useEffect, useLayoutEffect, useRef, useState} from 'react';
import {AbsoluteFill, Audio, Sequence, continueRender, delayRender, staticFile, useCurrentFrame} from 'remotion';
import {FPS, HEIGHT, N0, WIDTH, s} from './config';
import {Legendas} from './Legendas';
import {carregar, criarMundo, type Ativos} from './mundo';

const css = [700, 800, 900].map((w) => `@font-face{font-family:Figtree;font-weight:${w};src:url(${staticFile(`fonts/figtree-${w}.woff2`)}) format('woff2')}`).join('');
const Mundo: React.FC<{a: Ativos; pronto: () => void}> = ({a, pronto}) => {
  const ref = useRef<HTMLCanvasElement>(null), m = useRef<ReturnType<typeof criarMundo> | null>(null), t = useCurrentFrame() / FPS;
  useLayoutEffect(() => { m.current = criarMundo(ref.current!, a); return () => { m.current?.destruir(); m.current = null; }; }, [a]);
  useLayoutEffect(() => { m.current?.atualizar(t); pronto(); }, [t, pronto]);
  return <canvas ref={ref} width={WIDTH} height={HEIGHT} style={{position: 'absolute', inset: 0, width: WIDTH, height: HEIGHT}} />;
};
export const Main: React.FC = () => {
  const [espera] = useState(() => delayRender('ativos', {timeoutInMilliseconds: 120000})), [a, setA] = useState<Ativos | null>(null);
  useEffect(() => { carregar().then(setA); }, []);
  const pronto = useRef(() => continueRender(espera)).current;
  return <AbsoluteFill style={{background: '#C4060A'}}><style>{css}</style>{a && <Mundo a={a} pronto={pronto} />}{a && <Legendas />}<Sequence from={s(N0)}><Audio src={staticFile('audio/voz.wav')} /></Sequence></AbsoluteFill>;
};
