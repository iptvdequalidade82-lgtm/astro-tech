import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as nd
R='/home/user/astro-tech/comerciais/total-drogarias-24h/public/real/'
A=np.array(Image.open('/tmp/ag-s4/limpa.png')).astype(np.float32)/255
H,W=A.shape[:2]
def crop(x0,y0,w,h,ow,oh):
    im=Image.fromarray((np.clip(A[y0:y0+h,x0:x0+w],0,1)*255).astype(np.uint8)).resize((ow,oh),Image.LANCZOS)
    return np.array(im).astype(np.float32)/255
def bl(a,s): return np.stack([nd.gaussian_filter(a[...,c],s) for c in range(3)],-1)
def disc(a,r,lim=1.):
    # desfoque de lente (disco), em luz linear, para as lâmpadas virarem bokeh
    l=np.clip(a,0,1)**2.2; l=l*(1+2.5*np.clip((a.min(-1)-0.93)/0.07,0,1)[...,None]*(np.arange(a.shape[0])<a.shape[0]*lim)[:,None,None])
    y,x=np.mgrid[-r:r+1,-r:r+1]; k=(x*x+y*y<=r*r+0.3).astype(np.float32); k/=k.sum()
    from scipy.signal import fftconvolve
    p=np.pad(l,((r,r),(r,r),(0,0)),'edge')
    o=np.stack([fftconvolve(p[...,c],k,'valid') for c in range(3)],-1)
    return np.clip(o,0,1)**(1/2.2)
lum=lambda a:(a@np.array([.3,.59,.11],np.float32))[...,None]
save=lambda a,n:Image.fromarray((np.clip(a+np.random.default_rng(1).normal(0,.006,a.shape[:2]+(1,)),0,1)*255).astype(np.uint8)).save(R+n,quality=90,subsampling=0)
# ---- S4 (retrato)
w=1519; a=crop(1980-w//2,0,w,2700,1296,2304); b=disc(a,7,.34)
Y=lum(b); yy=np.linspace(0,1,2304)[:,None,None]
b=b/np.array([1.03,1.0,.93]); 
# dia: luz fria entrando, tons ciano da marca
d=np.clip(b,0,1)**1.18
dY=lum(d)
tint=np.array([.02,.22,.36])*(1-dY)+np.array([.90,.985,1.0])*dY
d=d*.74+tint*.26
top=np.clip(1-yy/.40,0,1)**.7
az=np.array([.015,.30,.50])*(1-dY)+np.array([.16,.62,.86])*dY
d=d*(1-top*.86)+az*top*.86
save(d,'farmacia-dia.jpg')
# noite: ambiente cai para o vermelho escuro, luminárias e gôndolas seguem acesas
xx=np.linspace(0,1,1296)[None,:,None]
teto=((yy<.217)|((yy<.35)&(xx>.33)&(xx+yy*0>.12+(yy-.2)*1.5))).astype(np.float32)
lamp=np.clip((Y-.86)/.12,0,1)*teto
amb=np.array([.085,.004,.008])+Y**1.6*np.array([.42,.055,.07])
poco=np.exp(-(((xx-.5)/.52)**2+((yy-.50)/.155)**2))
gond=np.exp(-((yy-.55)/.20)**2)*(1-np.clip((.30-np.abs(xx-.5))/.12,0,1)*np.clip((yy-.60)/.06,0,1))
k=np.clip(poco*.95+gond*.8,0,.95)
n=amb*(1-k)+np.clip(b,0,1)**1.75*np.array([.96,.90,.92])*k
n*=1-np.clip((yy-.80)/.20,0,1)*.45
n=np.clip(n,0,1); h=bl(lamp*np.array([1,.5,.44]),55)
n=1-(1-n)*(1-h*.7)
# luminárias redondas, sempre acesas, em camada própria (blend screen)
from PIL import ImageDraw
lab,kk=nd.label(lamp[...,0]>.45); el=Image.new('L',(1296*2,2304*2),0); D=ImageDraw.Draw(el)
for c in range(1,kk+1):
    ys,xs=np.where(lab==c)
    if len(ys)<30: continue
    rx=max(3,2*xs.std()*1.1); ry=max(1.8,min(2*ys.std()*1.1,rx*.62)); cx0,cy0=xs.mean(),ys.mean()
    D.ellipse([2*(cx0-rx),2*(cy0-ry),2*(cx0+rx),2*(cy0+ry)],fill=255)
el=np.array(el.resize((1296,2304),Image.LANCZOS).filter(ImageFilter.GaussianBlur(1.6))).astype(np.float32)[...,None]/255
L3=1-(1-el*np.array([1,.97,.95]))*(1-bl(el*np.array([1,.86,.82]),10)*.6)*(1-bl(el*np.array([1,.7,.64]),34)*.5)
Image.fromarray((np.clip(L3,0,1)*255).astype(np.uint8)).save(R+'farmacia-luzes.jpg',quality=92)
save(n,'farmacia-noite.jpg')
# ---- S7 (atrás da porta, 840x692 com folga)
p=crop(766,130,2428,2000,1500,1236); p=disc(p,4,.3)/np.array([1.03,1.0,.93])
p=np.clip(p,0,1)**.84; p=1-(1-np.clip(p,0,1))*(1-bl(np.clip((p-.85)/.15,0,1),30)*.35)
save(p,'farmacia-porta.jpg')
q=bl(p,9)[::-1]; save(q[:700]*np.array([1,.86,.84]),'farmacia-reflexo.jpg')
# ---- asfalto: emenda por espelho, neutro
s=Image.open('/tmp/ag-s4/asf.jpg').convert('L').resize((1536,1024),Image.LANCZOS); s=np.array(s).astype(np.float32)/255
s=s-nd.gaussian_filter(s,60)+.36; s=np.clip((s-.36)*1.5+.36,0,1)
s=s[:1024,:1024]; t=np.block([[s,s[:,::-1]],[s[::-1],s[::-1,::-1]]])
c=t[...,None]*np.array([.62,.36,.38]); Image.fromarray((np.clip(c,0,1)*255).astype(np.uint8)).resize((1024,1024),Image.LANCZOS).save(R+'asfalto.jpg',quality=88)
# ---- relógio
r=Image.open(R+'relogio.png'); r=r.resize((1164,1186),Image.LANCZOS).filter(ImageFilter.UnsharpMask(2.2,90,2)); r.save(R+'relogio-hd.png')
for n in ('hora','min'):
    im=np.array(Image.open(R+f'ponteiro-{n}.png')).astype(np.float32)
    L=im[...,:3].max(-1); al=im[...,3]/255*np.clip((92-L)/30,0,1)
    lab,k=nd.label(al>.3); big=1+np.argmax(nd.sum(al>.3,lab,range(1,k+1))); al*=nd.binary_dilation(lab==big,iterations=2)
    h,w=al.shape; bot=int(h*.80)
    hole=nd.binary_fill_holes(al>.4)&~(al>.4); l2,k2=nd.label(hole); b2=1+np.argmax(nd.sum(hole,l2,range(1,k2+1))); cy,cx=nd.center_of_mass(l2==b2)
    ys,xs=np.where(al>.4); print(n,w,h,'furo',cx,cy,(l2==b2).sum(),'bbox',xs.min(),xs.max(),ys.min(),ys.max())
    im[...,:3]=np.clip(im[...,:3]*1.15,0,255); im[...,3]=al*255
    o=Image.fromarray(im.astype(np.uint8)).resize((w//2,h//2),Image.LANCZOS); o.save(R+f'ponteiro-{n}-limpo.png')
    P=24; sh=np.pad(np.array(o)[...,3].astype(np.float32)/255,P); sh=nd.gaussian_filter(sh,6)
    z=np.zeros(sh.shape+(4,),np.uint8); z[...,0]=20; z[...,3]=sh*255; Image.fromarray(z).save(R+f'ponteiro-{n}-sombra.png')
ra=np.array(r.convert('L')).astype(float); print(r.size, r.getbbox())
r.crop((520,530,650,660)).resize((520,520)).save('/tmp/ag-s4/pino.png')
