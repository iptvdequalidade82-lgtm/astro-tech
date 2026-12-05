import {continueRender, delayRender, staticFile} from 'remotion';

const FACES: [string, string, string][] = [
  ['Baloo 2', 'fonts/baloo-2-latin-600-normal.woff2', '600'],
  ['Baloo 2', 'fonts/baloo-2-latin-700-normal.woff2', '700'],
  ['Baloo 2', 'fonts/baloo-2-latin-800-normal.woff2', '800'],
  ['Fredoka', 'fonts/fredoka-latin-600-normal.woff2', '600'],
  ['Fredoka', 'fonts/fredoka-latin-700-normal.woff2', '700'],
];

let started = false;
export const loadFonts = () => {
  if (started || typeof document === 'undefined') return;
  started = true;
  const h = delayRender('fontes', {timeoutInMilliseconds: 180000});
  Promise.all(
    FACES.map(([family, file, weight]) => {
      const ff = new FontFace(family, `url(${staticFile(file)}) format('woff2')`, {weight});
      return ff.load().then((loaded) => (document.fonts as unknown as {add: (f: FontFace) => void}).add(loaded));
    }),
  )
    .then(() => continueRender(h))
    .catch((e) => {
      console.error(e);
      continueRender(h);
    });
};
