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
    "hit_telhado": ("iu_hit", 0.050, 0.60, 0.35),
    "boom_curto": ("iu_boom", 0.010, 0.34, 0.32),
    "impacto_curto": ("impacto_grave", 0.060, 0.40, 0.10),
}

# Whooshes sem o subgrave, que só embolava por baixo da voz.
SEM_SUBGRAVE = {"woosh": 130, "iu_woosh2": 130, "iu_deepwoosh": 130}

# (frame em que o pico cai, efeito, volume em dB, momento)
MAPA = [
    (2, "iu_woosh1", -13, "ela salta de trás do sofá"),
    (4, "impacto_curto", -4, "ela salta de trás do sofá"),
    # Um frame antes: em cima do "Qu" o golpe comia a consoante.
    (T("Quatiguá") - 1, "camera", -19, "Quatiguá! carimba"),
    (T("Quatiguá") - 1, "impacto_curto", -5, "Quatiguá! carimba"),
    (T("Está") - 2, "swish", -12, "troca de texto"),
    (T("Está") - 2, "pop_lo", -10, "nasce o 1º produto"),
    (T("precisando") + 3, "pop_hi", -8, "nasce o 2º produto"),
    (T("de") - 3, "pop_lo", -7, "nasce o 3º produto"),
    (T("produtos") + 1, "pop_hi", -8, "nasce o 4º produto"),
    (T("de", 2) - 5, "pop_lo", -7, "nasce o 5º produto"),
    (91, "inercia_corte", -20, "giro acelerando"),
    (T("farmácia", 1, True) - 1, "iu_woosh1", -15, "produto passa rente à câmera"),
    (CONGELA - 0.4, "riser_corte", -9, "subida que corta no congelamento"),
    (GOLPE + 0.2, "hit_seco", -11, "Calma! golpe"),
    (GOLPE + 0.4, "boom_curto", -14, "Calma! golpe"),
    (GOLPE + 5, "iu_woosh1", -17, "produtos arremessados"),
    (POUSO, "impacto_curto", 2, "ela pousa no sofá"),
    (POUSO, "boom_curto", -12, "ela pousa no sofá"),
    (T("precisa"), "swish", -7, "pernas para o alto"),
    (T("sofá"), "camera", -13, "sofá! carimba"),
    (T("sofá"), "impacto_curto", -3, "sofá! carimba"),
    (C3 + 1, "iu_woosh2", -8, "corte para a pose do celular"),
    (SOBE + 5, "woosh", -15, "celular sobe"),
    (T("WhatsApp"), "pop_hi", -5, "balão WhatsApp!"),
    (T("WhatsApp") + 14, "iu_keys", -14, "digitação"),
    (ENVIA, "iu_notification", -20, "mensagem enviada"),
    (ENVIA, "pop_lo", -8, "mensagem enviada"),
    (C4, "iu_deepwoosh", -17, "celular mergulha, moto entra"),
    (FREIA, "th_ratchet", -17, "moto freia"),
    (LANCA + 1, "swish", -7, "sacola lançada"),
    (PARTE + 5, "iu_woosh2", -11, "moto sai, paredes sobem"),
    (SACOLA, "impacto_curto", -5, "sacola pousa"),
    (CONFORTO + 11, "th_key1", -15, "janela"),
    (CONFORTO + 15, "th_key2", -16, "porta"),
    (T("da") + 1, "th_key4", -15, "quadro"),
    (TELHADO, "hit_telhado", -13, "telhado bate"),
    (TELHADO, "boom_curto", -14, "telhado bate"),
    (TELHADO + 4, "pop_lo", -10, "chaminé"),
    (C5, "iu_shutter", -17, "corte seco para o fundo claro"),
    (T("sabe"), "camera", -13, "sabe!"),
    (PRECISOU, "iu_woosh1", -12, "Precisou? golpe de câmera"),
    (PRECISOU + 1, "impacto_curto", -2, "Precisou? golpe de câmera"),
    (FIM + 4, "iu_deepwoosh", -14, "câmera abre"),
    (LOGO - 1, "th_riser", -26, "subida até o logo"),
    (LOGO, "impacto_curto", 2, "logo Multifarma"),
    (LOGO, "boom_curto", -12, "logo Multifarma"),
    (LOGO, "camera", -12, "logo Multifarma"),
    (LOGO + 6, "th_glass", -23, "brilho do logo"),
    (PILULA, "pop_hi", -5, "número do WhatsApp"),
    (T("delivery"), "camera", -16, "delivery carimba"),
]


def preparar_efeitos():
    pasta = f"{TRAB}/efeitos"
    shutil.rmtree(pasta, ignore_errors=True)
    os.makedirs(pasta)
    for nome in sorted({m[1] for m in MAPA}):
        origem, antes, depois, fade = RECORTES.get(nome, (nome, None, None, None))
        if antes is None:
            if nome in SEM_SUBGRAVE:
                gravar(ler(f"{BIB}/efeitos/{origem}.wav", f"highpass=f={SEM_SUBGRAVE[nome]}"), f"{pasta}/{nome}.wav")
            else:
                shutil.copy(f"{BIB}/efeitos/{origem}.wav", f"{pasta}/{nome}.wav")
            continue
        x = ler(f"{BIB}/efeitos/{origem}.wav")
        pk = int(abs(x).max(1).argmax())
        x = x[max(0, pk - int(antes * SR)):pk + int(depois * SR)]
        e, s = int(0.002 * SR), int(fade * SR)
        x[:e] *= np.linspace(0, 1, e)[:, None]
        x[-s:] *= np.linspace(1, 0, s)[:, None] ** 2
        gravar(x, f"{pasta}/{nome}.wav")
    return pasta


def preparar_trilha():
    """A primeira nota da música (tempo forte) cai no frame de "Calma!"; antes dela, silêncio."""
    x = ler(TRILHA)
    env = np.sqrt(np.convolve((x[:SR // 2] ** 2).mean(1), np.ones(480) / 480, "same"))
    nota = int(np.argmax(env > env.max() * 0.5))
    ini = max(0, nota - int(0.015 * SR))
    x = x[ini:]
    x[:240] *= np.linspace(0, 1, 240)[:, None]
    antes = round(GOLPE / FPS * SR) - (nota - ini)
    # A nota não pode invadir o silêncio que vem antes do golpe.
    x = np.concatenate([np.zeros((antes, 2), np.float32), x])
    # Na última frase a música está cheia e a voz mais baixa: recua 4,5 dB e volta quando a fala acaba.
    a, b = T("facilita") / FPS, T("vida", 1, True) / FPS
    db = np.interp(np.arange(len(x)) / SR, [a - 0.2, a, b + 0.1, b + 0.5], [0, -4.5, -4.5, 0])
    x *= (10 ** (db / 20))[:, None].astype(np.float32)
    gravar(x, f"{TRAB}/trilha.wav")
    print(f"trilha: primeira nota em {nota / SR:.3f} s da música -> {GOLPE / FPS:.3f} s do vídeo")
    return f"{TRAB}/trilha.wav"


os.makedirs(TRAB, exist_ok=True)
os.makedirs(f"{RAIZ}/entrega", exist_ok=True)
csv_mapa = f"{RAIZ}/entrega/mapa-efeitos.csv"
with open(csv_mapa, "w", encoding="utf-8", newline="") as fh:
    w = csv.writer(fh, delimiter=";", lineterminator="\n")
    w.writerow(["tempo", "efeito", "volume", "momento"])
    w.writerows([f"{f / FPS:.3f}", e, f"{v:.1f}", m] for f, e, v, m in sorted(MAPA, key=lambda m: m[0]))
subprocess.run([sys.executable, f"{BIB}/sonorizar.py", VIDEO, csv_mapa, SAIDA, "--trilha", preparar_trilha(),
                "--sob-voz", "-15", "--pausas", "-7", "--final", "2", "--efeitos", preparar_efeitos(), "--stems", STEMS], check=True)
