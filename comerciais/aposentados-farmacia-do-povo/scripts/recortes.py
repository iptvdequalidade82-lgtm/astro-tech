"""Recorta a mão com o pincel e o organizador (BiRefNet, licença MIT) e troca os rótulos em inglês.
uso: python3 scripts/recortes.py <birefnet.onnx>   ->  public/img/mao.png, organizador.png, fotos tratadas"""
import sys,numpy as np,cv2,onnxruntime as ort
from PIL import Image,ImageDraw,ImageFont,ImageFilter
A='assets/fotos/';O='public/img/';import os;os.makedirs(O,exist_ok=True)
def mask(im):
    S=ort.InferenceSession(sys.argv[1],providers=['CPUExecutionProvider']);I=S.get_inputs()[0]
    a=np.asarray(im.resize((1024,1024),Image.LANCZOS)).astype(np.float32)/255
    a=((a-[.485,.456,.406])/[.229,.224,.225]).transpose(2,0,1)[None].astype(np.float32)
    o=S.run(None,{I.name:a})[-1].squeeze()
    if o.min()<0 or o.max()>1.01:o=1/(1+np.exp(-o))
    return np.asarray(Image.fromarray((o*255).clip(0,255).astype(np.uint8)).resize(im.size,Image.BICUBIC)).astype(np.float32)/255
if len(sys.argv)>1:   # sem o modelo, reaproveita as máscaras já feitas
    # mão
    im=Image.open(A+'mao.jpg').convert('RGB');W,H=im.size;x0=int(W*.43);c=im.crop((x0,int(H*.28),W,H))
    m=mask(c);print('mao',c.size,m.mean());Image.fromarray((m*255).astype(np.uint8)).save('/tmp/k/mao_m.png');c.save('/tmp/k/mao_c.png')
    o=Image.open(A+'organizador.jpg').convert('RGB');W,H=o.size;b=(int(W*.17),int(H*.18),int(W*.86),int(H*.72));c=o.crop(b)
    m=mask(c);print('org',c.size,m.mean());Image.fromarray((m*255).astype(np.uint8)).save('/tmp/k/org_m.png');c.save('/tmp/k/org_c.png')
def grava(rgb,al,n): Image.fromarray(np.dstack([rgb.clip(0,255),(al*255).clip(0,255)]).astype(np.uint8),'RGBA').save(O+n)
def limpa(al): return np.clip((cv2.erode(al,np.ones((3,3)))-.12)/.76,0,1)   # tira a franja clara do fundo
c=np.asarray(Image.open('/tmp/k/mao_c.png')).astype(np.float32);al=np.asarray(Image.open('/tmp/k/mao_m.png')).astype(np.float32)/255
c=cv2.resize(c,None,fx=.6,fy=.6,interpolation=cv2.INTER_AREA);al=cv2.resize(al,None,fx=.6,fy=.6,interpolation=cv2.INTER_AREA);h,w=al.shape;k=w/880
yy,xx=np.mgrid[0:h,0:w];al[(xx<int(45*k))&(yy>int(219*k))]=0       # risco antigo do quadro branco
mk=np.zeros((h,w),np.uint8);hsv=cv2.cvtColor(c.astype(np.uint8),cv2.COLOR_RGB2HSV)
box=(xx>330*k)&(xx<560*k)&(yy>185*k)&(yy<285*k)
# marca do pincel: preenche com o branco do próprio corpo, coluna a coluna, só nos pixels do logotipo
g=c.mean(2);sel=box&((g<150)|((c[...,0]-c[...,1])>70))&(yy<(208+.075*(xx/k-330))*k+75*k)&(xx>338*k)
pele=(xx<400*k)&(yy>(205+(xx/k-338)*1.05)*k);sel&=~pele
mk[sel]=255;mk=cv2.dilate(mk,np.ones((13,13)));mk[pele]=0
c=cv2.inpaint(c.astype(np.uint8),mk,9,cv2.INPAINT_TELEA).astype(np.float32)
# continua o braço para fora da foto (manga), para ele nunca aparecer cortado no quadro
s=w/1030;P=int(900*s);C=np.zeros((h+P,w+P,3),np.float32);L=np.zeros((h+P,w+P),np.float32);C[:h,:w]=c;L[:h,:w]=al
Y,X=np.mgrid[0:h+P,0:w+P].astype(np.float32);X/=s;Y=Y/s-20
topo=750+(X-880)*.56;base=np.where(X<700,845+(X-512)*.95,1024+(X-700)*.56);u=np.clip((Y-topo)/(base-topo+1e-3),0,1)
fora=(X>1029)|(Y>846);dentro=fora&(Y>topo)&(Y<base)&(X>505);punho=705-(Y-845)*.12+14*np.sin((Y-845)/60)
azul=np.array([86,134,190])*(1-u[...,None])+np.array([38,72,124])*u[...,None];azul=azul+2*np.sin(X/37+Y/19)[...,None]
pele=np.array([212,126,72])*(1-u[...,None]*.3)
cor=np.where((X>punho)[...,None],azul,pele);C=np.where(dentro[...,None],cor,C);L=np.where(dentro,1,L)
b=cv2.GaussianBlur(C,(0,0),7*s);faixa=np.clip(1-np.minimum(abs(X-1030),abs(Y-846))/14,0,1)*((X>690)|(Y>700))*(L>0);C=C*(1-faixa[...,None])+b*faixa[...,None]
L=np.where(fora,cv2.GaussianBlur(L,(0,0),2*s),L);grava(C,limpa(L),'mao.png');print('mao final',C.shape)
c=np.asarray(Image.open('/tmp/k/org_c.png'));al=np.asarray(Image.open('/tmp/k/org_m.png')).astype(np.float32)/255
k=c.shape[1]/880;g=c.astype(float).mean(2);H,W=g.shape;yy,xx=np.mgrid[0:H,0:W]
fx=((yy>92*k)&(yy<156*k))|((yy>288*k)&(yy<358*k))
mk=((g<g*0+95)&fx).astype(np.uint8)*255;mk=cv2.dilate(mk,np.ones((9,9)));c=cv2.inpaint(c,mk,11,cv2.INPAINT_TELEA)
t=Image.new('L',(W,H),255);d=ImageDraw.Draw(t);F=ImageFont.truetype('/tmp/k/fig.ttf',int(23*k));f2=ImageFont.truetype('/tmp/k/fig.ttf',int(15*k))
X=[95,206,317,431,545,661,780];X2=[91,201,312,428,543,661,781]
for i,n in enumerate(['DOM','SEG','TER','QUA','QUI','SEX','SÁB']):
    for xs,y,s in((X,111,'MANHÃ'),(X2,307,'NOITE')):
        d.text((xs[i]*k,y*k),n,font=F,fill=25,anchor='mm');d.text((xs[i]*k,(y+26)*k),s,font=f2,fill=25,anchor='mm')
t=np.asarray(t.filter(ImageFilter.GaussianBlur(1.1))).astype(np.float32)/255
rng=np.random.default_rng(3);des=cv2.GaussianBlur(rng.random((H,W)).astype(np.float32),(0,0),1.6);t=np.where(des>.56,1-(1-t)*.6,t)
c=c*(t[...,None]*np.array([1,1,1])+(1-t[...,None])*np.array([.12,.09,.16]))
grava(c.astype(np.float32),limpa(al),'organizador.png')
