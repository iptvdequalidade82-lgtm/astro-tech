# Delivery Ultra Popular Salinas

Reel 9:16 (1080x1920, 30 fps, 22,9 s). Conceito: **a chave fica no gancho**. Ela sai para ir à farmácia, o celular entra e a rebate de volta; a logo redonda da loja vira o chaveiro que fica ao lado dela. Dois mundos: a casa (vermelha, porta amarela) e a loja (amarela), ligados pela medalha que tapa a tela e pelas metades amarelas que se abrem.

- **Número do WhatsApp:** `WHATSAPP` em `src/config.ts`. `null` mostra a plaquinha provisória. Não publicar sem o número: a narração diz "no WhatsApp que aparece na tela".
- Render: `npm run render` (uns 11 min) e depois `python3 scripts/som.py out/imagem.mp4 entrega/ARQUIVO.mp4`. O número só aparece a partir de 19,5 s: dá para renderizar só `--frames=580-686` e emendar.
- Quadros soltos: `node scripts/stills.mjs out/x 0.8 5.3` (segundos).
- Voz: vidIQ em modo diálogo, Diego (rpNe0HOx7heUulPiOEaG) e Keren (33B4UnXyTNbgLmdEDh5P). Termos do vidIQ (seção 14) permitem uso comercial.
- `scripts/tempos.py` mede as palavras; quatro frases têm tempos ajustados à mão. Voz nova exige refazer essa tabela.
- Logo: reconstruída do print do cliente por `scripts/logo.py`.
- Trilha: uk-garage-piano-128bpm (pacote Brandify), com dois compassos repetidos para a nota final cair no fim. Efeitos só do pacote.
- Produtos e moto: recortes já usados em `../institucional-ultrapopular` e `../delivery-multifarma-quatigua`, sem licença registrada; confirmar se a loja vende essas marcas.
