# Ideal Farma 10 anos — peça 2 "Sorteio 30/12"

Arquivo: `ideal-farma-sorteio-30-12.mp4` (1080×1920, 60 fps, H.264 + AAC, ~35 s).
Composição Remotion: `IdealFarma10-Sorteio` (código em `src/sorteio/`).

## Roteiro (legenda do post, narrado na íntegra)
"Tá chegando a hora! No dia 30 de dezembro, a Ideal Farma comemora 10 anos de história, e quem pode ganhar o presente é você! Já imaginou começar 2027 de moto elétrica novinha? É muito fácil participar: a cada R$ 50,00 em compras, você ganha 1 cupom para concorrer a essa superpremiação! Anote na agenda: 30/12! Venha fazer suas compras na Ideal Farma, participe e prepare-se para celebrar esse momento especial com a gente! 10 anos de história, muitos motivos para comemorar e um presentão esperando por você!"

## Narração
ElevenLabs, voz **Diego – Confident Announcer** (eleven_v4), take A, 33,2 s.
A voz Mateus da peça 1 ficou indisponível (conta principal sem créditos até jan/2027; a segunda conta é gratuita e não acessa a voz). Troca autorizada pelo usuário.

## v2 (refeita após feedback "cara de IA")
Linguagem das referências de motion (Zuno / Nomad):
- **A moto é o herói o tempo todo** (somente os recortes de foto da moto, os mesmos do post publicado). Muda de ângulo a cada batida com chicote e motion blur, sombra de contato, reflexo no piso e faixa de luz percorrendo a carroceria.
- **Números gigantes atrás da moto** (camadas): 30/12 → 30 → **10** (o 3 rola para 1), 2026 → **2027** (o 7 rola em vermelho), R$50 → **1**, 30/12 da agenda, 10 final.
- **Uma ideia por batida**, palavra em cima e embaixo, entrada com separação RGB + motion blur, saída em chicote.
- **Viradas de cor no corte**: azul-marinho → branco (É muito fácil participar / R$ 50 / 1 cupom) → azul (superpremiação) → vermelho (PARTICIPE., palavra atrás da moto) → azul.
- Removido tudo que era improvisado ou gerado: laço/fita, nota fiscal, cupom, calendário, plaquetas, confete, "10" 3D, fundo de farmácia e vídeos 3D da moto.

## v3 (feedback "motion muito comum, poucos elementos")
Um elemento de apoio por batida, sempre ligado à frase (só luz, linha e tipografia):
- "Tá chegando a hora": anel de relógio com 60 marcas acendendo em varredura + flare anamórfico.
- 30 → 10: onda de choque e reflexos na moto; a câmera **atravessa o "0" do 10** para a cena seguinte.
- "O presente é você!": leque de raios girando; "É VOCÊ!" bate com soco de câmera e onda.
- "Moto elétrica novinha": linhas de velocidade na saída/volta da moto, rastro da moto, câmera inclinada, faíscas elétricas.
- "É muito fácil": transição em faixas azul/vermelho, grade de prancheta e cantoneiras de visor; R$ 0 → R$ 50 em contador.
- "Superpremiação": transição em íris, raios e fogos de luz.
- "Anote na agenda: 30/12": círculo de caneta desenhado em volta da data.
- "Venha fazer suas compras": letreiro IDEAL FARMA em contorno correndo atrás da moto; selo circular girando em volta da logo.
- "Participe": transição em fatias, fitas diagonais com texto correndo atrás da moto.
- "Celebrar / com a gente / comemorar": feixes de palco e fogos de luz; selo "10 anos de história" em volta do 10.
- Textos com 4 entradas diferentes (letra a letra, impacto com tremor, barra que varre, RGB) e eco em contorno.

v1 guardada em `versoes/sorteio-v1/`, v2 em `versoes/sorteio-v2/`.

## Conferir com o cliente
- Rodapé final: "30/12 · A cada R$ 50,00 em compras, 1 cupom para concorrer" (texto do roteiro). Se houver texto legal obrigatório (nº de autorização, "imagem meramente ilustrativa"), enviar para incluir.
- Se houver foto real da loja/fachada, dá para incluir no trecho "Venha fazer suas compras".
- Efeitos sonoros: não incluídos (somente narração), como combinado.

## v4 — revisão com equipe de 10 agentes (20/12)
- **Logo**: novo cartão branco oficial (`public/brand/logo-ideal-farma-cartao.png`, recorte da logo enviada), entrada por revelação e saída com desfoque. Aparece em 3 momentos: na abertura (3,1–4,7 s), no "Ideal Farma" (com varredura de luz) e na cartela final.
- **Cartela final**: logo + 30/12 grande + regra "A cada R$ 50,00 em compras, você ganha 1 cupom para concorrer." centralizada; a moto sai de cena por trás da marca.
- **Tipografia**: grade de área segura (nada cortado pela interface do Reels), entrada "stretch-slam" (letra estica e assenta), kickers maiores, travas de "R$ 50 → 1 cupom".
- **Cena**: câmera 2.5D com planos de profundidade, sombras de contato por roda, luz de recorte, viradas de cor sempre por faixas; fogos só em "celebrar", raios só em "é você".
- **Reprovado pelo CEO da equipe** (não entrou): máscara de texto como transição, match-cut FLIP, mergulho no farol, motion blur de câmera, light wrap.
- Roteiro, narração (Diego) e duração (35 s) sem mudança. Conferido: −14,4 LUFS, pico −1,5 dBFS, sem frame preto.
