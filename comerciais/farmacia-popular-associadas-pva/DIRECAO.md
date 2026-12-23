# Etiqueta zero: direção da peça

**Ideia:** a etiqueta de preço do remédio gira, gira e para em R$ 0,00. Essa mesma etiqueta costura o vídeo inteiro.
**Gancho (0 a 3 s):** caixa de remédio enorme com a etiqueta pendurada, dígitos rolando; em "de graça" zera com impacto.
**Momento herói:** a etiqueta parada em R$ 0,00.
**Emoção:** surpresa boa, depois confiança. **Personalidade:** lúdica contida.
**Não vai ser:** cartões brancos com ícone, calendário, celular ou relógio (já usados nos vídeos de delivery e plantão da rede), emoji, partículas soltas, brilhinhos.

1080 x 1920, 30 fps. Área segura: nada essencial acima de y=220 nem abaixo de y=1500; laterais 70 px.
Títulos em Archivo itálico (a fonte Museo da marca não está disponível). Um herói por quadro. Texto na tela reforça a fala, não a transcreve inteira.
Tempo só por `W('palavra', n)` e `CORTE`. Toda cena recebe `f` absoluto, `a`, `b`. Ela aparece 8 frames antes de `a` (transição própria por cima da cena anterior) e fica 6 frames depois de `b` por baixo da próxima.

| Cena | Fundo | O que acontece |
|---|---|---|
| S1 | laranja | "VOCÊ SABIA?" + caixa 3D em close; a etiqueta cai pendurada, dígitos rolam, em "graça" param em 0,00 (tranco, pêndulo); "DE GRAÇA" enorme; em "Primavera do Leste" entra o nome da cidade |
| S2 | verde | logo oficial se monta em "Farmácias Associadas"; depois "FARMÁCIA POPULAR" enorme e "do Governo Federal" (só texto, sem logo do programa nem brasão), com mascote apresentando |
| S3 | papel | câmera corre numa prateleira 3D: medidor de pressão, glicosímetro, bombinha, cada um no centro na sua palavra e ganhando a etiqueta R$ 0,00; em "muito mais" a câmera abre e mostra a prateleira cheia de etiquetas; "TOTALMENTE GRATUITOS" |
| S4 | verde | balcão: em "receita", "documento", "CPF" cada item 3D pousa no balcão, um de cada vez como herói, e os três ficam em leque com a atendente (ela-prancheta) |
| S5 | laranja | em "saúde", coração 3D; em "economize todos os meses", varal com 12 etiquetas, JAN a DEZ, viram em onda para R$ 0,00 |
| S6 | papel | fachada 3D da loja, porta abre, câmera avança; "PASSE HOJE MESMO" / "PRIMAVERA DO LESTE"; em "consulte", o texto troca para "CONSULTE A DISPONIBILIDADE" |
| S7 | verde | assinatura: logo branco com símbolo laranja, cidade, slogan oficial em vetor, os dois mascotes, uma etiqueta R$ 0,00 pendurada balançando |

Marca (Guia de Uso): no verde institucional, lettering branco e símbolo laranja; em outros fundos, versão principal (claro) ou tudo branco (laranja). Nunca redesenhar o logo.

Objetos em `public/obj/*.png` (fundo transparente, renders do Blender, script em `scripts/objetos.py`): `caixa`, `medidor`, `glicosimetro`, `bombinha`, `receita`, `documento`, `cpf`, `coracao`, `prateleira`, `loja` (vão da porta aberto), `porta-esq`, `porta-dir`.
Luz única: principal em cima à esquerda, preenchimento à direita, contorno frio atrás à direita. Sombras para baixo e à direita, na tinta do fundo.

## Referências da loja (assets/instagram, vistas em 23/12/2026)
- Turquesa #01AAA9 e laranja #FC7903 (medidos no logo original). Títulos em caixa alta inclinada sobre faixas laranja levemente giradas.
- Fachada real: testeira turquesa alta, letreiro branco, símbolo laranja, vidro embaixo, bandeira vertical na lateral.
- A loja já publica "Aqui tem Farmácia Popular" numa placa vermelha arredondada: na S2 o nome do programa vai numa placa vermelha (C.popular) com letra branca, SEM reproduzir a marca oficial do governo nem a bandeira.
- O logo do vídeo é o do perfil da loja, sem "Arena Pantanal". O Felipe confirmou em 23/12/2026, depois de ver a v1 com o nome. Slogan oficial em vetor no plural ("Aqui você tem amigos."); a fala diz "amigo", como no texto do Felipe.
