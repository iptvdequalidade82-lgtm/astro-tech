# Compre Certo Santa Mônica: novo site de delivery (12 de janeiro)
Reel 9:16, 1080x1920, 30 fps, 30,8 s. Texto do Felipe na íntegra.

**Ideia:** o mascote, gigante, aparece no bairro. As legendas são pintadas no asfalto, a data cai na rua como letreiro, um pano azul voa e mostra o celular, ele espia pela janela enquanto a sacola chega, a folhinha chega ao dia 12 e o mesmo pano fecha o vídeo.

- `src/config.ts`: cortes. `src/Main.tsx`: cenas. `src/pecas.tsx`: mascote (com piscada), tinta no asfalto, poeira, logo.
- Imagens 3D: `scripts/blender/*.py` (bpy 5.3) geram `public/img/{let,pano,cal}`, `celular.png` e `sacola.png`.
- Voz: vidIQ, diálogo Diego e Roberta (`assets/locucao/voz.mp3`), acelerada 1,06; `scripts/voz.py` iguala o volume das duas.
- Som: `python3 som/preparar.py` (trilha electropop-violao-112bpm inteira, sem emenda e mapa de efeitos, tudo do pacote do cliente).
- Render: `npm ci`, `AMOSTRAS=3 C=3 node scripts/quadros.mjs out/q 0-923` (aceita só um trecho) e `scripts/fechar.sh`.
- O site não aparece na tela porque não recebemos imagem dele; o celular mostra só a marca e as frases. Sem telefone: há dois números diferentes no material da loja.
