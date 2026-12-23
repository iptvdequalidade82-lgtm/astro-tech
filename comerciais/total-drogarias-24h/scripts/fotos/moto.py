import sys, os
import numpy as np, onnxruntime as ort
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as nd
R='/home/user/astro-tech/comerciais/total-drogarias-24h/public/'
rng=np.random.default_rng(3)
im=Image.open('m1.png').convert('RGB')
if not os.path.exists('alfa.npy'):
    s=ort.InferenceSession('/tmp/td/rembg/isnet-general-use.onnx',providers=['CPUExecutionProvider'])
    x=(np.asarray(im.resize((1024,1024),Image.LANCZOS),np.float32)/255-.5).transpose(2,0,1)[None]
    m=s.run(None,{s.get_inputs()[0].name:x})[0][0,0]; m=(m-m.min())/(m.max()-m.min())
    np.save('alfa.npy',np.asarray(Image.fromarray((m*255).astype(np.uint8)).resize(im.size,Image.LANCZOS),np.float32)/255)
a=np.clip((np.load('alfa.npy')-.25)/.6,0,1)
orig=np.asarray(im,np.float32)
Hh,Ww=a.shape
ys,xs=np.where(a>.03); ox,oy=xs.min(),ys.min()
print('off',ox,oy,xs.max()-ox,ys.max()-oy)
def poly(pts,blur=2):
    i=Image.new('L',(Ww,Hh));ImageDraw.Draw(i).polygon([(x+ox,y+oy) for x,y in pts],fill=255)
    return np.asarray(i.filter(ImageFilter.GaussianBlur(blur)),np.float32)/255
def mix(b,c,m): return b*(1-m[...,None])+c*m[...,None]
# saia da moto que o modelo deixou transparente
a=np.maximum(a,poly([(1180,1525),(1690,1520),(1612,1592),(1180,1592)],1.5))
dentro=a>.97
ij=nd.distance_transform_edt(~dentro,return_distances=False,return_indices=True)
rgb=np.where(dentro[...,None],orig,orig[ij[0],ij[1]])
# bau original sai
cx=poly([(-60,480),(400,500),(540,640),(505,740),(480,840),(500,868),(470,888),(290,896),(160,900),(-60,760)],2)
a*=1-cx
# apaga marcas: interpolacao pelas bordas do retangulo/poligono + ruido
def apaga(pts,it=400,gr=4):
    global rgb
    m=poly(pts,0)>.5
    y,x=np.where(m);y0,y1,x0,x1=y.min()-12,y.max()+12,x.min()-12,x.max()+12
    p=rgb[y0:y1,x0:x1].copy();mm=m[y0:y1,x0:x1]
    ij=nd.distance_transform_edt(mm,return_distances=False,return_indices=True);p[mm]=p[ij[0],ij[1]][mm]
    for _ in range(it):
        q=nd.uniform_filter(p,(5,5,1));p[mm]=q[mm]
    p[mm]+=rng.normal(0,gr,(mm.sum(),1))
    rgb[y0:y1,x0:x1]=p
apaga([(890,150),(925,150),(1000,225),(1000,252),(975,248),(890,190)])
apaga([(505,990),(570,990),(715,1030),(715,1055),(690,1055),(505,1025)])
apaga([(815,880),(872,880),(872,925),(850,1003),(810,1003),(815,930)])
apaga([(905,850),(1000,838),(1000,870),(960,935),(935,935),(905,890)])
apaga([(1165,995),(1200,995),(1200,1035),(1165,1035)])
# viseira fume: esconde o rosto
v=poly([(1018,160),(1100,158),(1163,152),(1158,200),(1146,245),(1128,290),(1112,306),(1080,318),(1030,318),(1000,305),(1040,298),(1066,280),(1066,240),(1050,200)],2.5)*(a>.2)
gy,gx=np.mgrid[0:Hh,0:Ww];gx=gx-ox;gy=gy-oy
g=np.clip((gx-1040)/120,0,1);h=np.clip((gy-155)/150,0,1)
fume=np.stack([14+26*g*(1-h),9+14*g*(1-h),13+20*g*(1-h)],-1)
bri=np.exp(-((gx-(1146-0.0011*(gy-150)**2))/5)**2)*np.exp(-((gy-215)/38)**2)*150
bri+=np.exp(-((gx-(1096-0.0007*(gy-150)**2))/13)**2)*np.exp(-((gy-205)/34)**2)*34
fume+=bri[...,None]*np.array([1,.86,.86])
rgb=mix(rgb,fume,v)
# carenagem no vermelho da marca, mantendo luz e reflexo
corpo=np.maximum.reduce([
 poly([(298,900),(430,908),(560,945),(640,970),(745,1005),(870,1060),(1000,1120),(1110,1165),(1290,1203),(1350,1372),(1160,1338),(1100,1292),(1085,1272),(890,1272),(830,1240),(560,1130),(440,1085),(390,1050),(330,1002),(425,1000),(425,970),(310,935)]),
 poly([(900,1398),(985,1395),(1140,1475),(1555,1518),(1598,1440),(1655,1320),(1650,1285),(1500,1330),(1440,1180),(1530,1100),(1660,1075),(1540,960),(1420,840),(1400,795),(1500,775),(1680,785),(1960,940),(2020,1005),(2045,1070),(1995,1130),(1950,1160),(2060,1200),(2115,1280),(1890,1270),(1800,1290),(1700,1480),(1615,1605),(1180,1602),(1090,1545),(950,1500)])])
farol=poly([(1660,850),(1740,868),(1860,940),(2010,1005),(2045,1070),(1995,1118),(1935,1105),(1880,1035),(1780,950)],5)
L=rgb@np.array([.3,.59,.11],np.float32)
ramp=lambda L:np.stack([np.interp(L,[0,45,110,160,205,250],c) for c in ([8,62,170,222,248,255],[2,3,6,14,78,240],[3,5,9,18,68,232])],-1)
rgb=mix(rgb,ramp(L*1.06),corpo*(1-farol))
# tira o laranja da rua do resto: leve puxada ao neutro/vermelho
lan=poly([(270,915),(310,912),(430,965),(420,1000),(330,1005)],4)
rgb=mix(rgb,np.clip(rgb*np.array([1.15,.55,.5])+np.array([25,0,0]),0,255),lan)
resto=1-np.clip(corpo+farol+lan,0,1)
L=rgb@np.array([.3,.59,.11],np.float32)
frio=np.stack([L*1.12+3,L*.9,L*.95],-1)
rgb=mix(rgb,frio,resto*.55)
m_=poly([(555,690),(600,690),(600,860),(575,860)],5);rgb=mix(rgb,rgb*.18+np.array([14,8,10]),m_)
# monta tela maior a esquerda para o bau novo
PAD=140
W=2160+PAD;H=1700
can=np.zeros((H,W,4),np.float32)
def cola(dst,src,al,x,y):
    h,w=al.shape;d=dst[y:y+h,x:x+w];sa=al[...,None];da=d[...,3:4]
    oa=sa+da*(1-sa);d[...,:3]=np.where(oa>0,(src*sa+d[...,:3]*da*(1-sa))/np.maximum(oa,1e-6),0);d[...,3:4]=oa
# bau
s=Image.open(R+'real/scooter-vermelha.png').convert('RGBA')
B=(0,86,300,336);K=2.25
m=Image.new('L',s.size);ImageDraw.Draw(m).polygon([(3,298),(8,105),(26,93),(258,101),(290,122),(289,236),(292,244),(280,250),(277,300),(268,318),(8,306)],fill=255)
sa=np.minimum(np.asarray(s)[...,3],np.asarray(m)).astype(np.uint8)
srgb=np.asarray(s)[...,:3];den=np.asarray(s)[...,3]>250
ij=nd.distance_transform_edt(~den,return_distances=False,return_indices=True);srgb=srgb[ij[0],ij[1]]
b=Image.fromarray(np.dstack([srgb,sa])).crop(B);sz=(int(300*K),int(250*K));b=b.resize(sz,Image.BICUBIC)
al=np.asarray(b.getchannel('A').filter(ImageFilter.GaussianBlur(2.2)),np.float32)/255;al=np.clip((al-.66)/.3,0,1)
bx=np.asarray(b.convert('RGB'),np.float32)
by=np.asarray(Image.fromarray(bx.astype(np.uint8)).filter(ImageFilter.UnsharpMask(3,90,2)),np.float32)
# logo na face do bau (perspectiva)
wm=Image.open('wm.png');cp=Image.open(R+'img/capsulas-4x.png')
lg=Image.new('RGBA',(2400,1500));c2=cp.resize((1180,1180*cp.height//cp.width),Image.LANCZOS);lg.alpha_composite(c2,(610,60));lg.alpha_composite(wm,(60,1090))
def persp(img,quad,size):
    w,h=img.size;src=[(0,0),(w,0),(w,h),(0,h)];A=[];bb=[]
    for (X,Y),(u,v_) in zip(quad,src): A+= [[X,Y,1,0,0,0,-u*X,-u*Y],[0,0,0,X,Y,1,-v_*X,-v_*Y]];bb+=[u,v_]
    return img.resize(img.size).transform(size,Image.PERSPECTIVE,np.linalg.solve(np.array(A,float),np.array(bb,float)),Image.BICUBIC)
q=[(38,142),(240,149),(236,292),(35,285)]
k2=3
lg=lg.filter(ImageFilter.GaussianBlur(2))
lp=persp(lg,[((x-B[0])*K*k2,(y-B[1])*K*k2) for x,y in q],(sz[0]*k2,sz[1]*k2)).resize(sz,Image.LANCZOS)
lp=np.asarray(lp,np.float32);yy=np.linspace(0,1,sz[1])[:,None,None]
by=by*(1.02-.3*yy);by=mix(by,np.clip(lp[...,:3]/np.maximum(lp[...,3:4]/255,.02),0,255)*(1-.08*yy)*np.array([1,.97,.97]),lp[...,3]/255);by+=rng.normal(0,3,by.shape[:2])[...,None]
# sombra do bau no banco
rid=(a*1.)
x0,x1=ox,ox+2155;y0,y1=oy,min(Hh,oy+1692)
sub=rgb[y0:y1,x0:x1].copy();al2=a[y0:y1,x0:x1]
gx2,gy2=np.meshgrid(np.arange(sub.shape[1]),np.arange(sub.shape[0]))
sub*=(1-.6*np.exp(-((gx2-330)/260.)**2)*np.exp(-((gy2-900)/40.)**2))[...,None]
cola(can,sub,al2,PAD,0)
cola(can,by,al,PAD-80,900-int(232*K))
can[...,:3]=np.clip(can[...,:3],0,255);can[...,3]*=255
o=Image.fromarray(can.astype(np.uint8),'RGBA');bb=o.getchannel('A').point(lambda v:255 if v>8 else 0).getbbox();print(bb)
o=o.crop(bb);o=o.resize((1700,1700*o.height//o.width),Image.LANCZOS);o.save(R+'real/entregador-moto.png');print(o.size)
v=Image.new('RGBA',o.size,(125,5,6,255));v.alpha_composite(o);v.convert('RGB').save('mv.png')
v.convert('RGB').crop((0,250,900,800)).save('mv2.png')
