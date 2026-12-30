# Delivery Popular Mais, a Farmácia do Jeremias (Carlópolis-PR), v2
Reel 9:16, 23,4 s. Texto do Felipe, palavra por palavra. Final em `entrega/`. A v1 (3D de brinquedo) foi reprovada e está em `versoes/v1`.

**Conceito: o sofá quase vai à farmácia.** Ela está no sofá; a sala some e o sofá sai pela rua. "Calma!": freia e volta para a sala.
O pedido sai pelo WhatsApp, e a tela do celular se abre na rua por onde vem a moto. Tudo com fotos reais em camadas (2,5D).

## Provisório
- `WHATSAPP = null` em `src/config.ts`: o vídeo não mostra número. Só preencher com um número **confirmado**.
- A marca foi redesenhada a partir do print (`public/img/selo.svg`). Trocar pelo arquivo original quando houver.
- A conversa do WhatsApp é um exemplo ilustrativo. Fotos e licenças: `CREDITOS-FOTOS.md`.

## Refazer
    (cd ../mult-farma && npm ci); ln -s ../mult-farma/node_modules node_modules
    python3 scripts/arte.py                                  # assets -> public/foto
    AMOSTRAS=6 C=4 node scripts/quadros.mjs out/q 0-701      # final, com borrão de movimento; sem AMOSTRAS é o rascunho
    python3 som/preparar.py && bash scripts/fechar.sh        # CAPA=quadro da capa
Máscaras: `scripts/recorte/` (BiRefNet, LaMa e SAM em ONNX, modelos baixados do Hugging Face).
Voz em `assets/locucao/` (Roberta e Will, vidIQ). Os tempos das palavras saíram de alinhamento automático, sem conferência de ouvido.
Trilha: electropop-violao-112bpm, já usada no Drogamais Uraí. Efeitos: só os do pacote do cliente.
