import cv2,numpy as np
from scipy import ndimage as nd
O={'pe':(0,0),'novi':(100,120),'aten':(520,50),'cont':(0,110),'ofer':(150,60)}
E={'novi':[(514,417,40,28,26,10),(682,437,41,27,28,5)],'aten':[(668,308,34,26,28,15),(814,345,36,25,26,10)],'cont':[(295,437,33,22,25,12),(427,466,30,19,23,5)],'ofer':[(553,343,36,28,28,18),(707,390,38,25,26,12)],'pe':[(415,273,24,19,17,0),(530,273,28,18,19,5)]}
def pisca(a,eyes,p):
    h,w=a.shape[:2];yy,xx=np.mgrid[0:h,0:w].astype(np.float32);mx,my=xx.copy(),yy.copy()
    for cx,cy,rx,up,dn,t in eyes:
        c,s=np.cos(np.radians(t)),np.sin(np.radians(t));u=(xx-cx)*c+(yy-cy)*s;v=-(xx-cx)*s+(yy-cy)*c
        R=rx*1.18;e=np.sqrt(np.clip(1-(u/R)**2,0,1));yt=-up*1.12*e;yb=dn*1.0*e;ye=yt-up*.95*np.clip(e*2,0,1)
        lid=yt+(yb-yt)*p; m=(np.abs(u)<R)&(v>ye)&(v<np.maximum(yb,lid)+.5)
        f=np.where(v<lid,ye+(v-ye)*(yt-ye)/np.maximum(lid-ye,1e-3),v)
        mx=np.where(m,cx+u*c-f*s,mx);my=np.where(m,cy+u*s+f*c,my)
    return cv2.remap(a,mx.astype(np.float32),my.astype(np.float32),cv2.INTER_CUBIC)
N={'pe':'enviado-pelo-felipe','novi':'tem-novidade-chegando','aten':'atencao-santa-monica','cont':'a-contagem-ja-comecou','ofer':'vem-ai-ofertas-especiais'}
V=[]
for k,n in N.items():
    a0=cv2.imread(f'compre-certo-mascote-{n}.png')[...,:3];m=np.load(f'cut/{k}.npy');ox,oy=O[k];h,w=m.shape
    yy,xx=np.mgrid[0:h,0:w]
    if k=='novi': m[(xx>722)&(yy>150)&(yy<420)]=0
    c=a0[oy:oy+h,ox:ox+w].astype(int)
    if k=='aten':
        az=(c[...,0]-c[...,2]>38); az=nd.binary_opening(az,iterations=1); l,nn=nd.label(az); z=nd.sum(az,l,range(1,nn+1)); big=np.isin(l,[i+1 for i,q in enumerate(z) if q>3000]); big=nd.binary_dilation(big,iterations=3); m=m*(1-cv2.GaussianBlur(big.astype(np.float32),(0,0),1)); m[840:]=0
        m[(xx<150)&(yy>420)&(xx<(yy-330)*.42)]=0
    if k=='ofer':
        az=(c[...,0]-c[...,2]>25)&(yy>560); az=nd.binary_dilation(nd.binary_opening(az,iterations=2),iterations=4); m=m*(1-az)
    m=np.clip((m-.12)/.8,0,1); m=cv2.erode(m.astype(np.float32),np.ones((2,2)))
    l,nn=nd.label(m>.3); z=nd.sum(m>.3,l,range(1,nn+1)); keep=nd.binary_dilation(l==1+int(np.argmax(z)),iterations=4); 
    if k in('novi',): keep=np.ones_like(keep)
    m=m*keep
    # tira a contaminação da borda: puxa a cor de dentro
    sol=m>.93; idx=nd.distance_transform_edt(~sol,return_distances=False,return_indices=True)
    for s,p in(('0',0),('1',.55),('2',1)):
        b=a0 if p==0 else pisca(a0,E[k],p)
        b=b[oy:oy+h,ox:ox+w].copy(); cor=b[idx[0],idx[1]]; t=np.clip((m-.5)/.45,0,1)[...,None]; b=(b*t+cor*(1-t)).astype(np.uint8)
        if k=='pe': # estúdio cinza -> sol
            f=b.astype(np.float32)/255; f=np.clip((f-.03)*1.24,0,1)**.94; f[...,2]*=1.05; f[...,0]*=.95; g=f.mean(-1,keepdims=True); f=np.clip(g+(f-g)*1.25,0,1); b=(f*255).astype(np.uint8)
        out=np.dstack([b,(m*255).astype(np.uint8)]); 
        if k=='pe': out=out[60:1365,170:750]
        cv2.imwrite(f'proj/{k}{s}.png',out)
        q=out[...,3:]/255.;v=out[...,:3]*q+np.array([200,120,60])*(1-q);H=620;V.append(cv2.resize(v.astype(np.uint8),(int(v.shape[1]*H/v.shape[0]),H))) if s in'02' else 0
    print(k,out.shape)
cv2.imwrite('poses.jpg',np.hstack(V))
