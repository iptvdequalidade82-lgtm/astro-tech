import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as nd
import colorsys
im=Image.open('/tmp/ag-s4/far.jpg').convert('RGB'); W,H=im.size
V=lambda p:[(900+1.5*x,1.5*y) for x,y in p]
def poly(ps,blur=0):
    m=Image.new('L',(W,H),0);d=ImageDraw.Draw(m)
    for p in ps:d.polygon(V(p),fill=255)
    return np.array(m)>0
a=np.array(im).astype(np.float32)/255
hsv=np.array(im.convert('HSV')).astype(np.float32)/255
floor=poly([[(450,1255),(1030,1255),(1045,1390),(1105,1405),(1235,1600),(1345,1800),(300,1800),(310,1560),(400,1340)]])
s=hsv[...,1]; v=hsv[...,2]
bad=floor&((s>0.27)|(v<0.33))
bad=nd.binary_opening(bad,iterations=1)
bad=nd.binary_closing(bad,iterations=22)
bad=nd.binary_fill_holes(bad)
bad=nd.binary_dilation(bad,iterations=16)
# elipses inteiras dos adesivos
e=Image.new('L',(W,H),0);d=ImageDraw.Draw(e)
for x0,y0,x1,y1 in [(780,1610,1160,1800),(770,1420,1035,1535),(500,1340,705,1425),(780,1270,1015,1345),(505,1455,665,1515),(830,1530,1030,1600),(820,1365,970,1415),(425,1285,775,1350),(700,1440,745,1800)]:
    d.rectangle([900+1.5*x0,1.5*y0,900+1.5*x1,1.5*y1],fill=255)
bad|=(np.array(e)>0)
bad&=floor
# placas de texto: PHARMACY e preços
signs=poly([[(620,665),(825,665),(825,708),(620,708)],[(684,1024),(766,1024),(766,1114),(684,1114)],[(776,1024),(846,1024),(846,1114),(776,1114)],[(1160,880),(1222,880),(1222,935),(1160,935)],[(1205,700),(1322,700),(1322,765),(1205,765)],[(155,935),(190,935),(190,970),(155,970)],[(255,570),(292,570),(292,606),(255,606)],[(722,803),(798,803),(798,893),(722,893)],[(75,790),(128,790),(128,975),(75,975)]])
def fill(img,mask,k=4,it=2500):
    sm=np.array(Image.fromarray((img*255).astype(np.uint8)).resize((W//k,H//k),Image.BOX)).astype(np.float32)/255
    ms=np.array(Image.fromarray((mask*255).astype(np.uint8)).resize((W//k,H//k),Image.BOX))>0
    # pirâmide: média normalizada, depois Jacobi
    w=(~ms).astype(np.float32); out=sm*w[...,None]; f=sm.copy()
    done=~ms
    for sg in (4,10,25,60,140):
        g=nd.gaussian_filter(w,sg); 
        est=np.stack([nd.gaussian_filter(out[...,c],sg) for c in range(3)],-1)/np.maximum(g,1e-6)[...,None]
        sel=(~done)&(g>0.12); f[sel]=est[sel]; done|=sel
    for _ in range(it//10):
        av=(np.roll(f,1,0)+np.roll(f,-1,0)+np.roll(f,1,1)+np.roll(f,-1,1))/4
        f[ms]=av[ms]
    up=np.array(Image.fromarray((np.clip(f,0,1)*255).astype(np.uint8)).resize((W,H),Image.BICUBIC)).astype(np.float32)/255
    al=nd.gaussian_filter(mask.astype(np.float32),4)[...,None]
    al=np.maximum(al,mask[...,None])
    return img*(1-al)+up*al
a=fill(a,bad); a=fill(a,signs)
# juntas do piso de volta onde o adesivo saiu (diagonais da mesma perspectiva)
lay=Image.new('L',(W,H),0);d=ImageDraw.Draw(lay)
for p,q in [((330,1445),(700,1800)),((620,1255),(1240,1690)),((560,1330),(1010,1800)),((1060,1440),(620,1800)),((960,1290),(300,1700)),((820,1255),(430,1420))]:
    d.line(V([p,q]),fill=60,width=2)
l=np.array(lay.filter(ImageFilter.GaussianBlur(1.5))).astype(np.float32)/255*nd.gaussian_filter(bad.astype(np.float32),6)
a*=(1-l*0.5)[...,None]
# verdes e amarelos da loja -> vermelho da marca
# clona o pacote de cima no lugar das etiquetas de preço
def clone(x0,y0,x1,y1,dy):
    X0,X1,Y0,Y1,D=int(900+1.5*x0),int(900+1.5*x1),int(1.5*y0),int(1.5*y1),int(1.5*dy)
    src=a[Y0-D:Y1-D,X0:X1].copy(); m=np.zeros(src.shape[:2],np.float32); m[8:-8,8:-8]=1; m=nd.gaussian_filter(m,4)[...,None]
    a[Y0:Y1,X0:X1]=a[Y0:Y1,X0:X1]*(1-m)+src*m
clone(1056,1332,1096,1364,72); clone(678,1016,772,1122,106); clone(768,1016,852,1122,106)
lisa=np.stack([nd.gaussian_filter(a[...,c],5) for c in range(3)],-1)
hs=np.array(Image.fromarray((np.clip(lisa,0,1)*255).astype(np.uint8)).convert('HSV')).astype(np.float32)
h=hs[...,0]/255*360; ss=hs[...,1]/255
g=np.clip((h-44)/8,0,1)*np.clip((100-h)/14,0,1)*np.clip((ss-0.28)/0.16,0,1)
par=poly([[(308,372),(450,500),(560,640),(1122,640),(1122,650),(1204,592),(1324,588),(1324,684),(1204,684),(1118,724),(604,730),(560,722),(440,545),(308,545)]]).astype(np.float32)
par=nd.gaussian_filter(par,2)*np.clip((a[...,1]-a[...,2])/0.12,0,1); par=nd.gaussian_filter(nd.maximum_filter(par,5),1.5)
g=np.maximum(nd.gaussian_filter(g,2.5),par)[...,None]
Y=a@np.array([.3,.59,.11],np.float32)
red=np.stack([Y*1.28+0.10,Y*0.07,Y*0.07],-1)
a=a*(1-g)+red*g
Image.fromarray((np.clip(a,0,1)*255).astype(np.uint8)).save('/tmp/ag-s4/limpa.png')
