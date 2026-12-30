# Delivery Popular Mais, a Farmácia do Jeremias (Carlópolis-PR)
Reel 9:16, 23,4 s. Texto do Felipe, palavra por palavra. Final em `entrega/`.

**Conceito: o sofá quase vai à farmácia.** Ela pergunta se você precisa ir até a farmácia, e o próprio sofá sai correndo pela
cidade. "Calma!": freia, e o caminho todo volta de ré até a sala. O pedido sai pelo WhatsApp, e quem faz aquela mesma rua (e a mesma
lombada) é a motinha, até a sacola cair no colo. Goiaba na almofada: Carlópolis é a capital da goiaba. Entregador de óculos, como o rosto da marca.

## O que é provisório ou inventado
- `WHATSAPP = null` em `src/config.ts`: a barra diz só "Chama no WhatsApp!". Preencher com um número **confirmado** mostra o número.
- A marca foi redesenhada a partir do print enviado (`scripts/logo.py`). Com o arquivo original, trocar `public/img/logo.png` e `selo.png`.
- A fachada é ilustrativa; a loja real não foi vista.

## Refazer
    (cd ../mult-farma && npm ci); ln -s ../mult-farma/node_modules node_modules
    C=4 node scripts/quadros.mjs out/q 0-701      # aceita só um trecho, ex.: 330-370
    ffmpeg -framerate 30 -i out/q/%04d.jpg -c:v libx264 -crf 15 -pix_fmt yuv420p out/bruto.mp4   # ver scripts/fechar.sh
    python3 som/preparar.py && bash scripts/fechar.sh
Voz em `assets/locucao/` (diálogo Roberta e Will, vidIQ); `scripts/voz.py` corta as pausas e gera os tempos de cada palavra.
Os tempos das palavras saíram por alinhamento automático e medição, sem conferência de ouvido.
Trilha: electropop-violao-112bpm, já usada no Drogamais Uraí. Efeitos: só os do pacote do cliente.
