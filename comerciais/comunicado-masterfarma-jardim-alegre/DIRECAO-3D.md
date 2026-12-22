# Direção 3D, luz e sombreamento: Masterfarma Jardim Alegre

Uma luz só para a peça inteira: os objetos 3D (render PNG), os cartões, os selos e o texto obedecem ao mesmo padrão.
O que deixa a peça com cara de IA é cada elemento ter uma sombra de uma direção diferente, com preto chapado e sem contato com nada.
O código de referência está em `src/luz.tsx`: `elev`, `bisel`, `material`, `GLOSS`, `Contato`, `Brilho` e `FiltroTinta`.

## 1. Padrão de luz (vale para 2D e 3D)

| Luz | Posição | Intensidade / cor | Função |
|---|---|---|---|
| **Key** | cima-esquerda, azimute **−35°**, elevação **50°** | 100 %, branco neutro (5600 K) | forma, especular principal, sombra |
| **Fill** | direita, na altura do objeto | 30–35 % da key, levemente quente | abrir a sombra sem achatar |
| **Rim** | atrás-direita, elevação 20° | 60 %, **frio** (#AACDFF, 7500 K) | separar a borda direita do fundo |

- **Toda sombra cai para baixo-direita**, na razão **x = 0,36 · y**: o deslocamento horizontal é cerca de 1/3 do vertical.
- A sombra **nunca é preto puro em fundo colorido**. Ela usa a cor do fundo escurecida (`TINTA`):
  - papel: `92,40,34` (marrom quente)
  - vermelho: `62,0,12` (vinho)
  - escuro: `0,0,0`
- A face de toda superfície recebe o gradiente de material a **155°**: mais clara em cima-esquerda e mais escura embaixo-direita (`material(base, +0.12, −0.14)`).

## 2. Pilha de sombra por elevação (CSS exato, `T` = tinta do fundo)

São várias camadas com offset e blur crescentes e alfa decrescente (técnica Ahlin/Comeau). No vermelho, multiplique o alfa por ~1,5; no escuro, por ~2,4.

**Baixa (e1): etiqueta, botão**
```css
box-shadow: 0.4px 1px 1px rgba(T,.22), 0.7px 2px 2px rgba(T,.18), 1.4px 4px 5px rgba(T,.14), 2.8px 8px 12px rgba(T,.10);
```
**Média (e2): pílula, Tag, caixa de destaque**
```css
box-shadow: 0.4px 1px 1px rgba(T,.20), 1px 3px 3px rgba(T,.17), 2px 6px 7px rgba(T,.14), 4px 12px 16px rgba(T,.12), 8px 22px 32px rgba(T,.10);
```
**Alta (e3): cartão do número, card do logo, placas IMPORTANTE/EXCLUSIVAMENTE**
```css
box-shadow: 0.4px 1px 1px rgba(T,.18), 1px 3px 3px rgba(T,.15), 2.2px 6px 8px rgba(T,.13), 4.5px 13px 18px rgba(T,.12), 9px 26px 38px rgba(T,.11), 18px 50px 76px rgba(T,.10);
```

**Bisel / fio de luz interno**, somado à pilha (`bisel(hi, lo, rim)`):
```css
inset 0 2px 0 rgba(255,255,255,hi),        /* fio de luz em cima (key) */
inset 1.5px 0 0 rgba(255,255,255,hi*.45),  /* meia luz na borda esquerda */
inset -1.5px 0 0 rgba(170,205,255,rim),    /* rim frio na borda direita */
inset 0 -3px 0 rgba(0,0,0,lo)              /* bisel escuro embaixo */
```
Valores usados:
- branco: hi 1, lo .07
- amarelo: hi .75, lo .14
- vermelho: hi .45, lo .18
- cinza/escuro: hi .16–.22, lo .3

**Placa com espessura** (selos amarelo e vermelho):
- Uma cópia da placa fica atrás, deslocada `translate(4px, 11px)` e preenchida com a cor 30–48 % mais escura. Ela é a lateral visível embaixo-direita.
- A pilha e3 vai nessa lateral, não na face.

**Gloss**: o meio de cima tem `linear-gradient(178deg, rgba(255,255,255,.26) 0%, rgba(255,255,255,.06) 42%, transparent 52%)`, com opacidade de .35 a .8 conforme o material. Superfícies foscas, como o papel, não levam gloss.

## 3. Sombra de contato (oclusão)

- Todo objeto que "pousa" leva uma elipse escura colada na base: `Contato`.
  - Largura: 90–95 % do objeto. Altura: 40–60 px.
  - Deslocamento: +20 a +40 px para a direita.
  - Gradiente: radial `rgba(T,.32) → rgba(T,.14) → 0`, com `blur(6px)`.
- O contato é **sempre mais escuro e mais curto** que a sombra projetada. É ele que tira o objeto do "adesivo flutuando".

## 4. Regras para os objetos 3D (agente dos renders PNG)

1. **Mesma luz da tabela 1.** Use key de área grande (softbox), não luz pontual. A especular principal fica cerca de 30 % dentro da borda, em cima-esquerda.
2. **Material: "soft-gloss" de produto, não vidro nem cromo.**
   - Roughness 0,25–0,35 nos plásticos (ícone WhatsApp, pin, balões).
   - Clearcoat leve (0,3) só no ícone herói.
   - Proibido: metal cromado, neon, holográfico e glitter. Tudo isso lê como "IA / 2018" e não como farmácia.
3. **Especular**:
   - Uma faixa principal suave, alongada no sentido da curvatura, a no máximo 85 % de branco (nunca estourada em 100 %).
   - Um rim fino e frio na borda direita (das costas).
   - Nada de segunda especular colorida.
4. **Oclusão (AO)** ligada, com raio curto: dobra do balão, base do pin, encaixe do fone no ícone.
5. **Sombra de contato no render** quando o objeto está "no chão", com plano shadow-catcher e fundo transparente.
   - O resto da sombra projetada fica com o CSS (pilha e3, tinta do fundo), para casar com os cards.
6. **Câmera**: lente de 50–85 mm equivalente, sem grande angular. Objeto girado 10–20° em Y para mostrar volume, nunca de frente chapado.
7. **Cores**:
   - Verde WhatsApp #25D366 na face lit e #128C4B na sombra.
   - Vermelho da marca #D73743, com #A51F2C na sombra.
   - O branco do glifo fica levemente perolado (#F7F7F5), não 100 %.
8. **Exportação**: PNG com alfa, 2× o tamanho de uso e sem sombra projetada "assada" (só o contato/AO). Assim o CSS mantém a direção única.

## 5. Fundo em profundidade (`Fundo` + `Frente`, `src/marca.tsx`)

São 5 planos. Cada um anda numa velocidade e tem um desfoque diferente, e é isso que cria a paralaxe:

| Plano | Conteúdo | Desfoque | Movimento | Escala do push da câmera |
|---|---|---|---|---|
| 0 base | gradiente + **poça de luz da key** (elipse em 20 %/12 %, "respirando") + falloff escuro embaixo-direita | n/a | poça oscila ±3 % | 0 |
| 1 longe | padrão de cruzes da marca, 6 % de opacidade | 0,6 px | 0,35 / 0,2 px por frame | 40 % do push |
| 2 meio | 2 cruzes grandes fora de foco | 14 px e 22 px | 0,12–0,25 px por frame | 70 % do push |
| 3 atmosfera | **feixe volumétrico** diagonal saindo da key (−35°), `screen`, só no vermelho (16 %) e no escuro (8 %) | 28 px | oscila ±30 px | 0 |
| (conteúdo) | textos, cards, objetos | 0 | push 1→1,05 | 100 % |
| 4 frente | cruz enorme no canto inferior direito, em cima do conteúdo | **40 px** | **0,7 / 0,35 px por frame** (o mais rápido) | 180 % do push |

Regra: quanto mais perto da câmera, mais desfoque e mais velocidade. O plano da frente nunca passa por cima de texto: fica só nos cantos, com opacidade ≤ 12 %.

## 6. Texto (`Gig`, `Tag`, `Linha`)

- **Sombra direcional em 3 camadas**, com valores relativos ao corpo `fs` da fonte:
  - degrau duro de contato: `0.012fs 0.032fs 0`
  - camada suave média: `0.03fs 0.08fs 0.1fs`
  - camada ambiente larga: `0.07fs 0.19fs 0.34fs`
  - A cor é a tinta do fundo. A sombra fica numa camada própria, porque a face do texto usa `background-clip: text`.
- **Face com luz**: gradiente vertical sutil, com o topo +14 % mais claro e a base −7 % (branco) ou −12 % (cores). É sutil de propósito: não é WordArt.
- **Tag**:
  - A caixa recebe `material()` + e2 + bisel.
  - Texto claro leva um degrau escuro de 1×2 px. Texto escuro sobre amarelo leva um fio branco de 1,5 px (efeito letterpress).

## 7. Varredura de luz (`Brilho`)

- É uma faixa especular a 110° que atravessa a superfície **uma vez**, em 30–36 frames (0,5–0,6 s), com `mix-blend-mode: screen`.
- Só em momentos-chave:
  - placa IMPORTANTE pousando;
  - EXCLUSIVAMENTE pousando;
  - cartão do número completo (antes do "Salvar contato");
  - pílulas finais;
  - logo (já existia).
- Nunca em loop, e nunca duas varreduras ao mesmo tempo.

## 8. Carimbo "INDISPONÍVEL" (`FiltroTinta`)

- A tinta é um filtro SVG com três camadas:
  - borda comida: `feTurbulence` 0,035 + `feDisplacementMap` 5;
  - falhas finas de tinta: ruído 0,75 virando alfa;
  - densidade irregular: ruído 0,012.
- O texto é vermelho-vivo e a moldura é vermelho da marca, para o "I" não sumir na borda.
- Moldura dupla (10 px + fio interno de 3 px), como carimbo de borracha real.

## 9. O que NÃO usar (feio ou "cara de IA" em farmácia)

- Glassmorphism pesado sobre os números: atrapalha a leitura do telefone, que é o herói.
- Cromado, neon, glitch permanente, lens flare, bokeh colorido.
- Sombra preta grande igual em tudo, ou sombra para cima/esquerda.
- Gradiente arco-íris em texto e brilho em loop.

## Fontes

1. **Tobias Ahlin, "Smoother & sharper shadows with layered box-shadows"**: <https://tobiasahlin.com/blog/layered-smooth-box-shadows/>
   Daqui veio a técnica de empilhar várias sombras com offset/blur crescentes e alfa decrescente, base das pilhas e1/e2/e3.
2. **Josh W. Comeau, "Designing Beautiful Shadows in CSS"** (atualizado em 2026): <https://www.joshwcomeau.com/css/designing-shadows>
   Também o gerador <https://www.joshwcomeau.com/shadow-palette>. Daqui vieram três regras: uma fonte de luz única em cima-esquerda com a mesma razão de offset em todas as elevações, a sombra na cor do fundo e não em preto, e a escala de elevação baixa/média/alta.
3. **Apple Newsroom, Liquid Glass (WWDC 2025)**: <https://www.apple.com/newsroom/2025/06/apple-introduces-a-delightful-and-elegant-new-software-design/>
   Mais o resumo do Icon Composer em <https://yaacoub.github.io/articles/swift-tip/apple-s-new-design-language-wwdc25>. Daqui vieram a especular que reage ao movimento (a nossa varredura de luz), o controle de intensidade da especular, a regra de não abusar de brilho sobre texto e o limite de poucos grupos de camadas.
4. **Renderforest, "Design Trends 2026"** e **Linearity, "Motion design trends"**: <https://www.renderforest.com/blog/design-trends-in-2026> · <https://www.linearity.io/blog/motion-design-trends.md>
   Daqui veio que o 3D de 2026 é "soft 3D/clay": formas arredondadas, sombra suave e acabamento tátil, sem o metálico pesado (que já lê como datado). Também que o vertical é o formato padrão e que o texto carrega a mensagem (vídeo assistido sem som). Há uma ressalva: as matérias são compilações qualitativas e uma delas cita peças simples superando 3D polido no Instagram. Por isso a regra aqui é 3D a serviço da leitura do número, não 3D como enfeite.
