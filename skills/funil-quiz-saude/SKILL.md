---
name: funil-quiz-saude
description: Cria do zero um funil de quiz para infoproduto de saúde (modelo Força Pélvica / Método Tai Chi), com checkout pela Naut. Faz em sequência - (1) pesquisa de nichos e subnichos de saúde com pesquisa de mercado e de público, com nota e fontes, (2) o funil completo para o nicho e o público escolhidos (estratégia, 28 a 35 telas interativas, copy, página de vendas, Pixel, UTMs, 3 planos no checkout da Naut) e (3) o vídeo da VSL - roteiro, narração pela ElevenLabs (pede a conta e a chave do usuário) e vídeo com o texto acendendo no tempo da fala. Ative em "vídeo da vsl", "narração elevenlabs", "funil de quiz", "criar quiz de saúde", "pesquisa de nicho de saúde", "achar nicho", "quiz modelo força pélvica", "funil igual ao do tai chi", "checkout naut no quiz", "/funil-quiz-saude".
---

# Funil de quiz de saúde + checkout Naut

O objetivo é sair com um funil de quiz no ar que vende um infoproduto de saúde (app ou área de membros de R$ 29 a R$ 97), em um nicho escolhido com dados, cobrando pela Naut.

Fale com o usuário em português simples. Faça você mesmo tudo o que der. Peça a ele só o que exige login dele: painel da Naut, Pixel e domínio.

Arquivos desta skill:
- `referencias/1-pesquisa-nichos-e-publico.md`: a inteligência de pesquisa (nichos, mercado, público, notas, Top 10).
- `referencias/2-criar-funil-quiz.md`: a inteligência de construção do funil (7 fases).
- `referencias/3-checkout-naut.md`: como ligar os planos ao checkout da Naut (link pronto ou API).
- `referencias/4-video-vsl.md`: como fazer o vídeo da VSL (ElevenLabs + HyperFrames).
- `modelo/`: um quiz que já funciona, pronto para copiar e preencher (`index.html`, `app.js`, `passos.js`, `config.js`, `tema.css`), com telas interativas (contador, toque nos pontos da imagem, arrastar antes × depois) e a página de vendas no final.
- `vsl/kit/`: `voz.mjs` (vozes, amostras e narração com o tempo de cada palavra), `tratar-voz.sh` (som de rádio + música com ducking), `montar.mjs` (gera o vídeo HyperFrames) e `comprimir.sh` (versão web < 25 MB + capa).

## Etapa 0 · Entender o ponto de partida
Pergunte só o que faltar, em uma mensagem:
1. Já tem um nicho e um público escolhidos? Se sim, pule para a Etapa 2.
2. Já tem o produto (o conteúdo do app/área de membros) ou vai criar depois?
3. Já tem conta na Naut? (Se não tiver, criar em https://navenaut.com.)
4. Preferência de visual (claro ou escuro, cores)? O padrão é fundo branco, letras grandes e uma cor de destaque.
5. Vai querer o vídeo da VSL feito aqui? Se sim: já tem conta na ElevenLabs? (Detalhes em `referencias/4-video-vsl.md`. A chave vai num arquivo `vsl/.env` que o próprio usuário cria; nunca peça a chave no chat.)

## Etapa 1 · Pesquisa de nichos, mercado e público
Leia `referencias/1-pesquisa-nichos-e-publico.md` e siga à risca, com pesquisa na web.
- Todo dado precisa de fonte com link. Estimativa sempre marcada como ESTIMATIVA, com a conta.
- Salve o resultado em `pesquisa/pesquisa-nichos.md` (e um resumo de 1 página com os 3 nichos recomendados).
- Mostre o Top 10 em tabela curta e pergunte qual nicho e qual público o usuário quer. **Pare e espere a escolha.**

## Etapa 2 · Construir o funil
Leia `referencias/2-criar-funil-quiz.md`. Preencha o bloco ENTRADAS com a escolha do usuário e a pesquisa, e siga as 7 fases, parando para aprovação ao fim de cada uma:
1. Estratégia (`copy/estrategia.md`)
2. Estrutura das telas (`copy/estrutura-quiz.md`)
3. Copy de cada tela (`copy/telas.md`)
4. Roteiro da VSL em rascunho (`copy/vsl-roteiro.md`). Marque o que o dono deve escrever com a voz dele.
5. Código: copie a pasta `modelo/` para `site/` e:
   - escreva as telas em `site/passos.js` (um objeto por tela, tipos já prontos no motor);
   - preencha marca, cores, planos, garantia, VSL e rodapé em `site/config.js`;
   - ajuste `site/tema.css` ao visual.
   O motor (`app.js`) já faz: telas interativas (`numero`, `hotspots`, `comparar`), página de vendas no final (resumo personalizado, planos, o que recebe, bônus, depoimentos só se forem reais, garantia, perguntas frequentes, botão fixo; tudo em `config.oferta`), progresso, voltar, retomar de onde parou, textos que mudam por resposta ({nome}, {pessoa} para "você" ou "seu familiar", {tempo}, {data}), carregando com pergunta pop-up, captura, mapa com a frase do medo, projeção com data, VSL, oferta com 3 planos, Pixel (PageView, ViewContent, Lead, InitiateCheckout) e UTMs repassadas ao checkout.
   Para um tipo de tela novo (imagem com pontos, comparação arrastável etc.), acrescente uma função em `R` no `app.js`.
6. Regras de segurança (anúncio e lei). Revise tudo contra a lista antes de entregar.
7. Teste: `cd site && python3 -m http.server 8890` → http://localhost:8890/#reiniciar. Percorra todos os caminhos em tela de celular, confira Pixel, UTMs e cada link de plano, tire prints de todas as telas.

## Etapa 2.5 · Vídeo da VSL
Depois de o roteiro da Fase 4 estar aprovado, leia `referencias/4-video-vsl.md` e siga:
1. Conta e chave da ElevenLabs (o usuário cria `vsl/.env`).
2. Roteiro em cenas (`vsl/roteiro.txt`) com imagens licenciadas e palavras de destaque.
3. 2 ou 3 amostras de voz, e o **usuário escolhe ouvindo**. Avise o custo em créditos antes de gerar tudo.
4. `voz.mjs gerar` → `tratar-voz.sh` → `montar.mjs` → prévia para o usuário → `render` → `comprimir.sh`.
5. Coloque `vsl.mp4` e a capa no site e preencha `config.vsl`.

## Etapa 3 · Ligar a Naut
Leia `referencias/3-checkout-naut.md`.
- Padrão: **Caminho A**. O usuário cria o produto e uma oferta por plano no painel da Naut, e você cola os links `pay.navenaut.com/...` em `config.js` → `planos[].checkout`.
- O Purchase vai pela integração de Pixel da própria Naut (Integrações → Facebook Pixel).
- Só use o **Caminho B** (API com checkout dentro da página) se o usuário pedir. Segue a API /v1 (docs.navenaut.com): a chave `NAUT_API_KEY` fica só no servidor, e ele mesmo cola a chave na hospedagem.
- Rode o checklist Naut do fim do arquivo.

## Etapa 4 · Publicar e entregar
- Hospedagem estática serve (Cloudflare Pages, Vercel, Netlify). Suba a pasta `site/`.
- Entregue um `LEIA-ME.md` com: como rodar local, onde trocar preço/link/Pixel, como publicar e a lista do que está PENDENTE (depoimentos reais, VSL gravada, links da Naut, domínio, páginas legais).

## Regras que nunca mudam
- Copie a mecânica de funis que vendem, nunca textos, marcas, imagens, médicos ou depoimentos de concorrentes.
- Nada de médico, depoimento, número de alunos, cronômetro ou "últimas vagas" inventados. Preço riscado só se o preço antigo existiu.
- Estudo só com link real (PubMed, SciELO). Se não achar, não cite.
- Sem promessa de cura ou de resultado garantido. Use "ajuda", "pode reduzir", "muitas pessoas sentem".
- Aviso médico e links de termos, privacidade e reembolso no rodapé.
- Dados pessoais do lead (nome, e-mail) nunca vão na URL nem para terceiros sem aviso.
- Imagens só licenciadas (Pexels, Unsplash, CC0) ou geradas por IA, com créditos em `img/CREDITOS.txt`.
