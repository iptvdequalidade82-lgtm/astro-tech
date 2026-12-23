// Gera glifos.ts a partir do Poppins (woff): node src/marca/gerar-glifos.mjs <pasta com poppins-latin-*.woff>
// Contornos em unidades de 1/1000 em, y para BAIXO, origem na linha de base. Este corte do Poppins não traz kerning: os pares estão à mão em tipo.ts.
import fs from 'node:fs';
import zlib from 'node:zlib';
const pasta = process.argv[2];
const CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789áãçéêíóõúâÁÃÇÉÍÓÕ!?.,-()@';
const ler = (arq) => {
  const b = fs.readFileSync(arq), n = b.readUInt16BE(12), T = {};
  for (let i = 0; i < n; i++) {
    const o = 44 + i * 20, tag = b.toString('latin1', o, o + 4), off = b.readUInt32BE(o + 4), c = b.readUInt32BE(o + 8), l = b.readUInt32BE(o + 12);
    const d = b.subarray(off, off + c); T[tag] = c < l ? zlib.inflateSync(d) : d;
  }
  const upm = T.head.readUInt16BE(18), longo = T.head.readInt16BE(50), nh = T.hhea.readUInt16BE(34);
  const loca = (g) => (longo ? T.loca.readUInt32BE(g * 4) : T.loca.readUInt16BE(g * 2) * 2);
  let sub; for (let i = 0; i < T.cmap.readUInt16BE(2); i++) {const o = T.cmap.readUInt32BE(8 + i * 8); if (T.cmap.readUInt16BE(o) === 4) sub = o;}
  const cm = T.cmap, sc = cm.readUInt16BE(sub + 6) / 2;
  const gid = (u) => {
    for (let i = 0; i < sc; i++) {
      const fim = cm.readUInt16BE(sub + 14 + i * 2); if (u > fim) continue;
      const ini = cm.readUInt16BE(sub + 16 + sc * 2 + i * 2); if (u < ini) return 0;
      const dl = cm.readUInt16BE(sub + 16 + sc * 4 + i * 2), ro = sub + 16 + sc * 6 + i * 2, r = cm.readUInt16BE(ro);
      if (!r) return (u + dl) & 65535;
      const g = cm.readUInt16BE(ro + r + (u - ini) * 2); return g ? (g + dl) & 65535 : 0;
    }
    return 0;
  };
  const contornos = (g) => {
    const a = loca(g), z = loca(g + 1); if (a === z) return [];
    const d = T.glyf; let p = a; const nc = d.readInt16BE(p); p += 10;
    if (nc < 0) {
      const r = []; let fl;
      do {
        fl = d.readUInt16BE(p); const gi = d.readUInt16BE(p + 2); p += 4; let dx, dy;
        if (fl & 1) {dx = d.readInt16BE(p); dy = d.readInt16BE(p + 2); p += 4;} else {dx = d.readInt8(p); dy = d.readInt8(p + 1); p += 2;}
        let m = [1, 0, 0, 1]; const f = () => {const v = d.readInt16BE(p) / 16384; p += 2; return v;};
        if (fl & 8) {const s = f(); m = [s, 0, 0, s];} else if (fl & 64) {m = [f(), 0, 0, f()];} else if (fl & 128) m = [f(), f(), f(), f()];
        contornos(gi).forEach((c) => r.push(c.map(([x, y, on]) => [x * m[0] + y * m[2] + dx, x * m[1] + y * m[3] + dy, on])));
      } while (fl & 32);
      return r;
    }
    const fins = []; for (let i = 0; i < nc; i++, p += 2) fins.push(d.readUInt16BE(p));
    p += 2 + d.readUInt16BE(p); const np = fins[nc - 1] + 1, F = [];
    while (F.length < np) {const f = d[p++]; F.push(f); if (f & 8) {let k = d[p++]; while (k--) F.push(f);}}
    const eixo = (c, s) => {let v = 0; return F.map((f) => {if (f & c) {const q = d[p++]; v += f & s ? q : -q;} else if (!(f & s)) {v += d.readInt16BE(p); p += 2;} return v;});};
    const X = eixo(2, 16), Y = eixo(4, 32); let k = 0;
    return fins.map((f) => {const c = []; for (; k <= f; k++) c.push([X[k], Y[k], F[k] & 1]); return c;});
  };
  const e = 1000 / upm, r = (v) => +(v * e).toFixed(1), out = {};
  for (const ch of CHARS) {
    const g = gid(ch.codePointAt(0)); if (!g) throw new Error('sem glifo ' + ch);
    let s = '', bb = [1e9, 1e9, -1e9, -1e9];
    for (const c of contornos(g)) {
      const q = []; c.forEach((a, i) => {const b = c[(i + 1) % c.length]; q.push(a); if (!a[2] && !b[2]) q.push([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 1]);});
      while (!q[0][2]) q.push(q.shift());
      s += `M${r(q[0][0])} ${r(-q[0][1])}`;
      for (let i = 1; i < q.length; i++) {
        if (q[i][2]) s += `L${r(q[i][0])} ${r(-q[i][1])}`;
        else {const n2 = q[(i + 1) % q.length]; s += `Q${r(q[i][0])} ${r(-q[i][1])} ${r(n2[0])} ${r(-n2[1])}`; i++;}
      }
      s += 'Z';
      q.forEach(([x, y]) => {bb = [Math.min(bb[0], r(x)), Math.min(bb[1], r(-y)), Math.max(bb[2], r(x)), Math.max(bb[3], r(-y))];});
    }
    out[ch] = {av: r(T.hmtx.readUInt16BE(Math.min(g, nh - 1) * 4)), bb, d: s};
  }
  return out;
};
const G = {}; for (const w of [600, 800, 900]) G[w] = ler(`${pasta}/poppins-latin-${w}-normal.woff`);
fs.writeFileSync(new URL('./glifos.ts', import.meta.url), `/* GERADO por gerar-glifos.mjs. Poppins (OFL). 1000 unidades = 1 em; y para baixo; origem na linha de base. */
export type Glifo = {av: number; bb: number[]; d: string};
export const GLIFOS: Record<number, Record<string, Glifo>> = ${JSON.stringify(G)};
`);
console.log('ok', G[900].H.bb, G[900].x.bb);
