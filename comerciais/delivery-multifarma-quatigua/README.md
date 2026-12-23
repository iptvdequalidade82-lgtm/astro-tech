# Delivery Multifarma Quatiguá

Reel 9:16 (1080x1920, 30 fps, 20,8 s). Conceito: o sofá não sai do quadro, e tudo vem até ele.

- `npm run render` gera `out/imagem.mp4`; `python scripts/som.py entrada.mp4 saida.mp4` põe música e efeitos.
- Trocar a voz: gravar em `assets/locucao/`, exportar para `public/audio/narracao.wav`, rodar `scripts/tempos.py` e renderizar. As cenas se ajustam às palavras.
- **A voz atual é rascunho**: saiu do plano grátis da ElevenLabs, sem uso comercial. Regravar em conta paga antes de publicar.
- `WHATSAPP` em `src/config.ts`: `null` tira o número do vídeo.
- `scripts/arte.py` refaz os recortes a partir de `assets/`.

Fotos (licença Unsplash): Vitaly Gariev, OAjLIjuuwX0, 0j2sFmCGhY4, 5IDx9CG_mqM, zD80D_--jJ0, 3eutJ-zj2Ns, tB76yZqD9TA; sofá BO14dozU-EU. Fonte Figtree (OFL). Efeitos e trilha: pacote de sonorização da Brandify.
