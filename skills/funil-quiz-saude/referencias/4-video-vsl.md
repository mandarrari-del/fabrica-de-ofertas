# Vídeo da VSL (roteiro → voz ElevenLabs → vídeo HyperFrames)

Entrada: o roteiro aprovado da Fase 4 (`copy/vsl-roteiro.md`).
Saída: `vsl.mp4` (alta), `vsl-web.mp4` (< 25 MB) e `vsl-capa.jpg`, já ligados ao quiz.

Ferramentas: Node 18+, ffmpeg, e `npx hyperframes` (baixa sozinho). Kit em `vsl/kit/`.

---

## 1. Conta da ElevenLabs (o usuário faz)

Pergunte primeiro:
- **Já tem conta na ElevenLabs?** Se não tiver, crie em https://elevenlabs.io. O plano grátis serve para testar. Para uma VSL de 3 a 5 min, o plano Starter (cerca de 30 mil caracteres por mês) costuma bastar, e o uso comercial exige plano pago.
- **Chave da API:** em elevenlabs.io → Developers → API Keys → Create. Permissões mínimas: Text to Speech e Voices (leitura).
- Peça para o usuário **criar o arquivo `vsl/.env` e colar a chave ele mesmo**:
  ```
  ELEVENLABS_API_KEY=cole_aqui
  ```
  Não peça a chave no chat e não escreva a chave em nenhum outro arquivo. O `.env` está no `.gitignore`.
- Se a sessão tiver o conector da ElevenLabs (ferramentas `creative_*`), dá para gerar a voz por ele em vez da chave. Mas o kit precisa do tempo de cada palavra (endpoint `with-timestamps`), então a chave é o caminho padrão.

Custo: cerca de 1 crédito por caractere. Um roteiro de 4 min tem uns 3.500 a 4.000 caracteres. Avise o usuário antes de gerar. O kit reaproveita as cenas cujo texto não mudou, então ajustar uma frase não gasta a VSL inteira de novo.

## 2. Preparar o roteiro (você faz)

Converta `copy/vsl-roteiro.md` em `vsl/roteiro.txt` (veja `vsl/roteiro-exemplo.txt`):
- **Uma cena por parágrafo**, de 1 a 3 frases e no máximo ~30 palavras. Cena curta = texto grande e legível.
- `[img: arquivo.jpg]`: imagem de fundo da cena, em `vsl/imagens/`. Use só imagens licenciadas (Pexels, Unsplash, CC0) ou geradas por IA, e anote a fonte em `vsl/imagens/CREDITOS.txt`. Sem imagem, a cena fica com fundo de cor.
- `[destaque: palavra]`: a palavra que acende na cor da marca (a dor, o nome do método, "garantia", "plano").
- Escreva números e siglas como se falam ("trinta dias", "R$ 39" → "trinta e nove reais"), senão a voz lê errado.
- Nada de preço no vídeo. Termine com a chamada: "Clique no botão abaixo e tenha acesso ao seu plano."

## 3. Escolher a voz

```bash
cd vsl
node kit/voz.mjs vozes                                  # vozes da conta
node kit/voz.mjs amostra <voice_id> "Frase da VSL…"     # ~100 caracteres por amostra
```
Gere 2 ou 3 amostras com a mesma frase e deixe o **usuário escolher ouvindo**. Para português, procure na Voice Library vozes com sotaque brasileiro, tom calmo e de confiança, e adicione à conta. O modelo padrão é `eleven_multilingual_v2`. O `--modelo eleven_v3` é mais expressivo, mas varia mais entre as tentativas.

## 4. Gerar a narração

```bash
node kit/voz.mjs gerar <voice_id> roteiro.txt [--velocidade 1.05] [--pausa 0.35]
bash kit/tratar-voz.sh [musica.mp3]
```
- `gerar` cria `saida/voz-bruta.mp3` e `saida/alinhamento.json` (o tempo de cada palavra).
- `tratar-voz.sh` deixa a voz com som de rádio (encorpada, sem chiado, volume alto para celular) e, se houver `musica.mp3`, mistura a música baixa, que abaixa ainda mais quando a voz fala. Ele **não muda a velocidade**, para não perder o sincronismo. A velocidade se ajusta no `--velocidade` do passo anterior.
- **Música:** só com licença comercial. Pode ser gerada na ElevenLabs Music (planos pagos), vir de biblioteca livre (YouTube Audio Library) ou ser comprada. Clima: calmo e esperançoso, sem batida forte.

## 5. Montar e renderizar o vídeo

```bash
node kit/montar.mjs --formato 4x5 --cor "#2f7d5b" --fonte Montserrat
cd saida/video && npx --yes hyperframes@latest check
npx --yes hyperframes@latest render --output ../vsl.mp4
cd ../.. && bash kit/comprimir.sh
```
- Formatos: `4x5` (1080×1350, padrão para VSL no quiz), `9x16` (Reels/Stories), `16x9` (YouTube).
- Fontes que já vêm prontas: Inter, Montserrat, Outfit, Poppins, Roboto, Open Sans, Lato, Oswald, Playfair Display.
- O visual padrão: imagem com zoom lento, véu escuro embaixo e o texto da fala acendendo palavra por palavra, com os destaques na cor da marca.
- **Antes de renderizar, mostre a prévia** (`npx hyperframes preview`) ou alguns quadros ao usuário. Para um visual mais elaborado (documentário, câmera contínua, gráficos animados), use a skill `/hyperframes` em cima de `saida/video/`.

## 6. Ligar ao quiz

1. Copie `saida/vsl-web.mp4` → `site/video/vsl.mp4` e `saida/vsl-capa.jpg` → `site/video/vsl-capa.jpg`.
2. No `site/config.js`: `vsl: { src: "video/vsl.mp4", capa: "video/vsl-capa.jpg" }`.
3. Teste no celular: o vídeo carrega rápido, tem som ao tocar, e o botão abaixo leva à oferta.

## Regras
- A voz é sintética: não diga que é um médico, nem use nome de pessoa real sem autorização.
- Não clone a voz de ninguém sem autorização por escrito (a ElevenLabs exige isso).
- As mesmas regras de promessa do funil: sem cura, sem resultado garantido, e estudo só com fonte real.
