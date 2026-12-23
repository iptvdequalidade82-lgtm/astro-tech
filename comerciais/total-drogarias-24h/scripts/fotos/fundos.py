import numpy as np
from PIL import Image,ImageFilter,ImageDraw
from scipy import ndimage as nd
R='/home/user/astro-tech/comerciais/total-drogarias-24h/public/real/'
def duo(L,pts,cs): return np.stack([np.interp(L,pts,[c[k] for c in cs]) for k in range(3)],-1)
# RUA
im=Image.open('moto.jpg').convert('RGB').resize((2100,1400),Image.LANCZOS)
p=np.asarray(im,np.float32)
al=np.load('alfa.npy');W,H=4200,2800
full=np.zeros((H,W),np.float32);x0,y0=int(.08*W),int(.33*H);full[y0:y0+al.shape[0],x0:x0+al.shape[1]]=al
m=np.asarray(Image.fromarray((full*255).astype(np.uint8)).resize((2100,1400)))>12
m=nd.binary_dilation(m,iterations=26)
# sem motociclista: linha a linha, liga o que ha dos dois lados (a foto ja e um arrasto horizontal)
q=nd.uniform_filter1d(p,41,axis=1)
for y in range(1400):
    r=np.where(m[y])[0]
    if len(r):
        a,b=max(r.min()-1,0),min(r.max()+1,2099)
        A=p[y,max(a-60,0):a+1].mean(0);B=p[y,b:b+60].mean(0)
        t=np.linspace(0,1,b-a)[:,None];t=t*t*(3-2*t);p[y,a:b]=A*(1-t)+B*t
p=np.stack([nd.gaussian_filter1d(p[...,k],34,axis=1) for k in range(3)],-1)
ga=np.asarray(Image.fromarray(p.astype(np.uint8)).filter(ImageFilter.GaussianBlur(2)),np.float32)
fita=np.concatenate([ga,ga[:,::-1]],1) # ladrilho espelhado: 4200 px, emenda sem corte
fita=np.stack([nd.gaussian_filter1d(fita[...,k],10,axis=1,mode='wrap') for k in range(3)],-1)
L=fita@np.array([.3,.59,.11])
d=duo(L,[0,40,90,150,215,255],[(14,1,3),(52,3,7),(128,8,11),(206,26,24),(255,150,120),(255,236,226)])
o=d*.86+fita*np.array([1.,.75,.8])*.14
cy=np.clip((fita[...,2]-fita[...,0])/60,0,1)*np.clip((L-105)/70,0,1);o=o*(1-.55*cy[...,None])+np.array([120,226,246])*(.55*cy[...,None])
Image.fromarray(np.clip(o,0,255).astype(np.uint8)).save(R+'rua-noite.jpg',quality=90)
# PORTA
im=Image.open('porta.jpg').convert('RGB');p=np.asarray(im,np.float32).copy()
rng=np.random.default_rng(1)
def tapa(box,off):
    x0,y0,x1,y1=box;w=Image.new('L',im.size);ImageDraw.Draw(w).rectangle(box,fill=255)
    w=np.asarray(w.filter(ImageFilter.GaussianBlur(6)),np.float32)[...,None]/255
    s=np.roll(p,(-off[1],-off[0]),(0,1));p[:]=p*(1-w)+s*w
tapa((466,1612,560,1712),(110,0))      # adesivo do vidro
tapa((1700,1700,1856,1806),(0,-1660+1900)) # numero da casa
L=p@np.array([.3,.59,.11])
d=duo(L,[0,30,75,125,185,255],[(12,1,3),(42,4,8),(118,9,12),(200,22,20),(255,164,104),(255,240,214)])
sat=(p.max(-1)-p.min(-1))/np.maximum(p.max(-1),1);quente=np.clip((p[...,0]-p[...,2])/130,0,1)*np.clip(sat*1.5,0,1)
verm=duo(L,[0,30,75,125,170,255],[(14,1,3),(70,3,7),(168,8,12),(228,20,20),(250,92,48),(255,228,196)])
o=d*(1-quente[...,None])+verm*quente[...,None]
o=o*.72+p*np.array([1.1,.95,.85])*.36
o=Image.fromarray(np.clip(o,0,255).astype(np.uint8)).resize((1900,2850),Image.LANCZOS)
o.save(R+'porta-noite.jpg',quality=91)
b=np.asarray(o,np.float32);b=np.stack([nd.gaussian_filter1d(b[...,k],70,axis=1,mode='reflect') for k in range(3)],-1)
Image.fromarray(b.astype(np.uint8)).resize((950,1425)).save(R+'porta-noite-arrasto.jpg',quality=88)
# SACOLA com estampa: faixa vermelha impressa de ponta a ponta com o logo oficial
s=Image.open(R+'sacola-branca.png').convert('RGBA');W,H=s.size;K=2
def persp(img,quad,size):
    w,h=img.size;src=[(0,0),(w,0),(w,h),(0,h)];A=[];bb=[]
    for (X,Y),(u,v_) in zip(quad,src): A+=[[X,Y,1,0,0,0,-u*X,-u*Y],[0,0,0,X,Y,1,-v_*X,-v_*Y]];bb+=[u,v_]
    return img.transform(size,Image.PERSPECTIVE,np.linalg.solve(np.array(A,float),np.array(bb,float)),Image.BICUBIC)
def frente(v): return (182+23*v,316+982*v),(764+9*v,268+912*v)
def lado(v): return (2,283+917*v),(182+23*v,316+982*v)
def quad(fn,a,b): (l0,r0),(l1,r1)=fn(a),fn(b);return [(x*K,y*K) for x,y in (l0,r0,r1,l1)]
V0,V1=.24,.80
wm=Image.open('wm.png');cp=Image.open(R+'../img/capsulas-4x.png')
art=Image.new('RGBA',(2000,1840),(206,8,14,255))
c2=cp.resize((860,860*cp.height//cp.width),Image.LANCZOS);art.alpha_composite(c2,(570,360))
w2=wm.resize((1680,1680*wm.height//wm.width),Image.LANCZOS);art.alpha_composite(w2,(160,1130))
art=art.filter(ImageFilter.GaussianBlur(1))
pf=persp(art,quad(frente,V0,V1),(W*K,H*K)).resize((W,H),Image.LANCZOS)
pl=persp(Image.new('RGBA',(400,400),(206,8,14,255)),quad(lado,V0,V1),(W*K,H*K)).resize((W,H),Image.LANCZOS)
b=np.asarray(s,np.float32);c=b[...,:3].copy()
for q in (pl,pf):
    q=np.asarray(q,np.float32);al=q[...,3:4]/255
    c=c*(1-al)+np.clip(q[...,:3]*np.clip(c/228,0,1.05),0,255)*al
# luz da cena: quente de cima, cai para o chao
yy=np.linspace(0,1,H)[:,None,None]
c=c*(1.12-.32*yy**1.6)*np.array([1.02,.955,.915])
alf=np.asarray(s.getchannel('A').filter(ImageFilter.GaussianBlur(1)),np.float32)/255;alf=np.clip((alf-.5)/.45,0,1)*255
Image.fromarray(np.dstack([np.clip(c,0,255),alf]).astype(np.uint8),'RGBA').save(R+'sacola-total.png')
