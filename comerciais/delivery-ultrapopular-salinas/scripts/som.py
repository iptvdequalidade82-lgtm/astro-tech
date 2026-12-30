"""Sonoriza o Reel. Uso: python scripts/som.py out/imagem.mp4 entrega/saida.mp4
Prepara a trilha (a virada cai na entrada da logo, a nota final cai em "tela!"), escreve o mapa e chama sonorizar.py."""
import csv, json, os, re, shutil, subprocess, sys
import numpy as np
RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(RAIZ)
VIDEO, SAIDA = sys.argv[1], sys.argv[2]
BIB = "/mnt/project-files/biblioteca-de-som/pacote-sonorizacao-brandify"; SR = 48000; TRAB = "out/som"
W = json.load(open("src/tempos.json"))["palavras"]
N = lambda s: re.sub(r"[^\w]", "", s).lower()
T = lambda p, n=1: [w["ini"] for w in W if N(w["t"]) == N(p)][n - 1]
def ler(f):
    return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).reshape(-1, 2).copy()
def gravar(x, f):
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", "-c:a", "pcm_f32le", f], input=x.astype(np.float32).tobytes(), check=True)
shutil.rmtree(TRAB, ignore_errors=True); os.makedirs(TRAB + "/efeitos"); os.makedirs("entrega", exist_ok=True)

MUNDO = T("Na")
VIRADA = MUNDO + 0.10  # a medalha tapa a tela
# trilha: intro, virada em 15,0 s, dois compassos repetidos no meio (128 bpm = 1,875 s por compasso)
x = ler(f"{BIB}/trilhas-originais/uk-garage-piano-128bpm.mp3"); C = 1.875
def ataque(a, b):
    m = np.abs(x[int(a*SR):int(b*SR)]).max(1); e = np.convolve(m, np.ones(480)/480, "same"); d = e[960:] - e[:-960]; return a + (d.argmax() + 480) / SR
drop, fim_t = ataque(14.7, 15.3), ataque(27.8, 28.5); print("virada", drop, "nota final", fim_t)
corte, volta, c = int((drop + 6*C) * SR), int(2*C*SR), int(.012*SR); r = np.linspace(0, 1, c)[:, None]
x = np.concatenate([x[:corte-c], x[corte-c:corte]*(1-r) + x[corte-volta-c:corte-volta]*r, x[corte-volta:]])
ini = drop - VIRADA; print("nota final no vídeo em", fim_t + 2*C - ini)
x = x[int(ini*SR):]; x[:int(.02*SR)] *= np.linspace(0, 1, int(.02*SR))[:, None]
intro = int((VIRADA - .02)*SR); x[:intro] *= 1.5  # a introdução é bem mais baixa que o resto
gravar(x, TRAB + "/trilha.wav")

# (nome novo, efeito do pacote, segundos antes do pico, depois do pico, fade)
REC = {"boom_curto": ("iu_boom", .01, .3, .26), "impacto_curto": ("impacto_grave", .06, .3, .22), "hit_seco": ("iu_hit", .004, .5, .3), "riser_curto": ("th_riser", .75, .02, .01), "caixa": ("cash", .1, .55, .3), "vidro": ("th_glass", .3, .4, .3)}
B, V = T("celular"), T("valor")
MAPA = [
 (T("pegar"), "th_gear2", -13, "chave balança"), (T("chave"), "camera", -14, "chave!"), (T("chave") + .02, "th_gear1", -9, "chave tilinta"),
 (T("só") + .08, "iu_woosh1", -12, "chave sai do gancho"), (T("só") + .02, "th_gear3", -8, "argola solta do gancho"), (T("farmácia") + .2, "woosh", -17, "voa até a porta"),
 (B, "iu_woosh2", -9, "celular entra"), (B + .02, "hit_seco", -12, "celular rebate a chave"), (B + .02, "impacto_curto", -3, "celular rebate a chave"),
 (B + .62, "th_gear2", -5, "chave volta ao gancho"), (B + .64, "th_key1", -8, "chave volta ao gancho"), (T("primeiro"), "swish", -12, "primeiro!"),
 (VIRADA, "riser_curto", -20, "subida"), (VIRADA, "iu_deepwoosh", -14, "logo tapa a tela"), (VIRADA + .02, "boom_curto", -5, "logo tapa a tela"),
 (MUNDO + .62, "vidro", -19, "logo assenta"), (T("você") + .05, "woosh", -13, "logo sobe, celular entra"),
 (T("consulta") + .08, "pop_lo", -7, "xampu"), (T("consulta") + .15, "iu_notification", -20, "mensagem"), (T("consulta") + .41, "pop_hi", -7, "curativo"), (T("preços") + .08, "pop_lo", -6, "hidratante"), (T("preços") + .14, "camera", -15, "preços"),
 (T("entrega") - .12, "iu_woosh2", -8, "moto chega"), (T("entrega") + .05, "pop_hi", -8, "2ª mensagem"), (T("entrega") + .08, "impacto_curto", -7, "moto freia"),
 (T("mesma") + .1, "iu_deepwoosh", -17, "câmera mergulha na conversa"), (T("mesma") + .22, "pop_lo", -6, "resposta da loja"), (T("mesma") + .14, "woosh", -14, "moto sai"),
 (9.8, "iu_woosh1", -11, "lista cai"), (T("lista"), "camera", -13, "lista"), (T("pelo") + .12, "swish", -8, "lista entra no celular"),
 (T("WhatsApp") + .12, "iu_notification", -15, "lista enviada"), (T("WhatsApp") + .14, "pop_hi", -5, "ícone do WhatsApp"), (11.65, "swish", -14, "ícone sai"),
 *[(11.78 + i*.13, ["th_key1", "th_key2", "th_key4", "th_key5"][i], -7, "produto pousa") for i in range(4)],
 *[(T("confere") + i*.2 + .05, "pop_hi" if i % 2 else "pop_lo", -7, "item conferido") for i in range(4)],
 (V - .06, "iu_woosh1", -13, "etiqueta cai"), (V + .01, "impacto_curto", -4, "valor"), (V + .06, "caixa", -17, "valor"),
 (T("Se") + .02, "iu_deepwoosh", -13, "o amarelo se abre"), (T("casa"), "th_key1", -5, "batida na porta"), (T("casa") + .16, "th_key4", -7, "batida na porta"),
 (T("é"), "iu_woosh1", -13, "botão sobe"), (T("pedido") + .04, "click", -5, "botão apertado"), (T("pedido") + .05, "th_key1", -6, "botão apertado"), (T("pedido") + .15, "pop_hi", -5, "confirmado"),
 (17.2, "swish", -13, "botão sai"), (T("endereço"), "impacto_curto", -4, "pino do endereço"), (T("endereço"), "pop_lo", -6, "pino do endereço"), (T("endereço") + .25, "woosh", -13, "porta abre"), (T("endereço") + .32, "pop_hi", -8, "sacola"),
 (T("Chame") + .15, "iu_woosh2", -11, "câmera vai ao gancho"), (T("Ultra", 2), "impacto_curto", -2, "logo no gancho"), (T("Ultra", 2), "camera", -12, "logo no gancho"), (T("Ultra", 2) + .03, "th_gear2", -5, "logo no gancho"),
 (T("WhatsApp", 2) - .1, "iu_woosh1", -13, "placa do número sobe"), (T("WhatsApp", 2) + .02, "impacto_curto", -5, "placa do número"), (T("WhatsApp", 2) + .06, "th_gear1", -7, "placa do número"),
 (T("aparece"), "pop_lo", -9, "número pulsa"), (T("tela"), "camera", -14, "número pulsa"), (T("tela") + .45, "vidro", -18, "brilho final"),
]
for n in {m[1] for m in MAPA}:
    o, a, d, f = REC.get(n, (n, None, None, None)); y = ler(f"{BIB}/efeitos/{o}.wav")
    if a is not None:
        p = int(abs(y).max(1).argmax()); y = y[max(0, p - int(a*SR)):p + int(d*SR)]; e, s = int(.002*SR), min(len(y), int(f*SR)); y[:e] *= np.linspace(0, 1, e)[:, None]; y[-s:] *= np.linspace(1, 0, s)[:, None]
    gravar(y, f"{TRAB}/efeitos/{n}.wav")
with open("entrega/mapa-efeitos.csv", "w", encoding="utf-8", newline="") as fh:
    w = csv.writer(fh, delimiter=";", lineterminator="\n"); w.writerow(["tempo", "efeito", "volume", "momento"]); w.writerows([f"{a:.3f}", b, c_, d] for a, b, c_, d in sorted(MAPA))
v = TRAB + "/voz.mov"
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", VIDEO, "-c:v", "copy", "-af", "highpass=f=75,acompressor=threshold=-22dB:ratio=2.2:attack=8:release=140:makeup=4dB,deesser=i=0.3", "-c:a", "pcm_f32le", v], check=True)
subprocess.run([sys.executable, f"{BIB}/sonorizar.py", v, "entrega/mapa-efeitos.csv", SAIDA, "--trilha", TRAB + "/trilha.wav", "--sob-voz", "-14", "--pausas", "-8", "--final", "-4", "--fade", ".5", "--efeitos", TRAB + "/efeitos", "--stems", "out/stems"], check=True)
