"""Redesenha em vetor as letras do logo a partir do print (assets/logo-print.png)."""
import json,numpy as np
from PIL import Image
import potrace
im=Image.open('assets/logo-print.png').convert('RGB'); K=6
def tira(cx,modo,nome):
    x0,y0,x1,y1=cx
    a=np.asarray(im.crop(cx).resize(((x1-x0)*K,(y1-y0)*K),Image.LANCZOS)).astype(float)
    # branco: canal verde/azul separa do vermelho; ouro: canal verde
    c=a[...,2] if modo=='b' else a[...,1]
    m=c>(135 if modo=='b' else 100)
    p=potrace.Bitmap(~m).trace(turdsize=150,alphamax=1.0,opttolerance=0.6)
    d=''
    f=lambda q:f'{q.x/K+x0:.2f} {q.y/K+y0:.2f}'
    for c in p:
        d+='M'+f(c.start_point)
        for s in c.segments:
            d+=('L'+f(s.c)+'L'+f(s.end_point)) if s.is_corner else ('C'+f(s.c1)+' '+f(s.c2)+' '+f(s.end_point))
        d+='Z'
    print(nome,len(p),len(d)); return d
out={'saudfarma':tira((66,345,794,482),'b','saudfarma'),'prime':tira((240,485,622,558),'o','prime'),
 'farmacia':tira((250,600,612,658),'b','farmacia'),'rodrigo':tira((206,660,652,748),'b','rodrigo'),
 }
json.dump(out,open('/tmp/logo.json','w'))
open('src/logoPaths.ts','w').write('// gerado por scripts/logo.py (vetor do logo enviado em print; unidades do print, 858 px)\nexport const LOGO = '+json.dumps(out,indent=1)+' as const;\n')
svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="60 60 740 700"><rect x="0" y="0" width="858" height="861" fill="#a00"/>'+''.join(f'<path d="{v}" fill="{"#e8b52a" if k=="prime" else "#fff"}" fill-rule="evenodd"/>' for k,v in out.items())+'</svg>'
open('/tmp/logo.html','w').write(svg)
