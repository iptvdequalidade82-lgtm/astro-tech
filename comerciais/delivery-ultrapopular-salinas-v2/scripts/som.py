"""Sonoriza o Reel. Uso: python scripts/som.py out/imagem.mp4 entrega/saida.mp4
Prepara a trilha (a virada cai quando a câmera chega no muro da logo, a nota final cai em "tela!"), escreve o mapa e chama sonorizar.py."""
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
VIRADA = MUNDO + 0.10  # a câmera chega no muro da loja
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
V = T("valor"); ITENS = [T("sua") - .42, T("sua") - .12, T("lista") + .08, T("lista") + .34]
MAPA = [
 (.16, "iu_woosh2", -14, "mão desce com a chave"), (.3, "th_gear2", -8, "chaves balançam"), (.62, "th_gear1", -15, "chaves balançam"),
 (T("só") + .06, "swish", -10, "rolo repinta o texto"), (T("farmácia") + .02, "th_gear3", -12, "chaves balançam"),
 (2.5, "iu_deepwoosh", -9, "rolo vermelho vira a parede"), (2.44, "th_gear1", -9, "chave escapa da mão"),
 (2.84, "impacto_curto", -2, "celular bate na tela"), (2.84, "hit_seco", -11, "celular bate na tela"), (T("primeiro") + .08, "camera", -11, "primeiro!"), (T("primeiro") + .1, "impacto_curto", -9, "primeiro!"),
 (VIRADA, "riser_curto", -20, "subida"), (4.18, "woosh", -9, "câmera corre para o muro da loja"), (T("Ultra") + .02, "boom_curto", -6, "logo pintada no muro"),
 (5.86, "iu_deepwoosh", -11, "celular vem para perto"), (T("consulta") - .02, "pop_hi", -5, "pergunta enviada"), (T("preços") + .15, "pop_lo", -4, "resposta da loja"),
 (T("entrega") - .1, "pop_hi", -5, "pergunta da entrega"), (8.12, "woosh", -12, "celular recua"), (T("mesma") + .04, "pop_lo", -4, "resposta da loja"), (T("conversa"), "swish", -14, "texto pintado"),
 (9.58, "iu_woosh1", -7, "câmera corre para o muro amarelo"),
 *[(a + .16, "swish", -10, "produto entra") for a in ITENS], *[(a + .56, ["pop_lo", "pop_hi"][i % 2], -6, "produto cai na conversa") for i, a in enumerate(ITENS)],
 (T("WhatsApp") + .14, "iu_notification", -13, "lista enviada"), (T("WhatsApp") + .24, "iu_woosh2", -13, "celular sobe"),
 (11.72, "iu_deepwoosh", -7, "a conversa abre o balcão"), *[(11.62 + .36 + i * .09, ["th_key1", "th_key2", "th_key4", "th_key5"][i], -5, "produto pousa no balcão") for i in range(4)],
 *[(T(p, 1) + d + .06, "click", -7, "item conferido") for p, d in (("confere", 0), ("confere", .2), ("itens", -.05), ("itens", .2))],
 (T("passa") + .02, "woosh", -13, "mensagem sobe"), (T("passa") + .16, "pop_lo", -4, "mensagem com o valor"), (V, "caixa", -15, "valor"),
 (14.38, "iu_woosh1", -5, "a moto passa"), (T("receber"), "impacto_curto", -9, "receba"), (T("em") + .04, "impacto_curto", -8, "em casa"),
 (15.86, "iu_deepwoosh", -6, "corte para a porta de casa"), (16.02, "impacto_curto", -10, "celular na porta de casa"), (T("confirmar") + .02, "pop_hi", -4, "pedido confirmado"), (T("informar") + .04, "pop_hi", -4, "endereço enviado"),
 (T("endereço") + .08, "iu_woosh2", -8, "celular sai, sacola chega"), (T("endereço") + .27, "th_inertia", -14, "papel da sacola"), (T("endereço") + .28, "impacto_curto", -7, "sacola chega"),
 (18.56, "swish", -8, "rolo vermelho abre o final"), (18.6, "th_gear2", -9, "chaves no gancho"), (18.72, "woosh", -13, "sacola entra"), (T("Ultra", 2) + .04, "boom_curto", -8, "logo pintada"),
 (T("aparece") + .02, "impacto_curto", -4, "número da loja"), (T("aparece") + .02, "camera", -12, "número da loja"), (T("tela") + .4, "vidro", -19, "brilho final"),
]
for n in {m[1] for m in MAPA}:
    o, a, d, f = REC.get(n, (n, None, None, None)); y = ler(f"{BIB}/efeitos/{o}.wav")
    if a is not None:
        p = int(abs(y).max(1).argmax()); y = y[max(0, p - int(a*SR)):p + int(d*SR)]; e, s = int(.002*SR), min(len(y), int(f*SR)); y[:e] *= np.linspace(0, 1, e)[:, None]; y[-s:] *= np.linspace(1, 0, s)[:, None]
    gravar(y, f"{TRAB}/efeitos/{n}.wav")
with open("entrega/mapa-efeitos.csv", "w", encoding="utf-8", newline="") as fh:
    w = csv.writer(fh, delimiter=";", lineterminator="\n"); w.writerow(["tempo", "efeito", "volume", "momento"]); w.writerows([f"{a:.3f}", b, c_, d] for a, b, c_, d in sorted(MAPA))
v = TRAB + "/voz.mov"
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", VIDEO, "-i", "public/audio/voz.wav", "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-af", "highpass=f=75,acompressor=threshold=-22dB:ratio=2.2:attack=8:release=140:makeup=4dB,deesser=i=0.3,apad", "-shortest", "-c:a", "pcm_f32le", v], check=True)
subprocess.run([sys.executable, f"{BIB}/sonorizar.py", v, "entrega/mapa-efeitos.csv", SAIDA, "--trilha", TRAB + "/trilha.wav", "--sob-voz", "-14", "--pausas", "-8", "--final", "-4", "--fade", ".5", "--efeitos", TRAB + "/efeitos", "--stems", "out/stems"], check=True)
