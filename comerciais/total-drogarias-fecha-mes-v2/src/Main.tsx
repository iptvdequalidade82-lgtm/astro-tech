import React, {useEffect, useLayoutEffect, useRef, useState} from 'react';
import {AbsoluteFill, Audio, Sequence, continueRender, delayRender, staticFile, useCurrentFrame} from 'remotion';
import {FPS, HEIGHT, N0, VOZ_FILE, WIDTH, s} from './config';
import {criarMundo} from './mundo/mundo';
import {carregar, type Texturas} from './mundo/texturas';

const Mundo: React.FC<{tex: Texturas; pronto: () => void}> = ({tex, pronto}) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const m = useRef<ReturnType<typeof criarMundo> | null>(null);
  const t = useCurrentFrame() / FPS;
  useLayoutEffect(() => {
    m.current = criarMundo(ref.current!, tex);
    return () => { m.current?.destruir(); m.current = null; };
  }, [tex]);
  useLayoutEffect(() => { m.current?.atualizar(t); pronto(); }, [t, pronto]);
  return <canvas ref={ref} width={WIDTH} height={HEIGHT} style={{position: 'absolute', inset: 0, width: WIDTH, height: HEIGHT}} />;
};

export const Main: React.FC = () => {
  const [espera] = useState(() => delayRender('texturas', {timeoutInMilliseconds: 120000}));
  const [tex, setTex] = useState<Texturas | null>(null);
  useEffect(() => { carregar().then(setTex); }, []);
  const pronto = useRef(() => continueRender(espera)).current;
  return (
    <AbsoluteFill style={{background: '#C60405'}}>
      {tex && <Mundo tex={tex} pronto={pronto} />}
      <Sequence from={s(N0)}><Audio src={staticFile(VOZ_FILE)} /></Sequence>
    </AbsoluteFill>
  );
};
