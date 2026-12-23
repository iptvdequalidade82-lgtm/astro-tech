"""Mede o tempo de cada palavra da narração (faster-whisper) e grava src/tempos.json.
Uso: python scripts/tempos.py assets/locucao/narracao.mp3"""
import json, os, re, sys, unicodedata
import librosa
from faster_whisper import WhisperModel

ROTEIRO = ("Atenção Quatiguá Está precisando de produtos de farmácia Calma Você não precisa nem sair do sofá "
           "É só chamar a Multifarma pelo WhatsApp Faça seu pedido e receba no conforto da sua casa "
           "Agora você já sabe Precisou Chama a Multifarma Nosso delivery facilita a sua vida").split()

def norm(s):
    s = unicodedata.normalize("NFD", s.lower())
    return re.sub(r"[^a-z]", "", "".join(c for c in s if unicodedata.category(c) != "Mn"))

model = WhisperModel(os.environ.get("WHISPER_MODEL", "small"), device="cpu", compute_type="int8")
segs, info = model.transcribe(librosa.load(sys.argv[1], sr=16000)[0], language="pt", word_timestamps=True, beam_size=5,
                              initial_prompt="Atenção, Quatiguá! Chama a Multifarma pelo WhatsApp!")
ouvidas = [(norm(w.word), w.start, w.end) for s in segs for w in s.words if norm(w.word)]
print(" ".join(o[0] for o in ouvidas))

import difflib
alvo = [norm(p) for p in ROTEIRO]
out = [None] * len(alvo)
for op, a0, a1, b0, b1 in difflib.SequenceMatcher(None, alvo, [o[0] for o in ouvidas], autojunk=False).get_opcodes():
    if op == "insert":
        continue
    ini = ouvidas[b0][1] if b0 < len(ouvidas) else info.duration
    fim = ouvidas[b1 - 1][2] if b1 > b0 else ini
    for i in range(a0, a1):
        if op == "equal":
            out[i] = ouvidas[b0 + i - a0][1:]
        else:
            passo = (fim - ini) / (a1 - a0)
            out[i] = (ini + (i - a0) * passo, ini + (i - a0 + 1) * passo)
            print("conferir:", ROTEIRO[i], out[i])
json.dump({"duracao": round(info.duration, 3),
           "palavras": [{"t": p, "ini": round(o[0], 3), "fim": round(o[1], 3)} for p, o in zip(ROTEIRO, out)]},
          open("src/tempos.json", "w"), ensure_ascii=False, indent=1)
