"""python3 scripts/voz.py <audio> : normaliza a narração, mede cada palavra (faster-whisper) e grava src/tempo.js.
Toda a animação e os efeitos saem dessas marcas: trocar a voz = rodar isto e renderizar de novo."""
import sys,re,json,subprocess,unicodedata
from faster_whisper import WhisperModel
src=sys.argv[1];INI=.12
subprocess.run(['ffmpeg','-v','error','-y','-i',src,'-af',f'silenceremove=start_periods=1:start_threshold=-45dB,adelay={int(INI*1000)}:all=1,apad=pad_dur=2.2','-ac','1','-ar','48000','public/voz.wav'],check=True)
n=lambda s:re.sub('[^a-z0-9]','',unicodedata.normalize('NFD',s.lower()).encode('ascii','ignore').decode())
import numpy as np
som=lambda:np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','public/voz.wav','-ar','16000','-ac','1','-f','f32le','-'],capture_output=True).stdout,np.float32)
seg,_=WhisperModel(sys.argv[2] if len(sys.argv)>2 else 'small',compute_type='int8').transcribe(som(),language='pt',word_timestamps=True,initial_prompt='Atenção, Chapada Gaúcha! Semana dos Aposentados da Farmácia do Povo.')
P=[(n(w.word),round(w.start,2),round(w.end,2)) for s in seg for w in s.words];print(' '.join(f'{a}@{b}' for a,b,_ in P))
i=0
def acha(*alt):
    global i
    for j in range(i,len(P)):
        if any(P[j][0].startswith(a) for a in alt): i=j+1;return P[j][1]
    raise SystemExit(f'não achei {alt} depois de {P[i-1]}')
T={}
for k,a in [('atencao',['aten']),('chapada',['chapad','xapad']),('vem',['vem','venha']),('aposentados',['aposent']),('sabe',['sabe']),('medicamento',['medicam']),('entra',['entra']),('lista',['lista']),('todo',['todo']),('prepare',['prepar']),('economizar',['econom']),('ofertas',['ofert']),('imbativeis',['imbat','embat','bativ']),('continuo',['uso','contin']),('genericos',['gener']),('descontos',['descont']),('toda',['toda']),('agenda',['ja','anot','agenda']),('avise',['avis']),('so',['so']),('primeira',['primeir']),('traga',['trag']),('venha',['venh','aproveit']),('final',['farmac'])]: T[k]=acha(*a)
T['fim']=round(P[-1][2]+1.35,2)
open('src/tempo.js','w').write('// Gerado por scripts/voz.py: marcas da narração, em segundos.\nexport const T='+json.dumps(T)+';\n');print(T)
