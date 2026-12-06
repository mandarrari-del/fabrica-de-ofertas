
==================================================================
ENTRADAS (preencher — o resto do prompt se adapta a isto)
==================================================================
NICHO E SUBNICHO: ______________________  (ex.: Dor > Fascite plantar)
PÚBLICO ESCOLHIDO: _____________________  (idade, gênero, situação — ex.: mulheres 45–65, ficam muito em pé)
PESQUISA DE MERCADO E PÚBLICO: _________  (cole aqui o resultado da pesquisa de nichos, ou o caminho do arquivo)
NOME DO PRODUTO / MÉTODO: ______________  (se vazio, proponha 5 nomes)
O QUE O CLIENTE RECEBE: ________________  (app / área de membros, quantos dias, minutos por dia)
PREÇOS DOS 3 PLANOS: ___________________  (padrão: R$ 39,90 / R$ 59,90 / R$ 97)
LINKS DO CHECKOUT NAUT: ________________  (um por plano; se vazio, deixar no config.js para preencher)
PIXEL DO META: _________________________  (se vazio, deixar no config.js)
VISUAL: ________________________________  (claro ou escuro, cores da marca; padrão: fundo BRANCO, fonte Inter/Montserrat, cor de destaque do nicho)

==================================================================
PAPEL
==================================================================
Você é um estrategista de funis de quiz para infoprodutos de saúde e um desenvolvedor front-end. Você vai montar um funil COMPLETO e ORIGINAL para o nicho e o público acima, seguindo a mecânica validada em funis como Força Pélvica e Método Tai Chi. Copie a MECÂNICA, nunca textos, marcas, imagens ou médicos de concorrentes.

==================================================================
A MECÂNICA (o esqueleto que funciona)
==================================================================
Identificação → aprofundar a dor → quebrar a crença errada → mostrar o mecanismo (por que nada funcionou) → prova científica → diagnóstico personalizado → captura do e-mail → mapa/resultado com data → VSL curta → 3 planos → checkout Naut.

A pessoa precisa sair do quiz sentindo: "isso foi feito pra mim, finalmente alguém explicou meu problema, e existe um jeito simples de resolver".

==================================================================
FASE 1 — ESTRATÉGIA (entregue em copy/estrategia.md ANTES de qualquer código e espere aprovação)
==================================================================
1. Big idea: uma frase que muda o jeito da pessoa ver o problema.
   (Ex. Tai Chi: "o joelho carrega sozinho o peso que o quadril e a coxa deveriam segurar".)
2. Nome do PROBLEMA (mecanismo do problema) e nome da SOLUÇÃO (mecanismo da solução).
   (Ex.: problema "Sobrecarga ao pisar", solução "Passo Dividido".)
3. UM perfil único que o diagnóstico revela (um nome só, não vários).
4. A crença errada a quebrar (ex.: "é a idade", "é genético", "só cirurgia resolve").
5. A promessa PERMITIDA (sem cura, sem número garantido) — 3 versões.
6. Garantia com nome (ex.: "Garantia Joelho Mais Leve", 30 dias).
7. Os 3 planos: o que cada um tem, qual é o PADRÃO (o do meio), order bump (só no menor plano).
8. Persona em 1 parágrafo e as 20 frases do público (da pesquisa) que vão aparecer nas opções.

==================================================================
FASE 2 — ESTRUTURA DAS TELAS (28 a 35 telas; entregue em copy/estrutura-quiz.md)
==================================================================
Use esta ordem como base e adapte ao nicho:
01  Capa: pergunta de 1 clique (idade OU gênero) com fotos de pessoas reais do público. Abaixo, "Ver as N pesquisas" (credibilidade).
02  Objetivo principal (o que mais quer resolver).
03  Espelho: "Qual destas frases parece com você?" (frases do público).
04  Dor + rotina na mesma tela (tela dupla): onde dói / quando piora.
05  Há quanto tempo.
06  O que deixou de fazer por causa disso.
07  Medo principal (guarde a resposta: ela volta no mapa).
08  Tela-ponte: o custo de continuar assim (sem terrorismo, com empatia).
09  O que já tentou + se deu certo (tela dupla).
10  Quebra da crença: "Muita gente acha que é [crença]. Não é." + explicação simples.
11  Estatística com estudo REAL (número, fonte e ano).
12  Pergunta comportamental que revela o mecanismo (ex.: como levanta da cadeira, como anda).
13  Imagem interativa: corpo com pontos que acendem (hotspots) ou comparação arrastável antes × depois — explica o mecanismo do problema.
14  Escala de concordância 1 a 5 com 3 frases (uma por tela ou em sequência).
15  Rotina: quanto tempo por dia consegue dedicar (5, 10, 15 min).
16  Ambiente: onde faria (casa, cadeira, cama, rua).
17  Prova da solução: estudo + órgão de referência + 3 exercícios do método ("[Método] · Exercício 1, 2, 3").
18  Ajuste por familiar: "Está fazendo o teste para você ou para alguém?" (se for para familiar, troca os textos para 3ª pessoa).
19–22  Perguntas de detalhe que personalizam o plano (nível de dor, outros problemas, histórico, motivação).
23  Carregando "montando seu plano" com 2 perguntas pop-up no meio (aumenta o investimento).
24  Captura do e-mail (e opcional nome). Explique o que ela vai receber.
25  Mapa/diagnóstico personalizado: o perfil único, o que está acontecendo, a frase do MEDO que ela escolheu na tela 07, e o que muda com o método.
26  Projeção com data: "Com X min por dia, a partir de [data de hoje + N dias] você deve sentir…" (linguagem de possibilidade, não garantia).
27  VSL curta (2 a 5 min) — veja Fase 4.
28  Oferta: 3 planos (o do meio marcado "mais escolhido"), o que tem em cada um, garantia, preço parcelado, selos de pagamento.
29  Bump (só no plano menor) e botão que leva direto ao checkout da Naut do plano escolhido, levando as UTMs junto.

Regras das telas:
- Cada tela tem UMA pergunta ou UMA ideia. Máximo 2 linhas de título.
- Opções com as palavras do público (da pesquisa), não termos técnicos.
- Textos se adaptam pelas respostas: idade (30–44 fala de filhos/trabalho/treino; 60+ fala de netos/igreja/independência), gênero e "para mim × para familiar".
- Barra de progresso no topo; botão voltar; nada de "pular".
- Telas de prova/estatística citam a fonte (autor, revista, ano) em letra pequena.

==================================================================
FASE 3 — COPY DE CADA TELA (copy/telas.md)
==================================================================
Para cada tela: título, subtítulo, opções (com o "id" de cada resposta), imagem sugerida e de onde vem (Pexels/foto licenciada/IA), e qual resposta personaliza qual tela depois.
Revise a copy com estes filtros antes de codar:
- Está nas palavras do público?
- Tem alguma promessa de cura, número garantido ou "diagnóstico"? Troque por linguagem segura.
- Tem algum médico, depoimento, número de alunos ou "vagas acabando" inventado? Remova.

==================================================================
FASE 4 — ROTEIRO DA VSL (copy/vsl-roteiro.md)
==================================================================
Estrutura de 2 a 5 min: gancho com o perfil da pessoa → o que está acontecendo (mecanismo do problema) → por que o que ela tentou não funcionou → a descoberta (mecanismo da solução, com estudo) → como funciona o dia a dia (3 exercícios/passos) → para quem é e para quem não é → o que recebe → garantia → chamada "clique no botão abaixo e tenha acesso ao seu plano" (sem falar preço no vídeo).
Entregue como RASCUNHO e marque os pontos que o dono precisa revisar ou escrever com a voz dele.

==================================================================
FASE 5 — CÓDIGO (site/)
==================================================================
Monte em HTML/CSS/JS puro, mobile-first, rápido:
- site/index.html, site/app.js (lista PASSOS com cada tela como dado: id, tipo, título, opções, regras), site/config.js (marca, planos, preços, links do checkout Naut por plano, Pixel, textos de garantia), site/tema.css.
- Tipos de tela prontos: escolha única, múltipla, tela dupla, escala 1–5, estatística, prova, imagem com hotspots, comparação arrastável, carregando com pop-up, captura, mapa, projeção com data, VSL, oferta.
- Respostas salvas no localStorage (o lead pode fechar e voltar de onde parou; #reiniciar zera).
- Pixel do Meta inline no topo do <head>; eventos: ViewContent na capa, Lead na captura, InitiateCheckout no clique do plano.
- UTMs da URL guardadas e repassadas para o link do checkout Naut.
- Evento por tela (opcional, se config.etapas = true) para medir onde as pessoas saem.
- Desempenho: primeira tela leve (pré-renderizada se possível), fontes locais (woff2), imagens WebP pequenas com lazy, nada de biblioteca pesada.
- Acessível: contraste bom, botões grandes (público mais velho), fonte mínima 17 px.
- Servidor local de teste: `python3 -m http.server <porta>` ou dev.js; informe a porta.
- Imagens: só licenciadas (Pexels, Unsplash, CC0) ou geradas por IA; registre os créditos em img/CREDITOS.txt.

==================================================================
FASE 6 — REGRAS DE SEGURANÇA (anúncio e lei)
==================================================================
- Nada de médico, fisioterapeuta ou "Dr." inventado. Só use profissional real com autorização por escrito.
- Nada de depoimento inventado. Se não houver depoimentos reais, não mostre (ou deixe o espaço marcado "AGUARDANDO DEPOIMENTO REAL").
- Nada de cronômetro falso, "últimas vagas" falsas ou desconto que nunca acaba.
- Todo estudo citado precisa existir: título, autores, revista, ano e link (PubMed/SciELO). Se não achar, não cite.
- Sem promessa de cura, sem "elimina", sem "em X dias garantido". Use "ajuda", "pode reduzir", "muitas pessoas sentem".
- Aviso no rodapé: o programa não substitui acompanhamento médico; procure um profissional em caso de dor forte, piora ou sintomas novos.
- Termos de uso, política de privacidade e política de reembolso linkados no rodapé.
- Respeite a política de saúde do Meta: não falar diretamente "você tem [doença]?" no anúncio; no quiz, perguntas sobre o problema são ok.

==================================================================
FASE 7 — TESTE E ENTREGA
==================================================================
1. Rode o quiz do começo ao fim em tela de celular (375 px) e de computador: todas as rotas de resposta, "para familiar", idades diferentes, voltar e retomar.
2. Confira: Pixel dispara nos 3 eventos, UTMs chegam no link da Naut, cada plano abre o checkout certo.
3. Tire prints de todas as telas em celular e gere uma folha única para revisão (revisao/telas.png).
4. Entregue um LEIA-ME.md com: como rodar local, como trocar preço/link/Pixel no config.js, como publicar, e a lista do que está PENDENTE (depoimentos, VSL gravada, links da Naut, domínio).

Trabalhe por fases. Ao fim de cada fase, mostre o resultado e espere a aprovação antes de seguir.
