import React, {useEffect, useLayoutEffect, useRef, useState} from 'react';
import {AbsoluteFill, Audio, Composition, continueRender, delayRender, staticFile, useCurrentFrame} from 'remotion';
import * as THREE from 'three';
import {DUR, FPS, HEIGHT, WIDTH} from './config';
import {Falas} from './Falas';
import {criarMundo} from './mundo/mundo';
import type {Tex} from './mundo/pecas';

const FONTES: [string, string, FontFaceDescriptors][] = [['Montserrat', 'montserrat-latin-900-italic', {weight: '900', style: 'italic'}], ['Montserrat', 'montserrat-latin-800-normal', {weight: '800 900'}], ['Montserrat', 'montserrat-latin-700-normal', {weight: '700'}], ['Montserrat', 'montserrat-latin-600-normal', {weight: '600'}], ['Caveat', 'caveat-latin-700-normal', {weight: '700'}]];
const carregar = async (): Promise<Tex> => {
  await Promise.all(FONTES.map(async ([n, f, d]) => { const x = new FontFace(n, `url(${staticFile(`fonts/${f}.woff2`)})`, d); await x.load(); (document.fonts as unknown as Set<FontFace>).add(x); }));
  const l = new THREE.TextureLoader(), um = async (f: string) => { const t = await l.loadAsync(staticFile(`img/${f}.png`)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
  const n = {disco: 'logo-disco', letras: 'logo-letras', xampu: 'xampu', dental: 'dental', hidratante: 'hidratante', curativo: 'curativo', moto: 'moto'} as const;
  return Object.fromEntries(await Promise.all(Object.entries(n).map(async ([k, f]) => [k, await um(f)]))) as Tex;
};
const Mundo: React.FC<{tex: Tex; pronto: () => void}> = ({tex, pronto}) => {
  const ref = useRef<HTMLCanvasElement>(null), m = useRef<ReturnType<typeof criarMundo> | null>(null), t = useCurrentFrame() / FPS;
  useLayoutEffect(() => { m.current = criarMundo(ref.current!, tex); return () => { m.current?.destruir(); m.current = null; }; }, [tex]);
  useLayoutEffect(() => { m.current?.atualizar(t); pronto(); }, [t, pronto]);
  return <canvas ref={ref} width={WIDTH} height={HEIGHT} style={{position: 'absolute', inset: 0, width: WIDTH, height: HEIGHT}} />;
};
const Main: React.FC = () => {
  const [espera] = useState(() => delayRender('texturas', {timeoutInMilliseconds: 120000})), [tex, setTex] = useState<Tex | null>(null);
  useEffect(() => { carregar().then(setTex); }, []);
  const pronto = useRef(() => continueRender(espera)).current;
  return <AbsoluteFill style={{background: '#D3101A'}}>{tex && <Mundo tex={tex} pronto={pronto} />}{tex && <Falas />}<Audio src={staticFile('audio/voz.wav')} /></AbsoluteFill>;
};
export const Raiz: React.FC = () => <Composition id="Salinas" component={Main} width={WIDTH} height={HEIGHT} fps={FPS} durationInFrames={Math.round(DUR * FPS)} />;
