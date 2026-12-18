# Mixagem: locução (voz1 recortada em frases e posicionada), trilha com quebra, SFX.
import subprocess
A='assets/audio/'
voz=[(0.00,2.60,0.40),(2.60,6.35,3.20),(6.35,11.54,7.30),(11.54,14.22,13.75),(14.22,17.66,16.90),(17.66,20.98,22.30),(20.98,23.64,26.75)]
sfx=[('sinos1',0.0,0.55),('impacto1',0.30,0.5),('caixa1',0.52,0.5),('caixa2',1.03,0.5),('presente1',1.93,0.6),('whoosh1',2.55,0.5),('impacto2',2.9,0.5),
     ('caixa1',3.32,0.45),('caixa2',3.92,0.45),('whoosh2',4.1,0.35),('impacto1',4.92,0.55),
     ('whoosh1',6.8,0.4),('caixa1',7.1,0.45),('whoosh2',8.12,0.4),('caixa2',8.42,0.45),('whoosh1',9.42,0.4),('caixa1',9.72,0.45),
     ('whoosh2',10.73,0.4),('caixa2',11.03,0.45),('whoosh1',12.03,0.4),('caixa1',12.33,0.45),
     ('impacto2',13.58,0.8),('impacto2',14.05,0.6),('impacto2',14.5,0.6),('impacto1',14.95,0.7),
     ('impacto2',16.45,0.5),('impacto2',16.8,0.35),('caixa1',16.88,0.4),
     ('whoosh1',17.95,0.4),('impacto2',18.5,0.35),('caixa2',18.58,0.4),
     ('whoosh2',19.65,0.4),('impacto2',20.2,0.35),('caixa1',20.28,0.4),
     ('whoosh1',21.35,0.4),('impacto2',21.9,0.35),('caixa2',21.98,0.4),('whoosh2',22.4,0.35),
     ('whoosh2',23.05,0.4),('impacto2',23.6,0.35),('caixa1',23.68,0.4),
     ('whoosh1',24.75,0.4),('impacto2',25.3,0.35),('caixa2',25.38,0.4),
     ('whoosh1',26.45,0.45),('sinos2',26.6,0.5),('impacto1',28.33,0.45)]
ins=['-i',A+'voz1.mp3','-i',A+'trilha1.mp3']+sum([['-i',A+n+'.mp3'] for n,_,_ in sfx],[])
fc=[]
fc.append(f"[0:a]asplit={len(voz)}"+''.join(f'[v{i}]' for i in range(len(voz))))
for i,(a,b,at) in enumerate(voz):
    d=b-a
    fc.append(f"[v{i}]atrim={a}:{b},asetpts=N/SR/TB,afade=t=in:d=0.01,afade=t=out:st={d-0.02:.3f}:d=0.02,adelay={int(at*1000)}:all=1[vs{i}]")
fc.append(''.join(f'[vs{i}]' for i in range(len(voz)))+f"amix=inputs={len(voz)}:normalize=0:duration=longest,volume=1.0,asplit=2[voz][sc]")
env="if(lt(t,13.47),1,if(lt(t,13.55),1-(t-13.47)/0.08,if(lt(t,14.35),0,if(lt(t,14.5),(t-14.35)/0.15,1))))"
fc.append(f"[1:a]atrim=start=1.0,asetpts=N/SR/TB,apad=whole_dur=31,volume='{env}':eval=frame,volume=0.42[mus0]")
fc.append("[sc]apad=whole_dur=31[sc2];[mus0][sc2]sidechaincompress=threshold=0.04:ratio=5:attack=15:release=280:makeup=1[mus]")
for j,(n,at,vol) in enumerate(sfx):
    fc.append(f"[{j+2}:a]volume={vol},adelay={int(at*1000)}:all=1[s{j}]")
fc.append('[voz][mus]'+''.join(f'[s{j}]' for j in range(len(sfx)))+f"amix=inputs={len(sfx)+2}:normalize=0:duration=longest:dropout_transition=0,atrim=0:30,afade=t=out:st=29.6:d=0.4[out]")
vfc=fc[:len(voz)+1]+[f"[vs{i}]" for i in []]
vfc=fc[:len(voz)+1]+[''.join(f'[vs{i}]' for i in range(len(voz)))+f"amix=inputs={len(voz)}:normalize=0:duration=longest,apad=whole_dur=31[o]"]
subprocess.run(['ffmpeg','-v','error','-y','-i',A+'voz1.mp3','-filter_complex',';'.join(vfc),'-map','[o]','out/voz_pos.wav'],check=True)
ins=['-i','out/voz_pos.wav','-i',A+'trilha1.mp3','-i','out/voz_pos.wav']+sum([['-i',A+n+'.mp3'] for n,_,_ in sfx],[])
fc=fc[len(voz)+2:]
fc=[x.replace('[sc]apad=whole_dur=31[sc2]','[2:a]anull[sc2]') for x in fc]
fc=[x for x in fc]
import re
fc=[re.sub(r'^\[(\d+):a\]volume=(?!.if)',lambda m:f'[{int(m.group(1))+1}:a]volume=',x) if re.match(r'^\[\d+:a\]volume=\d',x) else x for x in fc]
fc=[x.replace('[voz][mus]','[0:a][mus]',1) for x in fc]
cmd=['ffmpeg','-v','error','-y']+ins+['-filter_complex',';'.join(fc),'-map','[out]','-c:a','pcm_s16le','out/mix.wav']
subprocess.run(cmd,check=True)
