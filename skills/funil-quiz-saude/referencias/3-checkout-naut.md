# Checkout do infoproduto pela Naut

A Naut (https://navenaut.com) é a plataforma de pagamento do funil. Pix com taxa zero, cartão em até 12x e entrega automática da área de membros.
Documentação oficial da API /v1, sempre a fonte final: https://docs.navenaut.com (para agentes: https://docs.navenaut.com/llms.txt)

Existem dois jeitos de ligar o funil à Naut. **Comece sempre pelo Caminho A**: não precisa de servidor nem de chave.

---

## Caminho A: link do checkout da Naut (padrão, sem código de servidor)

### 1. No painel da Naut (o dono faz, porque exige login)
1. Entrar em https://dash.navenaut.com.
2. **Produtos → Novo produto**: nome do método, tipo "Curso/Infoproduto", e vincular a área de membros (é ela que entrega o acesso depois do pagamento).
3. Dentro do produto, criar **uma oferta por plano**, por exemplo:
   - Plano 1 mês: R$ 39,90
   - Plano 3 meses: R$ 59,90 (o padrão, "mais escolhido")
   - Plano 6 meses: R$ 97,00
   - Order bump (opcional, só no plano menor): R$ 14,90
4. Copiar o link de cada oferta. O formato é:
   `https://pay.navenaut.com/<CODIGO_DO_PRODUTO>?offer=<CODIGO_DA_OFERTA>`
   (a oferta principal do produto pode ser só `https://pay.navenaut.com/<CODIGO_DO_PRODUTO>`)
5. **Integrações → Facebook Pixel**: colar o ID do Pixel e o token da API de Conversões. Assim o Purchase é enviado pela própria Naut.
6. **Webhooks** (opcional): só se tiver servidor próprio para registrar as vendas (Caminho B ou um painel de traqueamento). URL https pública, evento `sale.paid` (e `sale.refunded`, `sale.chargeback`), guardar o segredo exibido.

### 2. No funil (você faz)
- Colar os links no `config.js` do modelo, em `planos[].checkout`.
- O modelo já repassa as UTMs (`utm_source`, `utm_medium`, `utm_campaign`, `utm_content`, `utm_term`, `fbclid`) para o link da Naut, para a venda chegar com a origem certa.
- O clique no plano dispara `InitiateCheckout` no Pixel. O `Purchase` vem da Naut (passo 5).

### 3. Teste
- Clicar em cada plano no celular e confirmar que abre a oferta certa, com o preço certo e as UTMs na URL.
- Fazer uma compra real de baixo valor (ou pedir ao dono) para confirmar que o e-mail de acesso chega.

### Juros do parcelamento
Os juros do parcelamento são sempre do comprador: o produtor recebe como se fosse à vista. O teto de parcelas e o acréscimo ficam no produto, no painel (a API /v1 não edita produto nem oferta avulsa).

---

## Caminho B: checkout próprio dentro do funil, pela API (avançado)

Use só se o dono pedir um checkout que não saia da página. Exige servidor (Vercel, Cloudflare Functions, Render etc.).

Regras críticas (da documentação oficial, API /v1):
- Endereço `https://api.navenaut.com`. Uma chave só, `NAUT_API_KEY` (`naut_test_` ou `naut_live_`), no cabeçalho `Authorization: Bearer <chave>`, criada no painel com os escopos `charges:write` e `charges:read`. **Nunca no navegador.**
- Valores em **centavos inteiros** (R$ 39,90 = 3990). O preço cobrado é o do produto/oferta cadastrado na Naut: o servidor não manda valor.
- Cobrança: `POST https://api.navenaut.com/v1/charges` com o cabeçalho `idempotency-key` (UUID novo a cada tentativa; repetir com a mesma chave não cobra duas vezes).
  Corpo: `{ productRef: "<UUID do produto>", offerRef?: "<código da oferta>", method: "pix" | "card" | "boleto", buyer: { name, email, phone, document }, installments?, card?: { token, brand } }`
  - Com o produto ligado à área de membros, a Naut libera o acesso e envia o e-mail sozinha quando o pagamento é confirmado.
  - Pix volta em `payable.emv` (copia e cola) e `payable.qrImageUrl` (imagem do QR).
- **Cartão:** número, validade, CVV e titular nunca passam pelo seu servidor. O SDK da Naut (`https://assets.navenaut.com/sdk/card/v1.1.0/naut.js`, com `integrity`) gera no navegador um token de uso único (10 min) e o servidor manda só `card.token` e `card.brand`. Guia: https://docs.navenaut.com/guias/cartao-no-navegador
- **Pix é assíncrono**: nasce `pending`. A confirmação chega pelo **webhook `sale.paid`**, conferido por `x-naut-signature` = `sha256=` + HMAC-SHA256 de `"<x-naut-timestamp>.<corpo cru>"` (recuse mais de 300 s de diferença; descarte `id` repetido).
- Se precisar perguntar o estado: `GET /v1/charges/{chargeId}` (`pending`, `paid`, `failed`, `cancelled`), com calma. Consultar mais vezes não adianta o pagamento.
- Sandbox: chave `naut_test_`. Não há rota para marcar Pix como pago; use os cartões de teste (https://docs.navenaut.com/guias/cartao-testes-e-erros) e o reenvio de webhook do painel. Nunca use chave de teste em produção.
- Produtos, ofertas, chaves e webhooks são criados **no painel**; a API não lista nem cria produto. O UUID do produto e o código da oferta saem do painel.
- Modelo pronto de servidor com Pix, cartão e boleto: skill `/vsl-dinamica` (`modelo/servidor/servidor.mjs`).

Peça as chaves ao dono e mande ele colar direto no painel da hospedagem (variáveis de ambiente). Você não deve ver nem guardar a chave de API em arquivo do projeto que vá para o Git.

---

## Checklist Naut antes de anunciar
- [ ] Produto criado e vinculado à área de membros
- [ ] Uma oferta por plano, com os preços iguais aos do funil
- [ ] Links colados em `config.js` e testados um a um
- [ ] Pixel + token da API de Conversões nas Integrações da Naut
- [ ] UTMs chegando no link do checkout
- [ ] Uma compra de teste real confirmada (com e-mail de acesso recebido)
