# Natal da BIG+ Popular — Revisão v3

**Especificação:** 1080×1920 · 60 fps · 25,0 s · H.264 + AAC 48 kHz. Master em −14 LUFS integrado, true peak −1,5 dBTP.

A narração é a do cliente, sem alteração. Ela tem 23,4 s e fixa o tempo de cada cena: nenhuma cena pode durar menos que a fala que acontece nela.

**Fontes:** só Montserrat 800/900, sem a identidade nem as fontes da Brandify. A Fraunces, que era usada no slogan, foi removida.

---

## 1. Alterações por cena (início – fim)

| # | Cena | Tempo | O que mudou |
|---|------|-------|-------------|
| 1 | HO, HO, HO! | 0,00 – 2,55 | Cada "HO" entra com blur direcional horizontal que zera em 0,25 s, sincronizado com a voz (0,19 / 0,71 / 1,27 s). A frase fica 2,4 s em tela. Gorro real cai sobre o primeiro HO. Bolas e estrela no topo em duas camadas. Fita dourada cruza a tela em 2,36 – 2,70 s, cobrindo o silêncio da narração. |
| 2 | O Papai Noel chegou na BIG+ | 2,30 – 4,84 | O arco creme entra sob a fita (2,30 – 2,90) e já traz galho e presentes nas bordas, então o creme não fica vazio. A logo 3D é revelada grande com flare em 3,66 s (no "BIG+"). Em 4,42 – 4,86 o arco sai tomando a tela e a logo desce para a posição fixa na base. |
| 3 | Promoções jamais vistas | 4,78 – 7,44 | O quadro creme vazio de ~6,9 s foi eliminado. A caixa cai já em 4,8 s sobre o pedestal azul e abre em 6,15 s ("vistas"): tampa girando em 3D, laço voando, confete dourado e papel em parallax. Os títulos ficam 2,4 s em tela. A cena fecha com o pedestal azul crescendo até ocupar a tela. |
| 4 | É isso mesmo! Descontos de até 90% | 7,30 – 10,54 | Sem números intermediários legíveis: o contador sobe de 0 a 90 em 0,9 s e trava em ~8,68 s. **"90%" fica parado 1,8 s.** Abaixo: "EM PRODUTOS SELECIONADOS". "É ISSO MESMO!" fica 3,0 s como chamada acima. Bolas penduradas em duas escalas. Rodapé legal entra quando o número trava. Saída: a sacola vem para a câmera e vira o amarelo da cena seguinte. |
| 5 | Anote na sua agenda — 22 e 23 | 10,45 – 14,70 | O calendário real tem leve giro em Y (−8°) e sombra de contato escura com 30 px de blur. Não há mais folhas passando com datas soltas: **"22 E 23" aparece num único quadro em 12,22 s e fica até 14,2 s (2,0 s).** O "E" está em azul-marinho. "SÓ NOS DIAS" entra em 11,8 s. |
| 6 | Vem pra BIG+ — endereço | 14,60 – 18,32 | "VEM PRA BIG+" fica 1,85 s. O endereço está em duas pílulas brancas com texto azul-marinho #14246B: "MATRIZ – CENTRO" e "AV. BRASIL · VILA RICA – MT". As duas ficam juntas 1,5 s. Sacola em foco no centro; presentes e gorro nas bordas com 6 px de blur. A pílula vermelha "VILA RICA – MT" saiu. |
| 7 | A gente espera por você! | 18,06 – 20,22 | O fundo vermelho chapado foi trocado por um arco creme sobre o azul (curva 0.76,0,0.24,1 em 0,5 s). Presente aberto com estrela subindo de dentro. O arco desce em 19,72 – 20,20 e revela o fecho. |
| 8 | Fecho — Natal da BIG+ | 20,10 – 25,00 | Escudo em 20,0 s, slogan em 21,5 s. **Telefone e endereço entram em 21,5 s e ficam 3,5 s.** O endereço está em duas linhas com margem lateral de 60 px. Rodapé legal em fundo azul sólido. Os presentes foram recuados para não serem cortados na base. Partículas, bolas e câmera continuam em movimento até o fim. |

**Logo:** depois da revelação, fica fixa em todas as cenas com 324 px de largura (30% do quadro), centralizada, ocupando y 1386 a 1553. Dá um pulso de escala 1,06 em "BIG+ Popular" (14,8 s) e "BIG+" (20,7 s).

**Safe zones:**
- Os títulos começam em y ≥ 290.
- Nada essencial fica abaixo de y 1580.
- O rodapé fica em y 1566, com 31 px de texto sobre fundo azul sólido.

---

## 2. Parâmetros de motion (para After Effects, Premiere ou Canva)

| Elemento | Curva (cubic-bezier) | Duração | Observação |
|---|---|---|---|
| "HO" — entrada | 0.16, 1, 0.3, 1 | 0,25 s | Blur horizontal de 34 → 0 px, deslocamento X de −110 → 0 px, saída com esticamento em Y |
| Arco creme — entrada | 0.65, 0, 0.35, 1 | 0,6 s | Círculo de 1600 px subindo da base |
| Arco creme — saída | 0.7, 0, 0.84, 0 | 0,4 s | Cresce até 4300 px e vira fundo |
| Tampa da caixa | 0.34, 1.56, 0.64, 1 | 0,7 s | rotateX 0 → 38°, rotateY 0 → −28°, rotate −12 → 16°; blur de movimento 8 → 0 px |
| Papel dourado | — | contínuo | Parallax de 1,2× em relação à caixa e salto de 34 px com a mesma curva da tampa |
| Burst de confete | gravidade | 1,15 s | 44 partículas douradas, brancas e amarelas |
| Contador 0 → 90% | 0.22, 1, 0.36, 1 | 0,9 s | Pulso de escala 1,08 em 0,3 s na trava |
| Transições de cena (pedestal, arco, Espera) | 0.76, 0, 0.24, 1 | 0,5 s | |
| Objetos parados | senoide | contínuo | Rotação em Y de ±7,5° (15° no total), flutuação de 10 px e sombra de contato que encolhe quando o objeto sobe |
| Câmera | 0.45, 0, 0.2, 1 | por cena | Push-in de 4% e rotação de ±0,4–0,6°, com ponto de origem diferente em cada cena |
| Ornamentos de trás | — | — | Escala 0,7, blur de 3,5 px, opacidade 70% |
| Ornamentos da frente | — | — | Sombra: y 12 px, blur 24 px, 35% de preto |
| Peças de borda (pinheiro, presentes) | — | — | Blur de profundidade de 6 px; foco só no objeto central |
| Partículas | — | contínuo | 3 camadas: 46 pequenas com 1,2 px de blur, 26 médias nítidas e 7 grandes com 5 px de blur, em velocidades 0,7 / 1,6 / 3,4 |
| Calendário | — | — | rotateY −8° ± 2,5°; sombra de contato preta a 55%, blur 30 px |
| Logo — revelação | mola (amortecimento 12, rigidez 160) | ~0,5 s | Flare radial, raio horizontal e faixa de luz varrendo a logo; vai para a base com 0.76, 0, 0.24, 1 em 0,44 s |

---

## 3. Depende do cliente — não publicar sem confirmação

1. **Desconto:** "até 90%" e "em produtos selecionados". O percentual vem da narração do cliente. A frase "em produtos selecionados" entrou a pedido do briefing de revisão e precisa ser aprovada.
2. **Datas:** 22 e 23 de dezembro.
3. **Unidades participantes:** o vídeo mostra só a Matriz – Centro, Av. Brasil, Vila Rica – MT. Se houver outras lojas na promoção, falta essa informação.
4. **Telefone e WhatsApp:** (66) 98436-0562.
5. **Rodapé:** "*Consulte os produtos participantes na loja."
6. **Logo 3D:** confirmar que é a versão oficial para uso em vídeo.

---

## 4. Pontos do briefing que eu não segui à risca (e por quê)

- **Efeitos sonoros:** não incluí nenhum. A regra combinada é que os efeitos vêm só dos pacotes reais que você me envia, nunca gerados por IA, e você tinha pedido "só narração". Deixei a lista de pontos de som abaixo, já ajustada aos cortes novos. Se você mandar os arquivos, eu mixo.
- **"VEM PRA" em ~2 s:** o título ficou 1,85 s, mas a cena inteira não pode encurtar, porque a fala do endereço vai de 14,3 a 18,0 s. Ela agora é ocupada pelas pílulas e pela vitrine.
- **Cauda do final −1,5 s e telefone com 3 s:** os dois pedidos não cabem juntos. Se o vídeo terminasse em 23,5 s, o telefone ficaria só 2 s. Mantive 25 s com o telefone em 21,5 s (3,5 s em tela) e tirei a sensação de cauda parada com movimento contínuo.
- **Stagger de 90 ms entre "HO," e "HO!":** cada HO entra no tempo da voz, a cerca de 0,5 s um do outro. Com 90 ms, eles apareceriam antes de serem falados.
- **Logo "na base" e "cabeçalho fixo":** os dois pedidos se contradizem. Segui a especificação mais detalhada: 30% de largura, centralizada na base, dentro da safe zone.

## Pontos de som sugeridos (com os seus pacotes)

| Tempo | Evento visual | Som |
|---|---|---|
| 2,36 s | Fita dourada cruza a tela | Whoosh |
| 2,55 s | Arco creme entra | Reveal suave |
| 3,66 s | Logo revelada com flare | Brilho / chime |
| 6,15 s | Tampa da caixa abre | Pop + cintilar |
| 7,05 s | Pedestal azul toma a tela | Swoosh |
| 8,68 s | Contador trava em 90% | Hit |
| 10,30 s | Sacola vem para a câmera | Whoosh + hit em 10,45 |
| 12,22 s | "22 E 23" aparece | Stamp |
| 17,80 s | Antes da fita da Espera | Riser |
| 18,06 s | Fita + arco creme | Whoosh |
| 19,72 s | Arco desce para o fecho | Impacto em ~19,9 |
| 23,30 s | Fim da narração | Sino de Natal com fade-out de 0,3 s |

---

## v3.1 — ajustes pedidos

- **Logo BIG+ fixa:** desceu 30 px (topo em y 1386). O rodapé acompanhou, para y 1566.
- **Escudo "Promoção Especial de Natal da BIG+":** redesenhado em vetor, porque o recorte do post tinha só ~220 px e ficava borrado e serrilhado.
  - Mesma composição do original: borda dourada em bisel, fundo azul, "NATAL" em relevo e faixa amarela "DA BIG+".
  - Estrela e pinheiros são as fotos reais recortadas.
  - Fica nítido em qualquer tamanho; a estrela tem um brilho suave.
- **Fecho:** slogan, telefone e endereço desceram para não encostar no escudo. Os presentes de borda foram afastados do endereço.
