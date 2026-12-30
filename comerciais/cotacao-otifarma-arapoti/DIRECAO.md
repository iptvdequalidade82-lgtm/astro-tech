# Otifarma Arapoti: "De farmácia em farmácia"

Reel 9:16, 1080×1920, 60 fps, 22,7 s. Uma tomada só, em 3D (three.js dentro do Remotion).

**Ideia:** o vai e vem do texto vira fliperama. A receita amassa, vira bolinha e quica de farmácia em farmácia, cada batida mais um "R$?". Até cair na Otifarma, que é a própria logo redonda como pino da máquina. O "número que aparece na tela" é o visor luminoso da máquina.

| Fala | Imagem |
|---|---|
| Achou caro o valor da sua receita? | A etiqueta R$ bate na folha, a receita amassa e cai entre as palhetas |
| Antes de sair de farmácia em farmácia | A bolinha bate em quatro farmácias genéricas no ritmo da fala |
| faça uma cotação na Otifarma de Arapoti | A palheta lança a bolinha, que pousa na logo; as luzes acendem |
| É só mandar sua lista ou uma foto da receita pelo WhatsApp | A receita desamassa, a lista e a foto entram na conversa |
| Nossa equipe confere os itens | A mensagem vira bola verde e bate item por item, cada um ganha um ✓ |
| e informa quanto fica a compra | O placar gira e fecha em ✓ (nenhum preço inventado) |
| Gostou do valor? Você confirma o pedido | A bola aperta o botão de confirmar e vira a sacola |
| e combina a entrega em casa | A sacola vai quicando até a porta |
| Chame a Otifarma pelo número que aparece na tela! | O painel da máquina: logo, WhatsApp no visor, Instagram |

**Voz:** Will pergunta, Roberta responde (vozes brasileiras, geradas no vidIQ em uma tomada). `public/audio/voz.mp3`.
**Trilha:** moombahton-marimba-105bpm. **Efeitos:** só do pacote do usuário.
**Logo:** redesenhada em vetor a partir do print (`scripts/logo.py`). O nome estava inteiro no print; a base do círculo estava coberta e foi completada.

## Pôr o WhatsApp da loja
1. `src/config.ts`: `WHATSAPP = '(43) 9....-....'`.
2. `node scripts/render.mjs 18.5-22.7` (refaz só o final se `out/q` ainda existir; sem ele, rode sem argumento, uns 10 min).
3. `python3 scripts/som.py out/mudo.mp4 <pacote-sonorizacao-brandify> cotacao-otifarma-arapoti`

Preparar: `npm ci` em `../mult-farma` (o node_modules daqui aponta para lá). Quadros avulsos: `SCALE=0.4 node scripts/stills.mjs out/teste 1 6 20`.
