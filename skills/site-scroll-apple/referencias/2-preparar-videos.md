# Preparar os vídeos

## Por que quadros e não o vídeo direto

Pular para um ponto do vídeo (`video.currentTime`) a cada rolagem engasga, principalmente no iPhone, porque o navegador precisa decodificar desde o último quadro-chave. Por isso o motor desenha **imagens WebP num canvas**: cada posição da rolagem é uma imagem pronta. É o mesmo truque das páginas da Apple.

## Kit: `kit/frames.sh`

```bash
kit/frames.sh video.mp4 nome-da-cena [--quadros 120] [--largura 1280] [--celular 720] [--qualidade 72] [--inicio 0] [--fim 12] [--saida projeto/midia]
```

Gera `midia/<nome>/d/` (computador), `midia/<nome>/m/` (celular), `poster.jpg` e `info.json`. Usa `cwebp` ou o ffmpeg com WebP; sem os dois, sai em JPG (aí use `formato: "jpg"` no config).

| Vídeo | `--quadros` | `--largura` | `--celular` | Peso típico |
|---|---|---|---|---|
| Vertical 9:16 (celular na tela) | 100–150 | 720 | 540 | 1,5–3 MB |
| Horizontal 16:9 (tela cheia) | 120–180 | 1600 | 828 | 6–12 MB |

Limites: **até 15 MB no computador e 6 MB no celular por página inteira**. O motor carrega o 1º quadro, depois 1 a cada 8, depois o resto, então a rolagem já funciona antes de baixar tudo.

Instalar o necessário (Mac): `brew install ffmpeg webp`. Linux: `apt install ffmpeg webp`.

## De onde tirar o vídeo

Do mais barato para o mais caro:

1. **Vídeos que o usuário já tem**: produto, Reels, gravação de tela (QuickTime → Gravar tela). Corte o trecho com `--inicio` e `--fim`.
2. **Prints animados em código** (grátis): monte uma cena em HTML com as telas do produto entrando, girando e preenchendo, e renderize com o HyperFrames (`npx hyperframes render`). Foi assim que o vídeo "telas em 3D" da Naut, usado no exemplo, foi feito na Visioo.
3. **Vídeo com IA** (pago): Kling, Runway, Luma, Veo ou similar. Peça uma câmera contínua, sem cortes, 5 a 8 s. **Pergunte antes e diga o custo.**

Dicas: movimento contínuo, sem cortes, sem legenda queimada no vídeo, começo e fim "limpos" (o primeiro quadro é o que a pessoa vê ao abrir).

## Vídeos da galeria (tocam sozinhos, não rolam)

Comprima cada um (10 s, sem som, leve):

```bash
ffmpeg -i entrada.mp4 -t 10 -an -vf "scale=360:-2,fps=24" -c:v libx264 -crf 30 -preset slow -pix_fmt yuv420p -movflags +faststart video/nome.mp4
ffmpeg -ss 1 -i entrada.mp4 -frames:v 1 -vf scale=360:-2 -q:v 5 video/nome.jpg
```

O motor só baixa e toca o vídeo quando o cartão aparece na tela, e pausa quando sai.
