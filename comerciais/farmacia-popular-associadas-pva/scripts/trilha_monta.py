"""Monta som/trilha-base.wav. Tempo do vídeo t = tempo do jingle j + OFF depois da única emenda."""
import numpy as np,soundfile as sf,subprocess,re,sys
sr=48000; OFF=8.19; EMENDA=23.5; PULO=22.0; FIM=38.9
SIG=25.87                           # j em que o "F" de Farmácias começa
bed,_=sf.read('/tmp/som/b_misto.wav'); full,_=sf.read('/tmp/som/j.wav')
ff=lambda a:np.sin(np.clip(a,0,1)*np.pi/2)
def lufs(x):
    sf.write('/tmp/som/_l.wav',x,sr); e=subprocess.run(['ffmpeg','-hide_banner','-nostats','-i','/tmp/som/_l.wav','-af','ebur128=framelog=quiet','-f','null','-'],capture_output=True,text=True).stderr
    return float(re.findall(r'I:\s+(-?[\d.]+) LUFS',e)[-1])
bed=bed*10**((-16-lufs(bed[:26*sr]))/20); full=full*10**((-14-lufs(full[int(25.9*sr):int(29*sr)]))/20)
# estrofe calma sobe 2,5 dB para não deixar buraco sob a fala
t=np.arange(len(bed))/sr; bed=bed*10**(np.interp(t,[13,14],[2.5,0])/20)[:,None]
# assinatura: base sem voz -> jingle original, cruzamento curto antes do "F"
i=int(SIG*sr); k=int(.06*sr); r=np.zeros(len(full)); r[i:]=1; r[i-k:i]=np.linspace(0,1,k)
J=bed*ff(1-r)[:,None]+full*ff(r)[:,None]
# emenda única: compasso que terminaria em j=EMENDA segue em j=EMENDA-PULO (mesmo acorde, mesmo tempo do compasso)
j0=PULO-OFF; a=int(j0*sr); e=int((EMENDA-.02)*sr); d=int(PULO*sr); k=int(.04*sr)
A=J[a:e+k].copy(); B=J[e-d:].copy()
A[-k:]*=ff(np.linspace(1,0,k))[:,None]; B[:k]*=ff(np.linspace(0,1,k))[:,None]
n=len(A)-k; out=np.zeros((n+len(B),2)); out[:len(A)]+=A; out[n:]+=B
f=int(.02*sr); out[:f]*=np.linspace(0,1,f)[:,None]
print('pico',20*np.log10(abs(out).max()),'dur',len(out)/sr,'emenda em t=%.3f'%(n/sr),'assinatura t=%.3f'%(SIG+OFF),'acorde t=%.3f'%(27.5+OFF))
out=out[:int(FIM*sr)]; sf.write(sys.argv[1],out,sr,subtype='PCM_24')
