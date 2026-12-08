---
name: modelar-oferta
description: Faz a engenharia reversa de uma oferta de infoproduto que já está rodando (achada na Biblioteca de Anúncios do Meta) e monta uma versão própria e melhorada - raio-x da oferta (promessa, mecanismo, público, preço, bônus, garantia, funil, anúncios), pontos fracos, nova oferta, página de vendas nova e ligação com o checkout da Naut. Modela a estrutura, nunca copia texto, imagem ou marca. Ative em "modelar oferta", "engenharia reversa de oferta", "raio-x dessa oferta", "achei uma oferta rodando", "biblioteca de anúncios", "/modelar-oferta".
---

# Modelar oferta

Entrada: o link da página da oferta e/ou o link da Biblioteca de Anúncios do anunciante. Saída: uma oferta **sua**, melhor, com página nova e checkout da Naut.

## 1. Validar se vale modelar

Na Biblioteca de Anúncios (facebook.com/ads/library, país Brasil, filtro "Ativos"):
- **10+ anúncios ativos** da mesma oferta e **rodando há 2+ semanas** = sinal forte de que vende.
- Vários anúncios novos nos últimos dias = estão escalando.
- Só 1 ou 2 anúncios recentes = ainda em teste; avise que é aposta.

Se a pessoa só tem o link, peça os prints ou o link da biblioteca. Não use dados pessoais do anunciante.

## 2. Raio-x (leia a página e os anúncios)

Abra a página no navegador e preencha a tabela de `referencias/raio-x.md`: promessa, público, dor principal, mecanismo único, prova, oferta (o que entrega), preço e parcelamento, bônus, garantia, order bump, upsell, formato do funil (VSL, quiz, página longa, presell) e os 3 ângulos de anúncio que mais se repetem.

Mostre o raio-x à pessoa em uma tabela curta.

## 3. Onde dá para ganhar

Liste de 5 a 8 melhorias concretas, cada uma com o porquê. Olhe principalmente:
- Promessa vaga ou exagerada → promessa específica e crível (sem cura, sem faturamento garantido).
- Mecanismo sem nome → dar nome e explicação simples.
- Página lenta, sem versão mobile boa, sem prova → corrigir.
- Checkout com taxa alta ou sem Pix → Naut (Pix sem taxa para o produtor).
- Sem order bump/upsell → sugerir um de cada, ligado à mesma dor.
- Garantia escondida → garantia clara (7 dias é lei para compra on-line no Brasil).

## 4. A oferta nova

Escreva a oferta própria: nome novo, promessa, mecanismo, entregáveis, bônus, preço (low ticket costuma ficar entre R$ 19 e R$ 97), garantia, order bump e upsell. **Texto 100% novo**: pode manter a estrutura e o ângulo, nunca frases, nomes, imagens ou marca do original. Espere o OK.

## 5. A página

Escolha o formato pelo funil que funciona no original:
- Quiz → `/funil-quiz-saude` (ou adapte o modelo dela a outro nicho).
- Vídeo forte do produto → `/site-scroll-apple`.
- Página de vendas longa → monte em HTML único, mobile primeiro, seguindo `referencias/pagina-de-vendas.md`, com apoio de `frontend-design`.

Sempre com seções coloridas (nunca bloco só de texto), CTA a cada 2–3 dobras, FAQ, garantia, rodapé com termos, privacidade e contato.

## 6. Colocar na Naut

Ofereça: "Quer que eu deixe essa oferta pronta para vender na sua Naut?". Com o sim, siga `fabrica-de-ofertas/referencias/naut-via-api.md` (documentação oficial em https://docs.navenaut.com; cópia em `fabrica-de-ofertas/referencias/naut-api-oficial.md`):
1. A pessoa cria a conta em https://navenaut.com e, no painel, o produto e uma oferta por plano/upsell com os preços aprovados (a API /v1 não cria nem edita produto ou oferta avulsa). Copia o UUID do produto e os códigos `?offer=`.
2. Você liga os botões ao link de checkout `https://pay.navenaut.com/<produto>?offer=<oferta>` repassando as UTMs (ou checkout dentro da página por `POST /v1/charges`, modelo na skill `/vsl-dinamica`).
3. Se houver servidor, a pessoa cria a chave `naut_test_` e o webhook `sale.paid` no painel; você testa com `fabrica-de-ofertas/scripts/naut.mjs teste-pix`.
4. Compra real de valor baixo antes de anunciar.

## 7. Criativos

Liste os 3 ângulos de anúncio do original e escreva 3 a 5 criativos novos para cada um (gancho, texto, ideia de imagem/vídeo). Para vídeo realista com IA, use imagem própria e prompt curto em português. Nunca suba o criativo do concorrente num gerador.

## Limites

- Não acessar área de membros, conteúdo pago ou nada atrás de login do concorrente.
- Não copiar texto, imagens, vídeos, depoimentos ou marca.
- Não prometer cura, resultado garantido ou faturamento.
- Não publicar nem subir campanha sem o OK da pessoa.
