# Cotação Maxi Farma São Marcos (39 s, 1080x1920)
Mesmo formato da SaudFarma Prime v2, com as cores e a logo da loja. Pedido do Felipe em 31/12/2026.

1. `sh scripts/prepara.sh`: Blender (bpy), modelos CC0 e telas do WhatsApp.
2. `sh scripts/voz.sh && python scripts/troca_nome.py`: narração com o nome Maxi Farma.
3. `sh scripts/render.sh`: quadros em out/r (pula os prontos; umas 3 h em 4 núcleos). `sh scripts/converte.sh` leva para public/r.
4. `npm run render` gera out/mudo.mp4; `python3 scripts/som.py out/mudo.mp4 PACOTE` mixa trilha e efeitos em entrega/.

- Textos, tempos e WhatsApp: `src/config.ts`. O nome escrito fica em `LOJA` e `LOJA2`.
- Logo redesenhada a partir de um print do Instagram (`scripts/logo.py`). Trocar se vier o arquivo original.
- O texto do Felipe dizia "Super Popular São Marcos"; a placa, a logo e a bio dizem Maxi Farma, que é o nome usado.
