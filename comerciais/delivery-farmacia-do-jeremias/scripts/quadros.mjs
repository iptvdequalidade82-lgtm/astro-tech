// Renderiza os quadros pedidos como JPEG: node scripts/quadros.mjs out/q 0-350 [passo]. Deixa refazer só um trecho.
import {bundle} from '@remotion/bundler'; import {renderFrames, selectComposition} from '@remotion/renderer'; import path from 'node:path'; import fs from 'node:fs';
const [out, faixa] = process.argv.slice(2), [a, b] = faixa.split('-').map(Number); fs.mkdirSync(out, {recursive: true});
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts'), enableCaching: false}), browserExecutable = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell', chromiumOptions = {gl: 'swiftshader'};
const composition = await selectComposition({serveUrl, id: 'Jeremias', browserExecutable, chromiumOptions}); let n = 0; const t0 = Date.now();
await renderFrames({composition, serveUrl, inputProps: {}, browserExecutable, chromiumOptions, outputDir: null, imageFormat: 'jpeg', jpegQuality: 96, frameRange: [a, Math.min(b, composition.durationInFrames - 1)], concurrency: Number(process.env.C || 2), muted: true, timeoutInMilliseconds: 120000, onStart: () => {}, onFrameUpdate: () => {}, onFrameBuffer: (buf, f) => {fs.writeFileSync(`${out}/${String(f).padStart(4, '0')}.jpg`, buf); if (++n % 20 === 0) console.log(n, ((Date.now() - t0) / n / 1000).toFixed(2), 's/quadro');}});
console.log('fim', n);
