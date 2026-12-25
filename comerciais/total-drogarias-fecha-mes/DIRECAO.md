# Total Drogarias, "É amanhã!" (Fecha Mês, 28/12/2026): direção da peça

Reel 1080x1920, 60 fps, 22,9 s. Pedido: estilo varejão, chamativo. Publicar em 27/12 (o texto diz "é amanhã").

Conceito: a folha do dia 27 é arrancada do calendário e a loja explode em oferta. A arte enviada (assets/cliente/arte-referencia.jpeg) dá as faixas, a loja ao fundo, o vermelho e o ciano; o amarelo é o acento de varejo.

| Cena | Fala | Imagem |
|---|---|---|
| S1 | É amanhã, 28 de dezembro! | calendário real; a folha 27 sai e aparece 28 |
| S2 | Vocês pediram, a gente atendeu! | balão de fala, placa ATENDEU! |
| S3 | As tão esperadas ofertas de Fecha Mês da Total Drogarias! | faixas na loja, estouro FECHA MÊS, marca |
| S4 | É hora de cuidar, de economizar de verdade | produtos; cofrinho com moedas |
| S5 | e terminar o ano pagando menos! | MENOS! sobe e esmaga PAGANDO |
| S6 | Fique de olho no nosso Instagram e não perca nenhuma oferta! | anel do perfil abre e as ofertas tomam a tela |
| S7 | Vem para a Total Drogarias você também! | produtos caem na sacola da Total |
| S8/S9 | Vem! | VEM! gigante; assinatura com data e @totaldrogarias |

Tempos por palavra em src/config.ts. Fotos: mesma origem da peça ../total-drogarias-24h (public/real/CREDITOS.csv de lá) e do ../fecha-ano-uruana (calendário, cofrinho, moeda).
Texto: "a tão esperada ofertas" virou "as tão esperadas ofertas" e "cuidar de economizar" ganhou vírgula ("cuidar, de economizar").

Refazer: npm ci em ../mult-farma; ln -s ../mult-farma/node_modules; npx remotion render src/index.ts FechaMes out/render-bruto.mp4; comprimir para out/final.mov (libx264 crf 16, áudio pcm); python3 scripts/som.py out/final.mov PASTA_DO_PACOTE
