# Planos, checkout pela Naut, Pixel e UTMs

A [Naut](https://navenaut.com) é a plataforma de pagamento para infoprodutores: checkout, área de membros, Pix e saque num painel só. No Pix o produtor não paga taxa; cartão e boleto 5,99% + R$ 0,99; sem mensalidade. Documentação da API /v1: https://docs.navenaut.com (para agentes: https://docs.navenaut.com/llms.txt)

## Caminho A: link do checkout (padrão, sem servidor)

### No painel da Naut (o dono faz, porque exige login)
1. Entrar em https://dash.navenaut.com → **Produtos → Novo produto** (tipo curso/infoproduto; vincule a área de membros se o produto for entregue lá).
2. Dentro do produto, **uma oferta por plano** do site (mesmos preços).
3. Copiar o link de cada oferta: `https://pay.navenaut.com/<CODIGO_DO_PRODUTO>?offer=<CODIGO_DA_OFERTA>`
4. **Integrações → Facebook Pixel**: ID do Pixel e token da API de Conversões. A compra (Purchase) sai pela própria Naut.

### No site
Cada plano do `config.js` recebe o link em `checkout`:

```js
{ nome: "Completo", preco: "R$ 97", valor: 97, destaque: true,
  itens: ["…"], checkout: "https://pay.navenaut.com/ABC123?offer=XYZ" }
```

O motor já:
- guarda as UTMs da chegada (`utm_source`, `utm_medium`, `utm_campaign`, `utm_content`, `utm_term`, `fbclid`, `src`, `sck`) e **cola no link do checkout** no clique;
- dispara `InitiateCheckout` no Pixel (se `pixel` estiver preenchido), com o nome e o valor do plano.

## Caminho B: checkout dentro do site pela API (avançado)

Só se o dono pedir para não sair da página. Exige servidor (Cloudflare Functions, Vercel, Render…). A chave de API (`NAUT_API_KEY`, `naut_test_`/`naut_live_`, no cabeçalho `Authorization: Bearer`) fica **só** nas variáveis do servidor, colada pelo dono. Cobrança: `POST https://api.navenaut.com/v1/charges` com `productRef`, `offerRef`, `method`, `buyer` e o cabeçalho `idempotency-key` novo por tentativa (o preço é o da oferta na Naut); Pix nasce `pending` com `payable.emv` e `payable.qrImageUrl`, e a confirmação vem pelo webhook `sale.paid` (assinatura `x-naut-signature`). Cartão só por token do SDK da Naut no navegador. Modelo pronto de servidor: skill `/vsl-dinamica`. Detalhes na documentação oficial acima.

## A seção de planos que converte

- 1 a 3 planos; o do meio com `destaque: true`.
- Preço grande; "de" riscado (`de`) **só se esse preço existiu de verdade**.
- 3 a 5 itens por plano, concretos ("30 vídeos por mês", não "muito mais").
- Garantia com prazo e regra clara (no Brasil, 7 dias de arrependimento é lei para compra on-line).
- Linha de pagamento: "Pagamento seguro pela *Naut*: Pix na hora ou cartão."

## Checklist antes de anunciar
- [ ] Uma oferta na Naut por plano, com o mesmo preço do site
- [ ] Cada botão abre a oferta certa, com as UTMs na URL
- [ ] Pixel + API de Conversões ligados nas Integrações da Naut
- [ ] Uma compra de teste confirmada (e o e-mail de acesso recebido)
