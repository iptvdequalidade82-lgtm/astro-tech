// node scripts/quadros.mjs out/q 0-701 : renderiza os quadros pedidos (30 fps) como JPEG. Deixa refazer só um trecho.
// AMOSTRAS=6 : borrão de movimento de verdade (obturador de 180 graus): média de 6 instantes por quadro (prop `desvio` da Main).
import {bundle} from '@remotion/bundler'; import {renderFrames, selectComposition} from '@remotion/renderer'; import path from 'node:path'; import fs from 'node:fs'; import {execFileSync} from 'node:child_process';
const [out, faixa] = process.argv.slice(2), [a, b] = faixa.split('-').map(Number), S = Number(process.env.AMOSTRAS || 1); fs.mkdirSync(out, {recursive: true});
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts'), enableCaching: false}), browserExecutable = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell', chromiumOptions = {gl: 'swiftshader'};
const composition = await selectComposition({serveUrl, id: 'CompreCerto', browserExecutable, chromiumOptions}); const t0 = Date.now(), N = (b - a + 1) * S; let n = 0; const buf = new Map();
for (let k = Number(process.env.DE || 0); k < S; k++) {
  const inputProps = {desvio: k / S / 60}, dir = S > 1 ? `${out}/s${k}` : out; fs.mkdirSync(dir, {recursive: true});
  await renderFrames({composition: {...composition, props: inputProps}, serveUrl, inputProps, browserExecutable, chromiumOptions, outputDir: null, imageFormat: 'jpeg', jpegQuality: 96, frameRange: [a, b], concurrency: Number(process.env.C || 4), muted: true, timeoutInMilliseconds: 120000, onStart: () => {}, onFrameUpdate: () => {},
    onFrameBuffer: (bf, f) => {fs.writeFileSync(`${dir}/${String(f).padStart(4, '0')}.jpg`, bf); if (++n % 100 === 0) console.log(`${n}/${N}`, ((Date.now() - t0) / n / 1000).toFixed(2), 's/quadro');}});
}
if (S > 1) execFileSync('python3', ['scripts/media.py', out, String(a), String(b), String(S)], {stdio: 'inherit'});
console.log('fim', n);
