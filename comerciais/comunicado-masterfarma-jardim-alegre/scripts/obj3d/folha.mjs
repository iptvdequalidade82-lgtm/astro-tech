// Folha de contato: cada objeto sobre papel #F5F2EF e vermelho #D73743 (com a sombra de contato dos componentes).
// Uso: node scripts/obj3d/folha.mjs saida.png [cel=380] [nomes...]
import {createRequire} from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const require = createRequire(import.meta.url);
let pw;
try { pw = require('playwright'); } catch { pw = require('/opt/node-tools/node_modules/playwright'); }
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const [saida, celArg, ...nomesArg] = process.argv.slice(2);
const CEL = Number(celArg || 380);
const nomes = nomesArg.length ? nomesArg : ['wa-frente', 'wa-34-esq', 'wa-34-dir', 'wa-giro/40', 'pin', 'pin-frente', 'bolha-digitando', 'bolha-check', 'bolha-wa', 'phone-contato', 'phone-vazio'];
const meta = JSON.parse(fs.readFileSync(path.join(ROOT, 'public/obj3d/meta.json'), 'utf8'));
const cel = (n, bg) => {
  const m = meta[n] || {w: 1024, h: 1024};
  const k = Math.min((CEL * 0.86) / m.w, (CEL * 0.86) / m.h);
  const w = m.w * k, h = m.h * k;
  return `<div class="c" style="background:${bg}">
    <div class="sh" style="left:${CEL / 2 - w * 0.36 + w * 0.04}px;top:${CEL / 2 + h * 0.43}px;width:${w * 0.72}px;height:${h * 0.07}px"></div>
    <img src="/public/obj3d/${n}.png" style="width:${w}px;height:${h}px;left:${CEL / 2 - w / 2}px;top:${CEL / 2 - h / 2 - h * 0.02}px">
    <span style="color:${bg === '#D73743' ? '#fff' : '#353536'}">${n}</span></div>`;
};
const html = `<!doctype html><html><head><style>
body{margin:0;background:#222;font:600 13px sans-serif}
.g{display:inline-grid;grid-template-columns:repeat(${nomes.length > 4 ? Math.min(nomes.length, 6) : nomes.length},${CEL}px);gap:4px;padding:4px}
.c{position:relative;width:${CEL}px;height:${CEL}px;overflow:hidden}
.c img{position:absolute}
.sh{position:absolute;border-radius:50%;background:radial-gradient(closest-side,rgba(40,10,10,.42),rgba(40,10,10,0));filter:blur(4px)}
.c span{position:absolute;left:8px;bottom:6px;opacity:.7}
</style></head><body><div class="g">${nomes.map((n) => cel(n, '#F5F2EF')).join('')}${nomes.map((n) => cel(n, '#D73743')).join('')}</div></body></html>`;
const browser = await pw.chromium.launch();
const page = await browser.newPage({viewport: {width: 2600, height: 1200}});
await page.route('http://obj3d.local/**', async (route) => {
  const u = new URL(route.request().url());
  if (u.pathname === '/') return route.fulfill({status: 200, body: html, headers: {'content-type': 'text/html'}});
  const f = path.join(ROOT, decodeURIComponent(u.pathname));
  route.fulfill({status: 200, body: fs.readFileSync(f), headers: {'content-type': 'image/png'}});
});
await page.goto('http://obj3d.local/');
await page.waitForLoadState('networkidle');
await page.locator('.g').screenshot({path: saida});
await browser.close();
console.log('ok', saida);
