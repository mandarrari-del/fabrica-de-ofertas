# Checkout do infoproduto pela Naut

A Naut (https://navenaut.com) é a plataforma de pagamento do funil. Pix com taxa zero, cartão em até 12x e entrega automática da área de membros.
Documentação oficial da API, sempre a fonte final: https://navenaut.com/api/public/v1/llm.txt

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
6. **Integrações → Webhook** (opcional): só se tiver servidor próprio para registrar as vendas (Caminho B ou um painel de traqueamento).

### 2. No funil (você faz)
- Colar os links no `config.js` do modelo, em `planos[].checkout`.
- O modelo já repassa as UTMs (`utm_source`, `utm_medium`, `utm_campaign`, `utm_content`, `utm_term`, `fbclid`) para o link da Naut, para a venda chegar com a origem certa.
- O clique no plano dispara `InitiateCheckout` no Pixel. O `Purchase` vem da Naut (passo 5).

### 3. Teste
- Clicar em cada plano no celular e confirmar que abre a oferta certa, com o preço certo e as UTMs na URL.
- Fazer uma compra real de baixo valor (ou pedir ao dono) para confirmar que o e-mail de acesso chega.

### Juros do parcelamento
A oferta tem o campo `interestFeePercentage`, em pontos-base (300 = 3% ao mês). Se o dono quiser repassar o juro ao comprador ou mudar a taxa, isso se ajusta no painel ou por `PATCH /products/{productId}/offers/{offerId}`.

---

## Caminho B: checkout próprio dentro do funil, pela API (avançado)

Use só se o dono pedir um checkout que não saia da página. Exige servidor (Vercel, Cloudflare Functions, Render etc.).

Regras críticas (da documentação oficial):
- A **X-Secret-Key nunca vai no navegador**. Só no servidor, como variável de ambiente.
- Autenticação: os headers `X-Public-Key` (pk_live_/pk_test_) e `X-Secret-Key` (sk_live_/sk_test_).
- Valores em **centavos** (R$ 39,90 = 3990).
- Cobrança real: `POST https://navenaut.com/api/public/v1/payments/create`
  Corpo: `{ paymentMethod: "pix" | "credit_card", amount, customerData: { email, name, document }, cardData?, installments?, productId, offerId?, metadata? }`
  - Com o `productId` vinculado à área de membros, a Naut libera o acesso e envia o e-mail sozinha quando o pagamento é confirmado.
  - Bump na mesma cobrança: use `items[]` (um `primary` e os outros `bump`), com o `amount` igual à soma.
- **Pix é assíncrono**: nasce `pending`. A confirmação chega pelo **webhook `transaction.paid`**.
- **Não faça polling agressivo.** Mais de 1 consulta a cada 5 s no mesmo pagamento leva a suspensão. Prefira o webhook. Se precisar consultar, no máximo 1 vez a cada 6 s, e só enquanto a tela do Pix estiver aberta.
- Cada tentativa de cobrança leva um `Idempotency-Key` (UUID v4) novo, para não cobrar em dobro.
- Ambiente de teste: chaves `sk_test_*` e os simuladores `POST /testing/simulate_pix_paid/{paymentId}`. Nunca use chave de teste em produção.
- Descobrir `productId` e `offerId`: `GET /products` (scope products:read).
- Webhooks: crie em `POST /webhooks/create` com `{ url, events: ["transaction.paid", "transaction.refunded"] }`. Ao receber um aviso, confirme o status consultando a Naut antes de liberar qualquer coisa.
- Cartão internacional (USD/EUR): `POST /payments/create-intent` + Stripe.js. Nunca mande cartão cru para fora do Brasil.

Peça as chaves ao dono e mande ele colar direto no painel da hospedagem (variáveis de ambiente). Você não deve ver nem guardar a chave secreta em arquivo do projeto.

---

## Checklist Naut antes de anunciar
- [ ] Produto criado e vinculado à área de membros
- [ ] Uma oferta por plano, com os preços iguais aos do funil
- [ ] Links colados em `config.js` e testados um a um
- [ ] Pixel + token da API de Conversões nas Integrações da Naut
- [ ] UTMs chegando no link do checkout
- [ ] Uma compra de teste real confirmada (com e-mail de acesso recebido)
