# Total Drogarias, Fecha Mês (v2): "A corrida do carrinho"

**Por que existe:** a v1 (cartelas 2D com corte a cada fala) foi recusada: "ta tudo muito comum". A v2 joga fora o formato de cartelas.

**Ideia:** as duas cápsulas do logo pilotam um carrinho de compras e atravessam um varejão em 3D. Uma tomada só, sem corte. Cada fala é um objeto físico no caminho.

| Fala | O que acontece |
|---|---|
| É amanhã, 28 de dezembro | As letras caem sobre uma pilha de caixas, o carrinho faz strike, a folha 27 do calendário vira e mostra o 28 |
| Vocês pediram, a gente atendeu, as tão esperadas ofertas | Corredor com gôndolas de produtos reais, placas descem do teto, produtos pulam para o carrinho |
| de Fecha Mês da Total Drogarias | FECHA e MÊS despencam sobre um portal, o letreiro oficial acende, bonecos de posto, cavalo de pau |
| É hora de cuidar | Portal sustentado por duas cápsulas gigantes |
| de economizar de verdade | Pilhas de moeda e chuva de moedas |
| e terminar o ano pagando menos | MENOS! cai do céu, amassa as caixas e joga PAGANDO para cima; o carrinho atravessa as letras |
| Fique de olho no nosso Instagram | Celular gigante com olhos; a tela abre e o carrinho mergulha |
| e não perca nenhuma oferta | Produtos em órbita, estouro de oferta |
| Vem para a Total Drogarias você também, vem! | Fachada da loja; VEM! salta da porta em cima de quem assiste |
| Assinatura | A faixa vira e mostra FECHA MÊS, DE 28 A 31/12 (as ofertas valem os quatro dias). As cápsulas saltam do carrinho e pousam na posição exata do logo |

**Técnica:** three.js puro dentro do Remotion. Tudo é função pura do tempo. Caminho do carrinho e da câmera em `src/mundo/rota.ts`; falas em `src/mundo/estacoes.ts`; peças em `src/mundo/pecas.ts`; cores por trecho em `src/mundo/mundo.ts`.

**Render:** `npx remotion render FechaMesV2 out/mudo.mp4`, depois `python3 scripts/som.py out/mudo.mp4 <pacote-sonorizacao-brandify>`.
