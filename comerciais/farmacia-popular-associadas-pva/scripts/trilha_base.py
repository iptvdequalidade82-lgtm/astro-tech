"""Base instrumental a partir do jingle: canal lateral + REPET (o que se repete é instrumento, o que não se repete é voz) + grave do centro."""
import numpy as np,soundfile as sf,librosa
x,sr=sf.read('/tmp/som/j.wav',dtype='float32'); n=len(x); M=x.mean(1); S=(x[:,0]-x[:,1])/2
F,H=4096,1024
st=lambda y:librosa.stft(y,n_fft=F,hop_length=H); ist=lambda D:librosa.istft(D,hop_length=H,length=n)
f=librosa.fft_frequencies(sr=sr,n_fft=F)
def repet(D,p=2,marg=2.):
    A=np.abs(D); w=int(librosa.time_to_frames(1.4,sr=sr,hop_length=H))
    B=np.minimum(A,librosa.decompose.nn_filter(A,aggregate=np.median,metric='cosine',width=w,k=9))
    return librosa.util.softmask(B,marg*(A-B),power=p)
def rampa(a,b): return np.clip((np.log(f+1)-np.log(a))/(np.log(b)-np.log(a)),0,1)[:,None]
DM,DS=st(M),st(S); L,R=st(x[:,0]),st(x[:,1])
mM,mS=repet(DM),repet(DS)
hp=rampa(150,230)                      # abaixo disso não há voz cantada: fica o centro inteiro
grave=DM*(1-hp)
_,P=librosa.decompose.hpss(DM,margin=(1,3)); perc=P*mM*rampa(3000,5000)   # chimbal/caixa do centro
out={}
out['lat']=np.stack([ist(DS*hp*2+grave*.7)]*2,1)
out['latrep']=np.stack([ist(DS*mS*hp*2+grave*.7+perc*.7)]*2,1)
# estéreo real: bins de centro saem, o resto mantém o lado
phi=2*np.abs(L*np.conj(R))/(np.abs(L)**2+np.abs(R)**2+1e-9); cosd=np.real(L*np.conj(R))/(np.abs(L*R)+1e-9)
cen=np.clip(phi*np.clip(cosd,0,1),0,1); g=np.clip((1-cen)/.35,0,1)**1.0
out['mask']=np.stack([ist((C*g*mS)*hp*1.4+grave*.7+perc*.7) for C in(L,R)],1)
out['misto']=np.stack([ist(((C*g*mS)*.7+DS*mS*1.3)*hp+grave*.7+perc*.7) for C in(L,R)],1)
for k,v in out.items(): sf.write(f'/tmp/som/b_{k}.wav',v,sr); print(k,round(20*np.log10(np.sqrt((v**2).mean())),1),'pico',abs(v).max())
