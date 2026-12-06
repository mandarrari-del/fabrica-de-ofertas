// AS TELAS DO QUIZ: cada item é uma tela. Troque pelo roteiro da Fase 2/3.
// Tipos: escolha, multipla, escala, info, numero, hotspots, comparar, carregando, captura, mapa, projecao, vsl, oferta.
// Interativos: numero (contador animado), hotspots (toque nos pontos da imagem), comparar (arrastar antes × depois).
// "se": a tela só aparece quando a função devolve true (recebe as respostas).
// Textos aceitam {nome}, {idade}, {pessoa} ("você" ou "ele/ela" se o teste for para um familiar).
window.PASSOS = [
  { id: "idade", tipo: "escolha", titulo: "Qual é a sua idade?", sub: "Vamos montar um plano para o seu momento.",
    opcoes: [{ id: "30-44", t: "30 a 44" }, { id: "45-59", t: "45 a 59" }, { id: "60+", t: "60 ou mais" }] },

  { id: "para", tipo: "escolha", titulo: "Você está fazendo o teste para quem?",
    opcoes: [{ id: "eu", t: "Para mim" }, { id: "familiar", t: "Para um familiar" }] },

  { id: "espelho", tipo: "escolha", titulo: "Qual destas frases parece mais com {pessoa}?",
    opcoes: [{ id: "a", t: "\"Acordo e o primeiro passo já dói\"" }, { id: "b", t: "\"Depois de muito tempo em pé, não aguento\"" },
             { id: "c", t: "\"Já tentei de tudo e sempre volta\"" }] },

  { id: "tentou", tipo: "multipla", titulo: "O que {pessoa} já tentou?", sub: "Pode marcar mais de uma.",
    opcoes: [{ id: "remedio", t: "Remédio" }, { id: "fisio", t: "Fisioterapia" }, { id: "palmilha", t: "Palmilha" }, { id: "nada", t: "Nada ainda" }] },

  { id: "medo", tipo: "escolha", titulo: "O que mais preocupa {pessoa} se nada mudar?",
    opcoes: [{ id: "parar", t: "Ter que parar de fazer o que gosto" }, { id: "remedio", t: "Depender de remédio para sempre" },
             { id: "piorar", t: "Piorar com o tempo" }] },

  { id: "crenca", tipo: "info", titulo: "Muita gente acha que é a idade. Não é.",
    texto: "Explique aqui, em 2 ou 3 frases simples, o mecanismo do problema (o que realmente está acontecendo).",
    fonte: "Cite o estudo real: autores, revista, ano." },

  { id: "estudo", tipo: "numero", titulo: "Você não está sozinho(a)", valor: 37.5, sufixo: "%",
    texto: "dos adultos acima de 50 anos relatam esse problema (troque pelo número REAL do estudo).",
    fonte: "Autores, revista, ano, link do estudo." },

  { id: "corpo", tipo: "hotspots", titulo: "Onde a sobrecarga acontece", img: "img/exemplo-corpo.svg",
    pontos: [{ x: 50, y: 58, titulo: "Quadril", texto: "Explique o papel desta região no problema." },
             { x: 44, y: 78, titulo: "Joelho", texto: "Explique o que acontece aqui." },
             { x: 44, y: 93, titulo: "Pé", texto: "Explique o que acontece aqui." }] },

  { id: "antesdepois", tipo: "comparar", titulo: "O que muda com o método", sub: "Arraste para comparar",
    antes: "img/exemplo-antes.svg", depois: "img/exemplo-depois.svg", rotulos: ["Hoje", "Com o método"] },

  { id: "escala1", tipo: "escala", titulo: "Você concorda?", frase: "\"Sinto que meu corpo está mais travado do que deveria para a minha idade.\"" },

  { id: "tempo", tipo: "escolha", titulo: "Quanto tempo por dia {pessoa} consegue dedicar?",
    opcoes: [{ id: "5", t: "5 minutos" }, { id: "10", t: "10 minutos" }, { id: "15", t: "15 minutos ou mais" }] },

  { id: "carregando", tipo: "carregando", titulo: "Montando o plano de {pessoa}…",
    pergunta: { id: "pop1", titulo: "Antes de terminar: {pessoa} prefere fazer de manhã ou à noite?", opcoes: [{ id: "manha", t: "De manhã" }, { id: "noite", t: "À noite" }] } },

  { id: "captura", tipo: "captura", titulo: "Seu plano está pronto", sub: "Para onde enviamos o resultado e o acesso?" },

  { id: "mapa", tipo: "mapa", titulo: "{nome}, este é o seu diagnóstico", perfil: "Nome do perfil único",
    texto: "O que está acontecendo, em linguagem simples.",
    medos: { parar: "Você não precisa abrir mão do que gosta.", remedio: "Existe um caminho sem depender só de remédio.", piorar: "Dá para agir antes de piorar." } },

  { id: "projecao", tipo: "projecao", titulo: "Com {tempo} minutos por dia", dias: 21,
    texto: "a partir de {data}, muitas pessoas com o seu perfil já sentem os primeiros resultados." },

  { id: "vsl", tipo: "vsl", titulo: "Assista antes de escolher o seu plano" },

  { id: "oferta", tipo: "oferta", titulo: "Escolha o seu plano" }
];
