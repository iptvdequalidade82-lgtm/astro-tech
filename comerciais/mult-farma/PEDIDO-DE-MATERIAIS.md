# Pedido de materiais — v3 do comercial Mult Farma

## A. Você envia (arquivos reais — não gerar no Flow)

| Material | Formato | Cena |
|---|---|---|
| Logo oficial completo + símbolo isolado | SVG ou PNG transparente ≥ 2000 px | 1, 2 (avatar), 6 |
| Fotos dos produtos (Xô Baby, Clear Men, Kit Elseve, Sinustrat, Artrimed, G-Tech) | PNG transparente ≥ 1500 px | 3 |
| Trilha + efeitos sonoros | MP3/WAV | todas |

## B. Gerar no Flow

Regras para todos os prompts:
- Fundo **magenta sólido #FF00FF** (eu removo com precisão; não uso verde porque a marca é verde).
- Sem texto, sem logo, sem marca-d'água.
- Gere 4 variações e mande as 2 melhores de cada.

### B1. Celular — frente (cenas 2 e 5)
Uso: vira a face frontal do celular 3D; a tela é substituída pela conversa animada.
Proporção 9:16 · 2160×3840 · vista frontal ortográfica, sem inclinação.
```
Ultra-realistic product render of a modern premium smartphone, perfectly straight front orthographic view, no perspective, no tilt, centered, filling 80% of the frame height. Thin black bezels, polished titanium frame in light silver with soft green reflections, dynamic island pill cutout at the top. The entire screen area is a perfectly flat solid pure green #00FF00 with no reflections, no glare, no icons. Studio lighting: large soft key light from upper left, subtle rim highlight on the metal edge, crisp chamfer highlights. Solid flat magenta #FF00FF background, no shadow on background, no text, no logo, 8k, photorealistic.
```

### B2. Celular — traseira (cenas 2 e 5, quando ele gira)
Mesmo enquadramento e escala da B1.
```
Ultra-realistic product render of the back of a modern premium smartphone, perfectly straight rear orthographic view, no perspective, no tilt, centered, same size and proportions as a 9:16 phone filling 80% of the frame height. Deep emerald green frosted matte glass back (#0B5A30), polished light titanium frame, square camera module in the top-left corner with three large lenses arranged in a triangle plus a small flash, lenses with realistic dark blue coating reflections. Soft studio key light from upper left, subtle gradient highlight across the glass. No logo, no text. Solid flat magenta #FF00FF background, no shadow on background, 8k, photorealistic.
```

### B3. Objetos da nova abertura (cena 1) — 6 imagens separadas
Uso: novo começo. Em vez de só texto em fundo branco, "Precisou?" aparece com objetos do dia a dia de farmácia flutuando em profundidade em volta da palavra. Uma cápsula vermelha e branca (as cores da marca) gira até o centro, abre e solta o verde que vira a explosão do logo.
Proporção 1:1 · 2048×2048 · objeto isolado, ângulo 3/4.
Mesmo bloco de luz em todos (copie igual):
`Soft studio lighting from upper left, gentle rim light, realistic soft contact-free render, hyper-detailed, photorealistic, 8k. Solid flat magenta #FF00FF background, no shadow, no text, no logo, no brand.`

1. Cápsula aberta:
```
A single glossy pharmaceutical capsule, one half bright red (#E30613) and the other half pure white, floating, 3/4 angle, slightly opened in the middle with the two halves separated by a small gap, centered. Soft studio lighting from upper left, gentle rim light, hyper-detailed, photorealistic, 8k. Solid flat magenta #FF00FF background, no shadow, no text, no logo, no brand.
```
2. Cápsula fechada:
```
A single glossy pharmaceutical capsule, one half bright red (#E30613) and the other half pure white, closed, floating, 3/4 angle tilted 30 degrees, centered. Soft studio lighting from upper left, gentle rim light, hyper-detailed, photorealistic, 8k. Solid flat magenta #FF00FF background, no shadow, no text, no logo, no brand.
```
3. Termômetro:
```
A modern white digital thermometer with a small blank grey LCD display and a silver metal tip, floating diagonally, 3/4 angle, centered, no markings. Soft studio lighting from upper left, gentle rim light, hyper-detailed, photorealistic, 8k. Solid flat magenta #FF00FF background, no shadow, no text, no logo, no brand.
```
4. Mamadeira:
```
A clear transparent baby bottle with a soft white silicone nipple and a white cap ring, floating, 3/4 angle, slightly tilted, realistic glass-like reflections and refraction, empty, no markings. Soft studio lighting from upper left, gentle rim light, hyper-detailed, photorealistic, 8k. Solid flat magenta #FF00FF background, no shadow, no text, no logo, no brand.
```
5. Cartela de comprimidos:
```
A silver aluminum blister pack with 10 round white tablets, floating, 3/4 angle, tilted, foil with realistic subtle wrinkles and metallic reflections, completely blank with no printing. Soft studio lighting from upper left, gentle rim light, hyper-detailed, photorealistic, 8k. Solid flat magenta #FF00FF background, no shadow, no text, no logo, no brand.
```
6. Frasco com válvula:
```
A minimalist white cosmetic lotion bottle with a white pump dispenser, matte finish, floating, 3/4 angle, completely blank label area, no printing. Soft studio lighting from upper left, gentle rim light, hyper-detailed, photorealistic, 8k. Solid flat magenta #FF00FF background, no shadow, no text, no logo, no brand.
```

### B4. Fundo de estúdio para os produtos (cena 3)
Proporção 9:16 · 2160×3840.
```
Minimal premium product photography studio set, seamless deep emerald green backdrop with a smooth gradient from #12A452 in the center to #005A2A at the edges, a low round glossy white podium in the lower third, soft overhead softbox creating a circular highlight on the podium, subtle reflection on the podium surface, light atmospheric haze, empty scene, no objects, no text, no logo, photorealistic, 8k. Camera at podium height, 50mm lens, podium centered at 70% of the frame height.
```

### B5. Fundo do final (cenas 5 e 6)
Proporção 9:16 · 2160×3840.
```
Abstract premium background, deep emerald green (#00843D to #003D1C), soft volumetric light rays coming from the top center, very subtle floating dust particles and soft bokeh, elegant glossy green glass curved ribbon shapes blurred in the far background, cinematic, dark vignette at the edges, center area clean and empty for a logo, no text, no logo, photorealistic, 8k.
```

### B6. Opcional — mão segurando o celular (cena 2, "Na palma da sua mão")
Proporção 9:16 · 2160×3840.
```
Stylized premium 3D render of a human right hand seen from the front, palm facing the viewer, fingers gently curved as if holding a smartphone by its lower half, the smartphone itself not present (empty grip), smooth matte skin in a warm medium-brown tone, subtle subsurface scattering, soft studio key light from upper left, gentle rim light, no jewelry, clean minimal advertising style, wrist entering from the bottom edge, hand occupying 55% of the frame width in the lower half. Solid flat magenta #FF00FF background, no shadow, no text, no logo, 8k.
```

> Não gere embalagens de marcas no Flow (Xô, Clear etc.): o rótulo sai deformado. Essas entram pelas suas fotos.
