// Render offline dos objetos 3D (three.js em Chromium headless, SwiftShader) -> public/obj3d/*.png
// Uso: node scripts/obj3d/render.mjs [filtro...]   (ex.: wa pin bolha phone giro)
import {createRequire} from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const require = createRequire(import.meta.url);
let pw;
try { pw = require('playwright'); } catch { pw = require('/opt/node-tools/node_modules/playwright'); }
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const OUT = path.join(ROOT, 'public/obj3d');
fs.mkdirSync(path.join(OUT, 'wa-giro'), {recursive: true});

const T = 2048;
const JOBS = [
  // WhatsApp: mesmo enquadramento nos 3 ângulos e no giro (troca sem pulo)
  {out: 'wa-frente', obj: 'wa', rot: [-6, 0, 0], fitKey: 'wa', margin: 0.8},
  {out: 'wa-34-esq', obj: 'wa', rot: [-6, -20, 0], fitKey: 'wa'},
  {out: 'wa-34-dir', obj: 'wa', rot: [-6, 20, 0], fitKey: 'wa'},
  {out: 'pin', obj: 'pin', rot: [-8, -18, 0], margin: 0.86},
  {out: 'pin-frente', obj: 'pin', rot: [-6, 0, 0], margin: 0.86},
  {out: 'bolha-digitando', obj: 'bolha-digitando', rot: [-8, -18, 0], w: T, h: 1536, margin: 0.88},
  {out: 'bolha-check', obj: 'bolha-check', rot: [-8, 18, 0], w: T, h: 1536, margin: 0.88},
  {out: 'bolha-wa', obj: 'bolha-wa', rot: [-8, -14, 0], w: T, h: 1536, margin: 0.88},
  {out: 'phone-contato', obj: 'phone-contato', rot: [5, -28, 4], w: 1280, h: T, margin: 0.9, fov: 20},
  {out: 'phone-vazio', obj: 'phone-vazio', rot: [3, -10, 0], w: 1280, h: T, margin: 0.9, fov: 20},
];
const GIRO = 48;
for (let i = 0; i < GIRO; i++) JOBS.push({out: `wa-giro/${String(i).padStart(2, '0')}`, obj: 'wa', rot: [-6, (i / GIRO) * 360, 0], fitKey: 'wa', w: 1024, h: 1024, giro: true});

const filtros = process.argv.slice(2);
const jobs = JOBS.filter((j) => !filtros.length || filtros.some((f) => (f === 'giro' ? j.giro : !j.giro && j.out.startsWith(f))));
// o giro usa o enquadramento do 'wa-frente': renderiza ele antes se preciso
if (jobs.some((j) => j.fitKey === 'wa') && !jobs.find((j) => j.out === 'wa-frente')) jobs.unshift({...JOBS[0], skip: true});

const MIME = {'.js': 'text/javascript', '.html': 'text/html', '.woff2': 'font/woff2', '.json': 'application/json', '.png': 'image/png'};
const browser = await pw.chromium.launch({args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']});
const page = await browser.newPage();
page.on('console', (m) => console.log('[page]', m.text()));
page.on('pageerror', (e) => console.log('[pageerror]', e.message));
await page.route('http://obj3d.local/**', async (route) => {
  const u = new URL(route.request().url());
  const f = path.join(ROOT, decodeURIComponent(u.pathname));
  if (!fs.existsSync(f)) return route.fulfill({status: 404, body: 'nf'});
  route.fulfill({status: 200, body: fs.readFileSync(f), headers: {'content-type': MIME[path.extname(f)] || 'application/octet-stream'}});
});
await page.goto('http://obj3d.local/scripts/obj3d/render.html');
await page.waitForFunction(() => window.pronto === true, null, {timeout: 60000});

const metas = fs.existsSync(path.join(OUT, 'meta.json')) ? JSON.parse(fs.readFileSync(path.join(OUT, 'meta.json'), 'utf8')) : {};
for (const j of jobs) {
  const t0 = Date.now();
  const res = await page.evaluate((job) => window.renderJob(job), j);
  if (j.skip) continue;
  const buf = Buffer.from(res.png.split(',')[1], 'base64');
  fs.writeFileSync(path.join(OUT, `${j.out}.png`), buf);
  if (!j.giro) metas[j.out] = {w: j.w || T, h: j.h || T, ...res.meta};
  console.log('ok', j.out, `${((Date.now() - t0) / 1000).toFixed(1)}s`, `${(buf.length / 1e6).toFixed(2)}MB`);
}
for (const k of Object.keys(metas)) if (k.includes('/')) delete metas[k];
fs.writeFileSync(path.join(OUT, 'meta.json'), JSON.stringify(metas, null, 1));
await browser.close();
