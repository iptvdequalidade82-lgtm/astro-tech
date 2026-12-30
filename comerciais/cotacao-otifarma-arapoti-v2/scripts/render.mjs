// node scripts/render.mjs [ini-fim em segundos ...]  — quadros em out/q (refaz só os trechos pedidos) e depois out/mudo.mp4
import {bundle} from '@remotion/bundler'; import {renderFrames, selectComposition} from '@remotion/renderer'; import path from 'node:path'; import fs from 'node:fs'; import {execFileSync} from 'node:child_process';
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')}), chromiumOptions = {gl: 'swiftshader'}, browserExecutable = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const composition = await selectComposition({serveUrl, id: 'CotacaoOtifarma', chromiumOptions, browserExecutable}), N = composition.durationInFrames; fs.mkdirSync('out/q', {recursive: true});
const tr = process.argv.slice(2).map((a) => a.split('-').map((s) => Math.min(N - 1, Math.round(Number(s) * composition.fps))));
for (const frameRange of tr.length ? tr : [[0, N - 1]]) {
  let u = 0; await renderFrames({composition, serveUrl, chromiumOptions, browserExecutable, outputDir: null, inputProps: {}, imageFormat: 'jpeg', jpegQuality: 96, concurrency: 4, scale: Number(process.env.SCALE || 1), frameRange, onStart: () => {}, onFrameUpdate: (n) => {if (n - u >= 60) {u = n; console.log(n, '/', frameRange[1] - frameRange[0] + 1);}}, onFrameBuffer: (b, f) => fs.writeFileSync(`out/q/${String(f).padStart(5, '0')}.jpg`, b)});
}
execFileSync('ffmpeg', ['-v', 'error', '-y', '-framerate', String(composition.fps), '-i', 'out/q/%05d.jpg', '-frames:v', String(N), '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-crf', '15', '-preset', 'medium', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', 'out/mudo.mp4']);
console.log('pronto');
