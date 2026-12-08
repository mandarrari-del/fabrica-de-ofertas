# Colocar a oferta na Naut

Quando a oferta estiver aprovada, **ofereça**: "Quer que eu deixe essa oferta pronta para vender na sua Naut?". Só siga com o sim.

Documentação oficial: https://docs.navenaut.com (para agentes: https://docs.navenaut.com/llms.txt; tudo num arquivo: https://docs.navenaut.com/llms-full.txt). Cópia das páginas que usamos: `naut-api-oficial.md`. Se a cópia tiver mais de 30 dias, baixe de novo e confira o Changelog.

## O que é API e o que é painel (API /v1)

| Pela API (`https://api.navenaut.com`, `Authorization: Bearer $NAUT_API_KEY`) | Só no painel (https://dash.navenaut.com) |
|---|---|
| Cobrar produto cadastrado: Pix, cartão, boleto (`POST /v1/charges`) | **Criar e editar produtos**, preço base, order bump e afiliados |
| Consultar cobrança (`GET /v1/charges/{id}`) e venda (`GET /v1/sales/{chargeId ou saleCode}`) | **Criar as ofertas** (um preço por plano/upsell) e copiar o link `?offer=` |
| Cancelar Pix/boleto não pago, estornar venda paga | **Criar as chaves de API** (`naut_test_`/`naut_live_`) e escolher escopos e produtos |
| Saldo (`GET /v1/balance`) | **Cadastrar webhooks**, ver entregas, reenviar e girar o segredo |
| Planos de **assinatura** (`/v1/products/{productRef}/offers`) e assinaturas | Saques e extrato; Pixel do Meta em Integrações |
| Carrinho com preço da loja (`/v1/orders`, beta, pedir liberação) | Chave publicável (`pk_`) para cartão no navegador: pedir ao suporte |

A API antiga (`navenaut.com/api/public/v1`, `X-Public-Key`/`X-Secret-Key`, `/payments/create`, `transaction.paid`) foi substituída: não use.

## Passo a passo

1. **A pessoa, no painel:** Produtos → Novo produto (nome da oferta nova, preço base, área de membros, order bump se houver) → uma **oferta** por plano/upsell com o preço aprovado. Copia o **UUID do produto** e o **código de cada oferta** (`?offer=`).
2. **Chave (só se for cobrar pelo servidor ou consultar vendas):** painel → Chaves de API → chave **de teste** `naut_test_` com `charges:write` e `charges:read`. A pessoa cola no `.env` do projeto, ela mesma:
   ```
   NAUT_API_KEY=naut_test_...
   ```
   Nunca peça a chave no chat, nunca imprima, nunca coloque em HTML/JS do navegador nem no Git (`.env` no `.gitignore`).
3. **Ligar a página:**
   - **Simples (sem servidor), o padrão:** cada botão leva ao link do checkout da oferta, `https://pay.navenaut.com/<codigo-do-produto>?offer=<codigo-da-oferta>`, repassando as UTMs. Confira abrindo uma vez.
   - **Dentro da página (com servidor):** `POST /v1/charges` no servidor, com `idempotency-key` (UUID novo a cada tentativa), `productRef`, `offerRef`, `method` e `buyer` {`name`, `email`, `phone`, `document`}. Pix volta em `payable.emv` + `payable.qrImageUrl` e nasce `pending`; só vale com o webhook `sale.paid`. Cartão: o número nunca passa pelo servidor; o SDK da Naut gera um token no navegador (guia "Cartão no navegador"). Modelo pronto: skill `/vsl-dinamica` (`modelo/servidor/servidor.mjs`).
4. **Webhook de venda** (se houver servidor: entrega própria, traqueamento): a pessoa cadastra no painel → Webhooks a URL `https://SEU-SERVIDOR/webhook/naut` (https público), assina `sale.paid`, `sale.refunded`, `sale.chargeback` e guarda o segredo no `.env`. O servidor confere `x-naut-signature` = `sha256=` + HMAC-SHA256 de `"<x-naut-timestamp>.<corpo cru>"`, recusa mais de 300 s de diferença e descarta `id` repetido. Para conferir uma assinatura na mão: `node scripts/naut.mjs conferir-webhook ...`.
5. **Teste** com a chave de teste:
   ```bash
   node scripts/naut.mjs teste-pix <UUID-do-produto> [codigo-da-oferta]   # cria um Pix de teste
   node scripts/naut.mjs cobranca <chargeId>                              # estado
   node scripts/naut.mjs venda <chargeId>                                 # comprador, oferta, itens
   ```
   No sandbox não existe rota para marcar o Pix como pago: use os cartões de teste (guia "Cartão: testes, erros e versões") e o reenvio de webhook do painel. Depois a pessoa troca para `naut_live_` (nunca misturar) e faz uma compra real de valor baixo.

## Erros comuns (decida pelo `code`, nunca pela mensagem)

| Código | O que fazer |
|---|---|
| 401 `UNAUTHORIZED` | cabeçalho `Authorization: Bearer <chave>`, chave revogada ou sem o escopo; a pessoa gera outra no painel |
| 400 `V1_IDEMPOTENCY_KEY_REQUIRED` / `V1_IDEMPOTENCY_KEY_TOO_LONG` | mande `idempotency-key` de até 41 caracteres (um UUID) |
| 409 `V1_IDEMPOTENCY_BODY_MISMATCH` | mesma chave com corpo diferente: gere uma chave nova para a nova tentativa |
| 404 `V1_CHARGE_NOT_FOUND` | produto ou oferta errados, arquivados ou fora dos produtos da chave |
| 402 `V1_CHARGE_CARD_DECLINED` | cartão recusado: mensagem genérica e ofereça Pix |
| 409 `V1_CHARGE_IN_PROGRESS` | repita com a MESMA chave depois do `Retry-After` |
| 429 `API_KEY_RATE_LIMITED` | espere o `Retry-After`; não fique consultando, o webhook avisa |
| 503 `SANDBOX_UNAVAILABLE` | ambiente de teste fora; repetir com a chave de teste não resolve |
