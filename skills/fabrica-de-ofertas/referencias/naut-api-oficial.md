<!-- Cópia da documentação oficial da API pública da Naut, baixada em 06/12/2026.
     Fonte sempre atualizada: https://navenaut.com/api/public/v1/llm.txt
     Antes de integrar, baixe de novo e compare: a API muda. -->

# Naut Public API v1 — Instruções para LLMs

> Documentação canônica da API pública Naut para consumo por LLMs e agentes autônomos.
> Fonte única: https://navenaut.com/api/public/v1/llm.txt

## Regras Críticas de Integração

### Regra 1: Reuso errado de external_id
Produtor muda o external_id de um cliente existente esperando criar um novo cliente. O campo external_id é a chave autoritativa de dedup — não um identificador mutável.
Consequência: Pagamento atribuído ao cliente errado; dedup retorna o cliente existente sem criar novo, causando contaminação de dados financeiros entre clientes distintos.

### Regra 2: Bursting sem Idempotency-Key
Loop de retry sem enviar o header Idempotency-Key gera pagamentos duplicados. Cada tentativa de retry exige um UUID v4 novo — não reusar o mesmo UUID de outra tentativa com body diferente.
Consequência: Pagamentos duplicados cobrados do cliente final; chargebacks e disputas; 409 IDEMPOTENCY_KEY_REUSED se o mesmo UUID for reusado com body diferente.

### Regra 3: Webhooks são obrigatórios — nunca faça polling
Polling acima de 1 req / 5s no mesmo recurso é banido e dispara auto-suspensão. Configure endpoints de webhook para receber eventos assíncronos (payment.succeeded, payment.failed, etc.).

### Regra 4: PIX e boleto são assíncronos — status final vem via webhook
POST /payments retorna status "pending" para PIX e boleto. Nunca assuma confirmação síncrona. Status final ("completed" ou "failed") chega apenas via webhook payment.succeeded ou payment.failed.

### Regra 5: PAN/CVV em custom headers de webhook
Produtores que passam dados de cartão (número PAN, CVV, data de expiração) em headers customizados do webhook expõem PCI fora do escopo protegido por redactSensitive. O campo externalWebhooks.headers é armazenado em JSONB sem redação automática.
Consequência: Dados de cartão em texto claro no webhook_logs.headers; violação PCI-DSS nível L1; exposição em logs de aplicação e qualquer sistema de observabilidade conectado ao DB.

### Regra 6: Chaves de teste (sk_test_*) em ambiente de produção
Usar sk_test_* em ambiente com webhooks reais ou clientes reais contamina dados de produção com transações do simulador interno e cria inconsistência de auditoria.
Consequência: Transações de teste aparecem em relatórios financeiros reais; webhooks outgoing disparam para endpoints de produção com payloads de simulador; potencial suspensão automática por anomalia.

---

## Base URL
https://navenaut.com/api/public/v1

## Autenticação
Headers obrigatórios em todo request:
- X-Public-Key: chave pública (pk_live_* para produção, pk_test_* para desenvolvimento)
- X-Secret-Key: chave secreta (sk_live_* para produção, sk_test_* para desenvolvimento)

NUNCA exponha X-Secret-Key em código client-side. Use apenas em backend.

Scopes disponíveis: customers:read, customers:write, payments:read, payments:write,
wallet:read, wallet:withdraw, connected_accounts:read, connected_accounts:write,
connected_accounts:withdraw, events:read, webhooks:read, webhooks:write,
subscriptions:read.

## Valores Monetários
Todos os valores são em centavos da moeda. Ex.: R$ 100,00 = 10000; US$ 1,50 = 150.
BRL (PIX/boleto/cartão) em produção via POST /payments/create. POST /payments está disponível somente em mode=test; em mode=live devolve 501 LIVE_MODE_PENDING. Cartão internacional USD/EUR via POST /payments/create-intent (Stripe tokenizado). Cartão cru não funciona para internacional; PagBank rejeita USD.

## Rate Limits
Headers de resposta: X-RateLimit-Limit, X-RateLimit-Remaining, X-RateLimit-Reset.
Em 429 RATE_LIMIT_EXCEEDED, aguarde o tempo em X-RateLimit-Reset antes de retentar.

---

## Endpoints

### Customers
POST https://navenaut.com/api/public/v1/customers — Cria ou retorna cliente existente (dedup por externalId → document → email)
  Body: { externalId?, email, name, document, phone? }
  Response: { id: "cus_*", email, name, ... }
GET https://navenaut.com/api/public/v1/customers — Lista clientes paginados (cursor keyset)
  Query: cursor?, limit?, search?
  Response: { items: [], nextCursor?, total }
GET https://navenaut.com/api/public/v1/customers/{id} — Busca cliente por ID (cus_*)
PATCH https://navenaut.com/api/public/v1/customers/{id} — Atualiza campos do cliente
POST https://navenaut.com/api/public/v1/customers/{id}/archive — Arquiva cliente (soft delete)

### Payments
POST https://navenaut.com/api/public/v1/payments — Cria pagamento (Idempotency-Key obrigatório para retry seguro)
  Header: Idempotency-Key (UUID v4 por tentativa)
  Body: { customerId | customerData, items[] | amount, paymentMethod, split? }
  split: [{ accountId: "acct_*", amount: inteiro em CENTAVOS }] — valor absoluto, não porcentagem; soma não pode exceder o netAmount
  Disponível somente em mode=test; em mode=live devolve 501 LIVE_MODE_PENDING. Só este endpoint aplica split. POST /payments/create devolve 400 SPLIT_NOT_SUPPORTED se receber o campo.
  Response: { id: "pay_*", status: "pending"|"completed"|"failed", paymentDetails? }
POST https://navenaut.com/api/public/v1/payments/create: pagamento simples (PIX, cartão ou boleto), sem split
  Body: { paymentMethod, amount (centavos), customerData: { email, name, document }, cardData?, installments?, productId?, offerId?, affiliateId?, metadata?, requestId? }
  productId: produto da sua organização. Se ele estiver vinculado a uma área de membros, o comprador recebe o acesso (ver "Entregar acesso à área de membros" abaixo).
  Detalhes: https://navenaut.com/api/public/v1/payments/llm.txt
POST https://navenaut.com/api/public/v1/payments/create-intent — Cartão INTERNACIONAL (USD/EUR) via Stripe tokenizado (Payment Element)
  Body: { amount (centavos), currency: "USD"|"EUR"|"BRL", customerData: { email, name? }, productId?, requestId? }
  Response: { clientSecret, publishableKey, paymentIntentId } — confirme no front com Stripe.js. NÃO use cartão cru p/ internacional.
  Detalhes e exemplos (HTML/Node/React/PHP): https://navenaut.com/api/public/v1/payments/llm.txt
POST https://navenaut.com/api/public/v1/payments/3ds/session — Sessão 3DS do PagBank (opcional, cartão BRL via /payments/create)
  Response: { session, expiresAt, env: "SANDBOX"|"PROD" } — a página roda Naut3DS.authenticate (https://navenaut.com/js/naut-3ds.js) e o servidor cobra com cardData.threeDSAuthenticationId = "3DS_...". Sem o campo, cobrança idêntica à de sempre.
  Fluxo, retornos e limitações: https://navenaut.com/api/public/v1/payments/llm.txt (seção "3DS opcional")
GET https://navenaut.com/api/public/v1/payments — Lista pagamentos paginados
GET https://navenaut.com/api/public/v1/payments/{id} — Busca pagamento por ID (pay_*)
POST https://navenaut.com/api/public/v1/payments/{id}/refund — Reembolso total ou parcial
  Body: { amount? } (omitir = reembolso total)
  Response: { id: "re_*", status, amount }

### Entregar acesso à área de membros
Envie o `productId` de um produto vinculado a uma área de membros em POST /payments/create. Quando o pagamento for confirmado (webhook transaction.paid), a Naut libera o acesso do comprador e manda para `customerData.email` um e-mail com o link da área. Se o comprador ainda não tem conta, ela é criada. Não é preciso nenhuma chamada a mais.
- Para curso e bumps em uma cobrança real, use items[] em POST /payments/create: cada item contém productId, amount e type (exatamente um primary; adicionais bump ou upsell). amount principal é obrigatório e deve igualar a soma. Não misture com productId/offerId/affiliateId principais. Cada produto só libera as próprias áreas configuradas.
- Se a área já estiver no limite de alunos do plano e não houver forma de pagamento para o excedente, o comprador fica em lista de espera e o e-mail com o link não sai.
- Em mode=test o simulador confirma o pagamento, mas não libera acesso nem envia e-mail.
- Reembolso total feito pelo painel da Naut remove o acesso liberado por aquela venda. O reembolso pela API (POST /payments/{id}/refund) e o reembolso parcial não removem.

### Testing (somente mode=test — chave sk_test_*)
Pagamento criado em mode=test nasce `pending` e não é confirmado por gateway real. Use estes helpers para fechar o ciclo (403 TEST_MODE_ONLY em mode=live):
POST https://navenaut.com/api/public/v1/testing/simulate_pix_paid/{paymentId} — confirma um PIX pendente (aplica splits e dispara webhook)
POST https://navenaut.com/api/public/v1/testing/simulate_boleto_paid/{paymentId} — confirma um boleto pendente
POST https://navenaut.com/api/public/v1/testing/simulate_card_declined/{paymentId} — recusa um pagamento de cartão pendente
  Scope: payments:write. paymentId é o "pay_*" devolvido na criação.

### Connected Accounts
POST https://navenaut.com/api/public/v1/connected_accounts — Cria sub-conta (acct_*). Scope: connected_accounts:write
  Body: { externalId (obrigatório), name (obrigatório), email?, document?, kycStatus?: "api_declared"|"verified"|"rejected", platformFeePercentOverride?: 0-10000 (basis points), metadata?: {} }
  Response: { id: "acct_*", object: "connected_account", externalId, name, email, document, kycStatus, isFrozen, testMode, createdAt, ... }
GET https://navenaut.com/api/public/v1/connected_accounts — Lista sub-contas paginadas. Scope: connected_accounts:read
  Query: cursor?, limit? (máx 100)
  Response: { items: [], hasMore, nextCursor }
GET https://navenaut.com/api/public/v1/connected_accounts/{id} — Busca sub-conta por publicId (acct_*) ou externalId. Scope: connected_accounts:read
PATCH https://navenaut.com/api/public/v1/connected_accounts/{id} — Atualiza sub-conta. Scope: connected_accounts:write
  Body: { name?, email?, document?, kycStatus?, isFrozen?, frozenReason?, platformFeePercentOverride?, metadata? }
POST https://navenaut.com/api/public/v1/connected_accounts/{id}/withdrawal_accounts — Cadastra conta de saque (PIX ou banco). Scope: connected_accounts:write
  Body PIX:  { type: "pix", pixKeyType: "cpf"|"cnpj"|"email"|"phone"|"random", pixKey, holderName }
  Body TED:  { type: "bank", bankCode, agency, accountNumber, holderName }
  Response: { id, type, pixKey?, bankCode?, status: "active", ... }
GET https://navenaut.com/api/public/v1/connected_accounts/{id}/withdrawal_accounts — Lista contas de saque da sub-conta. Scope: connected_accounts:read
GET https://navenaut.com/api/public/v1/connected_accounts/{id}/withdrawal_accounts/{waId} — Busca conta de saque. Scope: connected_accounts:read
PATCH https://navenaut.com/api/public/v1/connected_accounts/{id}/withdrawal_accounts/{waId} — Atualiza conta de saque. Scope: connected_accounts:write
DELETE https://navenaut.com/api/public/v1/connected_accounts/{id}/withdrawal_accounts/{waId} — Desativa conta de saque (soft delete). Scope: connected_accounts:write
GET https://navenaut.com/api/public/v1/connected_accounts/{id}/balance — Saldo da sub-conta. Scope: connected_accounts:read
  Response: { available, pending, onHold, totalWithdrawn, currency }
GET https://navenaut.com/api/public/v1/connected_accounts/{id}/statement — Extrato paginado. Scope: connected_accounts:read
  Query: cursor?, limit?
POST https://navenaut.com/api/public/v1/connected_accounts/{id}/withdrawals — Solicita saque da sub-conta. Scope: connected_accounts:withdraw
  Body: { amount (centavos), withdrawalAccountId, notes? }
  Response: { id: "wd_*", object: "withdrawal", amount, fee, netAmount, currency, status: "pending", withdrawalAccountId, testMode, createdAt }
  Erros: KYC_LIMIT_EXCEEDED (422), KYC_NOT_VERIFIED (422), INSUFFICIENT_BALANCE (422), WITHDRAWAL_ACCOUNT_NOT_FOUND (404)
GET https://navenaut.com/api/public/v1/connected_accounts/{id}/withdrawals — Lista saques da sub-conta. Scope: connected_accounts:read
POST https://navenaut.com/api/public/v1/connected_accounts/{id}/withdrawals/{wdId}/cancel — Cancela saque pending. Scope: connected_accounts:withdraw

### Wallet (Organização)
GET https://navenaut.com/api/public/v1/wallet/balance — Saldo atual da organização. Scope: wallet:read
GET https://navenaut.com/api/public/v1/wallet/statement — Extrato com cursor paginado. Scope: wallet:read
  Query: cursor?, limit?
GET https://navenaut.com/api/public/v1/wallet/withdrawals — Lista saques da organização. Scope: wallet:read
POST https://navenaut.com/api/public/v1/wallet/withdrawals — Solicita saque (requer scope wallet:withdraw)
  Body: { amount (centavos), withdrawalAccountId, notes? }
  Response: { id: "wd_*", status: "pending", requestedAmount, fee, netAmount, currency, testMode, createdAt }
  Rate limit: 1 por minuto + limite diário configurado na API key.
  Erros: INSUFFICIENT_BALANCE (422), WITHDRAWAL_ACCOUNT_NOT_FOUND (404), WITHDRAWAL_MINUTE_LIMIT (429), WITHDRAWAL_DAILY_LIMIT (429)
POST https://navenaut.com/api/public/v1/wallet/withdrawals/{id}/cancel — Cancela saque com status pending

### Products
GET https://navenaut.com/api/public/v1/products — Lista produtos + ofertas da organização. Scope necessário: products:read.
  Use este endpoint para descobrir productId e offerId programaticamente (em vez de pegar do painel admin) antes de criar um pagamento via POST /payments/create.
  Query: page? (default 1), limit? (1..100, default 20), status? ("draft" | "published" | "archived" | "all", default "published"), search? (busca em name e description, case-insensitive).
  Response: { success: true, data: { items[], total, page, limit } }
  Cada item: { id (productId), name, description, status, type, shortId, price (centavos), isAffiliationEnabled, commissionType, commissionValue, offers[], createdAt, updatedAt }
  Cada offer: { id (offerId), name, slug, status, price (centavos), prices? (múltiplas moedas), pricePromotional?, defaultCurrency?, billingType ("one_time" | "subscription"), installments? (máximo de parcelas), interestFeePercentage? (basis points: 300 = 3%), paymentMethods? (["pix" | "credit_card" | "boleto" | "paypal" | "crypto"]), subscriptionInterval?, subscriptionIntervalCount?, subscriptionCycles?, trialDays?, setupFee?, shortDescription, longDescription }
  Apenas produtos da organização autenticada são retornados (org-scoping garantido). Por padrão lista só published — passe status=all para incluir draft/archived.
  Nota: interestFeePercentage só aparece se a oferta tiver o campo definido. Ofertas legadas omitem o campo; checkout usa fallback default de 300 bps (3% a.m.) nessas. Para definir, use PATCH abaixo.
PATCH https://navenaut.com/api/public/v1/products/{productId}/offers/{offerId} — Atualiza campos parciais de uma oferta. Scope necessário: products:write.
  Body partial (qualquer subset dos campos públicos da oferta): { badge?, price?, prices?, pricePromotional?, pricesPromotional?, paymentMethods?, installments?, interestFeePercentage? (basis points, 1..10000), subscriptionInterval?, subscriptionIntervalCount?, subscriptionCycles?, trialDays?, setupFee?, setupFees?, shortDescription?, longDescription? }. Campos read-only (id, slug, status, defaultCurrency, billingType) são rejeitados pelo schema strict.
  Response 200: { success: true, data: { id (offerId), ...campos atualizados } }. Campos não enviados no body são preservados.
  Erros:
    400 VALIDATION_ERROR — body fora do schema (ex: interestFeePercentage = 0 ou > 10000, campo extra read-only)
    400 FEE_BELOW_FLOOR — interestFeePercentage abaixo do mínimo do gateway. Response body: { error: { code: "FEE_BELOW_FLOOR", message: "mínimo de N%", details: { minPercentage: N } } } onde N é o floor em pontos percentuais (ex: 3 = 3%). O floor é definido pelo admin por gateway e a validação usa o MAX dos gateways habilitados na organização.
    401 UNAUTHORIZED — chave inválida ou sem scope products:write
    404 NOT_FOUND — productId/offerId não pertence à organização autenticada (ou inexistente)
  Idempotência: PATCH é idempotente para o mesmo body. Re-envio retorna a mesma offer atualizada.
  Use case típico: definir interestFeePercentage para customizar juros de parcelamento da oferta. Default 300 bps (3% a.m.) aplica via fallback hardcoded do checkout quando o campo é null.

### Events
GET https://navenaut.com/api/public/v1/events — Lista eventos (cursor, since, type filter)
  Query: cursor?, since?, type?, limit?
  Response: { items: [{ id: "evt_*", type, payload, createdAt }], nextCursor? }
GET https://navenaut.com/api/public/v1/events/{id} — Busca evento por publicId (evt_*)

### Subscriptions
GET https://navenaut.com/api/public/v1/subscriptions/invoices — Lista faturas de assinatura da organização. Scope necessário: subscriptions:read.
  Query: subscriptionId?, status? (pending|paid|failed|refunded|cancelled), startDate? (ISO 8601), endDate? (ISO 8601), page? (default 1), pageSize? (default 20, máx 100).
  Response: { success: true, data: { items[], total, page, pageSize, totalPages } }
  Cada item: { id, object: "subscription_invoice", subscriptionId, productId, customerId (null), status, amount (centavos), currency, periodStart (ISO), periodEnd (ISO), renewalCount, paidAt (ISO|null), createdAt (ISO) }
  renewalCount: posição ordinal da renovação (1 = primeira renovação).
  Use este endpoint para detectar renovações pagas quando não houver webhook subscription.renewed configurado.

### Webhooks
POST https://navenaut.com/api/public/v1/webhooks/create — Cria endpoint de webhook
  Body: { url, events: ["transaction.paid", ...], headers?: {} }
GET https://navenaut.com/api/public/v1/webhooks/list — Lista endpoints configurados
PATCH https://navenaut.com/api/public/v1/webhooks/update — Atualiza endpoint (url, events, headers)
DELETE https://navenaut.com/api/public/v1/webhooks/delete — Remove endpoint

Eventos disponíveis:
- transaction.paid, transaction.failed, transaction.refunded, transaction.partially_refunded, transaction.disputed
- subscription.created, subscription.updated, subscription.cancelled, subscription.renewed
- product.created, product.updated
- withdrawal.requested — saque solicitado (org ou sub-conta)
- withdrawal.approved — saque aprovado pelo admin (transferência manual/crypto)
- withdrawal.processing — transferência iniciada via gateway
- withdrawal.completed — valor creditado no recebedor
- withdrawal.failed — falha na transferência (data.failureReason explica)
- withdrawal.cancelled — saque cancelado (pelo produtor ou admin)

Payload outbound de saques: { event, timestamp, data: { withdrawalId, amount, netAmount?, fee?, currency, ...} }
Saques de connected_account incluem `data.connectedAccountId`.

---

## Error Envelope
Todos os erros seguem:
{ success: false, error: { code: "UPPER_SNAKE", message: "...", docs_url: "...", details?: [] } }

Códigos comuns: VALIDATION_ERROR (422), UNAUTHORIZED (401), INSUFFICIENT_SCOPES (403),
NOT_FOUND (404), RATE_LIMIT_EXCEEDED (429), IDEMPOTENCY_KEY_REUSED (409).

---

## Anti-Patterns (evitar)
AP-01: Reuso errado de external_id — Pagamento atribuído ao cliente errado; dedup retorna o cliente existente sem criar novo, causando contaminação de dados financeiros entre clientes distintos.
AP-02: Bursting sem Idempotency-Key — Pagamentos duplicados cobrados do cliente final; chargebacks e disputas; 409 IDEMPOTENCY_KEY_REUSED se o mesmo UUID for reusado com body diferente.
AP-03: Chaves de teste (sk_test_*) em ambiente de produção — Transações de teste aparecem em relatórios financeiros reais; webhooks outgoing disparam para endpoints de produção com payloads de simulador; potencial suspensão automática por anomalia.
AP-04: PAN/CVV em custom headers de webhook — Dados de cartão em texto claro no webhook_logs.headers; violação PCI-DSS nível L1; exposição em logs de aplicação e qualquer sistema de observabilidade conectado ao DB.

---

## Referências
Playbook completo: docs/api/INTEGRATION_PLAYBOOK.md
Esta documentação: https://navenaut.com/api/public/v1/llm.txt
