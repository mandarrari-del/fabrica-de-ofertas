---
name: fabrica-de-ofertas
description: Monta uma oferta de infoproduto do zero até estar pronta para rodar anúncio - acha ou modela a oferta, cria a página (quiz, página de vendas ou site estilo Apple), liga o checkout da Naut (Pix, cartão, boleto), faz os criativos e arruma o traqueamento. Puxa as outras skills do pacote na ordem certa e instala as de terceiros que faltarem. Ative em "fábrica de ofertas", "subir uma oferta", "criar infoproduto do zero", "montar oferta completa", "quero rodar uma oferta", "/fabrica-de-ofertas".
---

# Fábrica de ofertas

Esta skill é o maestro. Ela não faz tudo sozinha: chama a skill certa em cada etapa e confere se o resultado de uma serve de entrada para a próxima.

## 0. Antes de começar: conferir as ferramentas

Rode `bash scripts/conferir.sh` (pasta desta skill). Ele lista o que está instalado em `~/.claude/skills`.

Se faltar alguma skill de terceiros, pergunte se pode instalar e rode `bash scripts/instalar-terceiros.sh` (ou só o grupo que falta, ex.: `bash scripts/instalar-terceiros.sh video`). As skills novas só aparecem numa **conversa nova** do Claude Code: avise a pessoa.

O que cada skill de terceiros faz e de onde vem está em `referencias/terceiros.md`.

## 1. Conversa (curta)

Pergunte só o que falta:
- Já tem uma oferta (ou um link de uma que está rodando) ou quer achar um nicho?
- Que formato de página: **quiz** (saúde, transformação), **página de vendas** clássica ou **site estilo Apple** com vídeo rolando?
- Já tem conta na Naut? (https://navenaut.com, Pix sem taxa para o produtor)
- Tem vídeos/fotos próprios do produto?

## 2. A oferta

| Situação | Skill |
|---|---|
| Não sabe o que vender (saúde) | `/funil-quiz-saude` (parte 1: pesquisa de nichos com nota e fontes) |
| Achou uma oferta rodando na biblioteca de anúncios | `/modelar-oferta` (raio-x + versão melhorada, sem copiar) |
| Já tem a oferta | pule para a página |

Saída esperada: promessa, mecanismo, público, preço, bônus, garantia, order bump/upsell. Mostre e espere o OK.

## 3. A página

| Formato | Skill | Apoio de design |
|---|---|---|
| Quiz de 28–35 telas + página de vendas | `/funil-quiz-saude` (parte 2) | `frontend-design` |
| Página de vendas longa | `/modelar-oferta` (etapa da página) | `frontend-design`, `ui-ux-pro-max` |
| Site com vídeo andando na rolagem | `/site-scroll-apple` | `frontend-design` |

Regras para todas: seções sempre com cor e layout (nunca bloco só de texto), mobile primeiro, peso leve, sem promessa de cura ou de faturamento, rodapé com termos, privacidade e contato.

## 4. Checkout pela Naut

1. **No painel (a pessoa faz, exige login):** https://dash.navenaut.com → Produtos → Novo produto → **uma oferta por plano**. A API da Naut **não cria produto**, só cobra.
2. **Caminho simples:** cada botão leva a `https://pay.navenaut.com/<PRODUTO>?offer=<OFERTA>` e as skills já repassam as UTMs.
3. **Checkout dentro da página (avançado):** leia a documentação oficial `https://navenaut.com/api/public/v1/llm.txt`. A chave secreta fica **só** nas variáveis do servidor, colada pela pessoa; nunca no HTML, no chat ou no vídeo.
4. Faça uma compra de teste (Pix) antes de anunciar.

Detalhes: `funil-quiz-saude/referencias/3-checkout-naut.md` e `site-scroll-apple/referencias/3-vendas-e-naut.md`.

## 5. Criativos

| O quê | Como |
|---|---|
| Vídeo realista com IA | Muse (Meta) ou outro gerador: **prompt curto em português em cima de uma imagem própria** ("Faça um vídeo realista de celular: …, câmera parada"). Uma correção por vez. |
| Carrossel modelado de um post que já engajou | `/recriar-carrossel` (ou `recriar-carrossel-image-gen`) |
| Vídeo animado (VSL, anúncio, legenda) | `/hyperframes` (e `media-use` para voz, trilha e efeitos) ou Remotion |
| Editar vídeo gravado | `/vortex-edicao` |

Nunca use foto, rosto, marca ou criativo de outra pessoa como material: só como referência de formato.

## 6. Traqueamento

`/dash-traqueamento`: Pixel sem duplicar, UTMs chegando no checkout, webhook da Naut, Purchase pela API de Conversões e o painel que cruza gasto x venda por anúncio.

## 7. Checklist final (mostre marcado)

- [ ] Oferta aprovada (promessa, preço, bônus, garantia)
- [ ] Página no ar e conferida no celular
- [ ] Uma oferta na Naut por plano, mesmo preço da página
- [ ] Compra de teste confirmada e e-mail de acesso recebido
- [ ] Pixel + API de Conversões ligados; UTMs chegando
- [ ] 3 a 5 criativos prontos, sem material de terceiros
- [ ] Sem promessa de cura/faturamento; termos e privacidade publicados

## Limites

- Não publique, não gaste créditos pagos e não suba campanha sem o OK da pessoa.
- Não peça senha, CPF/CNPJ ou chave no chat; a pessoa cola as chaves direto no `.env` ou no painel do servidor.
- Modelar é usar a estrutura que funciona; texto, imagens e marca são sempre novos.
