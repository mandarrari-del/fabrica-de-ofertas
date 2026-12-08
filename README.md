# Fábrica de Ofertas · skills do Claude Code para subir um infoproduto

O conjunto de skills que eu uso para criar as ofertas e os sites dos meus produtos: da oferta (ou de uma oferta que já está rodando) até a página no ar, o **checkout da [Naut](https://navenaut.com)** funcionando, os criativos e o traqueamento. Tudo em português.

Exemplo real de site com vídeo andando na rolagem: **[visioo.space](https://visioo.space)**.

## 🆕 Atualizações recentes

As mais novas ficam em cima. Histórico completo em [NOVIDADES.md](NOVIDADES.md).

| Data | O que chegou | Onde |
|---|---|---|
| 08/12/2026 | **Naut na API /v1** ([docs.navenaut.com](https://docs.navenaut.com)): chave única `NAUT_API_KEY` (Bearer), cobrança por `POST /v1/charges`, cartão por token do SDK, webhook `sale.paid` com assinatura `x-naut-signature`. `naut.mjs` com comandos novos (`teste-pix`, `cobranca`, `venda`, `saldo`, `planos`, `conferir-webhook`) e o painel de traqueamento lendo o webhook novo | [passo a passo](skills/fabrica-de-ofertas/referencias/naut-via-api.md) · [naut.mjs](skills/fabrica-de-ofertas/scripts/naut.mjs) · [traqueamento](skills/dash-traqueamento/kit/servidor.mjs) |

## Como funciona

Você digita `/fabrica-de-ofertas` e ela puxa as outras skills na ordem:

```
oferta ──► página ──► checkout Naut ──► criativos ──► traqueamento
```

| Etapa | Skill | O que faz |
|---|---|---|
| Oferta | `modelar-oferta` | raio-x de uma oferta que já roda na Biblioteca de Anúncios e uma versão sua, melhorada (sem copiar) |
| Oferta | `funil-quiz-saude` | pesquisa de nichos de saúde com nota e fontes |
| Página | `funil-quiz-saude` | funil de quiz com 28–35 telas, página de vendas, 3 planos e VSL |
| Página | `site-scroll-apple` | site estilo Apple, com o vídeo andando conforme a rolagem |
| Checkout | `fabrica-de-ofertas` | **coloca a oferta na sua Naut pela API**: acha os ids, acerta preço, Pix/cartão/boleto, parcelas e descrições, cria o webhook e liga os botões. A documentação oficial da API vem junto ([naut-api-oficial.md](skills/fabrica-de-ofertas/referencias/naut-api-oficial.md)) |
| Traqueamento | `dash-traqueamento` | Pixel sem duplicar, webhook da Naut, API de Conversões e painel gasto x venda por anúncio |
| Tudo | `fabrica-de-ofertas` | o maestro: conversa, ordem das etapas, checklist e instalação do que faltar |

E as de **terceiros** que a fábrica usa (baixadas da fonte oficial, não copiadas aqui): `frontend-design` (Anthropic), `ui-ux-pro-max`, `hyperframes` (HeyGen), `remotion`, `vortex-edicao` e `recriar-carrossel`. Lista com links e licenças: [terceiros.md](skills/fabrica-de-ofertas/referencias/terceiros.md).

## Instalar

```bash
git clone https://github.com/mandarrari-del/fabrica-de-ofertas.git
cd fabrica-de-ofertas
bash instalar.sh
```

Ou peça ao Claude Code: *"Instala essa skill pra mim: https://github.com/mandarrari-del/fabrica-de-ofertas"*.

Só as skills deste repositório, sem as de terceiros: `bash instalar.sh --so-pacote`.

Depois abra uma **conversa nova** e digite `/fabrica-de-ofertas`.

## Requisitos

- [Claude Code](https://claude.com/claude-code)
- Node 18+, git, ffmpeg e webp (`brew install node git ffmpeg webp`)
- Conta na [Naut](https://navenaut.com) para receber (Pix sem taxa para o produtor; cartão e boleto 5,99% + R$ 0,99)
- Algumas skills pedem chaves próprias (ElevenLabs para narração, por exemplo). Elas ficam no `.env` de cada skill; nunca cole chave no chat.

## Regras que as skills seguem

- Modelar é usar a estrutura que funciona: texto, imagens e marca são sempre novos.
- Nada de promessa de cura ou de faturamento.
- Nada é publicado, nenhum crédito pago é gasto e nenhuma campanha sobe sem você mandar.

## Licença

MIT para as skills deste repositório. As skills de terceiros seguem a licença de cada autor. A marca Visioo no exemplo do `site-scroll-apple` serve só para demonstração.
