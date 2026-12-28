# Ideal Farma, sorteio da moto ao vivo (30/12, 18h): "A festa se monta sozinha"

**Por que existe:** o Felipe pediu uma dinâmica diferente da peça anterior (`../ideal-farma-10-anos`, foto da moto em estúdio azul com texto atrás), "pra não ficar muito igual".

**Ideia:** a rua da loja é uma maquete em 3D. Tomada única, e cada fala faz cair ou surgir uma peça da festa. O dia vira noite na hora do "18h". Os dois bonecos do logo saem da marca e vão embora de moto.

| Fala | O que acontece |
|---|---|
| É nesta quarta-feira! O grande dia chegou! | Um presente gigante despenca na frente da loja |
| A Ideal Farma comemora 10 anos | Letreiro acende e o 10 cai no telhado |
| Quem ganha o presente pode ser você | O presente treme, VOCÊ! salta para a frente |
| Moto elétrica novinha | A caixa abre e a moto salta girando |
| A cada R$ 50, 1 cupom | Sacola da loja solta o cupom |
| Quanto mais comprar, mais chances | Chuva de cupons enche o globo |
| Dia 30 de dezembro, às 18h | O sol se põe, 30 e 18H no telhado, luzes acendem |
| Ao vivo com o locutor Fabiano | Celular gigante mostra a live de verdade (segunda câmera na cena) |
| Churrasco e pipoca na frente da loja | Churrasqueira e carrinho caem na calçada |
| Família, amigos, festa | Bonecos chegam pulando e dançam |
| 10 anos cuidando de você | Os dois do logo se abraçam em cima da marca |
| Sua sorte sobre duas rodas | Os dois passam de moto e freiam na assinatura |

**Moto:** modelo 3D traçado sobre a foto de perfil usada na peça anterior (`../ideal-farma-10-anos/public/moto/perfil-dir.png`).
**Locução:** ElevenLabs, voz Diego (a mesma da peça anterior). Saiu da conta gratuita: falta licença comercial.
**Técnica:** three.js no Remotion, tudo função pura do tempo. Falas em `src/mundo/falas.ts`, peças em `pecas.ts`, câmera, céu e coreografia em `mundo.ts`.
**Render:** `npx remotion render SorteioAoVivo out/mudo.mp4` (uns 20 min), depois `python3 scripts/som.py out/mudo.mp4 <pacote-sonorizacao-brandify>`.
