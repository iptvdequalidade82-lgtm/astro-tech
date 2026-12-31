"""Redesenha a logo em vetor a partir dos prints (assets/marca). Medidas do print do Dia do Homem ampliado 5x. Trocar se vier o original."""
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen
import cairosvg
def texto(f,s,x0,x1,base,cap,esp=0):
    f=TTFont(f'node_modules/@fontsource/{f}');gs=f.getGlyphSet();cm=f.getBestCmap();b=BoundsPen(gs);gs['H'].draw(b);k=cap/b.bounds[3];x=0;G=[]
    for c in s: n=cm[ord(c)];G.append((n,x));x+=gs[n].width+esp
    b=BoundsPen(gs)
    for n,x in G: gs[n].draw(TransformPen(b,(1,0,0,1,x,0)))
    a,_,c,_=b.bounds;kx=(x1-x0)/(c-a);p=SVGPathPen(gs,lambda v:f'{v:.1f}');print(s,'esticado',round(kx/k,3))
    for n,x in G: gs[n].draw(TransformPen(p,(kx,0,0,-k,x0+(x-a)*kx,base)))
    return p.getCommands()
LF='libre-franklin/files/libre-franklin-latin-900-normal.woff2';MO='montserrat/files/montserrat-latin-700-normal.woff2'
cruz='M163 70H288V222L228 130L205 165H172Q163 165 163 156Z M400 182V298H245L330 240L300 213V191Q300 182 309 182Z M288 405H163V262L222 345L246 309H279Q288 309 288 318Z M53 298V182H205L120 238L155 268V289Q155 298 146 298Z'
nome=texto(LF,'FARMÁCIA',432,1360,267,133,-32)+texto(LF,'DO POVO',432,1243,430,133,-22);cid=texto(MO,'CHAPADA GAÚCHA',80,1352,687,77,120)
def svg(bola,linha,vb='40 55 1335 650',cidade=True,fundo=''): return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}">{fundo}<path fill="#fff" d="{cruz} {nome}"/><circle cx="228" cy="242" r="47" fill="{bola}"/>'+(f'<rect x="53" y="510" width="1308" height="20" fill="{linha}"/><path fill="#fff" d="{cid}"/>' if cidade else '')+'</svg>'
V={'logo-no-vermelho':svg('#0a1fa0','#011762'),'logo-no-marinho':svg('#fff','#e0101a'),'logo-curta':svg('#0a1fa0','',"40 55 1335 390",False),
'logo-circulo':svg('#0a1fa0','#011762','-393 -720 2200 2200',True,'<circle cx="707" cy="380" r="1090" fill="#fff"/><circle cx="707" cy="380" r="1030" fill="#d40404"/>')}
for n,s in V.items(): open(f'public/img/{n}.svg','w').write(s);cairosvg.svg2png(bytestring=s.encode(),write_to=f'/tmp/k/{n}.png',output_width=1400)
