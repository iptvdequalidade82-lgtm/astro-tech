#!/usr/bin/env python3
"""Iguala o volume das duas vozes, frase a frase. python3 scripts/voz.py entrada.wav saida.wav (48 kHz, 16 bits)"""
import sys, wave, numpy as np
w=wave.open(sys.argv[1]);p=w.getparams();a=np.frombuffer(w.readframes(p.nframes),'<i2').astype(np.float32).reshape(-1,p.nchannels)/32768;sr=p.framerate
LIM=[0,5.10,9.78,17.95,21.90,26.05,31]; ALVO=-15.0; h=int(.02*sr); m=a.mean(1); e=np.sqrt((m[:len(m)//h*h].reshape(-1,h)**2).mean(1)); g=np.zeros(len(e))
for x,y in zip(LIM,LIM[1:]):
    s=slice(int(x*50),min(len(e),int(y*50))); n=20*np.log10(np.sqrt((e[s][e[s]>.03]**2).mean())); g[s]=np.clip(ALVO-n,-3,7); print(x,round(n,1),round(g[s][0],1))
G=np.interp(np.arange(len(m)),np.arange(len(g))*h+h/2,np.convolve(np.pad(g,2,'edge'),np.ones(5)/5,'valid'))
b=a*10**(G/20)[:,None]; L=.8; x=np.abs(b); b=np.where(x>L,np.sign(b)*(L+(1-L)*np.tanh((x-L)/(1-L))),b)
o=wave.open(sys.argv[2],'wb');o.setparams(p);o.writeframes((b*32767).astype('<i2').tobytes())
