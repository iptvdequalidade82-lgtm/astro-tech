# Natal BIG+ Popular — Reel 25 s (1080×1920, 60 fps)
- Narração (v4, atual): assets/audio/narracao-completa-v3-lojas.mp3 — locutor diz "Loja Um e Loja Dois" no lugar de "Matriz Centro" (pedido do cliente: promoção coletiva vale nas duas lojas). Papai Noel "Sergio" take 1 + locutor "Diego – Confident Announcer" take A (take B guardado em assets/audio/locutor3-lojas-B.mp3). Tempos do vídeo remapeados por REMAP em src/Main.tsx.
- Narração anterior (v3.1): assets/audio/narracao-completa-v2.mp3. Sem trilha e sem SFX (cliente coloca depois).
- Linguagem da referência (_ref/ref1.mp4): palavra a palavra saindo do desfoque, saída esticando com blur, contador 0→90%, formas (semicírculo/círculo/cartão/pílula) fazendo as transições, produto herói com troca em chicote.
- Logo e escudo recortados do post do cliente (public/brand). Produtos reaproveitados de outros jobs (sem medicamento).
- Aviso: "*Consulte os produtos participantes na loja." na cena do 90% e no final.
- Render: npx remotion render src/index.ts NatalBig out/render-bruto.mp4 --muted --concurrency=3 ; mux com a narração (ver histórico).
