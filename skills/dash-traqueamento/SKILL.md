---
name: dash-traqueamento
description: Arruma o traqueamento de um funil de infoproduto e monta um painel próprio que cruza o gasto do Meta Ads com as vendas por campanha, conjunto e anúncio (gasto, vendas, faturamento, lucro, ROAS, CPA). Faz o diagnóstico (Pixel duplicado, UTMs que se perdem, Purchase em dobro, venda sem origem), instala o rastreio nas páginas, recebe o webhook da plataforma de venda (Hotmart, Kiwify, Naut ou checkout próprio) e opcionalmente manda o Purchase pela API de Conversões. Ative em "arruma meu traqueamento", "dash de traqueamento", "painel de vendas por anúncio", "minhas vendas não aparecem no Meta", "UTM não chega", "pixel duplicado", "/dash-traqueamento".
---

# Dash de traqueamento

Objetivo: o aluno saber **qual anúncio deu lucro**, com número que bate com a plataforma de venda.
Fala em português simples com o aluno. Faz você mesmo tudo que der; pede para ele só o que exige login dele (tokens, painel da plataforma, Gerenciador de Eventos).

Kit nesta pasta (`kit/`):
- `diagnostico.mjs`: raio-x das páginas (Pixels, eventos duplicados, GTM, rastreadores, links de checkout, redirecionamento que apaga UTM).
- `rastreio.js`: vai nas páginas. Guarda UTMs/fbclid 30 dias, registra a visita e põe `sck` + UTMs no link do checkout.
- `servidor.mjs`: Node 18+, sem dependências. Recebe visitas e webhooks, liga venda → visita → anúncio, puxa o gasto do Meta, manda Purchase pela API de Conversões (opcional) e serve o painel.
- `painel.html`: o painel (senha, períodos, campanhas/conjuntos/anúncios, saúde do traqueamento).
- `.env.exemplo`: configuração.
- `referencias/plataformas.md`: padrão de UTM do Meta, onde cadastrar o webhook em cada plataforma, o que cada uma devolve, hospedagem.

## Passo 1 · Entender a operação (antes de mexer)

Pergunte só o que faltar:
1. Onde vende (Hotmart, Kiwify, Naut, outra, checkout próprio)?
2. Links das páginas do funil (anúncio → página → checkout → obrigado).
3. O que está "bagunçado": venda que não aparece no Meta, número do Meta diferente da plataforma, UTM sumindo, Pixel duplicado, várias ferramentas ao mesmo tempo?
4. Já usa alguma ferramenta de UTM (Utmify, Stape, GTM)? Se usa e funciona, **não instale outra em cima**: rastreador duplo é a bagunça mais comum.

## Passo 2 · Diagnóstico

1. `node kit/diagnostico.mjs <url1> <url2> ...` em todas as páginas.
2. Se tiver navegador (Claude in Chrome), abra a página com `?utm_source=teste&utm_content=teste|123`, clique até o checkout e confira:
   - a URL do checkout chegou com as UTMs/`sck`?
   - na aba Rede, filtrando `facebook.com/tr`, cada evento dispara **1 vez** e com o Pixel certo?
3. No Gerenciador de Anúncios, confira se os anúncios têm o **padrão de UTM** (ver `referencias/plataformas.md`). Sem o `{{ad.id}}` no `utm_content` não dá para ligar venda a anúncio.
4. Na plataforma de venda, veja se ela já manda o Purchase para o Pixel (integração nativa). Isso decide se a nossa API de Conversões fica ligada ou não.

Entregue ao aluno uma lista curta: **o que está certo, o que está errado, o que vamos mudar**, em ordem de impacto. Peça o "pode" antes de mexer nas páginas dele.

Erros clássicos para procurar:
- Pixel iniciado 2x (no código **e** no GTM/plugin) → todo evento em dobro.
- Purchase disparando em página que não é de obrigado, ou no obrigado **e** pela plataforma → vendas infladas.
- Redirecionamento (encurtador, `www`, http→https, página de pressel) que apaga a query string → venda sem origem.
- Botão de checkout que monta o link por JavaScript sem repassar as UTMs.
- Mais de uma ferramenta de UTM brigando pelo mesmo parâmetro (`src`/`sck`).
- Anúncio sem parâmetro de URL, ou com nome em vez de id.

## Passo 3 · Arrumar

1. **Padrão de UTM** em todos os anúncios ativos (o aluno cola no campo "Parâmetros de URL"; dá para aplicar em massa).
2. **Servidor**: copie `kit/` para a pasta do projeto, `cp .env.exemplo .env`, preencha `PAINEL_SENHA` e `WEBHOOK_SEGREDO` (gere você), suba e teste com `node servidor.mjs`. Hospedagem: ver `referencias/plataformas.md`. Precisa de disco persistente (os dados ficam em `dados/*.jsonl`).
3. **Páginas**: em todas as páginas do funil, antes do `</body>`:
   ```html
   <script>window.RASTREIO = { servidor: "https://SEU-SERVIDOR" };</script>
   <script src="https://SEU-SERVIDOR/rastreio.js" defer></script>
   ```
   Botão que abre checkout por JS: `location.href = rastreio.link(urlDoCheckout)`.
   Checkout próprio: mande `rastreio.dados()` no metadata da venda.
   Preencha `ORIGENS` no `.env` com os domínios das páginas.
4. **Webhook** na plataforma: `https://SEU-SERVIDOR/webhook/<hotmart|kiwify|naut|generico>?k=WEBHOOK_SEGREDO`, eventos de compra aprovada **e** reembolso/chargeback.
5. **Limpeza**: tire Pixel duplicado, Purchase fora do obrigado e rastreador sobrando. Mostre o antes/depois.

## Passo 4 · Ligar o Meta

- **Gasto (obrigatório para o painel)**: `META_TOKEN` com `ads_read` (Usuário do Sistema no Gerenciador de Negócios → gerar token → marcar a conta de anúncios) e `META_CONTA`. O aluno gera e cola direto no `.env` ou nas variáveis do servidor; **você não digita token dele em lugar nenhum** e ele não deve mandar token por chat.
- **API de Conversões**: só ligue (`CAPI_LIGADA=sim`, `PIXEL_ID`, `CAPI_TOKEN`) se a plataforma **não** manda o Purchase sozinha. Teste com `CAPI_TESTE` (código do Gerenciador de Eventos → Testar eventos) e apague o código depois. O `event_id` é `compra-<plataforma>-<id da venda>`: se a página de obrigado também dispara Purchase pelo Pixel, use esse mesmo id lá para o Meta deduplicar.

## Passo 5 · Validar (não pule)

1. Faça uma compra de teste (ou peça uma venda real/cupom 100%) entrando por um link com UTMs no padrão.
2. `dados/brutos.jsonl` tem o webhook cru: **confira se os campos que o `servidor.mjs` lê existem com esse nome** (id, status, valor, e-mail, `sck`/metadata). Os modelos de Hotmart/Kiwify/Naut seguem a documentação pública, mas plataformas mudam: ajuste a função da plataforma em `PLATAFORMAS` se algum campo vier diferente. Na Kiwify, confira se o valor vem em centavos.
3. Resposta do webhook deve dizer `origem: "anúncio"`. Se disser `"sem origem"`, o `sck`/UTM não chegou no checkout: volte ao Passo 2.
4. No painel (`https://SEU-SERVIDOR/`), confira a venda na linha do anúncio certo e o bloco de saúde ("Vendas ligadas a um anúncio" perto de 100% depois de uns dias).
5. Compare o total do dia com a plataforma. Diferença = venda sem webhook (reenviar) ou venda de outra origem (aparece separada).

## Regras

- Não prometa que o número vai bater 100% com o Meta: o Meta usa janela de atribuição e modelagem; o painel conta a venda real pelo último clique registrado. Explique isso ao aluno.
- Dados de cliente: o servidor guarda só e-mail e telefone **em hash** (SHA-256), que é o que a API de Conversões usa. Não guarde nome, CPF nem endereço. Avise o aluno para citar a API de Conversões/cookies na política de privacidade.
- Token, senha e segredo ficam no `.env`/variáveis do servidor, nunca no código, no GitHub ou no chat.
- Não edite página publicada do aluno sem ele aprovar a lista de mudanças.
- Lucro do painel = faturamento − gasto com anúncio. Taxa da plataforma, imposto e custo de produto não entram (diga isso ao mostrar).
