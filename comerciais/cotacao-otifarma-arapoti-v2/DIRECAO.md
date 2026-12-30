# Cotação Otifarma Arapoti, v2 (realista)
A v1 (fliperama 3D, em ../cotacao-otifarma-arapoti) foi reprovada: parecia brinquedo.

**Conceito:** a receita de papel fica na mão e o mundo muda atrás dela. A câmera chicoteia de farmácia em farmácia, a etiqueta "R$ ???" balança e só cai quando se fala em cotação. No fim, a mesma mão segura um papel com a logo e o WhatsApp.

- Fotos reais tratadas (`assets/fotos/CREDITOS.csv`), sem marca de concorrente, sem nome de remédio, sem valor inventado.
- **Trocar o número:** `WHATSAPP` em `src/config.ts`; depois `node scripts/render.mjs 18.3-22.3`.
- Tempos: `P` (palavras) e `V` (viradas) em `src/config.ts`; o som lê os mesmos valores.
- Fotos: `scripts/recortes.py` e `scripts/arte.py`. Prévias: `scripts/stills.mjs`.
- Render: `node scripts/render.mjs [ini-fim]` (quadros em out/q, vídeo mudo em out/mudo.mp4).
- Som: `python3 scripts/som.py out/mudo.mp4 PASTA_DO_PACOTE nome` (efeitos do pacote do usuário; trilha moombahton-marimba-105bpm).
- Voz: Will e Roberta (vidIQ).
