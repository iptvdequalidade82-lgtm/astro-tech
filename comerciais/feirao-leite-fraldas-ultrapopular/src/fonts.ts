import {continueRender, delayRender, staticFile} from 'remotion';

const FACES: [string, string, string][] = [
  ['Baloo 2', 'fonts/baloo-2-latin-600-normal.woff2', '600'],
  ['Baloo 2', 'fonts/baloo-2-latin-700-normal.woff2', '700'],
  ['Baloo 2', 'fonts/baloo-2-latin-800-normal.woff2', '800'],
  ['Fredoka', 'fonts/fredoka-latin-600-normal.woff2', '600'],
  ['Fredoka', 'fonts/fredoka-latin-700-normal.woff2', '700'],
];

/**
 * Fontes locais (OFL). Declaradas via @font-face (o navegador carrega sozinho) e aguardadas
 * com FontFace.load() — cada tentativa tem limite de tempo e repete, para que uma aba de render
 * com a CPU carregada nunca fique presa no delayRender.
 */
let started = false;
export const loadFonts = () => {
  if (started || typeof document === 'undefined') return;
  started = true;
  const css = FACES.map(([family, file, weight]) => `@font-face{font-family:'${family}';font-weight:${weight};font-style:normal;font-display:block;src:url('${staticFile(file)}') format('woff2');}`).join('\n');
  const style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);

  const h = delayRender('fontes', {timeoutInMilliseconds: 120000});
  const withTimeout = <T,>(p: Promise<T>, ms: number) => Promise.race([p, new Promise<T>((_, rej) => setTimeout(() => rej(new Error('timeout')), ms))]);
  const attempt = (n: number): Promise<unknown> =>
    withTimeout(Promise.all(FACES.map(([family, , weight]) => document.fonts.load(`${weight} 40px "${family}"`))), 15000).catch((e) => {
      if (n < 4) return attempt(n + 1);
      console.error('fontes', e);
      return null;
    });
  attempt(0).then(() => continueRender(h));
};
