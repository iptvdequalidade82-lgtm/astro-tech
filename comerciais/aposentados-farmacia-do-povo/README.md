# Semana dos Aposentados, Farmácia do Povo (Chapada Gaúcha, MG)
Reel 9:16, 30 fps. Texto do Felipe de 31/12/2026, palavra por palavra na narração.

**Ideia:** a folhinha de parede da farmácia, que todo aposentado conhece. Cada frase é uma folha; as folhas são arrancadas no ritmo da fala, os meses passam com o mesmo "dia de remédio" e uma mão de verdade circula a primeira semana.

## Refazer
    npm i
    python3 scripts/logo.py                      # logo em vetor -> public/img
    python3 scripts/recortes.py birefnet.onnx    # recortes das fotos (só se trocar foto)
    node scripts/folhas.mjs                      # folhas e adesivos -> public/tex
    python3 scripts/voz.py <narração> <modelo faster-whisper>   # mede as palavras -> src/tempo.js
    node scripts/mapa.mjs                        # efeitos saem dos eventos da animação
    node scripts/quadros.mjs out/q 0-N           # N = T.fim*30; RETOMA=1 pula os prontos
    bash scripts/fechar.sh out/q entrega/<nome>.mp4

## Dados
- Cores, WhatsApp e Instagram: `src/config.js` (prints do Instagram da loja).
- O mês da campanha não foi confirmado: o vídeo só diz "1ª semana do mês". As folhas dos meses são de agosto a dezembro de 2026, já passados.
- Logo redesenhada a partir dos prints em `assets/marca`; trocar se vier o arquivo original.
- Voz: vidIQ, modo diálogo, Keren e Will (5 créditos), `assets/voz/narracao-vidiq.mp3`.
- Efeitos: só do pacote do cliente. Trilha: afrohouse-kalimba-120bpm.

## Fotos (licença Unsplash, uso comercial permitido). São modelos, não clientes da farmácia.
| Arquivo | Autor | Foto |
|---|---|---|
| casal | Hector Reyes | unsplash.com/photos/deRqTSOWY0Y |
| casal2 | Junior REIS | unsplash.com/photos/YGXrPe7WvkA |
| mao | Walls.io | unsplash.com/photos/iOnN7Et1FhA |
| organizador | Miles Burke | unsplash.com/photos/Q-OXFcOXNPo |
| prateleira | Árpád Czapp | unsplash.com/photos/tvP6pCnq9iI |

Tratamento: rótulos do organizador passados para português, marca do pincel apagada, manga prolongada. Parede: Poly Haven (CC0). Fontes: Caprasimo, Caveat, Figtree, Libre Franklin e Montserrat (OFL).
