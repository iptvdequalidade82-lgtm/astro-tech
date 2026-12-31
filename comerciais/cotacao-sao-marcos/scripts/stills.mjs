// Renderiza frames-chave para revisão: node scripts/stills.mjs out_dir 30 120 ...
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition, openBrowser} from '@remotion/renderer';
import path from 'node:path';
const [out, ...frames] = process.argv.slice(2);
const serveUrl = await bundle({entryPoint: path.resolve('src/index.tsx')});
const browserExecutable = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const chromiumOptions = {gl: 'swiftshader'};
const browser = await openBrowser('chrome', {browserExecutable, chromiumOptions});
const comp = await selectComposition({serveUrl, id: process.env.COMP || 'Final', inputProps: {fundo: process.env.FUNDO || 'r'}, puppeteerInstance: browser, chromiumOptions});
for (const fr of frames) {
  await renderStill({composition: comp, serveUrl, inputProps: {fundo: process.env.FUNDO || 'r'}, frame: Number(fr), output: `${out}/f${String(fr).padStart(4, '0')}.png`, puppeteerInstance: browser, chromiumOptions, scale: Number(process.env.SCALE || 0.5)});
  console.log('ok', fr);
}
await browser.close({silent: true});
