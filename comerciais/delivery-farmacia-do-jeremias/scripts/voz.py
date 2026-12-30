"""Abre três respiros na narração (sem mexer na fala) e grava src/palavras.ts com o tempo de cada palavra."""
import subprocess,os,numpy as np,soundfile as sf
R=os.path.dirname(os.path.abspath(__file__))+'/..'; SR=48000
x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',R+'/assets/locucao/dialogo-roberta-will.mp3','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32)
RESPIROS=[(3.59,.25),(6.92,.35),(13.88,.45)]  # (instante na tomada original, segundos a mais)
o=[];c=0
for t,d in RESPIROS: i=int(t*SR); o+=[x[c:i],np.zeros(int(d*SR),np.float32)]; c=i
o.append(x[c:]); sf.write(R+'/public/audio/narracao.wav',np.concatenate(o),SR,subtype='PCM_24')
W='''0 Atenção,|.71 Carlópolis!|1.72 Está|1.94 precisando|2.35 ir|2.55 até|2.77 a|2.82 farmácia?|3.69 Calma!|4.58 Você|4.76 não|4.96 precisa|5.39 nem|5.79 sair|6.14 do|6.25 sofá!|7.08 É|7.29 só|7.48 chamar|7.86 a|7.95 Farmácia|8.54 do|8.70 Jeremias|9.28 pelo|9.46 WhatsApp!|10.40 Faça|10.75 seu|10.90 pedido|11.54 e|11.66 receba|12.09 no|12.22 conforto|12.91 da|13.04 sua|13.34 casa.|14.00 Agora|14.48 você|14.76 já|14.88 sabe!|15.61 Precisou?|16.41 Chama|16.77 a|16.84 Farmácia|17.43 do|17.59 Jeremias!|18.44 Nosso|18.73 delivery|19.20 facilita|19.88 a|19.98 sua|20.20 vida!'''
f=lambda t:round(t+sum(d for a,d in RESPIROS if t>a),2)
L=[(f(float(a)),b) for a,b in (w.split(' ') for w in W.split('|'))]
open(R+'/src/palavras.ts','w').write('/** Gerado por scripts/voz.py: [início em s, palavra]. */\nexport const P: [number, string][] = [\n'+''.join(f"  [{a}, '{b}'],\n" for a,b in L)+'];\n')
print(L[-1],len(np.concatenate(o))/SR)
