# Natal de Ofertas de Perfumes — Ultra Popular Amazonas (Reel 30 s, 1080×1920, 60 fps)

## Estrutura
| Tempo | Cena | Locução |
|---|---|---|
| 0–2,9 s | Presente dourado abre, perfumes sobem, selo NATAL DE OFERTAS, logo | "É Natal de ofertas na Ultra Popular!" |
| 2,9–13,5 s | Esteira de preços: etiqueta amarela fixa, caixas deslizam, caixa registradora a cada troca (89,99 → 150,00) | "Perfumes a partir de... pagando muito menos!" |
| 13,5–16,4 s | Quebra da música + impacto: AGORA SEGURA ESSAS OFERTAS! | "E olha essas oportunidades imperdíveis!" |
| 16,4–26,6 s | Destaques no palco dourado: 235 / 225 / 205 / 185 / 167 com selos do briefing | "Perfumes incríveis..." / "Mas corre, porque é só enquanto durarem os estoques!" |
| 26,6–30 s | Vitrine em forma de árvore de Natal + GARANTA JÁ SEU PRESENTE DE NATAL! + logo | "Neste Natal, vem pra Ultra Popular!" |

## Produtos (23, frente real recortada das fotos do cliente)
- 89,99: Princess Dreaming, Shakira Dance Midnight 50ml, Power of Seduction 50ml
- 99,99: Eudora Lyra, Eudora Volpe, Gabriela Sabatini
- 115,00: The Golden Secret, I Love Mont'Anne Luxe, GL Embaixador Miami 305
- 130,00: Power of Seduction 100ml, The Icon, Dance Midnight Muse
- 140,00: La Victorie, Eudora 75ml, Her Secret Temptation
- 150,00: Azzaro Pour Homme · 167,00: Mercedes-Benz Air
- 185,00: Khadlaj Aura, Shiyaaka Blue · 205,00: Island Dreams, Zayaan Gold · 225,00: Lapidus Cool Night · 235,00: Khadlaj Sara

## Pendências com o cliente (não inventado nada)
- Scandal R$ 285 (IMPERDÍVEL!): sem foto — fora do vídeo.
- Zayaan Gold: briefing diz 205, planilha também lista 185 — usado 205.
- Sem foto: GL Embaixador 100ml, Kit Eudora Intention, Hola New Brand — fora.
- Khadlaj Nuha: tem foto mas não está na planilha — fora.
- Validade da oferta: não informada — não aparece no vídeo.

## Áudio
Locução, trilha natalina e SFX (sinos, caixa registradora, impacto, whoosh, presente) gerados no ElevenLabs com autorização do cliente.
Mix: scripts/mix.py → loudnorm -14 LUFS / TP -1,2.

## Arquivos
- entrega/natal-perfumes-ultrapopular.mp4 — final
- entrega/preview-leve.mp4 — prévia leve para WhatsApp
- Recortes: scripts/quads*.json + scripts/warp.py → public/prod/

## v2 — packshots oficiais + motion novo
- 7 produtos trocados por foto oficial de estúdio (caixa + frasco), recortada e conferida com a caixa do cliente:
  Sara, Island Dreams, Zayaan Gold, Shiyaaka Blue, Her Secret Temptation, Azzaro Pour Homme 50ml, Power of Seduction 100ml.
  Origem: assets/oficial/ (varejista tripletraders.com) → scripts/kit_cut.py → public/kit/.
- Demais produtos seguem com a foto do cliente (não havia packshot acessível que batesse com a embalagem;
  Power 50ml mantém a foto do cliente para não mostrar caixa de 100ml no preço de 89,99).
- Motion: faixa dourada na transição de abertura, glitter caindo, esteira com luz correndo e etiqueta que balança a cada troca,
  destaques com produto subindo e girando no pedestal, raios, selo girando com anel de impacto, etiqueta entrando e balançando pelo furo,
  transições com desfoque de movimento, árvore final com luzinhas piscando.

## v3 — refeito seguindo as referências enviadas (Zuno + Nomad)
- Saiu: fundo degradê/bokeh, cone de luz de cima, etiqueta de preço recortada, faixa dourada.
- Entrou: cor chapada que vira no corte (vermelho / preto / amarelo), só um halo leve atrás do produto;
  tipografia gigante 1–2 palavras por batida com entrada glitch (RGB + desfoque); "NATAL." atrás do produto e
  "DE OFERTAS." na frente; preço como tipografia gigante; herói cai, assenta e tem reflexo no chão;
  um elemento de apoio por vez (anel HUD ou raios discretos); transições de mergulho no produto + flash e chicote com desfoque.
- Quebra "AGORA / SEGURA / ESSAS / OFERTAS!" uma palavra por batida com troca de cor.
- Faixa "CORRE! SÓ ENQUANTO DURAREM OS ESTOQUES!" sincronizada com a fala (22,36 s).
- SFX re-sincronizados em scripts/mix.py. Conferido: 30,0 s, -14,3 LUFS, pico -1,2 dBTP, 0 frame preto.
- Componentes reaproveitáveis em src/lib/pecas.tsx. Backups: versoes/v2b (v2), versoes/v3.

## v3.1 — packshots oficiais para mais 12 produtos
- Novos recortes em public/kit (fonte em assets/oficial): 10 Princess Dreaming, 06 Dance Midnight, 25 Gabriela Sabatini,
  24 The Golden Secret, 11 I Love Mont'Anne Luxe, 16 GL Embaixador Miami 305, 22 The Icon The Perfume (só frasco),
  13 Dance Midnight Muse, 27 Eudora Lyra (só frasco) — Pague Menos / Extrafarma / Drogal (API pública VTEX, scripts/busca_vtex.py);
  15 Lapidus Cool Night, 19 Aura Crisp Flower, 12 Mercedes-Benz Air 100ml — imagens enviadas pelo usuário.
- Atenção: as imagens de 06 (Dance Midnight) e 24 (Golden Secret) mostram a caixa de 80ml/100ml; o cliente vende 50ml.
  O texto do tamanho fica ilegível no vídeo, mas está registrado.
- Continuam com a foto do cliente: 02 Volpe, 08 La Victorie EDP, 18 Eudora EDP 75ml (não achados em loja liberada;
  Drogasil e Beleza na Web bloqueiam acesso automático) e 23 Power 50ml (evita repetir a mesma imagem do 04 em outro preço).
- kit_cut.py aceita n:corte:limiar (limiar menor remove a sombra cinza do chão).
- Fileira apertada (Linha) agora sobrepõe os produtos com o do meio na frente.

## v3.2 — clima natalino
- Gorro de Papai Noel em vetor (Gorro em src/lib/pecas.tsx) sobre a cruz da logo, na abertura e no final, entrando com balanço.
- Neve discreta caindo no vídeo todo (Neve), com profundidade (flocos perto maiores/rápidos, longe desfocados).
- Bolas de Natal douradas e brancas penduradas balançando na abertura e nas laterais do final (Bola).
- Backup antes da mudança: versoes/v3/src_pre_natal.

## v3.3 — recortes refeitos + produtos novos
- Todos os packshots recortados de novo com `scripts/kit_cut2.py` (flood + máscara rembg, buracos internos preenchidos, borda sem halo branco). 10 Princess manteve o recorte antigo (o novo comia a caixa).
- Novos: 02 Volpe, 08 La Victorie, 18 Eudora EDP (foto de fundo escuro, mais nítida), 23 Power só frasco, 28 Scandal, 29 Hola, 30 Kit Intention.
- 89,99 virou vitrine de 2 prateleiras: atrás Hola + Kit Intention (`ESTEIRA_FUNDO`), na frente Princess, Power, Dance.
- 6º destaque: Scandal R$ 285,00 "IMPERDÍVEL!" (primeiro, como no briefing). Destaques com 102 frames cada; `DEST_FIM` = início do final. SFX dos destaques retimados no mix.py.
- Conferência: 30,0 s, -14,4 LUFS, pico -1,2 dB, 0 frame preto.

## v3.4
- Zayaan Gold (20) fora (preço duplicado na planilha: 205/185). 205 só com Island Dreams. Vitrine final: Scandal no lugar do Zayaan.
- Nuha fora (não está na planilha). GL Embaixador = Miami 305 100ml (16), já no 115.
