# Novidades

## 08/12/2026 · Naut na API /v1
- Todas as skills seguem a documentação nova da Naut (https://docs.navenaut.com): endereço `api.navenaut.com`, uma chave só (`NAUT_API_KEY`, `naut_test_`/`naut_live_`) em `Authorization: Bearer`.
- `fabrica-de-ofertas`: `naut-via-api.md` reescrito (o que é API e o que é painel: produtos, ofertas avulsas, chaves e webhooks agora só no painel); `naut-api-oficial.md` com a cópia nova da documentação; `scripts/naut.mjs` com `teste-pix`, `cobranca`, `venda`, `saldo`, `planos` e `conferir-webhook`.
- `dash-traqueamento`: `/webhook/naut` lê o evento `sale.paid` / `sale.refunded` / `sale.chargeback`, soma os itens (principal + bump) e confere a assinatura `x-naut-signature` com `NAUT_WEBHOOK_SECRET`; o CPF não fica gravado nem no bruto.
- `funil-quiz-saude`, `site-scroll-apple` e `modelar-oferta`: Caminho B (checkout dentro da página) por `POST /v1/charges`, cartão por token do SDK e webhook `sale.paid`.
- Saiu tudo da API antiga (`navenaut.com/api/public/v1`, `X-Secret-Key`, `/payments/create`, `transaction.paid`, simuladores de Pix).
