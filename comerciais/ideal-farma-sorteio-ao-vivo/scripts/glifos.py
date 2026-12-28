"""Converte Montserrat Black Italic (OFL, a letra dos posts da Ideal Farma) em caminhos para as letras 3D. uso: python3 scripts/glifos.py public/img/montserrat-900i.woff2"""
import sys, json
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.ttLib.removeOverlaps import removeOverlaps
f = TTFont(sys.argv[1]); removeOverlaps(f); cm = f.getBestCmap(); gs = f.getGlyphSet(); e = 1000 / f['head'].unitsPerEm
class P(SVGPathPen):
    def _qCurveToOne(self, a, b): self._commands.append('Q%g %g %g %g' % (*a, *b))
    def _lineTo(self, p): self._commands.append('L%g %g' % p)
    def _moveTo(self, p): self._commands.append('M%g %g' % p)
    def _curveToOne(self, a, b, c): self._commands.append('C%g %g %g %g %g %g' % (*a, *b, *c))
o = {}
for c in 'ABCDEFGHIJKLMNOPQRSTUVWXYZÁÀÂÃÇÉÊÍÓÔÚ0123456789!,.:/-$=+':
    if ord(c) not in cm: print('falta', c); continue
    p = P(gs); g = gs[cm[ord(c)]]; g.draw(p); o[c] = {'a': round(g.width * e), 'd': p.getCommands()}
open('src/mundo/glifos.ts', 'w').write('/* GERADO por scripts/glifos.py do Montserrat Black Italic (OFL). 1000 = 1 em, y para cima. */\nexport const GLIFOS: Record<string, {a: number; d: string}> = ' + json.dumps(o, ensure_ascii=False) + ';\n')
print(e, len(o), f['OS/2'].sCapHeight, 'glyf' in f)
