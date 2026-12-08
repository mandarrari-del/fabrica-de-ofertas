# Referências

## Padrão de UTM do Meta (campo "Parâmetros de URL" do anúncio)

```
utm_source=FB&utm_campaign={{campaign.name}}|{{campaign.id}}&utm_medium={{adset.name}}|{{adset.id}}&utm_content={{ad.name}}|{{ad.id}}&utm_term={{placement}}
```

- O `|id` no fim é o que liga a venda ao anúncio, mesmo se o nome mudar. O servidor lê o número depois do `|`.
- É o mesmo padrão usado por Utmify e outras ferramentas: se o aluno já usa, não precisa trocar.
- Aplicar em massa: Gerenciador de Anúncios → selecionar os anúncios → Editar → Rastreamento → Parâmetros de URL.
- Link do anúncio deve ir direto para a página (sem encurtador). Se houver pressel/página intermediária, ela também precisa do `rastreio.js`.

## Plataformas de venda

O `rastreio.js` coloca `sck=<código da visita>` (e as UTMs) no link do checkout. Cada plataforma devolve isso no webhook de um jeito:

| Plataforma | Onde cadastrar o webhook | Onde volta a origem | Rota |
|---|---|---|---|
| Hotmart | Ferramentas → Webhook (API e notificações) → versão 2.0 | `data.purchase.origin.sck` / `src` | `/webhook/hotmart` |
| Kiwify | Apps → Webhooks | `TrackingParameters` (`sck`, `src`, `utm_*`) | `/webhook/kiwify` |
| Naut | Painel → Webhooks: `sale.paid`, `sale.refunded`, `sale.chargeback` (docs.navenaut.com/guias/webhooks). Ponha o segredo exibido em `NAUT_WEBHOOK_SECRET`: o servidor confere `x-naut-signature` | Pelo checkout da Naut a venda não traz UTM: a origem vem da visita (e-mail/telefone) e do Pixel/CAPI nas Integrações da Naut. `metadata` só existe em pedidos da API de pedidos | `/webhook/naut` |
| Outra / checkout próprio | — | mande no formato `generico` abaixo | `/webhook/generico` |

Eventos a marcar: compra aprovada/completa **e** reembolso/chargeback (para o painel tirar a venda).

Formato `generico` (POST JSON):
```json
{ "id": "123", "status": "paid", "valor": 97.0, "data": "2026-11-26T14:00:00-03:00",
  "email": "cliente@exemplo.com", "telefone": "11999999999", "produto": "Nome",
  "rastreio": { "rastreio_id": "v...", "utm_source": "FB", "utm_content": "Anúncio 1|1234567890" } }
```

Plataforma que só repassa `src`/`utm_*` (sem `sck`): o servidor também procura o código da visita em `src`/`xcod` e, sem visita, usa as UTMs que vierem direto.

**Sempre confira o 1º webhook real em `dados/brutos.jsonl`** e ajuste a função da plataforma em `servidor.mjs` (`PLATAFORMAS`) se um campo tiver outro nome. Campos mudam entre versões.

## Purchase em dobro (decidir a API de Conversões)

- Hotmart e Kiwify têm integração própria de Pixel/API de Conversões no produto. Se estiver ligada lá, deixe `CAPI_LIGADA=nao` aqui.
- Se a página de obrigado dispara `fbq('track','Purchase')` **e** a plataforma também manda → duplicado. Fica só um, ou os dois com o mesmo `eventID`.

## Token do Meta (gasto)

Gerenciador de Negócios → Configurações → Usuários do sistema → Adicionar (Admin) → Atribuir ativos: a conta de anúncios → Gerar token (permissão `ads_read`; para a API de Conversões, o token do Gerenciador de Eventos → Configurações → "Gerar token de acesso" do Pixel). O aluno cola direto no `.env`/variáveis do servidor.

## Hospedagem do servidor

Precisa de Node 18+ e **disco que não apaga** (os dados ficam em arquivos):
- **Render**: Web Service → Start command `node servidor.mjs` → adicionar Disk montado em `/var/data` e `DADOS_DIR=/var/data`. Variáveis do `.env` em Environment.
- **Railway**: serviço Node + Volume montado em `/data`, `DADOS_DIR=/data`.
- **VPS** (qualquer): `node servidor.mjs` com pm2/systemd atrás de HTTPS (Caddy).
- Plano grátis que "dorme" perde webhook: use plano pago ou VPS.

Domínio: um subdomínio tipo `rastreio.dominiodoaluno.com` deixa o script mais confiável que `*.onrender.com`.
