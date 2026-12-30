"""Gera src/mundo/glifos.ts do Montserrat Black Italic (OFL). 1000 = 1 em, y para cima."""
import json, sys
from fontTools.ttLib import TTFont
from fontTools.ttLib.removeOverlaps import removeOverlaps
from fontTools.pens.basePen import BasePen
f = TTFont(sys.argv[1]); removeOverlaps(f); gs = f.getGlyphSet(); cm = f.getBestCmap(); e = 1000 / f['head'].unitsPerEm
r = lambda p: f'{round(p[0]*e)} {round(p[1]*e)}'
class P(BasePen):
    def __init__(s, g): super().__init__(g); s.d = ''
    def _moveTo(s, p): s.d += 'M' + r(p)
    def _lineTo(s, p): s.d += 'L' + r(p)
    def _qCurveToOne(s, a, b): s.d += 'Q' + r(a) + ' ' + r(b)
    def _curveToOne(s, a, b, c): s.d += 'C' + ' '.join(map(r, (a, b, c)))
    def _closePath(s): s.d += 'Z'
G = {}
for ch in 'ABCDEFGHIJLMNOPQRSTUVWXYZÁÃÇÉÊÓ!?,.':
    p = P(gs); g = gs[cm[ord(ch)]]; g.draw(p); G[ch] = {'a': round(g.width * e), 'd': p.d}
open('src/mundo/glifos.ts', 'w').write('/* GERADO por scripts/glifos.py: Montserrat Black Italic (OFL). 1000 = 1 em, y para cima. */\nexport const GLIFOS: Record<string, {a: number; d: string}> = ' + json.dumps(G, ensure_ascii=False) + ';\n')
