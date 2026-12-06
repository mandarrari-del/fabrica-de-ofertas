# Roteiro de rolagem

O efeito Apple funciona porque **a pessoa controla o filme com o dedo**. Cada rolagem revela uma coisa só. O roteiro decide o que aparece, em que ordem e por quanto tempo.

## A estrutura que vende

| # | Seção | Para que serve | Tipo no config |
|---|---|---|---|
| 1 | Abertura | A promessa grande + o produto aparecendo | `heroi` |
| 2 | A ideia em uma frase | O "porquê" em 15 a 25 palavras | `frase` |
| 3 | Como funciona | 3 passos com o produto parado e o vídeo correndo | `fixa` com `passos` |
| 4 | Provas visuais | Exemplos reais, resultados, telas | `galeria` |
| 5 | Números | Só números verdadeiros | `numeros` |
| 6 | Planos | Preço, o que recebe, garantia, checkout | `planos` |
| 7 | Dúvidas | As objeções que sobraram | `perguntas` |
| 8 | Chamada final | Repete a promessa + botão | `final` |

Pode tirar seções, mas **nunca** comece pelos planos e nunca coloque mais de 3 cenas com vídeo rolando (pesa e cansa).

## Quanto rolar (`altura`, em vh)

- `heroi`: 350 a 450. O vídeo inteiro passa nessa distância.
- `fixa`: 120 a 160 por passo (3 passos ≈ 450).
- `frase`: 200 a 240.
- `galeria`: 250 a 350, conforme o número de cartões.
Muito curto = o vídeo corre rápido demais. Muito longo = a pessoa acha que travou.

## Textos sobre o vídeo (`textos` do herói)

- Cada texto tem `de` e `ate` (fração da cena, 0 a 1). Deixe **0,05 a 0,08 de folga** entre um e outro.
- Até 3 textos por cena. Título de até 8 palavras, apoio de até 25.
- `posicao`: `esquerda` / `direita` (com celular no meio, no computador) ou `centro` / `topo` / `baixo` (vídeo em tela cheia). No celular o motor põe tudo embaixo do vídeo.
- Use `*asteriscos*` em 1 a 3 palavras por título para o destaque da marca.
- O último texto do herói leva os botões.

## Escolher o ajuste do vídeo

- `ajuste: "fone"`: vídeo vertical dentro de um celular. Melhor para apps, Reels, sistemas no celular. `escala: { de: .82, ate: .25 }` faz o celular crescer no começo.
- `ajuste: "tela"`: vídeo horizontal ocupando a tela toda (produto girando, câmera voando). O texto fica branco com sombra.
- `ajuste: "conter"` com `tela`: mostra o vídeo inteiro sem cortar (sobra fundo).

## O que fica bom em vídeo rolando

Funciona: movimento contínuo de câmera, produto girando, tela sendo preenchida, interface montando, antes → depois.
Não funciona: cortes secos, gente falando (a boca anda para trás quando a pessoa volta), legenda dentro do vídeo, vídeo longo (acima de 25 s vira quadro demais).

## Copy

- Frases curtas, voz do cliente, sem jargão.
- Uma ideia por tela.
- Sem número, depoimento ou prova que o usuário não confirmou.
- Nenhuma palavra sozinha na última linha (o CSS já usa `text-wrap: balance`, mas confira nos prints).
