# Colocar a oferta na Naut pela API

Quando a oferta estiver aprovada, **ofereça**: "Quer que eu coloque essa oferta na sua Naut pela API?". Só siga com o sim.

Documentação completa: `naut-api-oficial.md` (cópia) e a fonte sempre atualizada https://navenaut.com/api/public/v1/llm.txt. Se a cópia tiver mais de 30 dias, baixe de novo antes de começar.

## O que a API faz e o que não faz

| Faz pela API | Precisa do painel (a pessoa, 2 minutos) |
|---|---|
| Listar produtos e ofertas (`GET /products`) | **Criar o produto** (a API não cria produto) |
| Ajustar cada oferta: preço, preço promocional, Pix/cartão/boleto, parcelas, juros, descrições (`PATCH /products/{id}/offers/{offerId}`) | **Criar uma oferta por plano** dentro do produto (vazia ou com qualquer preço; a API acerta) |
| Criar o webhook de venda (`POST /webhooks/create`) | Vincular a área de membros ao produto, se for entregar lá |
| Cobrar dentro da página, com bump e upsell (`POST /payments/create` com `items[]`) | Gerar as chaves e colar no `.env` |
| Testar no modo teste (`/testing/simulate_pix_paid/{id}`) | Pixel do Meta em Integrações |

## Passo a passo

1. **A pessoa no painel** (https://dash.navenaut.com): Produtos → Novo produto (nome da oferta nova) → uma oferta por plano + uma para cada order bump/upsell. Configurações → API → gerar chaves **de teste** primeiro (`pk_test_`/`sk_test_`) com os scopes `products:read`, `products:write`, `webhooks:write`, `payments:write`.
2. **Chaves:** a pessoa cria um `.env` na pasta do projeto, ela mesma, com:
   ```
   NAUT_PUBLIC_KEY=pk_test_...
   NAUT_SECRET_KEY=sk_test_...
   ```
   Nunca peça a chave no chat, nunca imprima, nunca coloque em HTML/JS do navegador nem no Git (`.env` no `.gitignore`).
3. **Achar os IDs:** `node scripts/naut.mjs produtos` (lista produto, ofertas, ids e o link de checkout de cada uma).
4. **Ajustar as ofertas:** monte um JSON por oferta a partir da oferta aprovada e aplique:
   ```bash
   node scripts/naut.mjs ajustar-oferta <productId> <offerId> oferta-completo.json
   ```
   Exemplo de `oferta-completo.json` (valores em **centavos**):
   ```json
   { "price": 4700, "pricePromotional": 2700,
     "paymentMethods": ["pix", "credit_card", "boleto"],
     "installments": 3,
     "shortDescription": "Método X em 7 dias",
     "longDescription": "O que você recebe: ..." }
   ```
   `pricePromotional` só se o preço cheio existiu de verdade. Mostre o resumo antes de aplicar; aplique só com o OK.
5. **Webhook de venda:** se a página tem servidor (traqueamento, entrega própria):
   ```bash
   node scripts/naut.mjs webhook https://SEU-SERVIDOR/webhook/naut
   ```
   Eventos: `transaction.paid`, `transaction.refunded`, `transaction.failed`. Nunca faça polling (mais de 1 consulta a cada 5 s no mesmo recurso suspende a conta).
6. **Ligar a página:**
   - Simples (sem servidor): cada botão leva ao link do checkout que o passo 3 mostrou, `https://pay.navenaut.com/<codigo-do-produto>?offer=<codigo-da-oferta>`, repassando as UTMs. Confira o link abrindo uma vez.
   - Dentro da página (com servidor): `POST /payments/create` no **servidor**, `Idempotency-Key` (UUID novo a cada tentativa), `items[]` com um `primary` e os `bump`/`upsell`; Pix nasce `pending` e só vale com o webhook `transaction.paid`.
7. **Teste:** com as chaves de teste, crie um pagamento e confirme com `POST /testing/simulate_pix_paid/{paymentId}`; veja o webhook chegar. Depois a pessoa troca para `pk_live_`/`sk_live_` no `.env` (nunca misturar teste com produção) e faz uma compra real de valor baixo.

## Erros comuns

| Código | O que fazer |
|---|---|
| 401 / 403 `INSUFFICIENT_SCOPES` | a chave não tem o scope; a pessoa gera outra no painel |
| 404 `NOT_FOUND` | productId/offerId de outra conta ou errado; rode `produtos` de novo |
| 400 `FEE_BELOW_FLOOR` | juros abaixo do mínimo; use o `minPercentage` que voltou |
| 409 `IDEMPOTENCY_KEY_REUSED` | gere um UUID novo para a nova tentativa |
| 429 | espere o tempo de `X-RateLimit-Reset` |
| 501 `LIVE_MODE_PENDING` | `POST /payments` só existe em teste; em produção use `/payments/create` |
