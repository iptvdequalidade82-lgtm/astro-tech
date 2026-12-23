"""Sonoriza o Reel: gera o mapa de efeitos a partir de src/tempos.json, prepara a trilha e mistura.
Uso: python scripts/som.py video_com_narracao.mp4 saida.mp4 [pasta da biblioteca]
Trocou a narração? Rode scripts/tempos.py, renderize de novo e rode este script: tudo se realinha sozinho."""
import csv, json, math, os, shutil, subprocess, sys
import numpy as np

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
VIDEO, SAIDA = sys.argv[1], sys.argv[2]
BIB = sys.argv[3] if len(sys.argv) > 3 else "/mnt/project-files/biblioteca-de-som/pacote-sonorizacao-brandify"
TRILHA = f"{BIB}/trilhas-originais/comica-96bpm-a.mp3"
STEMS, TRAB = f"{RAIZ}/out/stems", f"{RAIZ}/out/som"
SR, FPS = 48000, 30
PALAVRAS = json.load(open(f"{RAIZ}/src/tempos.json", encoding="utf-8"))["palavras"]


def T(palavra, n=1, fim=False):
    """Mesma conta de T() em src/config.ts."""
    p = [w for w in PALAVRAS if w["t"] == palavra][n - 1]
    return math.floor((p["fim"] if fim else p["ini"]) * FPS + 0.5)


def ler(arq, filtro="anull"):
    r = subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-i", arq, "-vn", "-af", filtro, "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True)
    return np.frombuffer(r.stdout, np.float32).reshape(-1, 2).copy()


def gravar(x, arq):
    subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", "-c:a", "pcm_f32le", arq], input=x.astype(np.float32).tobytes(), check=True)


# Marcos das cenas (mesmas fórmulas de src/cenas e src/pecas).
C2, C3, C4, C5, FIM = T("Calma") - 1, T("É") - 2, T("receba") - 2, T("Agora") - 2, T("Chama") - 2
CONGELA, GOLPE = C2 - 2, C2 + 1
POUSO = GOLPE + 9
SOBE = T("chamar") + 2
ENVIA = T("Faça") + 7
CHEGA = C4 - 7
FREIA = CHEGA + 13
LANCA, PARTE = FREIA + 3, FREIA + 9
SACOLA = LANCA + 14
CONFORTO, TELHADO = T("conforto"), T("casa") + 1
PRECISOU = T("Precisou") - 1
LOGO, PILULA = T("Multifarma", 2) - 2, T("Multifarma", 2, True) - 8

# Recortes dos efeitos do pacote: segundos guardados antes e depois do pico, e o fade final.
RECORTES = {
    "riser_corte": ("riser", 1.3, 0.010, 0.004),
    "inercia_corte": ("th_inertia", 0.31, (CONGELA - 91) / FPS - 0.01, 0.01),
    "hit_seco": ("iu_hit", 0.003, 0.55, 0.30),
    "hit_telhado": ("iu_hit", 0.050, 0.42, 0.34),
    # O ataque dá o peso; a cauda curta sai da frente da palavra.
    "boom_curto": ("iu_boom", 0.010, 0.24, 0.22),
    "impacto_curto": ("impacto_grave", 0.060, 0.26, 0.18),
}

# Voz: corte abaixo da fala, compressão leve, um pouco de presença e de-esser.
VOZ = ("highpass=f=75,acompressor=threshold=-24dB:ratio=2:attack=8:release=140:knee=6:makeup=5dB,"
       "equalizer=f=3200:t=q:w=1:g=1,highshelf=f=6000:g=-2,deesser=i=0.3:m=0.5:f=0.5")
# Trilha: as notas curtas do começo morrem rápido; a compressão segura a cauda para ela aparecer nas pausas.
NIVELA = "acompressor=threshold=-26dB:ratio=2.2:attack=15:release=250:knee=6:makeup=3dB"
SOB_VOZ, PAUSAS, FINAL, RESPIRO = -14, -2, -1, 7
FIM_VOZ = T("vida", 1, True) / FPS + 0.05

# Whooshes sem o subgrave, que só embolava por baixo da voz.
SEM_SUBGRAVE = {"woosh": 130, "iu_woosh2": 130, "iu_deepwoosh": 130}

# Conversa: o balão nasce 3 quadros antes da palavra (src/cenas/Cena3.tsx).
NOME, BALAO = T("Multifarma") - 1, T("WhatsApp") - 3

# (frame em que o pico cai, efeito, volume em dB, momento[, panorama de -1 a 1, fixo ou (início, fim)])
MAPA = [
    (2, "iu_woosh1", -13, "ela salta de trás do sofá"),
    (4, "impacto_curto", -4, "ela salta de trás do sofá"),
    # Um frame antes: em cima do "Qu" o golpe comia a consoante.
    (T("Quatiguá") - 1, "camera", -18, "Quatiguá! carimba"),
    (T("Quatiguá") - 1, "impacto_curto", -5, "Quatiguá! carimba"),
    (T("Está") - 2, "swish", -13, "troca de texto"),
    (T("Está") - 2, "pop_lo", -9, "nasce o 1º produto", -0.35),
    (T("precisando") + 3, "pop_hi", -8, "nasce o 2º produto", -0.2),
    (T("de") - 3, "pop_lo", -7, "nasce o 3º produto"),
    (T("produtos") + 1, "pop_hi", -8, "nasce o 4º produto", 0.25),
    (T("de", 2) - 5, "pop_lo", -7, "nasce o 5º produto", 0.35),
    (91, "inercia_corte", -20, "giro acelerando"),
    (T("farmácia", 1, True) - 1, "iu_woosh1", -15, "produto passa rente à câmera", (-0.4, 0.4)),
    (CONGELA - 0.4, "riser_corte", -9, "subida que corta no congelamento"),
    (GOLPE + 0.2, "hit_seco", -12, "Calma! golpe"),
    (GOLPE + 5, "iu_woosh1", -17, "produtos arremessados"),
    (POUSO, "impacto_curto", -2, "ela pousa no sofá"),
    (T("precisa"), "swish", -10, "pernas para o alto"),
    (T("sofá"), "camera", -14, "sofá! carimba"),
    (T("sofá"), "impacto_curto", -3, "sofá! carimba"),
    (C3 + 1, "iu_woosh2", -9, "corte para a pose do celular"),
    (SOBE + 5, "woosh", -15, "celular sobe", -0.25),
    (NOME + 4, "swish", -16, "celular dá um passo à frente", -0.25),
    (BALAO + 1, "iu_woosh1", -20, "balão salta de dentro do celular", (-0.4, 0)),
    (BALAO + 2, "pop_hi", -5, "balão WhatsApp!", -0.1),
    (T("WhatsApp") + 14, "iu_keys", -14, "digitação", -0.2),
    (ENVIA, "iu_notification", -19, "mensagem enviada", -0.2),
    (ENVIA, "pop_lo", -9, "mensagem enviada", -0.2),
    (C4, "iu_deepwoosh", -20, "celular mergulha, moto entra", (-0.65, -0.1)),
    (FREIA, "th_ratchet", -17, "moto freia", -0.15),
    (LANCA + 1, "swish", -9, "sacola lançada", (-0.2, 0.4)),
    (PARTE + 5, "iu_woosh2", -11, "moto sai, paredes sobem", (-0.1, 0.65)),
    (SACOLA, "impacto_curto", -5, "sacola pousa", 0.25),
    (CONFORTO + 11, "th_key1", -15, "janela", -0.35),
    (CONFORTO + 15, "th_key2", -15, "porta", 0.4),
    (T("da") + 1, "th_key4", -15, "quadro", 0.2),
    (TELHADO, "hit_telhado", -19, "telhado bate"),
    (TELHADO, "impacto_curto", -3, "telhado bate"),
    (TELHADO + 4, "pop_lo", -9, "chaminé", 0.4),
    (C5, "iu_shutter", -17, "corte seco para o fundo claro"),
    (T("sabe"), "camera", -14, "sabe!"),
    (PRECISOU, "iu_woosh1", -15, "Precisou? golpe de câmera"),
    (PRECISOU + 1, "impacto_curto", -3, "Precisou? golpe de câmera"),
    (FIM + 4, "iu_deepwoosh", -20, "câmera abre"),
    (LOGO - 1, "th_riser", -26, "subida até o logo"),
    (LOGO, "impacto_curto", -1, "logo Multifarma"),
    (LOGO, "camera", -13, "logo Multifarma"),
    (LOGO + 6, "th_glass", -23, "brilho do logo"),
    (PILULA, "pop_hi", -6, "número do WhatsApp"),
    (T("delivery"), "camera", -16, "delivery carimba"),
]


def preparar_efeitos():
    """Um arquivo por efeito do mapa (e por posição no estéreo). Devolve a pasta e o nome usado em cada linha."""
    pasta, nomes = f"{TRAB}/efeitos", []
    shutil.rmtree(pasta, ignore_errors=True)
    os.makedirs(pasta)
    for m in MAPA:
        nome, pan = m[1], m[4] if len(m) > 4 else 0
        de, ate = pan if isinstance(pan, tuple) else (pan, pan)
        arq = nome if not pan else f"{nome}_{'e' if ate < 0 else 'd'}{abs(round(de * 100)):02d}-{abs(round(ate * 100)):02d}"
        nomes.append(arq)
        if os.path.exists(f"{pasta}/{arq}.wav"):
            continue
        origem, antes, depois, fade = RECORTES.get(nome, (nome, None, None, None))
        x = ler(f"{BIB}/efeitos/{origem}.wav", f"highpass=f={SEM_SUBGRAVE[nome]}" if nome in SEM_SUBGRAVE else "anull")
        if antes is not None:
            pk = int(abs(x).max(1).argmax())
            x = x[max(0, pk - int(antes * SR)):pk + int(depois * SR)]
            e, s = int(0.002 * SR), int(fade * SR)
            x[:e] *= np.linspace(0, 1, e)[:, None]
            x[-s:] *= np.linspace(1, 0, s)[:, None] ** 2
        if pan:
            # Um lado sobe o que o outro desce: a soma em mono não muda.
            p = np.linspace(de, ate, len(x))
            x = x.mean(1)[:, None] * np.stack([1 - p, 1 + p], 1)
        gravar(x, f"{pasta}/{arq}.wav")
    return pasta, nomes


def preparar_voz():
    """Limpa o grave, aproxima as sílabas fracas das fortes e segura os "s", sem mexer no timbre."""
    v = f"{TRAB}/video-voz.mov"
    subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-i", VIDEO, "-map", "0:v", "-map", "0:a", "-c:v", "copy", "-af", VOZ, "-c:a", "pcm_f32le", v], check=True)
    return v


def preparar_trilha():
    """A primeira nota cai no frame de "Calma!" (antes dela, silêncio) e a nota final logo depois da última palavra."""
    x = ler(TRILHA, NIVELA)
    env = np.sqrt(np.convolve((x[:SR // 2] ** 2).mean(1), np.ones(480) / 480, "same"))
    nota = int(np.argmax(env > env.max() * 0.5))
    ini = max(0, nota - int(0.015 * SR))
    x = x[ini:]
    x[:240] *= np.linspace(0, 1, 240)[:, None]
    # A última nota é a 24ª batida: repete batidas da levada (antes da 22ª) até ela cair fora da fala.
    batida, x0 = 60 / 96, GOLPE / FPS
    n = min(4, max(0, math.ceil((FIM_VOZ - x0 - 24 * batida) / batida)))
    corte, volta, c = round(22 * batida * SR), round(n * batida * SR), int(0.010 * SR)
    if n:
        r = np.linspace(0, 1, c)[:, None]
        emenda = x[corte - c:corte] * (1 - r) + x[corte - volta - c:corte - volta] * r
        x = np.concatenate([x[:corte - c], emenda, x[corte - volta:]])
    ultima = x0 + (24 + n) * batida
    antes = round(x0 * SR) - (nota - ini)
    x = np.concatenate([np.zeros((antes, 2), np.float32), x])
    # Na última frase a música está cheia e a voz mais baixa: recua e volta inteira na nota final.
    t = np.arange(len(x)) / SR
    db = np.interp(t, [T("facilita") / FPS - 0.2, T("facilita") / FPS, ultima - 0.06, ultima - 0.02], [0, -4.5, -4.5, 0])
    # Nos respiros da fala a música sobe mais rápido do que a abertura de sonorizar.py permitiria.
    for p, q in zip(PALAVRAS, PALAVRAS[1:]):
        if p["ini"] >= x0 - 0.1 and q["ini"] - p["fim"] >= 0.15:
            db += np.interp(t, [p["fim"], p["fim"] + 0.05, q["ini"] - 0.05, q["ini"]], [0, RESPIRO, RESPIRO, 0])
    # sonorizar.py leva 0,5 s para abrir a música depois da voz; a nota final não pode esperar.
    sob, fim = 10 ** (SOB_VOZ / 20), 10 ** (FINAL / 20)
    abre = np.clip(sob + (fim - sob) * (t - FIM_VOZ) / 0.5, sob, fim)
    db += np.where(t >= ultima - 0.02, 20 * np.log10(fim / abre), 0)
    x *= (10 ** (db / 20))[:, None].astype(np.float32)
    gravar(x, f"{TRAB}/trilha.wav")
    print(f"trilha: primeira nota em {x0:.3f} s, nota final em {ultima:.3f} s ({n} batida(s) repetida(s))")
    return f"{TRAB}/trilha.wav"


os.makedirs(TRAB, exist_ok=True)
os.makedirs(f"{RAIZ}/entrega", exist_ok=True)
pasta, nomes = preparar_efeitos()
csv_mapa = f"{RAIZ}/entrega/mapa-efeitos.csv"
with open(csv_mapa, "w", encoding="utf-8", newline="") as fh:
    w = csv.writer(fh, delimiter=";", lineterminator="\n")
    w.writerow(["tempo", "efeito", "volume", "momento"])
    w.writerows([f"{m[0] / FPS:.3f}", e, f"{m[2]:.1f}", m[3]] for m, e in sorted(zip(MAPA, nomes), key=lambda p: p[0][0]))
subprocess.run([sys.executable, f"{BIB}/sonorizar.py", preparar_voz(), csv_mapa, SAIDA, "--trilha", preparar_trilha(), "--fim-voz", str(FIM_VOZ),
                "--sob-voz", str(SOB_VOZ), "--pausas", str(PAUSAS), "--final", str(FINAL), "--efeitos", pasta, "--stems", STEMS], check=True)
