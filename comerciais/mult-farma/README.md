# Mult Farma Jacarezinho — "Na palma da sua mão"

Comercial vertical (9:16, 1080×1920, 60 fps, 24 s) produzido em **Remotion + Three.js**.
O projeto é a fonte editável: tempos, textos, cores, assets, narração e efeitos sonoros ficam todos em `src/config.ts`.

## Estrutura

```
src/
  config.ts              ← tempos de cena, cores, assets, narração, trilha, mapa de SFX
  Commercial.tsx         ← linha do tempo mestre (cenas sobrepostas = transições por continuidade)
  scenes/
    S1Hook.tsx           0–3,4 s   "Precisou?" → explosão verde → logo → o verde vira a tela do celular
    S2Phone.tsx          2,9–7,5 s celular 3D + conversa de WhatsApp animada
    S3Products.tsx       7,2–12,3 s categorias: palavra gigante em 2 camadas + produtos girando em 3D
    S4Delivery.tsx       12–17,3 s cidade, moto e rota em Three.js — plano contínuo 3/4 → mapa → pino
    S5Confirm.tsx        17–20,3 s pino vira fundo → celular volta girando → tipografia 3D em camadas → dolly
    S6Logo.tsx           20–24 s   fitas de luz 3D (Three.js) convergem → logo → CTA em balão → @
  components/PhoneMockup.tsx  mockup de celular 3D (titânio, espessura iluminada, traseira, botões)
  components/BlankPack.tsx    embalagens neutras usadas enquanto as fotos não chegam
  components/AudioLayer.tsx   trilha com ducking, narração, SFX por cue
  components/SafeZones.tsx    guias do Reels (composição "MultFarma-Guias")
public/
  brand/      logo e símbolo (TEMPORÁRIOS — recortados das capturas)
  products/   fotos de produto (PNG transparente) — apontadas em PRODUCT_IMAGES
  audio/      coloque aqui trilha, SFX e narração
```

## Comandos

```bash
npm install
npx remotion studio src/index.ts                     # editar/visualizar com timeline
npx remotion render src/index.ts MultFarma out/multfarma.mp4
npx remotion render src/index.ts MultFarma-Guias out/guias.mp4   # com áreas seguras marcadas
node scripts/stills.mjs out/stills 120 600 1300       # frames de revisão
```

`remotion.config.ts` aponta para o Chromium do ambiente e usa `swiftshader` (WebGL por software).
Em outra máquina, remova `setBrowserExecutable` e `setChromiumOpenGlRenderer` se o Chrome local tiver GPU.

## Trocar assets (sem reconstruir nada)

1. Logo oficial: salve PNG transparente (≥ 2000 px de largura) ou SVG em `public/brand/` e altere `ASSETS.logo` / `ASSETS.symbol` em `config.ts`.
2. Produtos: coloque os PNGs transparentes em `public/products/` e preencha `PRODUCT_IMAGES` em `config.ts`
   (ex.: `infantilHero: 'products/xo-baby.png'`). Enquanto o slot for `null`, aparece uma embalagem neutra.
   Se a proporção da foto for diferente, ajuste `w`/`h` do item em `S3Products.tsx`.

## Narração (estrutura pronta)

As falas e seus inícios estão em `NARRATION` (`config.ts`). Opções:
- um arquivo único → `NARRATION_FILE = 'audio/narracao.mp3'`;
- um take por fala → preencha `file` em cada linha.

A trilha abaixa automaticamente para `MUSIC_DUCK` durante as falas.

Roteiro (≈ 55 palavras, ritmo conversacional):

| tempo | fala |
|---|---|
| 0,25 s | Precisou de alguma coisa da farmácia? |
| 3,4 s | Chama a Mult Farma no WhatsApp. |
| 7,6 s | Do cuidado com o bebê à beleza e à saúde do dia a dia… |
| 12,6 s | …a gente leva até você. |
| 17,4 s | Seu cuidado, onde você estiver. |
| 20,6 s | Mult Farma. Com você em todos os momentos. |

## Som

`SFX_CUES` lista 26 eventos sincronizados (frame do pico + o que acontece na tela).
Para ativar, copie os arquivos para `public/audio/` e preencha `SFX_FILES` e `MUSIC_FILE`.
Nenhum som é gerado artificialmente: slot vazio = silêncio.
