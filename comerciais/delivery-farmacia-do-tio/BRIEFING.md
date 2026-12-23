# Farmácia do Tio: "O caminho da entrega é o sorriso do Tio"

Reel 9:16, 1080×1920, 60 fps, 22,8 s. Cidade de brinquedo em 3D (three.js dentro do Remotion), plano único, câmera contínua.
A estrada da entrega vai da farmácia (canto esquerdo) à casa (canto direito). No fim a câmera sobe e a cidade, vista de cima, é a carinha do "O" do logo: anel = rosto, lagos = olhos, estrada = boca. A carinha encolhe e vira o logo.
Segredo: ninguém pode perceber a carinha antes de ~16,3 s.

## Narrativa
| s | fala | imagem |
|---|---|---|
| 0–2 | Atenção, Wenceslau Braz! | cidade brota em onda; letras 3D gigantes WENCESLAU / BRAZ! fincadas no meio da cidade |
| 2–4,4 | Está precisando de produtos de farmácia? | câmera mergulha até a farmácia; produtos (xampu, sabonete, fralda, escova de dente, protetor solar, hidratante; sem remédio, sem marca real) saltam da porta e pousam na sacola |
| 4,4–8 | Calma! Você não precisa nem sair do sofá! | câmera corre pela estrada até a casa aberta; personagem de brinquedo relaxado no sofá |
| 8–11 | É só chamar a Farmácia do Tio pelo WhatsApp! | ergue o celular; balão verde sai voando de volta pela estrada, câmera atrás; bate no letreiro no "Tio" (9,6); ícone do WhatsApp em destaque no "WhatsApp" (10,2) |
| 11–15 | Faça seu pedido e receba no conforto da sua casa. | sacola pula no baú; motinha arranca, faz a estrada, freia; campainha com a carinha; porta abre; sacola entregue |
| 15–17,3 | Agora você já sabe! Precisou? | comemoração curta; câmera sobe; prédios se recolhem no chão; revelação do sorriso, que pisca |
| 17,3–19 | Chama a Farmácia do Tio! | 2D: rosto encolhe e vira o "O"; FARMÁCIA, DO, TIO entram em cada palavra |
| 19,2–22,8 | Nosso delivery facilita a sua vida! | assinatura |

## Marca (assets/marca: logo-original.jpg 390×340, instagram-tio-1/2.png)
Amarelo #FDF203, azul #0B4C9D, branco; verde só no WhatsApp. Chamam a loja de "A amarelinha". Letra grossa: Poppins 800/900 (já em src/fonts.css e public/fonts). Nas artes usam motoboy com baú amarelo, equipe de camisa polo amarela com gola azul, tarjas azuis e amarelas, texto inclinado com contorno.

## Contratos (não mude sem avisar no relatório)
- `src/tempos.ts` (M, PALAVRAS), `src/config.ts`, `src/mundo/rota.ts`, `ancoras.ts`, `tipos.ts`, `mundo.ts` são da direção. Leia todos antes de começar.
- Módulo 3D = `criarX(): Modulo`, com `atualizar(t)` PURO em t (sem acumular estado, sem Math.random/Date; use ruído por índice). Render é paralelo e fora de ordem.
- Easing só por `seg()` de `lib/tempo.ts` e `lib/motion.ts`. Um único tipo de rebote no filme: `popOver`. Nada parado: sempre uma deriva.
- Materiais por `mat(cor)` e paleta `TINTA`. Massinha fosca, cantos arredondados (RoundedBoxGeometry, bevel). Sem textura de foto, sem transparência pesada, sem luz nova (custa render). Geometria repetida: reaproveite ou use InstancedMesh.
- Tela: texto 2D vive em y 230–640. A ação 3D principal vive em y 700–1480. Nada essencial acima de 220 nem abaixo de 1500.
- Textos na tela: só palavras da narração (exceto @farmaciadotio2, a cidade, o WhatsApp de CONTATO e o nome no letreiro). Não invente preço, prazo nem promessa. `CONTATO.whatsapp` pode virar null: a assinatura tem que ficar boa com e sem número.
- Handover 3D→2D em M.troca2D (17,35): de 17,2 em diante a câmera está perfeitamente de cima, centro do rosto (0,0,0) na tela em (540, 860) e 13,87 px por unidade no chão (raio externo rx 31 u = 430 px). Câmera: fov 35, altura 219,5, olhando reto para baixo, deslocada em z +7,21, up = -Z.
- O traçado do logo mora só em `src/marca/logo.ts`.

## Como testar
`SCALE=0.5 node scripts/stills.mjs out/<seu-nome> 1.5 3.2 7` (segundos; ~5 s de execução) e olhe os PNGs. Tipos: `node_modules/.bin/tsc --noEmit -p .`
São 4 núcleos divididos entre 4 pessoas: nada de render do vídeo inteiro, nada de instalar pacotes, nada de git. Só edite os arquivos que são seus. Arquivo dos outros pode estar no meio de uma edição: se o bundle quebrar por causa deles, espere uns segundos e tente de novo.
