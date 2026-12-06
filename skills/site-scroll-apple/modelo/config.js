/* ============================================================================
   CONFIG DO SITE · é o único arquivo que você (ou o Claude) precisa editar.
   Exemplo pronto: Visioo (visioo.space), estúdio de vídeos animados com IA.

   Texto entre *asteriscos* vira destaque com a cor da marca.
   Cada cena "heroi" ou "fixa" usa uma pasta gerada pelo kit/frames.sh:
     kit/frames.sh meu-video.mp4 abertura --quadros 120
   ============================================================================ */
window.SITE = {
  titulo: "Visioo · Vídeos animados com IA para a sua marca",

  marca: {
    nome: "visioo",
    tema: "claro",                         // "claro" ou "escuro"
    fundo: "#fbfaf8",
    texto: "#121214",
    suave: "#6e6e73",
    cartao: "#ffffff",
    destaque: "linear-gradient(90deg,#FE8E29,#FE46EE 40%,#6338FB 70%,#28B4FD)", // cor ou degradê
    botao: "#121214",
    botaoTexto: "#ffffff",
    fonte: '"Urbanist", -apple-system, system-ui, sans-serif'
  },

  pixel: "",   // ID do Pixel da Meta. Vazio = desligado.

  menu: {
    links: [
      { texto: "Como funciona", href: "#como" },
      { texto: "Exemplos", href: "#exemplos" },
      { texto: "Planos", href: "#planos" },
      { texto: "Dúvidas", href: "#duvidas" }
    ],
    botao: { texto: "Ver planos", href: "#planos" }
  },

  secoes: [
    /* 1 · HERÓI: o vídeo anda conforme a pessoa rola */
    {
      tipo: "heroi",
      midia: "midia/abertura", quadros: 120, formato: "webp",
      ajuste: "fone",                       // "fone" = dentro de um celular · "tela" = tela cheia
      altura: 420,                          // quanto rolar (em vh) para o vídeo inteiro passar
      escala: { de: .82, ate: .25 },        // o celular cresce no começo
      textos: [
        { de: 0, ate: .22, posicao: "esquerda", titulo: "Vídeos com IA,\n*prontos para impressionar.*", texto: "Você manda o site, a logo e o assunto. A Visioo devolve o vídeo com roteiro, voz, animação e legenda." },
        { de: .3, ate: .55, posicao: "direita", rotulo: "Sem editor", titulo: "Esse vídeo *não* foi feito por um editor.", texto: "Foi feito em código, com a identidade da sua marca." },
        { de: .62, ate: 1, posicao: "esquerda", titulo: "Profissional, animado\nou *em 3D.*", texto: "Escolha o formato e a voz. Em poucos cliques.",
          botoes: [{ texto: "Ver planos", href: "#planos" }, { texto: "Ver exemplos", href: "#exemplos" }] }
      ]
    },

    /* 2 · FRASE que acende palavra por palavra */
    { tipo: "frase", id: "como", altura: 220,
      texto: "Roteiro, voz, animação, legenda e trilha. Tudo num lugar só, com a *cara* da sua marca." },

    /* 3 · FIXA: celular parado, o vídeo anda e o texto troca ao lado */
    {
      tipo: "fixa",
      midia: "midia/naut", quadros: 110, formato: "webp",
      ajuste: "fone", altura: 480,
      passos: [
        { rotulo: "Telas em 3D", titulo: "As telas do seu produto, *em movimento.*", texto: "Mande os prints do seu sistema. A Visioo transforma em um vídeo de apresentação." },
        { rotulo: "Exemplo real", titulo: "Feito para a *Naut.*", texto: "Checkout, Pix, área de membros e painel de vendas da Naut, contados em 15 segundos." },
        { rotulo: "Sua marca", titulo: "Com as *suas cores*, a sua logo e a sua voz.", texto: "O kit da marca fica salvo. Cada vídeo novo já nasce com a sua cara." }
      ]
    },

    /* 4 · GALERIA que anda de lado */
    {
      tipo: "galeria", id: "exemplos", altura: 300,
      rotulo: "Exemplos", titulo: "Um estilo para *cada* conteúdo.",
      itens: [
        { video: "video/historia-animada.mp4", poster: "video/historia-animada.jpg", titulo: "História animada", texto: "Personagens que explicam o seu produto." },
        { video: "video/ex-reel-2026.mp4", poster: "video/ex-reel-2026.jpg", titulo: "Reels", texto: "Dicas para postar todo dia." },
        { video: "video/ex-reel-design.mp4", poster: "video/ex-reel-design.jpg", titulo: "Design", texto: "Telas e interfaces animadas." },
        { video: "video/ex-kleber-zumbi.mp4", poster: "video/ex-kleber-zumbi.jpg", titulo: "Série", texto: "Episódios com o mesmo personagem." },
        { video: "video/ex-juvenal-1.mp4", poster: "video/ex-juvenal-1.jpg", titulo: "Humor", texto: "Histórias curtas que prendem." }
      ]
    },

    /* 5 · NÚMEROS (só números verdadeiros) */
    {
      tipo: "numeros",
      itens: [
        { n: 30, sufixo: " s", rotulo: "por 1 crédito" },
        { n: 2, sufixo: " ajustes", rotulo: "inclusos em cada vídeo" },
        { n: 3, sufixo: " tamanhos", rotulo: "de tela em cada entrega" }
      ]
    },

    /* 6 · PLANOS com checkout. Produto seu? Use o link da Naut: https://pay.navenaut.com/CODIGO?offer=OFERTA */
    {
      tipo: "planos", id: "planos",
      rotulo: "Planos", titulo: "Um vídeo por dia por *R$ 6,57.*",
      planos: [
        { nome: "Essencial", desc: "Para começar a postar com frequência.", preco: "R$ 97", periodo: "/mês", valor: 97,
          itens: ["12 vídeos por mês", "Formatos clean e história animada", "Voz, legenda e trilha incluídas", "Kit da marca salvo"],
          checkout: "https://visioo.space/checkout?plano=essencial", botao: "Assinar Essencial" },
        { nome: "Pro", desc: "Para quem quer presença diária.", preco: "R$ 197", periodo: "/mês", valor: 197, destaque: true,
          itens: ["30 vídeos por mês", "Todos os formatos, incluindo 3D", "Telas do seu produto em 3D", "Catálogo completo de vozes"],
          checkout: "https://visioo.space/checkout?plano=pro", botao: "Assinar Pro" },
        { nome: "Agência", desc: "Para atender vários clientes.", preco: "R$ 497", periodo: "/mês", valor: 497,
          itens: ["80 vídeos por mês", "Até 5 marcas, cada uma com seu kit", "Todos os formatos, incluindo 3D", "Fila prioritária"],
          checkout: "https://visioo.space/checkout?plano=agencia", botao: "Assinar Agência" }
      ],
      garantia: { titulo: "7 dias de garantia", texto: "Você tem 7 dias para desistir da compra, como garante o Código de Defesa do Consumidor." },
      pagamento: "Pagamento seguro pela *Naut*: Pix na hora ou cartão."
    },

    /* 7 · PERGUNTAS */
    {
      tipo: "perguntas", id: "duvidas",
      itens: [
        { p: "Preciso saber editar vídeo?", r: "Não. Você envia o site, a logo e o assunto. A Visioo cuida do roteiro, da voz, da animação, da legenda e da trilha." },
        { p: "Posso usar os vídeos em anúncios?", r: "Sim. Os vídeos são seus para usar nas redes sociais, no site e em anúncios pagos." },
        { p: "Como funcionam os ajustes?", r: "Cada vídeo inclui 2 rodadas de ajuste. A partir do terceiro, cada ajuste usa ¼ de crédito." },
        { p: "Posso cancelar quando quiser?", r: "Sim, sem multa e sem fidelidade. Você também tem 7 dias de arrependimento a partir da compra." }
      ]
    },

    /* 8 · CHAMADA FINAL */
    {
      tipo: "final",
      titulo: "Seu próximo vídeo *começa agora.*",
      texto: "Escolha o plano e mande o primeiro pedido hoje.",
      botoes: [{ texto: "Ver planos", href: "#planos" }]
    }
  ],

  rodape: {
    texto: "Visioo · AI Creative Studio · Exemplo da skill site-scroll-apple",
    links: [{ texto: "visioo.space", href: "https://visioo.space" }]
  }
};
