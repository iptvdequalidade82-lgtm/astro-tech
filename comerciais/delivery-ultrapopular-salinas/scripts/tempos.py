"""Alinha o texto conhecido à narração (pocketsphinx, fonemas do inglês aproximando o português) e grava src/tempos.json.
Uso: python scripts/tempos.py assets/locucao/narracao.mp3"""
import json, subprocess, sys, tempfile, os
import numpy as np
from pocketsphinx import Decoder, get_model_path
FR = [  # (início, fim) do trecho falado, medido por silencedetect, e a frase com a pronúncia
 (0, 2.40, "Vai:V AY|pegar:P EH G AA|a:AH|chave:SH AA V IY|só:S AO|pra:P R AH|ir:IY|à:AA|farmácia?:F AH M AA S Y AH"),
 (2.50, 4.13, "Pegue:P EH G IY|o:UW|celular:S EH L UW L AA|primeiro!:P R IY M EY R UW"),
 (4.19, 9.40, "Na:N AH|Ultra:UW T R AH|Popular:P OW P UW L AA|de:JH IY|Salinas,:S AH L IY N AH S|você:V OW S EY|consulta:K OW N S UW T AH|os:UW S|preços:P R EH S UW S|e:IY|combina:K OW M B IY N AH|a:AH|entrega:EY N T R EH G AH|na:N AH|mesma:M EY Z M AH|conversa.:K OW N V EH S AH"),
 (9.64, 11.45, "Basta:B AA S T AH|mandar:M AH N D AA|sua:S UW AH|lista:L IY S T AH|pelo:P EH L UW|WhatsApp.:W AA T Z AE P IY"),
 (11.66, 14.18, "Nossa:N AO S AH|equipe:EY K IY P IY|confere:K OW N F EH R IY|os:UW Z|itens:IY T EY N S|e:IY|te:CH IY|passa:P AA S AH|o:UW|valor.:V AH L OW"),
 (14.38, 18.42, "Se:S IY|quiser:K IY Z EH|receber:HH EH S EH B EY|em:EY N|casa,:K AA Z AH|é:EH|só:S AO|confirmar:K OW N F IY M AA|o:UW|pedido:P EH JH IY D UW|e:IY|informar:IY N F AO M AA|seu:S EH UW|endereço.:EY N D EH R EY S UW"),
 (18.46, 21.70, "Chame:SH AH M IY|a:AH|Ultra:UW T R AH|Popular:P OW P UW L AA|no:N UW|WhatsApp:W AA T Z AE P IY|que:K IY|aparece:AH P AH R EH S IY|na:N AH|tela!:T EH L AH"),
]
pcm = np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",sys.argv[1],"-ac","1","-ar","16000","-f","s16le","-"],capture_output=True,check=True).stdout, np.int16)
out = []
for ini, fim, fr in FR:
    if ini in (2.50, 9.64, 11.66, 14.38): continue
    ps = [p.split(":") for p in fr.split("|")]
    with tempfile.NamedTemporaryFile("w", suffix=".dict", delete=False) as d:
        d.write("" + "".join(f"w{i} {p[1]}\n" for i, p in enumerate(ps)))
    dec = Decoder(hmm=get_model_path("en-us/en-us"), dict=d.name, lm=None, beam=1e-120, wbeam=1e-100, pbeam=1e-120, maxhmmpf=-1, lw=1, pip=1, wip=1, loglevel="ERROR")
    dec.add_jsgf_string("g", "#JSGF V1.0;\ngrammar g;\npublic <g> = " + " ".join(f"w{i}" for i in range(len(ps))) + ";\n"); dec.activate_search("g")
    dec.start_utt(); dec.process_raw(pcm[int(ini*16000):int(fim*16000)].tobytes(), full_utt=True); dec.end_utt()
    got = {s.word: s for s in dec.seg()}
    if len([k for k in got if k[0]=="w"]) < len(ps): print("falhou", fr, [(k, v.start_frame) for k, v in got.items()]); continue
    for i, p in enumerate(ps):
        s = got[f"w{i}"]; out.append({"t": p[0], "ini": round(ini + s.start_frame/100, 2), "fim": round(ini + (s.end_frame+1)/100, 2)})
# O alinhador perde o fim de quatro frases; estes tempos vieram da parte que ele acertou e do espectrograma.
MAO = {(2.50, 4.13): [2.50, 2.75, 2.82, 3.28], (9.64, 11.45): [9.67, 9.96, 10.19, 10.39, 10.72, 10.90],
       (11.66, 14.18): [11.70, 11.88, 12.22, 12.66, 12.77, 13.25, 13.28, 13.40, 13.72, 13.78],
       (14.38, 18.42): [14.41, 14.55, 14.78, 15.16, 15.27, 15.74, 15.84, 16.12, 16.50, 16.53, 17.12, 17.15, 17.60, 17.78]}
for ini, fim, fr in FR:
    if (ini, fim) in MAO:
        ts = MAO[(ini, fim)] + [fim - .05]
        out += [{"t": p.split(":")[0], "ini": a, "fim": b} for p, a, b in zip(fr.split("|"), ts, ts[1:])]
out.sort(key=lambda w: w["ini"])
json.dump({"duracao": len(pcm)/16000, "palavras": out}, open("src/tempos.json","w"), ensure_ascii=False, indent=1)
print(" ".join(f"{w['t']}[{w['ini']:.2f}]" for w in out))
