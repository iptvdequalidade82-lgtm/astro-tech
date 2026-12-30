# SaudFarma Prime (Farmácia do Rodrigo, Ibaiti): cotação pelo WhatsApp, v2

1080x1920, 30 fps, 747 quadros (24,9 s). Refeita do zero depois que a v1 (3D de brinquedo) foi reprovada.

**Ideia:** o que pesa no bolso é o total da compra. A receita vira quatro remédios, os quatro saem da carteira como uma nota só, com o total em aberto, e a resposta chega pelo WhatsApp.

## Como é feito
- `blender/`: cenas em Blender/Cycles (via pip `bpy`). `base.py` é o kit de estúdio (frascos, cartela, celular, carteira, logo em ouro), `cenas.py` tem os planos, `texturas.py` gera receita, nota e rótulos.
- `src/`: Remotion. `Tela` é a tela do celular (textura das cenas); `Final` junta cenas, letreiros e voz.
- `scripts/som.py`: mapa dos efeitos, todos do pacote enviado pelo usuário. Trilha cinematica-motivacional-120bpm.

## Refazer
1. `python3 scripts/baixa_ph.py` (móveis e luz, Poly Haven, CC0)
2. `sh scripts/prepara.sh` (texturas e telas)
3. `sh scripts/render.sh` (só processador: umas 4 horas; pula quadros prontos)
4. `sh scripts/converte.sh` (quadros em `public/r`, 1080x1920)
5. `npx remotion render src/index.tsx Final out/mudo.mp4`
6. `python scripts/som.py out/mudo.mp4 <pasta do pacote de som> v2`

## Dados
- WhatsApp (43) 99126-4703: bio do @farmaciadorodrigo e drogamaisibaiti.com.br (site antigo da mesma loja). Não foi testado com mensagem.
- A conversa é ilustrativa e não mostra preço. Os remédios são genéricos, sem marca.
- Logo redesenhado em vetor a partir do print recebido.
