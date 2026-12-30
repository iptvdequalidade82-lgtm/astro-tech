"""Recorta o logo do print do Felipe, tira o fundo e redesenha as duas linhas de texto em Open Sans (a fonte do original).
uso: python3 scripts/logo.py pasta-com-os400.ttf-e-os700.ttf"""
import sys,os
import numpy as np
from PIL import Image,ImageDraw,ImageFont,ImageFilter
F=sys.argv[1]; R=os.path.dirname(os.path.abspath(__file__))+'/..'; S=2
im=Image.open(R+'/assets/marca/print-felipe.jpeg').convert('RGB').crop((136,452,988,810)); W,H=im.size
w=im.copy()
for q in [(3,3),(W-4,3),(3,H-4),(W-4,H-4),(300,8),(W//2,H-4)]:
    if w.getpixel(q)!=(255,0,255): ImageDraw.floodfill(w,q,(255,0,255),thresh=9)
a=Image.fromarray(np.uint8((np.array(w)!=[255,0,255]).any(2)*255)).filter(ImageFilter.MedianFilter(7)).filter(ImageFilter.MinFilter(5))
a=a.resize((W*S,H*S),Image.LANCZOS).filter(ImageFilter.GaussianBlur(1.6)).point(lambda v:max(0,min(255,int((v-128)*2.4+128))))
b=im.resize((W*S,H*S),Image.LANCZOS).filter(ImageFilter.UnsharpMask(2.2,90,2)); d=ImageDraw.Draw(b); AZ=(70,87,139)
def linha(txt,fonte,x0,x1,base,cor,fundo,caixa,esp):
    d.rectangle(caixa,fill=fundo); t=100.; larg=lambda t:sum(ImageFont.truetype(fonte,int(t)).getlength(c)+esp*t for c in txt)-esp*t
    t=t*(x1-x0)/larg(t); G=4; f=ImageFont.truetype(fonte,round(t*G)); m=Image.new('L',(b.width*G,int(t*2*G)),0); dd=ImageDraw.Draw(m); x=x0*G
    for c in txt: dd.text((x,t*1.4*G),c,font=f,fill=255,anchor='ls'); x+=f.getlength(c)+esp*t*G
    m=m.resize((b.width,int(t*2)),Image.LANCZOS); b.paste(Image.new('RGB',m.size,cor),(0,int(base-t*1.4)),m); print(txt,round(t,1))
linha('Sempre Mais Barato',F+'/os400.ttf',135,838,220,(255,255,255),AZ,(128,162,842,240),.075)
d.rectangle((476,522,812,531),fill=(255,255,255))
linha('A Farmácia do Jeremias',F+'/os700.ttf',479,1383,578,AZ,(255,255,255),(476,530,1386,600),0)
o=b.convert('RGBA'); o.putalpha(a); o=o.crop((60,24,1650,712)); o.save(R+'/public/img/logo.png'); print(o.size)
# selo P+ redondo
c=im.resize((W*4,H*4),Image.LANCZOS).crop((352,628,352+552,628+552)); m=Image.new('L',c.size,0); ImageDraw.Draw(m).ellipse((10,10,542,542),fill=255)
c=c.convert('RGBA'); c.putalpha(m.filter(ImageFilter.GaussianBlur(1.5))); c.save(R+'/public/img/selo.png')
t=Image.new('RGB',(1600,700),(40,60,110)); t.paste(o,(0,0),o); t.paste(c.resize((160,160)),(1300,520),c.resize((160,160))); t.save('/tmp/ref/logo-teste.png')
