// CONFIGURAÇÃO DO FUNIL: troque aqui marca, preços, links da Naut e Pixel.
window.CONFIG = {
  marca: "Método Exemplo",            // nome do produto/método
  corDestaque: "#2f7d5b",             // cor dos botões e destaques
  corFundo: "#ffffff",
  pixel: "",                          // ID do Pixel do Meta (vazio = desligado)

  garantia: {
    nome: "Garantia Passo Leve",
    dias: 30,
    texto: "Se em 30 dias você não sentir diferença, devolvemos 100% do valor. Sem perguntas."
  },

  // Um plano por oferta criada na Naut. checkout = link da oferta (pay.navenaut.com/...).
  // "de" = preço riscado: só use se for um preço que realmente existiu (senão é propaganda enganosa). null = não mostra.
  planos: [
    { id: "p1", nome: "1 mês", preco: 39.90, de: null, parcelas: 3, itens: ["Plano diário de 10 min", "Área de membros"], checkout: "" },
    { id: "p3", nome: "3 meses", preco: 59.90, de: null, parcelas: 6, destaque: true, selo: "Mais escolhido",
      itens: ["Tudo do plano de 1 mês", "Ajustes por fase", "Bônus: guia de alongamentos"], checkout: "" },
    { id: "p6", nome: "6 meses", preco: 97.00, de: null, parcelas: 12, itens: ["Tudo do plano de 3 meses", "Programa de manutenção"], checkout: "" }
  ],

  // Página de vendas (tela final). Listas vazias não aparecem.
  oferta: {
    duracao: "Programa de 21 dias",
    recebe: [
      { t: "Plano diário guiado", d: "Exercícios de 10 minutos em vídeo, no celular." },
      { t: "Ajuste ao seu perfil", d: "O plano muda conforme as suas respostas." },
      { t: "Acompanhamento do progresso", d: "Marque cada dia e veja sua evolução." }
    ],
    bonus: [{ t: "Guia de alongamentos", d: "Para fazer antes de dormir." }],
    depoimentos: [],                  // SÓ depoimentos reais e autorizados: { t: "texto", nome: "Maria, 58" }
    faq: [
      { p: "Preciso de algum equipamento?", r: "Não. Tudo é feito em casa, com uma cadeira." },
      { p: "Como recebo o acesso?", r: "Logo após o pagamento, pelo e-mail que você cadastrou." },
      { p: "E se não funcionar para mim?", r: "Você tem a garantia: devolvemos 100% do valor." },
      { p: "Substitui o meu médico?", r: "Não. O programa complementa o acompanhamento profissional." }
    ]
  },

  vsl: { src: "", capa: "" },         // vídeo da VSL (mp4) e imagem de capa; vazio = pula a VSL

  rodape: {
    empresa: "",                      // razão social e CNPJ
    termos: "termos.html",
    privacidade: "privacidade.html",
    reembolso: "reembolso.html",
    aviso: "Este programa não substitui acompanhamento médico. Em caso de dor forte, piora ou sintomas novos, procure um profissional de saúde."
  }
};
