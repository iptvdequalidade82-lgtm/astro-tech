// Quadros para revisão, em SEGUNDOS: SCALE=0.5 node scripts/stills.mjs out/teste 0 1.5 7.2 ...
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition, openBrowser} from '@remotion/renderer';
import path from 'node:path';
const [out, ...segundos] = process.argv.slice(2);
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const browserExecutable = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const chromiumOptions = {gl: 'swiftshader'};
const browser = await openBrowser('chrome', {browserExecutable, chromiumOptions});
const comp = await selectComposition({serveUrl, id: process.env.COMP || 'CotacaoOtifarma', puppeteerInstance: browser, chromiumOptions});
for (const s of segundos) {
  const fr = Math.min(comp.durationInFrames - 1, Math.round(Number(s) * comp.fps));
  await renderStill({composition: comp, serveUrl, frame: fr, output: `${out}/t${Number(s).toFixed(2).padStart(5, '0')}.png`, puppeteerInstance: browser, chromiumOptions, scale: Number(process.env.SCALE || 0.5)});
  console.log('ok', s);
}
await browser.close({silent: true});
