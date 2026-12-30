"""Monta public/foto a partir das fotos (assets/fotos) e das máscaras (assets/mascaras). Uso: python3 scripts/arte.py [sala casal maos moto entregador rua]"""
import sys, numpy as np
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as nd
R=Path(__file__).resolve().parent.parent; F,K,S=R/'assets/fotos',R/'assets/mascaras',R/'public/foto'; S.mkdir(exist_ok=True)
ab=lambda p:np.asarray(Image.open(p).convert('RGB')).astype(np.float32); mk=lambda p:np.asarray(Image.open(p).convert('L')).astype(np.float32)/255
gb=lambda a,s:nd.gaussian_filter(a.astype(np.float32),s)
def grade(a,sat=1.22,exp=1.05,quente=1.02,con=1.06):
    """Mesma luz em todas as fotos: um pouco mais viva e quente."""
    a=a/255*exp; l=(a@np.array([.3,.59,.11],np.float32))[...,None]; a=l+(a-l)*sat; a=a*np.array([quente,1,2-quente-.01],np.float32)
    a=(a-.5)*con+.5; a=np.where(a>.86,.86+.14*np.tanh((a-.86)/.14),a); return (a*255).clip(0,255)
def tinge(a,m,cor,ganho=1.0,ref=None):
    """Recolore um tecido cinza guardando o relevo da foto."""
    l=(a@np.array([.3,.59,.11],np.float32)); r=l/(ref or np.median(l[m>.6]))
    c=np.array(cor,np.float32)*(r[...,None]**1.12)*ganho; c+=np.clip(r-1.15,0,1)[...,None]*60
    return a*(1-m[...,None])+c*m[...,None]
def salva(a,nome,alfa=None,larg=None,q=92):
    a=a.clip(0,255).astype(np.uint8)
    if alfa is None: im=Image.fromarray(a)
    else: im=Image.fromarray(np.dstack([a,(alfa.clip(0,1)*255).astype(np.uint8)]))
    if larg: im=(im.convert('RGBa') if alfa is not None else im).resize((larg,round(im.height*larg/im.width)),Image.LANCZOS); im=im.convert('RGBA') if alfa is not None else im
    im.save(S/nome,**({'quality':q} if alfa is None else {'compress_level':6})); print(nome,im.size)
def borda(a,m,d=5):
    """Puxa a cor de dentro para a borda do recorte: sem halo do fundo antigo."""
    dentro=nd.binary_erosion(m>.93,iterations=d); i=nd.distance_transform_edt(~dentro,return_distances=False,return_indices=True)
    faixa=(m>0)&~dentro; w=(np.clip((.97-m)/.5,0,1)*faixa)[...,None]; return a*(1-w)+a[tuple(i)]*w
def alto_liso(p,ext):
    """O alto foi reconstruído; desfoca para virar parede fora de foco."""
    g=np.stack([gb(p[...,k],34) for k in range(3)],-1); y=np.arange(p.shape[0])[:,None,None]; w=np.clip((ext+10-y)/160,0,1); return p*(1-w)+g*w
def quad(im,q,tam):
    """Cola im (RGBA) no quadrilátero q (se, sd, id, ie) de uma tela tam."""
    w,h=im.size; A=[]; B=[]
    for (x,y),(u,v) in zip(q,[(0,0),(w,0),(w,h),(0,h)]): A+=[[x,y,1,0,0,0,-u*x,-u*y],[0,0,0,x,y,1,-v*x,-v*y]]; B+=[u,v]
    return im.convert('RGBa').transform(tam,Image.PERSPECTIVE,np.linalg.solve(np.array(A,float),np.array(B,float)),Image.BICUBIC).convert('RGBA')
AZUL=(47,78,148)
def sofa_sob(m_sofa,m_gente,linha):
    """Sofá visível + o pedaço reconstruído por trás das pessoas, abaixo da linha do encosto."""
    y=np.arange(m_sofa.shape[0])[:,None]; tras=nd.binary_dilation(m_gente>.2,iterations=14)&(y>linha)
    return np.maximum(np.clip((gb(m_sofa,1.5)-.3)/.4,0,1),gb(tras,3))
def pessoa(n,ext,linha,saida,cx):
    f=ab(F/f'{n}.jpg'); p=ab(K/f'{n}_p.png'); g=mk(K/f'{n}_m.png'); s=mk(K/f'{n}_sofa.png')
    if n=='mulher': g[1880:,1700:2560]=np.maximum(g[1880:,1700:2560],1.)  # blusa branca entre os braços
    s=np.clip((gb(s,1.5)-.3)/.4,0,1)*(1-g) ; ref=float(np.median((f@np.array([.3,.59,.11],np.float32))[s>.8]))
    t=sofa_sob(s,g,linha); P=alto_liso(p,ext); sala=grade(P); c=grade(tinge(P[ext:],t,AZUL,1.0,ref),1.08); w=t[...,None]
    sala[ext:]=sala[ext:]*(1-w)+c*w; salva(sala,f'{saida}-sala.jpg')
    salva(c[linha-300 if n=='mulher' else 0:],f'{saida}-sofa.png',t[linha-300 if n=='mulher' else 0:]) if n=='mulher' else None
    q=grade(borda(f,g)); salva(q[:,cx[0]:cx[1]],f'{saida}-gente.png',g[:,cx[0]:cx[1]])
def sala(): pessoa('mulher',700,1440,'mulher',(1200,3500))
def casal(): pessoa('casal',900,1385,'casal',(440,3840))
TELA={'maos3':[(1235,307),(1895,307),(1911,1691),(1245,1700)],'maos2':[(1508,281),(2170,274),(2224,1682),(1557,1694)]}
def maos():
    f=ab(K/'maos2_p.png'); s=mk(K/'maos2_p_sofa.png'); x=np.arange(3840)[None]; s=np.clip((gb(nd.grey_dilation(gb(s,3),size=(33,33)),9)-.3)/.4,0,1)*np.maximum(np.clip((x-1500)/160,0,1),np.clip((700-x)/40,0,1)*(np.arange(f.shape[0])[:,None]>2050))
    lado=np.clip((x-1350)/700,0,1); s=s*lado+gb(s,60)*(1-lado); P=alto_liso(f,500); salva(grade(tinge(P,s,AZUL,1.0,150),1.15),'maos-sala.jpg',larg=2880)
    for n in ('maos3','maos2'):
        a=ab(F/f'{n}.jpg'); m=mk(K/f'{n}_all.png'); l,q=nd.label(m<.5); t=nd.sum(np.ones_like(m),l,range(1,q+1)); m=np.where(np.isin(l,np.where(t<2600)[0]+1),1,m); m=gb(m,1.2); r,g,b=a[...,0],a[...,1],a[...,2]
        verde=np.clip((g-np.maximum(r,b)-18)/80,0,1); alfa=m*(1-verde); a[...,1]=np.minimum(g,np.maximum(r,b)*.6+np.minimum(r,b)*.4+6*(1-verde)) if False else np.where(g>np.maximum(r,b),np.maximum(r,b),g)
        a=grade(borda(a,m,3),1.12); im=Image.fromarray(np.dstack([a.astype(np.uint8),(alfa*255).astype(np.uint8)]))
        if n=='maos2':  # alinha o aparelho com o da outra foto: a troca vira só o polegar tocando
            w,h=im.size; A=[];B=[]
            for (u,v),(x_,y_) in zip(TELA['maos2'],TELA['maos3']): A+=[[x_,y_,1,0,0,0,-u*x_,-u*y_],[0,0,0,x_,y_,1,-v*x_,-v*y_]]; B+=[u,v]
            im=im.convert('RGBa').transform((3840,2300),Image.PERSPECTIVE,np.linalg.solve(np.array(A,float),np.array(B,float)),Image.BICUBIC).convert('RGBA')
        im=im.crop((500,150,3140,2160)); im.save(S/f'{n}.png',compress_level=6); print(n,im.size)
logo=lambda:Image.open(R/'public/img/logo.png').convert('RGBA')
def moto():
    b=(1150,850,2850,2300); a=ab(F/'motonoite.jpg'); m=mk(K/'motonoite_m.png'); q=lambda pts:[(1250+x*.909,1100+y*.909) for x,y in pts]
    def pol(pts):
        i=Image.new('L',(a.shape[1],a.shape[0])); ImageDraw.Draw(i).polygon(q(pts),fill=255); return gb(np.asarray(i),1.2)/255
    a=grade(borda(a,m,3),1.12,1.22,.99,1.02)
    for pts,g in [([(88,108),(470,155),(430,522),(50,478)],1.),([(470,155),(546,158),(512,250),(500,500),(430,522)],.62),([(88,108),(130,107),(545,155),(470,157)],1.12)]:
        z=pol(pts); l=gb(a@np.array([.3,.59,.11],np.float32),1.6); r=(l/np.median(l[z>.8]))**.45; c=np.array((250,206,30),np.float32)*r[...,None]*g; a=a*(1-z[...,None])+c*z[...,None]
    L=logo(); f=q([(104,165),(452,205),(424,432),(80,392)]); x=np.asarray(quad(L,f,(a.shape[1],a.shape[0]))).astype(np.float32); w=x[...,3:]/255; a=a*(1-w)+x[...,:3]*.97*w
    c=slice(b[1],b[3]),slice(b[0],b[2]); salva(a[c],'moto.png',m[c])
def entregador():
    a=ab(F/'entregador.jpg'); m=mk(K/'entregador_m.png'); H,W=a.shape[:2]
    yy,xx=np.mgrid[:H,:W]; z=((xx-2065)**2/34**2+(yy-1543)**2/50**2)<1  # bordado de outra marca na camisa
    lim=a.copy(); i=nd.distance_transform_edt(z,return_distances=False,return_indices=True); lim[z]=a[tuple(i)][z]; g=np.stack([gb(lim[...,k],9) for k in range(3)],-1); w=gb(z,6)[...,None]; a=lim*(1-w)+g*w
    rs=np.random.default_rng(3).normal(0,3,a.shape[:2]); a+=(rs[...,None]*w)
    a=grade(borda(a,m,3),1.1,1.04,1.0)
    P=lambda pts:[(600+(x-1000)*2.424,1200+y*2.424) for x,y in pts]
    for L,f in [(logo(),P([(1128,372),(1490,362),(1490,519),(1128,529)]))]:
        x=np.asarray(quad(L,f,(W,H))).astype(np.float32); w=x[...,3:]/255; l=gb(a@np.array([.3,.59,.11],np.float32),2); t=(l/np.median(l[1900:2500,900:1700]))[...,None]**.5; a=a*(1-w)+x[...,:3]*t*w
    c=slice(200,2752),slice(560,2820); salva(a[c],'entregador.png',m[c])
def rua():
    a=ab(F/'rua.jpg'); a=255*(a/255)**.62; salva(grade(a,1.12,1.08,1.03,1.0),'rua.jpg',larg=3000)
    # placa para a panorâmica: borrão horizontal
    c=grade(a,1.15,1.08,1.03,1.0)[250:2300]; g=np.stack([nd.uniform_filter1d(nd.uniform_filter1d(c[...,k],150,axis=1,mode='reflect'),90,axis=1,mode='reflect') for k in range(3)],-1); salva(g,'rua-pan.jpg',larg=2600)
def zoom():
    # rua com borrão de avanço, a partir do ponto de fuga
    im=Image.open(S/'rua.jpg'); W,H=im.size; vx,vy=.135*W,.545*H; ac=np.zeros((H,W,3),np.float32); n=26
    for i in range(n):
        k=1+.15*i/(n-1); b=im.transform((W,H),Image.AFFINE,(1/k,0,vx-vx/k,0,1/k,vy-vy/k),Image.BILINEAR); ac+=np.asarray(b).astype(np.float32)
    salva(ac/n,'rua-zoom.jpg',q=88)
for f in (sys.argv[1:] or ['sala','casal','maos','moto','entregador','rua','zoom']): globals()[f]()
