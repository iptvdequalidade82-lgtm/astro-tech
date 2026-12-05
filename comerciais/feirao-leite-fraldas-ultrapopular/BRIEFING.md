# Feirão do Leite e Fraldas — Drogaria Ultra Popular (Uruana-GO)

Comercial vertical 1080×1920, 60 fps, H.264 + AAC. White label: nenhuma menção à Brandify.

## Informações oficiais (não alterar)
- Drogaria Ultra Popular — Uruana, Goiás
- Feirão do Leite e Fraldas — dias 7 e 8 de dezembro de 2026
- (62) 99647-8459
- Sem preços, percentuais, marcas ou condições não confirmadas.

## Locução (texto oficial, integral)
Duas opções gravadas (ElevenLabs eleven_v4), normalizadas a -14 LUFS em `assets/locucao/`:
- **Betina — Comercial e vibrante** (29,4 s) → `locucao-betina.mp3`
- **Viviane — Simpática e natural** (30,7 s) → `locucao-viviane.mp3`

Marcações (segundos) — Betina / Viviane:
| Fala | Betina | Viviane |
|---|---|---|
| "Alô, mamães e papais" | 0,16 | 0,27 |
| "de Uruana!" | 1,56 | 1,80 |
| "Já podem preparar a lista de compras" | 2,64 | 2,88 |
| "sete" / "oito" / "dezembro" | 5,52 / 6,00 / 6,44 | 6,00 / 6,56 / 6,96 |
| "Feirão do Leite e Fraldas!" | 8,08 | 8,64 |
| "Serão dois dias" | 10,20 | 10,84 |
| "ofertas especiais" | 11,36 | 12,00 |
| "preços imperdíveis" | 14,48 | 15,28 |
| "economizar de verdade!" | 16,16 | 16,96 |
| "Já salve essa data" | 18,08 | 19,12 |
| "sete" / "oito" / "dezembro!" | 19,60 / 20,32 / 20,76 | 20,80 / 21,36 / 21,88 |
| "Não fique de fora!" | 21,60 | 22,72 |
| "cuidar de quem você mais ama" | 25,74 | 27,10 |
| "gastando muito menos!" | 27,76 – 29,44 | 29,08 – 30,80 |

## Storyboard (tempos da Betina; vídeo ≈ 33 s com a assinatura final)
| # | Tempo | Fala | Visual |
|---|---|---|---|
| 01 | 0,0–2,6 | Alô, mamães e papais de Uruana! | Papel vermelho estufa e rasga em 3D (abas de papel real, fibras brancas); o bebê irrompe pelo buraco com as mãos para fora do papel. "ALÔ, MAMÃES E PAPAIS!" em tipografia volumétrica amarela/branca, letra a letra no ritmo da fala; selo "DE URUANA!" pula no "Uruana". Estrelas e formas arredondadas orbitam em profundidade. |
| 02 | 2,6–4,8 | Já podem preparar a lista de compras… | Câmera atravessa o buraco do papel. Uma listinha de papel entra em perspectiva 3D, os itens "Fraldas" e "Leite" são riscados com ✓ desenhado à mão; um pacote de fraldas genérico cai ao lado e assenta com mola. Título "PREPARE A LISTINHA!". |
| 03 | 4,8–10,2 | …porque nos dias 7 e 8 de dezembro teremos o grande Feirão do Leite e Fraldas! | A lista sai de quadro; fundo vira palco vermelho com raios amarelos girando lentamente. "07" (no "sete") e "08" (no "oito") batem na tela em 3D com rotação e sombra real; "DE DEZEMBRO" em faixa. No "Feirão", o título FEIRÃO / LEITE E / FRALDAS se monta acima como placa 3D (efeito sonoro de revelação). Bebê espia pela lateral. |
| 04 | 10,2–14,3 | Serão dois dias com ofertas especiais em produtos da linha infantil… | Sequência de produto: pacote de fraldas entra pela lateral, câmera gira; segundo produto surge por trás; um produto passa na frente da câmera e revela o próximo. Selo "2 DIAS" e "OFERTAS ESPECIAIS!". |
| 05 | 14,3–18,0 | …com preços imperdíveis para você economizar de verdade! | Etiquetas promocionais 3D (sem preço nenhum, só "OFERTA") balançam presas por cordão; produtos se organizam em pirâmide promocional. "PRA ECONOMIZAR!" no "economizar". |
| 06 | 18,0–21,6 | Já salve essa data: 7 e 8 de dezembro! | Calendário 3D de mesa (vermelho e amarelo) em close; as folhas viram e revelam **07** e **08** gigantes, ocupando a tela, com "DEZEMBRO" no topo. Fica parado o tempo suficiente para memorizar. |
| 07 | 21,6–28,0 | Não fique de fora! … cuidar de quem você mais ama, gastando muito menos! | Ritmo desacelera, luz mais quente. Bebê (segunda pose) sorrindo, ursinho e produtos entram suaves. "CUIDAR DE QUEM VOCÊ AMA!" no "cuidar". |
| F | 28,0–33,0 | (trilha) | Assinatura limpa: logotipo oficial da Ultra Popular, "FEIRÃO DO LEITE E FRALDAS", "7 E 8 DE DEZEMBRO", "URUANA", telefone grande e legível. |

Feito em código (sem imagem externa): tipografia 3D, papel rasgando (abas), estrelas e formas, listinha, etiquetas, calendário 3D, raios, assinatura.

## Assets do Google Flow (prompts em inglês funcionam melhor)
Todos com **fundo magenta liso (#FF00FF)** para recorte limpo, sem sombra no fundo. Salvar em `public/flow/`.

### A01 — bebe-principal.png (cenas 01, 03)
- Proporção 3:4, resolução máxima. Bebê de cintura para cima, frontal.
```
Professional advertising studio photograph of a happy 8-month-old baby, waist-up, facing the camera, big genuine open-mouth smile, bright clear eyes looking straight into the lens, both arms raised out to the sides at shoulder height with open relaxed hands, natural baby anatomy with five fingers on each hand, wearing a plain bright yellow long-sleeve cotton onesie with no print and no text, short soft light-brown hair. Large soft key light from front-left, gentle fill, subtle rim light separating the hair from the background. Realistic skin texture, sharp focus on the eyes, 85mm lens, everything in focus. Background: perfectly flat, uniform solid magenta #FF00FF, no gradient, no shadow on the background, no floor, no props. The whole baby inside the frame with empty magenta margin around the head and both hands. Photorealistic photograph, not illustration, not 3D render, not cartoon.
```

### A02 — bebe-final.png (cena 07 e assinatura)
- Proporção 16:9. Usar a A01 como imagem de referência (ingrediente) para manter o mesmo bebê.
```
The same baby from the reference image (same face, same hair, same plain yellow onesie), lying on the tummy and propped up on the forearms, head up, laughing joyfully at the camera, full body visible, natural baby anatomy and hands. Soft warm studio lighting from the front, realistic skin texture, sharp eyes. Background: perfectly flat, uniform solid magenta #FF00FF, no gradient, no shadow, no floor, no blanket, no props. Whole baby inside the frame with magenta margin around. Photorealistic advertising photograph, not illustration, not cartoon.
```

### A03 — papel-rasgado.png (cena 01)
- Proporção 9:16, frontal.
```
Flat frontal studio photograph of a sheet of thick glossy bright red paper filling the entire frame, with one large irregular torn hole in the center about 55 percent of the frame width. The torn edges show realistic white paper fibers, and several torn flaps curl outward toward the camera with soft natural shadows on the red paper. Through the hole only a perfectly flat solid magenta #FF00FF color is visible, nothing else. Soft studio light from the top-left, subtle paper texture. No text, no objects, no people.
```

### A04 — fralda-pacote-a.png (cenas 02, 04, 05, 07)
- Proporção 1:1, vista 3/4 frontal, em pé.
```
Product photograph of a generic, unbranded baby diaper package: soft plastic pack, rectangular and slightly puffy, white with soft yellow details and simple abstract cloud and star shapes. Absolutely no text, no letters, no numbers, no logos, no characters and no baby photo on the package. Three-quarter front view, standing upright, whole package visible with margin around it. Soft studio lighting with realistic plastic sheen and subtle wrinkles. Background: perfectly flat solid magenta #FF00FF, no shadow, no floor, no reflection. Photorealistic.
```

### A05 — fralda-pacote-b.png (cenas 04, 05)
- Proporção 1:1. Segunda embalagem para variar a composição.
```
Product photograph of a generic, unbranded baby diaper package: soft plastic pack, rectangular and slightly puffy, white with light sky-blue details and simple abstract heart and dot shapes. Absolutely no text, no letters, no numbers, no logos, no characters and no baby photo on the package. Slight side angle from the right, standing upright, whole package visible with margin. Soft studio lighting, realistic plastic sheen. Background: perfectly flat solid magenta #FF00FF, no shadow, no floor, no reflection. Photorealistic.
```

### A06 — leite-lata.png (cenas 04, 05) — gerar só depois da confirmação do cliente (ver cuidados)
- Proporção 1:1.
```
Product photograph of a generic, unbranded powdered milk can: white metal can with a glossy yellow plastic lid and a simple red wave stripe, absolutely no text, no letters, no logos, no numbers, no baby image and no characters. Three-quarter front view, upright, whole can visible with margin. Soft studio lighting, realistic metal and plastic reflections. Background: perfectly flat solid magenta #FF00FF, no shadow, no floor, no reflection. Photorealistic.
```

### A07 — ursinho.png (cenas 01, 07)
- Proporção 1:1.
```
Studio photograph of a soft plush teddy bear, warm caramel-brown fur, small red bow tie, sitting upright, front view, cute friendly face with embroidered details, whole toy visible with margin. Soft studio lighting with realistic fur texture. No brand tags, no text. Background: perfectly flat solid magenta #FF00FF, no shadow, no floor. Photorealistic.
```

Opcional (se quiser um detalhe a mais): **A08 — chocalho.png**, mesmo padrão, chocalho clássico de plástico amarelo brilhante com corações vermelhos.

Consistência: mesma luz suave vinda da esquerda em todos; nada de texto nas embalagens; gerar 2–4 variações e mandar a melhor de cada.

## Cuidados (pendentes de confirmação do cliente)
1. **Quais "leites" participam.** A NBCAL (Lei 11.265/2006) proíbe promoção comercial de fórmulas infantis para lactentes (0–12 meses), mamadeiras, bicos e chupetas. Leites e compostos lácteos para crianças de primeira infância podem ser anunciados, mas com a frase obrigatória do Ministério da Saúde: *"O Ministério da Saúde informa: o aleitamento materno evita infecções e alergias e é recomendado até os 2 (dois) anos de idade ou mais."* Proposta: sem mamadeira no vídeo, lata genérica só se o cliente confirmar, e a frase do MS na assinatura. Vale o cliente confirmar com o jurídico/regulatório dele.
2. **Outros produtos** (lenços umedecidos etc.) só entram se o cliente confirmar que fazem parte do feirão.
3. **Logotipo:** usando o selo oficial enviado (já tem telefone e "Uruana").

## Trilha e efeitos
Não há efeitos sonoros no projeto. Plano: trilha instrumental alegre de varejo e efeitos (revelação, virada de calendário, entrada de títulos, logotipo) gerados na ElevenLabs (licença comercial do plano pago), mixados com a voz em primeiro plano (trilha com ducking sob a fala).
