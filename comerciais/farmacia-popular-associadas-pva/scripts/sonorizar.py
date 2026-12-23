#!/usr/bin/env python3
"""Sonoriza o Reel "Etiqueta zero": base instrumental do jingle sob a voz, efeitos sincronizados e assinatura cantada no fim.
Adaptado do sonorizar.py do pacote Brandify. Requer ffmpeg e numpy.
uso: python3 scripts/sonorizar.py out/render-bruto.mp4 som/mapa.csv entrega/saida.mp4 [--stems pasta]
A voz vem do áudio do próprio vídeo; se ele não tiver áudio, usa public/audio/voz.wav a partir de 0,1 s (N0 do config.ts).
A assinatura já está em som/trilha-base.wav no segundo 34,06; dali até o fim a trilha toca em volume cheio.
mapa.csv: tempo;efeito;volume;momento   (tempo = instante em que o PICO do som deve cair, em segundos)"""
import argparse,csv,os,subprocess,tempfile,re
import numpy as np
SR=48000; HERE=os.path.dirname(os.path.abspath(__file__)); db=lambda d:10**(d/20)
p=argparse.ArgumentParser(); p.add_argument('video'); p.add_argument('mapa'); p.add_argument('saida')
p.add_argument('--trilha',default=HERE+'/../som/trilha-base.wav'); p.add_argument('--voz'); p.add_argument('--assinatura',type=float,default=34.06); p.add_argument('--inicio',type=float,default=0); p.add_argument('--fim-voz',type=float)
p.add_argument('--sob-voz',type=float,default=-11.5); p.add_argument('--pausas',type=float,default=-7.5); p.add_argument('--final',type=float,default=-1)
p.add_argument('--fade',type=float,default=.42); p.add_argument('--lufs',type=float,default=-14); p.add_argument('--efeitos',default=HERE+'/../som/efeitos'); p.add_argument('--stems'); a=p.parse_args()
def run(c,**k): return subprocess.run(c,capture_output=True,check=True,**k)
dur=float(run(['ffprobe','-v','error','-select_streams','v:0','-show_entries','stream=duration','-of','csv=p=0',a.video]).stdout.decode().split()[0].strip(',')); N=int(SR*dur)
def load(f,af='anull',pad=True):
    x=np.frombuffer(run(['ffmpeg','-nostdin','-v','error','-i',f,'-vn','-af',af,'-ac','2','-ar',str(SR),'-f','f32le','-']).stdout,np.float32).reshape(-1,2).copy()
    return np.pad(x,((0,max(0,N-len(x))),(0,0)))[:N] if pad else x
tem=run(['ffprobe','-v','error','-select_streams','a','-show_entries','stream=index','-of','csv=p=0',a.video]).stdout.strip()
voz=load(a.voz or (HERE+'/../public/audio/voz.wav' if not tem else a.video),'anull' if tem and not a.voz else 'adelay=100:all=1')
assert abs(voz).max()>db(-30),'o vídeo tem uma faixa de áudio muda: use --voz public/audio/voz.wav'
w=int(.02*SR); q=voz.mean(1)[:N//w*w].reshape(-1,w)
ativa=np.repeat((np.sqrt((q**2).mean(1))>db(-38)).astype(np.float32),w); ativa=np.pad(ativa,(0,N-len(ativa)))
fim=a.fim_voz if a.fim_voz is not None else (np.nonzero(ativa)[0][-1]/SR+.05 if ativa.any() else 0)
mus=np.zeros((N,2),np.float32)
if a.trilha:
    mus=load(a.trilha,f'atrim=start={a.inicio},asetpts=PTS-STARTPTS,afade=t=in:d=0.03,highpass=f=40,equalizer=f=350:t=q:w=1:g=-3:enable=lt(t\\,{a.assinatura}),equalizer=f=2800:t=q:w=1.2:g=-5:enable=lt(t\\,{a.assinatura})')
    env=np.zeros(N,np.float32); g=0.; at,re_=1-np.exp(-48/(.05*SR)),1-np.exp(-48/(.40*SR))
    for i in range(0,N,48):
        t=ativa[i]; g+=(t-g)*(at if t>g else re_); env[i:i+48]=g
    ganho=db(a.pausas)*(1-env)+db(a.sob_voz)*env; e=min(N,int(a.assinatura*SR)-int(.06*SR)); k=min(N-e,int(.06*SR)); r=np.full(N-e,db(a.final),np.float32)
    r[:k]=np.linspace(db(a.sob_voz),db(a.final),k); ganho[e:]=r; ganho[e:e+k]=np.linspace(ganho[e-1],db(a.final),k); mus*=ganho[:,None]
    fo=int(a.fade*SR); mus[-fo:]*=(.5+.5*np.cos(np.linspace(0,np.pi,fo)))[:,None]
fx=np.zeros((N,2),np.float32); C={}; linhas=list(csv.DictReader(open(a.mapa,encoding='utf-8'),delimiter=';'))
for l in linhas:
    n=l['efeito']
    if n not in C: x=load(os.path.join(a.efeitos,n+'.wav'),pad=False); C[n]=(x,int(abs(x).max(1).argmax()))
    x,pk=C[n]; i=int(float(l['tempo'])*SR)-pk
    if i<0: x=x[-i:]; i=0
    k=min(len(x),N-i)
    if k>0: fx[i:i+k]+=x[:k]*db(float(l['volume']))
def wr(x,o,af=None): run(['ffmpeg','-nostdin','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-']+(['-af',af] if af else [])+['-c:a','pcm_s24le',o],input=x.astype(np.float32).tobytes())
def lufs(f): return float(re.findall(r'I:\s+(-?[\d.]+) LUFS',run(['ffmpeg','-hide_banner','-nostats','-i',f,'-vn','-af','ebur128=framelog=quiet','-f','null','-']).stderr.decode())[-1])
with tempfile.TemporaryDirectory() as d:
    o=d+'/m.wav'; mix=voz+mus+fx; G=0.
    for _ in range(3):
        wr(mix,o,f'volume={G}dB,alimiter=limit=0.80:attack=3:release=60:level=false:latency=true'); L=lufs(o)
        if abs(L-a.lufs)<.15: break
        G+=a.lufs-L
    run(['ffmpeg','-nostdin','-v','error','-y','-i',a.video,'-i',o,'-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-b:a','256k','-movflags','+faststart',a.saida])
if a.stems: os.makedirs(a.stems,exist_ok=True); wr(fx,a.stems+'/efeitos-sonoros-sincronizados.wav'); wr(mus,a.stems+'/trilha-mixada.wav'); wr(voz,a.stems+'/voz.wav')
print(f'{len(linhas)} efeitos | voz termina em {fim:.2f} s | {L:.1f} LUFS')
