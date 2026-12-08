---
name: site-scroll-apple
description: Cria um site de vendas no estilo das páginas da Apple, em que o vídeo anda conforme a pessoa rola a tela (celular parado com o vídeo correndo, texto que troca ao lado, frase que acende palavra por palavra, galeria que anda de lado), com planos e checkout pela Naut, Pixel e UTMs. Transforma qualquer vídeo em sequência de quadros leve, monta o site a partir de um config, confere no computador e no celular e publica. Exemplo pronto - Visioo. Ative em "site estilo apple", "site com scroll", "site com vídeo rolando", "scroll do vídeo", "scrollytelling", "landing page animada", "site com rolagem", "/site-scroll-apple".
---

# Site com vídeo e rolagem estilo Apple

Você monta, com o usuário, um site de uma página em que o **vídeo anda conforme a rolagem**, como nas páginas de produto da Apple, e termina em **planos com checkout pela Naut**. Tudo em português do Brasil, sem framework e sem serviço pago obrigatório.

Pasta da skill (onde estão `modelo/`, `kit/` e `referencias/`): a pasta deste arquivo.

## Regras que nunca mudam

- **Nada inventado no texto do site:** depoimento, número de clientes, nota, estudo, prêmio ou "mais de X mil" só se o usuário mostrar que é real. Sem isso, a seção não entra.
- **Chaves nunca no navegador.** Link de checkout da Naut é público e pode ir no `config.js`; a chave de API (`NAUT_API_KEY`, `naut_…`) nunca vai para o site nem para o Git.
- **Nome, e-mail e telefone do lead nunca vão na URL.** Só as UTMs.
- **Não gaste crédito pago** (vídeo com IA, voz, imagem) sem perguntar e dizer o custo antes.
- **Não publique** (deploy, domínio, push) sem o usuário pedir.
- Respeite `prefers-reduced-motion` (o motor já faz) e não esconda conteúdo importante só na animação.

## Etapa 0 · Conversa inicial (uma mensagem, perguntas curtas)

Pergunte só o que faltar:
1. **O que o site vende** e para quem (ou o link do site atual, para ler).
2. **Quais vídeos você já tem?** Vídeo do produto, gravação de tela, vídeo feito por IA, Reels. Vertical (9:16) ou horizontal (16:9)? Se não tiver nenhum, ofereça os caminhos de `referencias/2-preparar-videos.md` (gravar a tela, animar prints com HyperFrames, ou IA paga, com o custo).
3. **Marca:** cores, fonte, logo (ou "pode escolher").
4. **Checkout:** já tem o produto na **Naut**? Quais planos e preços? (Ver `referencias/3-vendas-e-naut.md`. Se não tiver conta, indique criar em https://navenaut.com: Pix sem taxa para o produtor.)
5. Pixel da Meta (opcional) e onde vai publicar.

## Etapa 1 · Roteiro de rolagem (aprovação)

Leia `referencias/1-roteiro-de-rolagem.md`. Entregue uma tabela curta, cena por cena:

| # | Tipo | Vídeo / conteúdo | Texto (título · apoio) | Quanto rola |
|---|---|---|---|---|

Regra de ouro: **um vídeo por ideia**, no máximo 3 cenas com vídeo rolando, e a página termina em planos → dúvidas → chamada final. Espere o "aprovado".

## Etapa 2 · Preparar os vídeos

Para cada cena com vídeo rolando:

```bash
<pasta-da-skill>/kit/frames.sh caminho/do/video.mp4 nome-da-cena --quadros 120 --saida <projeto>/midia
```

- 90 a 150 quadros por cena; vídeo vertical: `--largura 720 --celular 540`; horizontal: `--largura 1600 --celular 828`.
- O script avisa se passar de 15 MB (computador) ou 6 MB (celular). Se avisar, reduza quadros, largura ou qualidade.
- Vídeos que só tocam em loop (galeria) não viram quadros: comprima com o comando de `referencias/2-preparar-videos.md`.

## Etapa 3 · Montar o site

1. Copie `modelo/` inteiro para a pasta do projeto do usuário (nunca edite o modelo da skill).
2. Apague `midia/abertura` e `video/` do exemplo e use as do usuário.
3. Reescreva **só o `config.js`**: marca, menu, `secoes` (na ordem do roteiro aprovado), planos com os links da Naut, perguntas, rodapé. `motor.js` e `estilo.css` não precisam de mudança; se a marca pedir, ajuste cores/fonte pelo `config.js` e a fonte no `index.html`.
4. No `index.html`: título, descrição, imagem de compartilhamento (og:image) e o `preload` do primeiro quadro da cena de abertura.
5. Abra para o usuário com `open index.html` (funciona sem servidor).

Tipos de seção: `heroi`, `fixa` (com `passos`), `frase`, `galeria`, `numeros`, `planos`, `perguntas`, `final`. Os campos de cada um estão comentados no `config.js` do exemplo.

## Etapa 4 · Conferir

```bash
cd <pasta-da-skill>/kit && npm install    # só na primeira vez
node <pasta-da-skill>/kit/checar.mjs <projeto>/index.html
```

Ele rola a página no computador (1440×900) e no celular (390×844), tira prints em 11 pontos e gera `checagem/relatorio.md`: peso baixado, maior travada, canvas vazio, arquivo quebrado e erro de console. **Olhe os prints** (texto encostando no vídeo, palavra sozinha na linha, contraste) e corrija antes de mostrar. Clique em cada botão de plano e confira se abre a oferta certa da Naut com as UTMs.

## Etapa 5 · Publicar (só se o usuário pedir)

Siga `referencias/4-checar-e-publicar.md` (Cloudflare Pages, Netlify ou Vercel; todos grátis para site estático). Depois de no ar, rode o `checar.mjs` de novo com a URL pública.

## Entrega

Diga em poucas linhas: onde está o site, o relatório da checagem (peso e travada), o que falta (ex.: link de checkout, Pixel, domínio) e como mudar um texto (é só o `config.js`).
