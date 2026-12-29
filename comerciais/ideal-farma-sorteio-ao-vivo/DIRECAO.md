# Ideal Farma, sorteio da moto ao vivo (30/12, 18h): "A festa se monta sozinha"

**Por que existe:** o Felipe pediu uma dinâmica diferente da peça anterior (`../ideal-farma-10-anos`, foto da moto em estúdio azul com texto atrás), "pra não ficar muito igual".

**Ideia:** a rua da loja em 3D, com materiais, céus e árvores fotografados. Tomada única, e cada fala faz cair ou surgir uma peça da festa. O dia vira noite na hora do "18h". A v1 era uma maquete com bonecos; na v2 (28/12) o usuário pediu tudo realista, letra igual à do Instagram e moto preta.

| Fala | O que acontece |
|---|---|
| É nesta quarta-feira! O grande dia chegou! | Um presente gigante despenca na frente da loja |
| A Ideal Farma comemora 10 anos | Letreiro acende e o 10 cai no telhado |
| Quem ganha o presente pode ser você | O presente treme, VOCÊ! salta para a frente |
| Moto elétrica novinha | A caixa abre e a moto salta girando |
| A cada R$ 50, 1 cupom | Sacola da loja solta o cupom |
| Quanto mais comprar, mais chances | Chuva de cupons enche o globo |
| Dia 30 de dezembro, às 18h | O sol se põe, 30 e 18H no telhado, luzes acendem |
| Ao vivo com o locutor Fabiano Churrasco | Palco da live: celular gigante com a segunda câmera, microfone, telão que segue o volume da voz, caixas de som; o nome cai em letras grandes |
| E tem mais: pipoca na frente da loja | O carrinho cai na calçada e estoura |
| Família, amigos, festa | O público levanta as mãos (silhuetas de uma foto) |
| 10 anos cuidando de você | O coração do logo pulsa em cima da marca |
| Sua sorte sobre duas rodas | A moto entra na rua, derrapa e para na assinatura |

**Moto:** fotos reais do modelo dos posts (`../ideal-farma-10-anos/public/moto`), pintadas de preto em `scripts/prep_moto.py` e mostradas por ângulo em `src/mundo/motofoto.ts`. A moto de malha (`criarMoto`) só faz a sombra e o reflexo. Cor preta confirmada pelo usuário em 28/12 (nos posts ela aparece cinza). Para voltar ao cinza, tirar `preta()` do script e rodar de novo.
**Fachada:** refeita em 28/12 porque o usuário achou que era "um quadrado com a logo no meio" e que o toldo listrado parecia lanchonete. Segue a loja real (grade do Instagram): letreiro branco comprido com friso vermelho, pilares de azulejo branco, salão claro com gôndolas. Produtos com rótulos genéricos, sem marca. A torre azul com cruz verde de LED é criação nossa, não existe na loja. Não usar toldo.
**Letra:** Montserrat Black Italic (OFL), o estilo dos posts promocionais da loja.
**Materiais:** Poly Haven (CC0): concrete_pavers_02, asphalt_02, leafy_grass, painted_plaster_wall, oak_wood_planks, clay_roof_tiles_02, fabric_leather_02, japanese_camphor_bark, kloofendal_48d_partly_cloudy_puresky, belfast_sunset_puresky, urban_street_04, modern_evening_street, island_tree_02, shrub_02, street_lamp_01. Público: foto de Kelvin Moquete (Unsplash). Preparo em `scripts/prep_real.py`.
**Imagem:** `pos.ts` faz oclusão, luz volumétrica, brilho emissivo, foco, desfoque de movimento e correção de cor; reflexo planar no chão.
**Churrasco é o NOME do locutor** (Fabiano Churrasco, corrigido em 29/12). Não vai ter churrasco de comida: nada de churrasqueira, carne ou fumaça.
**Montagem da voz (v3):** `scripts/voz.py` junta a narração da v2 com uma tomada do nome (`assets/voz/`) e gera `src/envoltoria.ts`, que move o telão.
**Locução:** ElevenLabs, voz Diego (a mesma da peça anterior). Saiu da conta gratuita: falta licença comercial.
**Técnica:** three.js no Remotion, tudo função pura do tempo. Falas em `src/mundo/falas.ts`, peças em `pecas.ts`, câmera, céu e coreografia em `mundo.ts`.
**Render:** `npx remotion render SorteioAoVivo out/mudo.mp4` (cerca de 1 hora; renderizar em trechos e juntar), depois `python3 scripts/som.py out/mudo.mp4 <pacote-sonorizacao-brandify>`.
