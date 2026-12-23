# Total Drogarias 24 horas: direção da peça

Reel 1080x1920, 60 fps, 27,8 s. Cliente: Total Drogarias, Sena Madureira (AC). Pedido do Felipe: "aquele formato sirene",
que é o vídeo `../plantao-associadas/entrega/plantao-associadas.mp4` (abertura escura com luz de giroflex, fitas de aviso,
título que bate como carimbo, objetos de farmácia em volume, cortes rápidos por palavra).

## Conceito: a luz que não apaga
O giroflex da Total é vermelho e ciano (as duas cores do logo). Ele acende no escuro, chama a cidade, e continua aceso
até o fim, porque a loja não fecha. A luz aparece em todas as cenas, forte na abertura e no VEM, discreta no resto.

## Cenas (frame absoluto; tempos por palavra em src/config.ts, W('palavra'))
| Cena | Frames | Fala | Imagem |
|---|---|---|---|
| S1 Abertura | 0-175 | ATENÇÃO, SENA MADUREIRA! | escuro; aos ~18 f a sirene acende; fitas entram; título gigante bate palavra a palavra |
| S2 Produtos | 175-416 | Precisou de medicamentos, produtos de perfumaria ou itens de farmácia? | um herói por palavra: remédio, perfumaria e itens de farmácia, em foto real |
| S3 Marca | 416-536 | Vem para a Total Drogarias! | o logo oficial, grande, acende com a luz |
| S4 24 horas | 536-820 | Aqui você conta com atendimento 24 horas, sempre pronto para atender você! | "24" gigante com relógio dando a volta; céu vai do dia à noite e a luz da loja segue acesa |
| S5 Entrega | 820-1011 | E se preferir, entregamos no conforto da sua casa. | entrega chegando na casa; apoio "ENTREGA GRÁTIS / DAS 7H ÀS 22H" |
| S6 Preço | 1011-1218 | MELHOR PREÇO DA CIDADE! Quem comparou, economizou! | etiqueta de preço sem número; amarelo só aqui |
| S7 Convite | 1218-1427 | Não perca tempo, venha para a Total Drogarias você também! | corrida até a loja, sirene volta a crescer |
| S8 Vem | 1427-1472 | VEM! | "VEM!" ocupa a tela, sirene no máximo |
| S9 Fim | 1472-1668 | (sem voz) | logo, ABERTA 24 HORAS, ENTREGA GRÁTIS DAS 7H ÀS 22H, (68) 99911-4046, @totaldrogarias |

## Regras
- Texto na tela só o do roteiro e os dados enviados. Nada inventado: sem preço, porcentagem, marca de produto, endereço. O telefone leva ícone de telefone, não de WhatsApp (não confirmado).
- Texto importante entre y=230 e y=1490 e x=70 a x=1010 (a interface do Reels cobre o resto). Nada cortado, nada encostado, nada sobreposto sem intenção.
- Letra: Montserrat (Txt do kit), itálica Black nos gritos. Nunca abaixo de 34 px. Contraste alto sempre.
- Cores só de C (config). Amarelo só em S6. Fundo vermelho em degradê com volume, como a arte da marca, alternando com cena clara e cena escura para o olho descansar.
- Objetos (v2, pedido do usuário em 23/12/2026: "senti falta de itens reais"): o herói de cada cena é FOTO REAL. Recortes em public/real, usados pelo componente Foto (kit/real.tsx) para todos terem o mesmo acabamento. O gráfico (fundos, luz, etiqueta, fitas, letras) continua desenhado; nunca pôr objeto desenhado ao lado de objeto real no mesmo plano, e nunca recorte solto sem sombra ou chão. Mistura malfeita de foto e desenho já foi reprovada.
- Fotos: licença comercial (Unsplash grátis, nunca "premium") ou a biblioteca de recortes já usada nos outros vídeos do repositório. Nada gerado por IA. Sem rosto reconhecível, sem marca de concorrente, sem caixa de remédio de marca (exigiria aviso legal da Anvisa). Anotar cada foto em public/real/CREDITOS.csv (arquivo;origem;autor;link).
- Sirene é luz, no máximo um ícone pequeno.
- Movimento: palavra entra no frame da fala (até 4 f antes). Nunca linear solto. Um herói por vez. Nenhum quadro morto. Entradas 11-20 f, saídas mais curtas.
- Ligação entre cenas: a cena que ENTRA faz a transição nos primeiros ~14 frames (a que sai continua sendo dona do quadro até o corte). O começo da cena já deve ter algo vivo na tela: nada de quadro vazio depois do corte.
- Luz: usar o kit/sirene.tsx; não aumentar a frequência dos clarões (máximo 3 por segundo).
- Desempenho: sem conic-gradient com máscara, sem feTurbulence, sem filter: blur grande animado em camada de tela cheia. Preferir PNG pronto e transform/opacity.
- Efeitos sonoros só do pacote do usuário. Nada gerado por IA.

## Como conferir
`COMP=Total24h SCALE=0.5 node scripts/stills.mjs out/<sua-pasta> 20 60 100` e abrir os PNG. Monte uma folha com ffmpeg/PIL para ver várias de uma vez.
