// node scripts/stills.mjs dir quadro quadro ... : quadros soltos para conferência (metade do tamanho)
import {bundle} from '@remotion/bundler'; import {renderStill, selectComposition} from '@remotion/renderer'; import path from 'node:path'; import fs from 'node:fs';
const [dir, ...q] = process.argv.slice(2); fs.mkdirSync(dir, {recursive: true});
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts'), enableCaching: false}), browserExecutable = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell', chromiumOptions = {gl: 'swiftshader'};
const composition = await selectComposition({serveUrl, id: 'CompreCerto', browserExecutable, chromiumOptions});
for (const f of q) await renderStill({composition, serveUrl, browserExecutable, chromiumOptions, frame: Number(f), output: `${dir}/${String(f).padStart(4, '0')}.jpg`, imageFormat: 'jpeg', jpegQuality: 88, scale: 0.4, timeoutInMilliseconds: 90000});
