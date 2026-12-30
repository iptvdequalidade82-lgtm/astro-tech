# SaudFarma Prime (Farmácia do Rodrigo, Ibaiti): "O total da receita"

Pedido do Felipe em 29/12/2026. Reel 9:16, 24,9 s, narração com o texto dele sem mudança.

**Ideia:** os quatro remédios da receita caem um a um em cima de uma carteira e vão esmagando ela. Entre as caixas aparecem sinais de mais. A palavra TOTAL cai por cima. O sinal de mais sobe, recebe a fita dourada e vira a cruz do logo.

| Fala | Tela |
|---|---|
| Quando a receita tem três ou quatro medicamentos | caixas 1 a 4 caem na carteira |
| é o total da compra que faz diferença no bolso | TOTAL cai na pilha, a carteira espreme e solta cédulas |
| Aqui na SaudFarma Prime, a Farmácia do Rodrigo em Ibaiti | o mais vira a cruz e o logo se monta |
| você pode consultar esse valor sem sair de casa | celular com "TOTAL DA COMPRA R$ ?"; um telhado encaixa nele |
| Mande sua lista pelo WhatsApp | a lista entra na conversa |
| A equipe verifica, passa os preços e combina a entrega | visto, etiqueta R$ e sacola na porta |
| Está com a receita em mãos? Mande uma foto e peça sua cotação! | a receita na mira da câmera, foto, assinatura |

**Cuidados:** caixas genéricas, sem marca nem nome de remédio; nenhum preço inventado; receita sem nome de paciente ou médico.

**WhatsApp:** `WHATSAPP` em `src/config.ts`. Está `null` (a assinatura mostra o Instagram) porque o número não veio no pedido.

**Voz:** Roberta (corpo) e Diego (chamada final), ElevenLabs via vidIQ. `scripts/voz.sh` abre os respiros; os tempos das palavras ficam em `src/config.ts`.

**Logo:** redesenhado em vetor a partir do print (`scripts/logo.py`, `src/logo3d.ts`).

**Texturas:** Poly Haven, CC0. **Fonte:** Figtree, OFL.

**Render:** `npm ci` em ../mult-farma, `ln -s ../mult-farma/node_modules node_modules`, `npm run render` (uns 5 min), depois `python3 scripts/som.py out/mudo.mp4 PASTA/pacote-sonorizacao-brandify v1`.
