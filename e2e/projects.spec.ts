import { statSync } from "node:fs";
import path from "node:path";
import { expect, test } from "@playwright/test";
import {
  findPhrases,
  forbiddenPhrases,
  jobSeekingPhrases,
} from "./support/content-rules";

type DetailKey = "octopus" | "fecha11" | "football" | "reelix" | "rondo";

type ProjectExpectation = {
  name: string;
  category: string;
  status: string;
  description: string;
  technologies: string[];
  repository: string;
  /** Rota do detalhe, ou `null` quando o projeto só aparece na lista. */
  detail: string | null;
  /** Arquivos das imagens da lista, na ordem. */
  listImages: string[];
};

type ProjectsPage = {
  locale: "en" | "pt-BR";
  path: string;
  title: string;
  description: string;
  openGraphLocale: string;
  h1: string;
  labels: { viewDetails: string; repository: string; back: string };
  alternates: Record<string, string>;
  otherLanguage: { name: string; path: string };
  projects: ProjectExpectation[];
  captions: {
    octopus: string;
    fecha11: string;
    reelix: string;
    rondo: string;
    fintalab: string;
  };
  octopusAlts: string[];
  fecha11Alts: string[];
  reelixAlts: string[];
  reelixDemo: typeof reelixDemoEn;
  rondoAlts: string[];
  sectionTitles: string[];
  detailTitles: Record<DetailKey, string>;
  detailDescriptions: Record<DetailKey, string>;
};

const repositories = {
  octopus: "https://github.com/brunolucildo/octopus",
  fecha11: "https://github.com/brunolucildo/fecha11",
  football: "https://github.com/brunolucildo/football-stat-analytics-cli",
  reelix: "https://github.com/brunolucildo/reelix",
  rondo: "https://github.com/brunolucildo/rondo",
  fintalab: "https://github.com/brunolucildo/fintalab",
};

const technologies = {
  octopus: [
    "TypeScript",
    "NestJS",
    "Drizzle ORM",
    "PostgreSQL",
    "Redis",
    "Pinecone",
    "OpenAI API",
    "RAG",
    "AI agents",
    "Mastra",
    "Vercel AI SDK",
    "Model Context Protocol",
    "Guardrails",
    "Human approval (HITL)",
    "LLM evals",
    "React",
    "Three.js",
    "GitHub Actions",
  ],
  fecha11: [
    "C#",
    "ASP.NET Core (.NET 10)",
    "Entity Framework Core",
    "PostgreSQL",
    "PostGIS",
    "Hangfire",
    "JWT",
    "Modular monolith",
    "TypeScript",
    "Next.js",
    "React",
    "Tailwind CSS",
    "MapLibre GL JS",
    "Docker",
    "Playwright",
    "GitHub Actions",
  ],
  football: ["TypeScript", "Node.js", "OpenAI API", "SQLite", "RAG"],
  reelix: [
    "React Native",
    "Expo",
    "TypeScript",
    "ASP.NET Core (.NET 10)",
    "PostgreSQL",
    "Entity Framework Core",
    "Modular monolith",
    "Supabase Auth",
    "TMDB",
    "GitHub Actions",
  ],
  rondo: [
    "TypeScript",
    "Node.js",
    "NestJS",
    "React",
    "Tailwind CSS",
    "PostgreSQL",
    "Weaviate",
    "LangGraph.js",
    "OpenAI API",
    "Gemini API",
    "RAG",
    "AI agents",
    "OpenTelemetry",
    "Grafana",
    "k6",
    "Playwright",
    "GitHub Actions",
  ],
  fintalab: ["TypeScript", "OpenAI API", "SQLite"],
};

const fintalabImages = (locale: string) =>
  ["landing", "evaluation", "roster"].map(
    (screen) => `/images/projects/fintalab-${screen}.${locale}.png`,
  );

/** Textos alternativos das dez telas do Reelix, na ordem do detalhe. */
const reelixAltsEn: string[] = [
  'Reelix home screen on a phone: the Series tab with a "Continuar assistindo" row of three series posters with watched-episode progress, a "Comece por aqui" row and the start of the upcoming episodes list. The app interface is in Portuguese.',
  'Reelix home screen on a phone, Movies tab: a "Quero assistir" row with two movie posters, an "Em alta" row with three movies and the start of the "Seus filmes favoritos" row. The app interface is in Portuguese.',
  'Reelix catalog search on a phone: the Movies and Series tabs, a search field with the letter "r" and three series results with poster, year and genres. The app interface is in Portuguese.',
  'Reelix title screen for the series Ruptura on a phone: a backdrop image, the poster, the original title, a "Marcar episódios" button with action buttons for watchlist, favorites and lists, the synopsis and the seasons tabs with watched progress. The app interface is in Portuguese.',
  "Reelix notes and comments section on a phone: a half-star rating of 4.5 out of 5 with a private or public choice and an update button, and a comment box with a spoiler checkbox, a visibility choice and the start of the comments list. The app interface is in Portuguese.",
  'Reelix "Minha Lista" screen on a phone, on the "Quero assistir" tab: tabs for tracking, watchlist and favorites, a sort option and three titles with poster, type, year, genres and a remove action. The app interface is in Portuguese.',
  'Reelix "Minha Lista" screen on a phone, on the "Acompanhando" tab: three series with poster, a progress bar of watched episodes, the count of episodes left and a button to register and see the history. The app interface is in Portuguese.',
  'Reelix profile screen on a phone: avatar, name and bio, an "Editar perfil" button, links to achievements, my ratings and settings, the TMDB credit and the reelix logo with the app version. The app interface is in Portuguese.',
  "Reelix achievements screen on a phone: a list of five achievements, three earned and two in progress with a progress bar, and the start of the monthly totals of movies and episodes. The app interface is in Portuguese.",
  'Reelix sign-in screen on a phone: the reelix logo, the headline "Suas histórias começam aqui.", e-mail and password fields and an "Entrar" button with links to recover the password and create an account. The app interface is in Portuguese.',
];

/** Textos da demonstração em GIF do Reelix (SPEC-015). */
const reelixDemoEn = {
  alt: "Reelix on a phone, in four steps: the home screen with rows of series; a search typed letter by letter; the title screen scrolled down to its seasons and episodes; the lists screen with the watched progress of each series. The app interface is in Portuguese.",
  caption:
    "The app in use, with simulated data: browsing the home screen, searching for a title, opening it and checking watched progress in the lists. The app interface is in Portuguese.",
  play: "Play demo",
  pause: "Pause demo",
  error: "The demo could not be loaded.",
};

/** Textos alternativos das dez telas do Reelix, na ordem do detalhe. */
const reelixAltsPt: string[] = [
  'Tela inicial do Reelix no celular: a aba Séries com a fileira "Continuar assistindo", com três séries e o progresso de episódios vistos, a fileira "Comece por aqui" e o início da lista de próximos episódios.',
  'Tela inicial do Reelix no celular, aba Filmes: a fileira "Quero assistir" com dois pôsteres de filmes, a fileira "Em alta" com três filmes e o início da fileira "Seus filmes favoritos".',
  'Pesquisa no catálogo do Reelix no celular: as abas Filmes e Séries, o campo de busca com a letra "r" e três séries nos resultados, com pôster, ano e gêneros.',
  'Tela de título do Reelix no celular, para a série Ruptura: uma imagem de fundo, o pôster, o título original, o botão "Marcar episódios" com botões de ação para a lista de desejos, os favoritos e as listas, a sinopse e as abas de temporadas com o progresso assistido.',
  "Seção de notas e comentários do Reelix no celular: a nota em meia estrela, 4,5 de 5, com a escolha entre privado e público e o botão de atualizar, e a caixa de comentário com a opção de marcar como spoiler, a escolha de visibilidade e o início da lista de comentários.",
  'Tela "Minha Lista" do Reelix no celular, na aba "Quero assistir": abas de acompanhamento, quero assistir e favoritos, uma opção de ordenação e três títulos com pôster, tipo, ano, gêneros e a ação de remover.',
  'Tela "Minha Lista" do Reelix no celular, na aba "Acompanhando": três séries com pôster, uma barra de progresso dos episódios assistidos, a contagem de episódios que faltam e um botão para registrar e ver o histórico.',
  'Tela de perfil do Reelix no celular: avatar, nome e biografia, o botão "Editar perfil", links para conquistas, minhas avaliações e configurações, o crédito do TMDB e o logotipo do reelix com a versão do app.',
  "Tela de conquistas do Reelix no celular: uma lista de cinco conquistas, três obtidas e duas em andamento com barra de progresso, e o início dos totais do mês de filmes e episódios.",
  'Tela de entrada do Reelix no celular: o logotipo do reelix, o título "Suas histórias começam aqui.", os campos de e-mail e senha e o botão "Entrar", com links para recuperar a senha e criar uma conta.',
];

const reelixDemoPt = {
  alt: "Reelix em um celular, em quatro etapas: a tela inicial com fileiras de séries; uma busca digitada letra por letra; a tela do título rolada até as temporadas e os episódios; a tela de listas com o progresso assistido de cada série. A interface do app está em português.",
  caption:
    "O app em uso, com dados simulados: a tela inicial, a busca de um título, a abertura do título e o progresso assistido nas listas. A interface do app está em português.",
  play: "Reproduzir demonstração",
  pause: "Pausar demonstração",
  error: "Não foi possível carregar a demonstração.",
};

/** Textos alternativos das seis telas do Rondo, na ordem do detalhe. */
const rondoAltsEn: string[] = [
  "Rondo home with the Head Coach expert selected: a pixel-art portrait, the role, a short description and suggested questions, above the bar with the Your connections, Add connection and Add link buttons, the expert selector and the message field. The app interface is in English.",
  'Rondo home with the Sports Physician expert selected: a pixel-art portrait, the role "Athlete health" and suggested questions, with a notice under the message field that the content is informational support and does not replace a licensed professional.',
  "Rondo chat with the Head Coach: a message from the user, an answer from the expert and a Sources box listing the file weekly-plan.txt. The answer text is scripted.",
  "Rondo chat after a question that no connected source covers: the expert says so and gives general guidance, and the answer has no Sources box. The answer text is scripted.",
  "Rondo Connections panel over the chat: the accepted file types (PDF, TXT, Markdown, JPG or PNG), a Choose a file button and the list of connections, with weekly-plan.txt marked Ready and Delete and Delete all buttons.",
  "Rondo chat in the dark theme after reloading the page: the earlier conversation with the Head Coach is still there, with the Sources box and the answer that has no source.",
];

const rondoAltsPt: string[] = [
  "Tela inicial do Rondo com o especialista Head Coach selecionado: um retrato em pixel art, a função, uma descrição curta e perguntas sugeridas, acima da barra com os botões Your connections, Add connection e Add link, o seletor de especialista e o campo de mensagem. A interface do app está em inglês.",
  'Tela inicial do Rondo com o especialista Sports Physician selecionado: um retrato em pixel art, a função "Athlete health" e perguntas sugeridas, com um aviso abaixo do campo de mensagem de que o conteúdo é apoio informativo e não substitui um profissional habilitado.',
  "Chat do Rondo com o Head Coach: uma mensagem da pessoa, uma resposta do especialista e uma caixa Sources com o arquivo weekly-plan.txt. O texto da resposta é roteirizado.",
  "Chat do Rondo depois de uma pergunta que nenhuma fonte conectada cobre: o especialista diz isso e dá uma orientação geral, e a resposta não tem caixa Sources. O texto da resposta é roteirizado.",
  "Painel Connections do Rondo sobre o chat: os tipos de arquivo aceitos (PDF, TXT, Markdown, JPG ou PNG), o botão Choose a file e a lista de conexões, com weekly-plan.txt em estado Ready e os botões Delete e Delete all.",
  "Chat do Rondo no tema escuro depois de recarregar a página: a conversa anterior com o Head Coach continua lá, com a caixa Sources e a resposta sem fonte.",
];

const rondoImages = [
  "/images/projects/rondo-expert.png",
  "/images/projects/rondo-expert-health.png",
  "/images/projects/rondo-answer.png",
  "/images/projects/rondo-gap.png",
  "/images/projects/rondo-connections.png",
  "/images/projects/rondo-history-dark.png",
];

/** As três telas da lista, na ordem: especialista, resposta com fontes e conexões. */
const rondoListImages = [
  rondoImages[0],
  rondoImages[2],
  rondoImages[4],
] as string[];

const octopusAltsEn: string[] = [
  'Octopus agents screen with the steps of a run open in a side panel: the goal "E em Recife?", the status Concluído, two iterations and 460 tokens, then iteration 1 calling the get_temperature tool with its input and result, and the final answer in iteration 2. The app interface is in Portuguese.',
  "Octopus run waiting for approval: a pending review box says the agent wants to run one tool, shows get_temperature with the proposed input for Curitiba, an optional rejection reason field and the buttons Aprovar e executar and Rejeitar. The app interface is in Portuguese.",
  "Octopus agent Redator with its runs marked Disparado por agente: each run has as input the answer of another agent about the temperature in a city and, as output, a short sentence written from it. The app interface is in Portuguese.",
  "Octopus knowledge base screen: one ingested source, a fictional customer service guide with 2 excerpts, and the Testar a busca box with a question about delivery time and exchanges, returning two excerpts with relevance scores of 0,702 and 0,551. The app interface is in Portuguese.",
  "Octopus live 3D view: a dome with the agent Redator, marked Concluído, connected by arms to three nodes, Clima and Pesquisador marked Executando and Previsão sob aprovação marked Aguardando aprovação, with a legend of states at the bottom. The app interface is in Portuguese.",
  "Octopus agents list with four fictional agents, Redator, Clima, Pesquisador and Previsão sob aprovação, each with its model, trigger, status and the switches Ativo and Aprovação. The app interface is in Portuguese.",
];

const octopusAltsPt: string[] = [
  'Tela de agentes do Octopus com os passos de uma execução abertos em um painel lateral: o objetivo "E em Recife?", o status Concluído, duas iterações e 460 tokens, depois a iteração 1 chamando a ferramenta get_temperature com sua entrada e seu resultado, e a resposta final na iteração 2.',
  "Execução do Octopus aguardando aprovação: uma caixa de revisão pendente diz que o agente quer executar uma ferramenta, mostra get_temperature com a entrada proposta para Curitiba, um campo opcional de motivo da rejeição e os botões Aprovar e executar e Rejeitar.",
  "Agente Redator do Octopus com suas execuções marcadas como Disparado por agente: cada uma tem como entrada a resposta de outro agente sobre a temperatura em uma cidade e, como saída, uma frase curta escrita a partir dela.",
  "Tela da base de conhecimento do Octopus: uma fonte ingerida, um guia de atendimento fictício com 2 trechos, e a caixa Testar a busca com uma pergunta sobre prazo de entrega e troca, que devolve dois trechos com relevância 0,702 e 0,551.",
  "Visualização 3D ao vivo do Octopus: uma cúpula com o agente Redator, marcado como Concluído, ligada por braços a três nós, Clima e Pesquisador marcados como Executando e Previsão sob aprovação marcado como Aguardando aprovação, com a legenda dos estados na parte de baixo.",
  "Lista de agentes do Octopus com quatro agentes fictícios, Redator, Clima, Pesquisador e Previsão sob aprovação, cada um com modelo, trigger, status e os interruptores Ativo e Aprovação.",
];

const fecha11AltsEn: string[] = [
  "Fecha11 explore screen on a phone: the logo, a notification bell, a search field Perto de você, a strip of days from 18 to 23, filter chips, a Lista and Mapa toggle and the card of the match Society dos Amigos with category, level, spots left, time, price, a fill bar and an Entrar button. The app interface is in Portuguese.",
  "Fecha11 explore screen on a phone in map view: a dark map of São Paulo with numbered pins that group matches and, below it, a card listing one match at the selected point with a Ver detalhes link. The app interface is in Portuguese.",
  "Fecha11 match screen on a phone before a spot is confirmed: the match Society Noturno, its organizer, date, time and price, a lineup of twelve spots with six taken and a notice that only the approximate location, a neighborhood, is shown until the spot is confirmed, with a Quero jogar button. The app interface is in Portuguese.",
  "Fecha11 match screen on a phone after the player's spot is confirmed: a banner saying so, the lineup, the full address with a Ver rota link, a pending payment notice and the buttons Cancelar vaga and Chamar a galera. The app interface is in Portuguese.",
  "Fecha11 organizer view of a match on a phone: the Pedidos e jogadores panel with the Pedidos pendentes and Confirmados tabs and two requests, each with Aprovar, Rejeitar and Mensagem buttons, above the match description and additional instructions. The app interface is in Portuguese.",
  "Fecha11 match chat on a phone: a conversation among participants about the match, with a message field at the bottom. The app interface is in Portuguese.",
  "Fecha11 profile on a phone: a Minhas estatísticas section with games played, matches organized and a streak, the totals by category and level, and a badges section showing two of eight earned. The app interface is in Portuguese.",
];

const fecha11AltsPt: string[] = [
  "Tela Explorar do Fecha11 no celular: o logotipo, o sino de notificações, o campo de busca Perto de você, uma faixa de dias de 18 a 23, chips de filtro, a alternância Lista e Mapa e o card da partida Society dos Amigos, com categoria, nível, vagas que faltam, horário, preço, barra de preenchimento e botão Entrar.",
  "Tela Explorar do Fecha11 no celular, na visão de mapa: um mapa escuro de São Paulo com pins numerados que agrupam partidas e, abaixo, um card com uma partida do ponto selecionado e o link Ver detalhes.",
  "Tela de partida do Fecha11 no celular, antes de a vaga ser confirmada: a partida Society Noturno, o organizador, a data, o horário e o preço, uma escalação de doze vagas com seis preenchidas e um aviso de que só a localização aproximada, um bairro, aparece até a vaga ser confirmada, com o botão Quero jogar.",
  "Tela de partida do Fecha11 no celular depois de a vaga do jogador ser confirmada: um banner que informa isso, a escalação, o endereço completo com o link Ver rota, um aviso de pagamento pendente e os botões Cancelar vaga e Chamar a galera.",
  "Visão do organizador de uma partida do Fecha11 no celular: o painel Pedidos e jogadores com as abas Pedidos pendentes e Confirmados e dois pedidos, cada um com os botões Aprovar, Rejeitar e Mensagem, acima da descrição da partida e das instruções adicionais.",
  "Chat de uma partida do Fecha11 no celular: uma conversa entre participantes sobre a partida, com o campo de mensagem na parte de baixo.",
  "Perfil do Fecha11 no celular: a seção Minhas estatísticas com jogos disputados, partidas organizadas e sequência, os totais por categoria e nível, e a seção de emblemas, com dois de oito conquistados.",
];

const octopusImages = [
  "/images/projects/octopus-run-steps.png",
  "/images/projects/octopus-approval.png",
  "/images/projects/octopus-chain.png",
  "/images/projects/octopus-knowledge-search.png",
  "/images/projects/octopus-live-3d.png",
  "/images/projects/octopus-agents.png",
];

const octopusListImages = [
  octopusImages[0],
  octopusImages[1],
  octopusImages[4],
] as string[];

const fecha11Images = [
  "/images/projects/fecha11-explore.jpg",
  "/images/projects/fecha11-map.jpg",
  "/images/projects/fecha11-match-approximate.jpg",
  "/images/projects/fecha11-match-confirmed.jpg",
  "/images/projects/fecha11-requests.jpg",
  "/images/projects/fecha11-chat.jpg",
  "/images/projects/fecha11-stats.jpg",
];

const fecha11ListImages = fecha11Images.slice(0, 3);

const pages: ProjectsPage[] = [
  {
    locale: "en",
    path: "/en/projects",
    title: "Projects | Bruno Lucildo",
    description:
      "Projects by Bruno Lucildo and their current state: AI agents, amateur football matches, movies and club AI platforms, plus academic work and a concept.",
    openGraphLocale: "en_US",
    h1: "Projects",
    labels: {
      viewDetails: "View details",
      repository: "View on GitHub",
      back: "Back to projects",
    },
    alternates: {
      en: "/en/projects",
      "pt-BR": "/pt-BR/projetos",
      "x-default": "/en/projects",
    },
    otherLanguage: { name: "PT, Português", path: "/pt-BR/projetos" },
    projects: [
      {
        name: "Octopus",
        category: "Academic project",
        status: "Concluded",
        description:
          "A private platform to create, run and monitor customized AI agents: each one has its own instructions, tools and memory, runs in a loop with limits and guardrails, can trigger other agents and can pause for human approval.",
        technologies: technologies.octopus,
        repository: repositories.octopus,
        detail: "/en/projects/octopus",
        listImages: octopusListImages,
      },
      {
        name: "Rondo",
        category: "Personal project",
        status: "Concluded",
        description:
          "A platform to talk to AI experts for the roles of a football club, answering from the sources you connect and citing them. Development is concluded; it runs locally and is not deployed.",
        technologies: technologies.rondo,
        repository: repositories.rondo,
        detail: "/en/projects/rondo",
        listImages: rondoListImages,
      },
      {
        name: "Fecha11",
        category: "Personal project",
        status: "In development",
        description:
          "A platform to find, organize and join amateur football matches, from casual games to championships, with reservations, a waiting list, an interactive map, notifications, chat and player statistics.",
        technologies: technologies.fecha11,
        repository: repositories.fecha11,
        detail: "/en/projects/fecha11",
        listImages: fecha11ListImages,
      },
      {
        name: "Reelix",
        category: "Personal project",
        status: "Concluded",
        description:
          "An app to discover and track movies and series, record what you have watched and share authorized activity with friends.",
        technologies: technologies.reelix,
        repository: repositories.reelix,
        detail: "/en/projects/reelix",
        listImages: [
          "/images/projects/reelix-home.jpg",
          "/images/projects/reelix-search.jpg",
          "/images/projects/reelix-watchlist.jpg",
        ],
      },
      {
        name: "Football Stat Analytics",
        category: "Academic project",
        status: "In development",
        description:
          "Analysis of football athlete performance using AI, conversational interaction and information retrieval.",
        technologies: technologies.football,
        repository: repositories.football,
        detail: "/en/projects/football-stat-analytics",
        listImages: [],
      },
      {
        name: "FintaLab",
        category: "Product concept",
        status: "Conceptual",
        description:
          "A planned platform that turns match observations into evidence-grounded performance feedback for players, agencies and clubs. It is at the planning stage: the repository holds product planning, a static wireframe and an experimental chatbot, and FintaLab is a working name.",
        technologies: technologies.fintalab,
        repository: repositories.fintalab,
        detail: null,
        listImages: fintalabImages("en"),
      },
    ],
    captions: {
      octopus:
        "Screens from the local development build, with fictional agents created for these captures. The runs shown are real calls to the model. The app interface is in Portuguese.",
      fecha11:
        "Screens from the local development build, with fictional people and matches. The app interface is in Portuguese.",
      reelix:
        "Screens from the development build, captured with simulated data and generated posters. The app interface is in Portuguese. This product uses TMDB and the TMDB APIs but is not endorsed, certified, or otherwise approved by TMDB.",
      rondo:
        "Screens from the local development build, with scripted model answers and no real data. The app interface is in English, and the experts' suggested questions are in Portuguese.",
      fintalab:
        "Screens from the static concept prototype. All people, clubs and numbers are fictional.",
    },
    reelixAlts: reelixAltsEn,
    reelixDemo: reelixDemoEn,
    octopusAlts: octopusAltsEn,
    fecha11Alts: fecha11AltsEn,
    rondoAlts: rondoAltsEn,
    sectionTitles: [
      "Overview",
      "Challenge",
      "Solution",
      "Architecture",
      "Technical decisions",
      "Current state",
      "Links",
    ],
    detailTitles: {
      octopus: "Octopus | Bruno Lucildo",
      fecha11: "Fecha11 | Bruno Lucildo",
      football: "Football Stat Analytics | Bruno Lucildo",
      reelix: "Reelix | Bruno Lucildo",
      rondo: "Rondo | Bruno Lucildo",
    },
    detailDescriptions: {
      octopus:
        "An academic platform to create, run and monitor AI agents with tools, memory, guardrails and human approval: architecture, decisions and current state.",
      fecha11:
        "A personal platform to find and join amateur football matches, with reservations, a map and notifications: architecture, decisions and current state.",
      football:
        "An academic project that analyzes football athlete performance with AI, retrieval and layered answer checks: architecture, decisions and current state.",
      reelix:
        "A personal movie and series tracking app with privacy-first sharing and spoiler control: architecture, technical decisions and current state.",
      rondo:
        "A personal platform of AI experts for football clubs that answer from your own sources, with citations: architecture, decisions and current state.",
    },
  },
  {
    locale: "pt-BR",
    path: "/pt-BR/projetos",
    title: "Projetos | Bruno Lucildo",
    description:
      "Projetos de Bruno Lucildo e o estado de cada um: agentes de IA, partidas de futebol amador, filmes e IA para clubes, mais um trabalho acadêmico e um conceito.",
    openGraphLocale: "pt_BR",
    h1: "Projetos",
    labels: {
      viewDetails: "Ver detalhes",
      repository: "Ver no GitHub",
      back: "Voltar para projetos",
    },
    alternates: {
      en: "/en/projects",
      "pt-BR": "/pt-BR/projetos",
      "x-default": "/en/projects",
    },
    otherLanguage: { name: "EN, English", path: "/en/projects" },
    projects: [
      {
        name: "Octopus",
        category: "Projeto acadêmico",
        status: "Concluído",
        description:
          "Uma plataforma privada para criar, executar e acompanhar agentes de IA personalizados: cada um tem instruções, ferramentas e memória próprias, roda em um loop com limites e guardrails, pode disparar outros agentes e pode pausar para aprovação humana.",
        technologies: technologies.octopus,
        repository: repositories.octopus,
        detail: "/pt-BR/projetos/octopus",
        listImages: octopusListImages,
      },
      {
        name: "Rondo",
        category: "Projeto pessoal",
        status: "Concluído",
        description:
          "Uma plataforma para conversar com especialistas de IA para as funções de um clube de futebol, que respondem a partir das fontes que você conecta e as citam. O desenvolvimento está concluído; roda localmente e não está implantado.",
        technologies: technologies.rondo,
        repository: repositories.rondo,
        detail: "/pt-BR/projetos/rondo",
        listImages: rondoListImages,
      },
      {
        name: "Fecha11",
        category: "Projeto pessoal",
        status: "Em desenvolvimento",
        description:
          "Uma plataforma para descobrir, organizar e participar de partidas de futebol amador, do recreativo ao campeonato, com reservas, lista de espera, mapa interativo, notificações, chat e estatísticas de jogador.",
        technologies: technologies.fecha11,
        repository: repositories.fecha11,
        detail: "/pt-BR/projetos/fecha11",
        listImages: fecha11ListImages,
      },
      {
        name: "Reelix",
        category: "Projeto pessoal",
        status: "Concluído",
        description:
          "Aplicativo para descobrir e acompanhar filmes e séries, registrar o que você assistiu e compartilhar atividades autorizadas com amigos.",
        technologies: technologies.reelix,
        repository: repositories.reelix,
        detail: "/pt-BR/projetos/reelix",
        listImages: [
          "/images/projects/reelix-home.jpg",
          "/images/projects/reelix-search.jpg",
          "/images/projects/reelix-watchlist.jpg",
        ],
      },
      {
        name: "Football Stat Analytics",
        category: "Projeto acadêmico",
        status: "Em desenvolvimento",
        description:
          "Análise de desempenho de atletas de futebol com IA, interação conversacional e recuperação de informações.",
        technologies: technologies.football,
        repository: repositories.football,
        detail: "/pt-BR/projetos/football-stat-analytics",
        listImages: [],
      },
      {
        name: "FintaLab",
        category: "Conceito de produto",
        status: "Conceitual",
        description:
          "Uma plataforma planejada que transforma observações de partidas em retorno de desempenho fundamentado em evidências para jogadores, agências e clubes. Está em fase de planejamento: o repositório reúne o planejamento do produto, um wireframe estático e um chatbot experimental, e FintaLab é um nome de trabalho.",
        technologies: technologies.fintalab,
        repository: repositories.fintalab,
        detail: null,
        listImages: fintalabImages("pt-BR"),
      },
    ],
    captions: {
      octopus:
        "Telas da versão de desenvolvimento local, com agentes fictícios criados para estas capturas. As execuções exibidas são chamadas reais ao modelo. A interface do app está em português.",
      fecha11:
        "Telas da versão de desenvolvimento local, com pessoas e partidas fictícias. A interface do app está em português.",
      reelix:
        "Telas da versão de desenvolvimento, capturadas com dados simulados e pôsteres gerados. A interface do app está em português. Este produto usa o TMDB e as APIs do TMDB, mas não é endossado, certificado nem aprovado de outra forma pelo TMDB.",
      rondo:
        "Telas da versão de desenvolvimento local, com respostas do modelo roteirizadas e sem dados reais. A interface do app está em inglês, e as perguntas sugeridas dos especialistas estão em português.",
      fintalab:
        "Telas do protótipo conceitual estático. Todas as pessoas, clubes e números são fictícios.",
    },
    reelixAlts: reelixAltsPt,
    reelixDemo: reelixDemoPt,
    octopusAlts: octopusAltsPt,
    fecha11Alts: fecha11AltsPt,
    rondoAlts: rondoAltsPt,
    sectionTitles: [
      "Visão geral",
      "Desafio",
      "Solução",
      "Arquitetura",
      "Decisões técnicas",
      "Estado atual",
      "Links",
    ],
    detailTitles: {
      octopus: "Octopus | Bruno Lucildo",
      fecha11: "Fecha11 | Bruno Lucildo",
      football: "Football Stat Analytics | Bruno Lucildo",
      reelix: "Reelix | Bruno Lucildo",
      rondo: "Rondo | Bruno Lucildo",
    },
    detailDescriptions: {
      octopus:
        "Plataforma acadêmica para criar, executar e acompanhar agentes de IA com ferramentas, memória, guardrails e aprovação humana: arquitetura, decisões e estado.",
      fecha11:
        "Plataforma pessoal para descobrir e participar de partidas de futebol amador, com reservas, mapa e notificações: arquitetura, decisões e estado atual.",
      football:
        "Projeto acadêmico de análise de desempenho de atletas de futebol com IA, recuperação e checagem de respostas em camadas: arquitetura, decisões e estado atual.",
      reelix:
        "Aplicativo de acompanhamento de filmes e séries, com compartilhamento que prioriza a privacidade e controle de spoilers: arquitetura, decisões e estado atual.",
      rondo:
        "Plataforma pessoal de especialistas de IA para clubes de futebol que respondem a partir das suas fontes, com citações: arquitetura, decisões e estado atual.",
    },
  },
];

const viewportWidths = [360, 390, 768, 1366, 1440, 1920];
const maxImageBytes = 250 * 1024;

/** Texto completo do `main` (sem imagens), para as buscas de conteúdo. */
async function mainText(page: import("@playwright/test").Page) {
  return (await page.getByRole("main").textContent()) ?? "";
}

for (const projects of pages) {
  test.describe(`Projects (${projects.locale})`, () => {
    test("a lista tem um h1 e seis projetos na ordem prevista", async ({
      page,
    }) => {
      await page.goto(projects.path);

      await expect(page.getByRole("heading", { level: 1 })).toHaveText(
        projects.h1,
      );
      await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
      await expect(
        page.getByRole("main").getByRole("heading", { level: 2 }),
      ).toHaveText(projects.projects.map((project) => project.name));
    });

    test("cada entrada mostra categoria, estado, descrição, tecnologias e links", async ({
      page,
    }) => {
      await page.goto(projects.path);
      const entries = page.locator("#projects-list > li");
      await expect(entries).toHaveCount(6);

      for (const [index, project] of projects.projects.entries()) {
        const entry = entries.nth(index);
        await expect(entry).toContainText(project.category);
        await expect(entry).toContainText(project.status);
        await expect(entry).toContainText(project.description);

        const items = entry.getByRole("list", {
          name: projects.locale === "en" ? "Technologies" : "Tecnologias",
        });
        expect(await items.locator("li").allTextContents()).toEqual(
          project.technologies,
        );

        const details = entry.getByRole("link", {
          name: projects.labels.viewDetails,
        });
        if (project.detail) {
          await expect(details).toHaveCount(1);
          await expect(details).toHaveAttribute("href", project.detail);
        } else {
          await expect(details).toHaveCount(0);
        }

        const repository = entry.getByRole("link", {
          name: projects.labels.repository,
        });
        await expect(repository).toHaveAttribute("href", project.repository);
        await expect(repository).toHaveAttribute("target", "_blank");
        await expect(repository).toHaveAttribute("rel", /noopener/);
      }
    });

    test("os estados são os aprovados e nenhum projeto aparece como lançado", async ({
      page,
    }) => {
      await page.goto(projects.path);
      const text = await mainText(page);

      expect(
        findPhrases(text, [
          "launched",
          "available now",
          "lançado",
          "disponível",
        ]),
      ).toEqual([]);
    });

    test("as imagens da lista são as aprovadas, com texto alternativo e legenda", async ({
      page,
    }) => {
      await page.goto(projects.path);
      const entries = page.locator("#projects-list > li");

      for (const [index, project] of projects.projects.entries()) {
        const images = entries.nth(index).locator("img");
        await expect(images).toHaveCount(project.listImages.length);

        const sources = await images.evaluateAll((els) =>
          els.map((el) => {
            const src = el.getAttribute("src") ?? "";
            const url = new URL(src, "http://localhost");
            return url.searchParams.get("url") ?? url.pathname;
          }),
        );
        expect(sources).toEqual(project.listImages);

        for (const image of await images.all()) {
          expect(
            ((await image.getAttribute("alt")) ?? "").length,
          ).toBeGreaterThan(40);
          expect(await image.getAttribute("width")).not.toBeNull();
          expect(await image.getAttribute("height")).not.toBeNull();
        }
      }

      await expect(entries.nth(0).locator("figcaption")).toHaveText(
        projects.captions.octopus,
      );
      await expect(entries.nth(1).locator("figcaption")).toHaveText(
        projects.captions.rondo,
      );
      await expect(entries.nth(2).locator("figcaption")).toHaveText(
        projects.captions.fecha11,
      );
      await expect(entries.nth(3).locator("figcaption")).toHaveText(
        projects.captions.reelix,
      );
      await expect(entries.nth(4).locator("figure")).toHaveCount(0);
      await expect(entries.nth(5).locator("figcaption")).toHaveText(
        projects.captions.fintalab,
      );
    });

    test("os arquivos de imagem existem e têm até 250 KB", () => {
      const files = [
        "reelix-home.jpg",
        "reelix-movies.jpg",
        "reelix-search.jpg",
        "reelix-title.jpg",
        "reelix-reviews.png",
        "reelix-watchlist.jpg",
        "reelix-tracking.png",
        "reelix-profile.png",
        "reelix-stats.png",
        "reelix-login.png",
        "reelix-demo-poster.jpg",
        ...rondoImages.map((image) => path.basename(image)),
        ...octopusImages.map((image) => path.basename(image)),
        ...fecha11Images.map((image) => path.basename(image)),
        ...["landing", "evaluation", "roster"].map(
          (screen) => `fintalab-${screen}.${projects.locale}.png`,
        ),
      ];

      for (const file of files) {
        const size = statSync(
          path.join(process.cwd(), "public", "images", "projects", file),
        ).size;
        expect(size, file).toBeLessThanOrEqual(maxImageBytes);
      }
    });

    test("não há percentuais nem citação ao curso ou à instituição", async ({
      page,
    }) => {
      for (const target of [
        projects.path,
        ...projects.projects.flatMap((project) =>
          project.detail ? [project.detail] : [],
        ),
      ]) {
        await page.goto(target);
        const text = await mainText(page);
        expect(text, target).not.toContain("%");
        expect(findPhrases(text, ["Coders", "University"]), target).toEqual([]);
      }
    });

    test("não usa expressões proibidas nem mensagens de disponibilidade", async ({
      page,
    }) => {
      for (const target of [
        projects.path,
        ...projects.projects.flatMap((project) =>
          project.detail ? [project.detail] : [],
        ),
      ]) {
        await page.goto(target);
        const text = `${await mainText(page)}\n${await page.title()}`;
        expect(findPhrases(text, forbiddenPhrases), target).toEqual([]);
        expect(findPhrases(text, jobSeekingPhrases), target).toEqual([]);
      }
    });

    test("define metadados indexáveis para o idioma", async ({ page }) => {
      await page.goto(projects.path);

      await expect(page.locator("html")).toHaveAttribute(
        "lang",
        projects.locale,
      );
      await expect(page).toHaveTitle(projects.title);
      await expect(page.locator('meta[name="description"]')).toHaveAttribute(
        "content",
        projects.description,
      );
      await expect(page.locator('meta[property="og:locale"]')).toHaveAttribute(
        "content",
        projects.openGraphLocale,
      );
      await expect(page.locator('meta[name="robots"]')).toHaveCount(0);

      const canonical = await page
        .locator('link[rel="canonical"]')
        .getAttribute("href");
      expect(new URL(canonical ?? "").pathname).toBe(projects.path);

      for (const [hreflang, target] of Object.entries(projects.alternates)) {
        const href = await page
          .locator(`link[rel="alternate"][hreflang="${hreflang}"]`)
          .getAttribute("href");
        expect(new URL(href ?? "").pathname, `hreflang ${hreflang}`).toBe(
          target,
        );
      }
    });

    test("a troca de idioma abre a página equivalente", async ({ page }) => {
      await page.goto(projects.path);
      await page
        .getByRole("link", { name: projects.otherLanguage.name, exact: true })
        .click();
      await expect(page).toHaveURL(
        new RegExp(`${projects.otherLanguage.path}/?$`),
      );
    });

    test("o teclado percorre as entradas na ordem visual", async ({ page }) => {
      await page.goto(projects.path);

      const hrefs: string[] = [];
      for (let i = 0; i < 50; i++) {
        await page.keyboard.press("Tab");
        const href = await page.evaluate(
          () => document.activeElement?.getAttribute("href") ?? "",
        );
        hrefs.push(href);
        if (href.startsWith("mailto:")) break;
      }

      const order = [
        ...projects.projects.flatMap((project) => [
          ...(project.detail ? [hrefs.indexOf(project.detail)] : []),
          hrefs.indexOf(project.repository),
        ]),
        hrefs.findIndex((href) => href.startsWith("mailto:")),
      ];

      expect(hrefs[0]).toBe("#main");
      expect(order.every((position) => position > 0)).toBe(true);
      expect([...order].sort((a, b) => a - b)).toEqual(order);
    });

    test("os links têm alvo de toque de pelo menos 44 px", async ({ page }) => {
      await page.goto(projects.path);
      for (const link of await page.getByRole("main").getByRole("link").all()) {
        const box = await link.boundingBox();
        expect(box?.height ?? 0).toBeGreaterThanOrEqual(44);
      }
    });

    test("a Home usa os mesmos textos da lista", async ({ page }) => {
      const home = projects.locale === "en" ? "/en" : "/pt-BR";
      await page.goto(home);
      const cards = page.locator("#featured-projects li");
      await expect(cards).toHaveCount(4);

      // A Home mostra só os quatro primeiros (em destaque); Football Stat
      // Analytics e FintaLab ficam apenas na lista.
      const featured = projects.projects.slice(0, 4);
      for (const [index, project] of featured.entries()) {
        const card = cards.nth(index);
        await expect(card.getByRole("heading", { level: 3 })).toHaveText(
          project.name,
        );
        await expect(card).toContainText(project.category);
        await expect(card).toContainText(project.status);
        await expect(card).toContainText(project.description);
      }
    });

    for (const width of viewportWidths) {
      test(`a lista não rola na horizontal com ${width} px`, async ({
        page,
      }) => {
        await page.setViewportSize({ width, height: 900 });
        await page.goto(projects.path);

        const overflow = await page.evaluate(
          () =>
            document.documentElement.scrollWidth -
            document.documentElement.clientWidth,
        );
        expect(overflow).toBeLessThanOrEqual(0);
      });
    }

    test("o texto corrido da lista tem no máximo 80 caracteres por linha", async ({
      page,
    }) => {
      await page.setViewportSize({ width: 1366, height: 900 });
      await page.goto(projects.path);
      expect((await longestLines(page)).length).toBeGreaterThanOrEqual(3);
      for (const { width, longestLine } of await longestLines(page)) {
        expect(width).toBeLessThanOrEqual(760);
        expect(longestLine).toBeLessThanOrEqual(80);
      }
    });
  });

  for (const key of [
    "octopus",
    "fecha11",
    "football",
    "reelix",
    "rondo",
  ] as const) {
    const index = {
      octopus: 0,
      rondo: 1,
      fecha11: 2,
      reelix: 3,
      football: 4,
    }[key];
    const project = projects.projects[index];
    const detailPath = project?.detail ?? "";

    test.describe(`Projects (${projects.locale}): detalhe ${key}`, () => {
      test("tem um h1 e as sete seções na ordem prevista, sem Results", async ({
        page,
      }) => {
        const response = await page.goto(detailPath);
        expect(response?.status()).toBe(200);

        await expect(page.getByRole("heading", { level: 1 })).toHaveText(
          project?.name ?? "",
        );
        await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
        await expect(
          page.getByRole("main").getByRole("heading", { level: 2 }),
        ).toHaveText(projects.sectionTitles);
        expect(
          findPhrases(await mainText(page), ["Results", "Resultados"]),
        ).toEqual([]);
      });

      test("mostra categoria, estado, descrição, tecnologias e link para o GitHub", async ({
        page,
      }) => {
        await page.goto(detailPath);
        const main = page.getByRole("main");

        await expect(main).toContainText(project?.category ?? "");
        await expect(main).toContainText(project?.status ?? "");
        await expect(main).toContainText(project?.description ?? "");

        const items = main.getByRole("list", {
          name: projects.locale === "en" ? "Technologies" : "Tecnologias",
        });
        expect(await items.locator("li").allTextContents()).toEqual(
          project?.technologies,
        );

        const links = main.getByRole("link", {
          name: projects.labels.repository,
        });
        await expect(links).toHaveCount(2);
        for (const link of await links.all()) {
          await expect(link).toHaveAttribute("href", project?.repository ?? "");
          await expect(link).toHaveAttribute("target", "_blank");
          await expect(link).toHaveAttribute("rel", /noopener/);
        }
      });

      test("lista as decisões técnicas, cada uma com decisão e razão", async ({
        page,
      }) => {
        await page.goto(detailPath);
        const decisions = page.locator("#decisions li");

        await expect(decisions).toHaveCount(
          { octopus: 7, fecha11: 6, rondo: 6, reelix: 4, football: 4 }[key],
        );
        for (const decision of await decisions.all()) {
          await expect(decision.locator("p")).toHaveCount(2);
        }
      });

      test("as imagens do detalhe são as aprovadas", async ({ page }) => {
        await page.goto(detailPath);
        const images = page.getByRole("main").locator("img");

        if (key === "football") {
          await expect(images).toHaveCount(0);
          return;
        }

        if (key === "octopus" || key === "fecha11") {
          const expected = key === "octopus" ? octopusImages : fecha11Images;
          await expect(images).toHaveCount(expected.length);
          const sources = await images.evaluateAll((els) =>
            els.map((el) => {
              const url = new URL(
                el.getAttribute("src") ?? "",
                "http://localhost",
              );
              return url.searchParams.get("url") ?? url.pathname;
            }),
          );
          expect(sources).toEqual(expected);
          expect(
            await images.evaluateAll((els) =>
              els.map((el) => el.getAttribute("alt")),
            ),
          ).toEqual(
            key === "octopus" ? projects.octopusAlts : projects.fecha11Alts,
          );
          await expect(page.locator("main figcaption")).toHaveText(
            projects.captions[key],
          );
          return;
        }

        if (key === "rondo") {
          await expect(images).toHaveCount(6);
          const rondoSources = await images.evaluateAll((els) =>
            els.map((el) => {
              const url = new URL(
                el.getAttribute("src") ?? "",
                "http://localhost",
              );
              return url.searchParams.get("url") ?? url.pathname;
            }),
          );
          expect(rondoSources).toEqual(rondoImages);
          expect(
            await images.evaluateAll((els) =>
              els.map((el) => el.getAttribute("alt")),
            ),
          ).toEqual(projects.rondoAlts);
          await expect(page.locator("main figcaption")).toHaveText(
            projects.captions.rondo,
          );
          return;
        }

        await expect(images).toHaveCount(11);
        const sources = await images.evaluateAll((els) =>
          els.map((el) => {
            const url = new URL(
              el.getAttribute("src") ?? "",
              "http://localhost",
            );
            return url.searchParams.get("url") ?? url.pathname;
          }),
        );
        expect(sources).toEqual([
          "/images/projects/reelix-demo-poster.jpg",
          "/images/projects/reelix-home.jpg",
          "/images/projects/reelix-movies.jpg",
          "/images/projects/reelix-search.jpg",
          "/images/projects/reelix-title.jpg",
          "/images/projects/reelix-reviews.png",
          "/images/projects/reelix-watchlist.jpg",
          "/images/projects/reelix-tracking.png",
          "/images/projects/reelix-profile.png",
          "/images/projects/reelix-stats.png",
          "/images/projects/reelix-login.png",
        ]);
        expect(
          await images.evaluateAll((els) =>
            els.map((el) => el.getAttribute("alt")),
          ),
        ).toEqual([projects.reelixDemo.alt, ...projects.reelixAlts]);
        for (const image of await images.all()) {
          expect(await image.getAttribute("width")).not.toBeNull();
          expect(await image.getAttribute("height")).not.toBeNull();
        }
        await expect(page.locator("main figcaption")).toHaveText([
          projects.reelixDemo.caption,
          projects.captions.reelix,
        ]);
      });

      test("define metadados indexáveis, com a rota equivalente no outro idioma", async ({
        page,
      }) => {
        await page.goto(detailPath);

        await expect(page).toHaveTitle(projects.detailTitles[key]);
        await expect(page.locator('meta[name="description"]')).toHaveAttribute(
          "content",
          projects.detailDescriptions[key],
        );
        await expect(page.locator('meta[name="robots"]')).toHaveCount(0);

        const slug = detailPath.split("/").pop();
        const expected = {
          en: `/en/projects/${slug}`,
          "pt-BR": `/pt-BR/projetos/${slug}`,
          "x-default": `/en/projects/${slug}`,
        };
        for (const [hreflang, target] of Object.entries(expected)) {
          const href = await page
            .locator(`link[rel="alternate"][hreflang="${hreflang}"]`)
            .getAttribute("href");
          expect(new URL(href ?? "").pathname, `hreflang ${hreflang}`).toBe(
            target,
          );
        }
        const canonical = await page
          .locator('link[rel="canonical"]')
          .getAttribute("href");
        expect(new URL(canonical ?? "").pathname).toBe(detailPath);
      });

      test("a troca de idioma mantém o projeto", async ({ page }) => {
        await page.goto(detailPath);
        const target = projects.otherLanguage.path.replace(
          /\/(projects|projetos)$/,
          `/${projects.locale === "en" ? "projetos" : "projects"}/${detailPath.split("/").pop()}`,
        );
        await page
          .getByRole("link", { name: projects.otherLanguage.name, exact: true })
          .click();
        await expect(page).toHaveURL(new RegExp(`${target}/?$`));
      });

      test("o link de voltar leva à lista", async ({ page }) => {
        await page.goto(detailPath);
        await page.getByRole("link", { name: projects.labels.back }).click();
        await expect(page).toHaveURL(new RegExp(`${projects.path}/?$`));
      });

      test("os títulos não pulam níveis", async ({ page }) => {
        await page.goto(detailPath);
        const levels = await page
          .locator("main")
          .evaluate((main) =>
            [...main.querySelectorAll("h1, h2, h3, h4, h5, h6")].map((h) =>
              Number(h.tagName.slice(1)),
            ),
          );

        expect(levels[0]).toBe(1);
        for (let i = 1; i < levels.length; i++) {
          expect(levels[i] ?? 0).toBeLessThanOrEqual((levels[i - 1] ?? 0) + 1);
        }
      });

      for (const width of viewportWidths) {
        test(`não rola na horizontal com ${width} px`, async ({ page }) => {
          await page.setViewportSize({ width, height: 900 });
          await page.goto(detailPath);

          const overflow = await page.evaluate(
            () =>
              document.documentElement.scrollWidth -
              document.documentElement.clientWidth,
          );
          expect(overflow).toBeLessThanOrEqual(0);
        });
      }

      test("o texto corrido tem no máximo 80 caracteres por linha", async ({
        page,
      }) => {
        await page.setViewportSize({ width: 1366, height: 900 });
        await page.goto(detailPath);
        const lines = await longestLines(page);

        expect(lines.length).toBeGreaterThanOrEqual(6);
        for (const { width, longestLine } of lines) {
          expect(width).toBeLessThanOrEqual(760);
          expect(longestLine).toBeLessThanOrEqual(80);
        }
      });
    });
  }
}

// As telas do FintaLab ficam lado a lado a partir de 768 px (breakpoint `md` do
// projeto) e empilhadas abaixo disso. O design system não tem o breakpoint `sm`.
test("as telas do FintaLab ficam lado a lado em 1440 px e empilhadas em 390 px", async ({
  page,
}) => {
  const tops = async () =>
    page
      .locator("#projects-list > li:nth-child(6) img")
      .evaluateAll((els) =>
        els.map((el) =>
          Math.round(el.getBoundingClientRect().top + window.scrollY),
        ),
      );

  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/en/projects");
  const wide = await tops();
  expect(wide).toHaveLength(3);
  expect(new Set(wide).size).toBe(1);

  await page.setViewportSize({ width: 390, height: 900 });
  await page.goto("/en/projects");
  const narrow = await tops();
  expect(narrow).toHaveLength(3);
  expect(new Set(narrow).size).toBe(3);
});

// As três telas do Reelix na lista ficam lado a lado em qualquer largura (telas
// de celular em retrato, sem empilhar) e sem rolagem horizontal na página.
for (const width of [1440, 390]) {
  test(`as três telas do Reelix na lista ficam lado a lado com ${width} px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/en/projects");

    const boxes = await page
      .locator("#projects-list > li:nth-child(4) img")
      .evaluateAll((els) =>
        els.map((el) => {
          const rect = el.getBoundingClientRect();
          return { top: Math.round(rect.top), left: rect.left };
        }),
      );
    expect(boxes).toHaveLength(3);
    expect(new Set(boxes.map((box) => box.top)).size).toBe(1);
    expect(boxes[0]?.left ?? 0).toBeLessThan(boxes[1]?.left ?? 0);
    expect(boxes[1]?.left ?? 0).toBeLessThan(boxes[2]?.left ?? 0);

    const overflow = await page.evaluate(
      () =>
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });
}

// As dez telas do Reelix ficam em uma única fileira rolável, em qualquer largura,
// e a fileira recebe foco para ser operada pelo teclado.
for (const width of [1440, 390]) {
  test(`as telas do Reelix ficam em uma fileira rolável e focável com ${width} px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/en/projects/reelix");
    const gallery = page.getByRole("region", { name: "Screens" });

    await expect(gallery).toHaveCount(1);
    await expect(gallery).toHaveAttribute("tabindex", "0");
    const tops = await gallery
      .locator("img")
      .evaluateAll((els) =>
        els.map((el) =>
          Math.round(el.getBoundingClientRect().top + window.scrollY),
        ),
      );
    expect(tops).toHaveLength(10);
    expect(new Set(tops).size).toBe(1);

    const scrolls = await gallery.evaluate(
      (el) => el.scrollWidth > el.clientWidth,
    );
    expect(scrolls).toBe(true);
    const pageOverflow = await page.evaluate(
      () =>
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth,
    );
    expect(pageOverflow).toBeLessThanOrEqual(0);

    await gallery.focus();
    await expect(gallery).toBeFocused();
  });
}

// As telas do Rondo são de computador (paisagem), como as do FintaLab: ficam lado
// a lado a partir de 768 px e empilhadas abaixo disso, na lista (três) e no
// detalhe (seis, em duas fileiras de três), sem rolagem horizontal na página
// (SPEC-014, RON-RF-08).
test("as telas do Rondo ficam lado a lado em 1440 px e empilhadas em 390 px", async ({
  page,
}) => {
  const tops = async (selector: string) =>
    page
      .locator(selector)
      .evaluateAll((els) =>
        els.map((el) =>
          Math.round(el.getBoundingClientRect().top + window.scrollY),
        ),
      );
  const overflow = () =>
    page.evaluate(
      () =>
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth,
    );

  for (const [path, selector, count, rows] of [
    ["/en/projects", "#projects-list > li:nth-child(2) img", 3, 1],
    ["/en/projects/rondo", "main figure img", 6, 2],
  ] as const) {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(path);
    const wide = await tops(selector);
    expect(wide).toHaveLength(count);
    expect(new Set(wide).size).toBe(rows);
    expect(await overflow()).toBeLessThanOrEqual(0);

    await page.setViewportSize({ width: 390, height: 900 });
    await page.goto(path);
    const narrow = await tops(selector);
    expect(narrow).toHaveLength(count);
    expect(new Set(narrow).size).toBe(count);
    expect(await overflow()).toBeLessThanOrEqual(0);
  }
});

// O Rondo diz o que ainda não tem (não está implantado, não foi avaliado com os
// modelos reais) e não publica números (SPEC-014, RON-RF-05 e RON-RF-06).
test("o Rondo declara o que não tem e não publica números", async ({
  page,
}) => {
  await page.goto("/en/projects/rondo");
  const text = await mainText(page);

  expect(text).toContain("It is not deployed");
  expect(text).toContain("has not been evaluated with the real models");
  expect(text).toContain("scripted model answers");
  expect(text.match(/\d+\s?%/g)).toBeNull();
  expect(findPhrases(text, ["Vercel", "Bun", "Claude"])).toEqual([]);
  expect(text.match(/Analytics Personas/g)).toHaveLength(1);

  await page.goto("/pt-BR/projetos/rondo");
  const textPt = await mainText(page);
  expect(textPt).toContain("Não está implantado");
  expect(textPt).toContain("não foi avaliada com os modelos reais");
  expect(textPt).toContain("respostas do modelo roteirizadas");
  expect(textPt.match(/Analytics Personas/g)).toHaveLength(1);
});

// Octopus e Fecha11 dizem o que não têm (não estão implantados, sem cobrança
// real) e não publicam números nem percentuais (SPEC-018).
test("o Octopus e o Fecha11 declaram seus limites e não publicam números", async ({
  page,
}) => {
  await page.goto("/en/projects/octopus");
  const octopus = await mainText(page);
  expect(octopus).toContain("It is not deployed");
  expect(octopus).toContain("lost on restart");
  expect(octopus.match(/\d+\s?%/g)).toBeNull();

  await page.goto("/en/projects/fecha11");
  const fecha11 = await mainText(page);
  expect(fecha11).toContain("does not confirm a deployment in production");
  expect(fecha11).toContain("The organizer subscription is off by default");
  expect(fecha11.match(/\d+\s?%/g)).toBeNull();

  await page.goto("/pt-BR/projetos/octopus");
  expect(await mainText(page)).toContain("Não está implantada");
  await page.goto("/pt-BR/projetos/fecha11");
  expect(await mainText(page)).toContain(
    "não confirma uma implantação em produção",
  );
});

test("o Football inclui o número de testes, único número de qualidade", async ({
  page,
}) => {
  await page.goto("/en/projects/football-stat-analytics");
  const text = await mainText(page);

  expect(text).toContain("109 automated tests");
  expect(text.match(/\d+\s?%/g)).toBeNull();
});

// Demonstração em GIF do Reelix (SPEC-015): parada até o clique, com quadro estático.
const demoLocales = [
  { path: "/en/projects/reelix", demo: reelixDemoEn },
  { path: "/pt-BR/projetos/reelix", demo: reelixDemoPt },
];

for (const { path: detail, demo } of demoLocales) {
  test(`a demonstração do Reelix fica parada até o clique e só então baixa o GIF: ${detail}`, async ({
    page,
  }) => {
    const gifRequests: string[] = [];
    page.on("request", (request) => {
      if (request.url().includes("reelix-demo.gif")) {
        gifRequests.push(request.url());
      }
    });
    await page.goto(detail, { waitUntil: "networkidle" });

    const figure = page.locator('[data-project-demo="reelix"]');
    const player = figure.locator("[data-demo-state]");
    await expect(player).toHaveAttribute("data-demo-state", "idle");
    expect(gifRequests).toEqual([]);
    await expect(figure.locator("img")).toHaveAttribute(
      "src",
      /reelix-demo-poster\.jpg/,
    );

    const play = figure.getByRole("button", { name: demo.play });
    await expect(play).toBeVisible();
    expect((await play.boundingBox())?.height ?? 0).toBeGreaterThanOrEqual(44);
    const before = await figure.locator("img").boundingBox();

    await play.click();
    await expect(player).toHaveAttribute("data-demo-state", "playing");
    expect(gifRequests.length).toBeGreaterThan(0);
    await expect(figure.locator("img")).toHaveAttribute(
      "src",
      /reelix-demo\.gif/,
    );
    const after = await figure.locator("img").boundingBox();
    expect(Math.round(after?.width ?? 0)).toBe(Math.round(before?.width ?? -1));
    expect(Math.round(after?.height ?? 0)).toBe(
      Math.round(before?.height ?? -1),
    );

    await figure.getByRole("button", { name: demo.pause }).click();
    await expect(player).toHaveAttribute("data-demo-state", "idle");
    await expect(figure.locator("img")).toHaveAttribute(
      "src",
      /reelix-demo-poster\.jpg/,
    );

    // Reproduzir de novo usa uma URL própria, para o GIF recomeçar do primeiro quadro.
    await figure.getByRole("button", { name: demo.play }).click();
    await expect(player).toHaveAttribute("data-demo-state", "playing");
    await expect(figure.locator("img")).toHaveAttribute("src", /play=2/);
  });
}

test("com movimento reduzido, o GIF do Reelix também só toca no clique", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const gifRequests: string[] = [];
  page.on("request", (request) => {
    if (request.url().includes("reelix-demo.gif")) {
      gifRequests.push(request.url());
    }
  });
  await page.goto("/en/projects/reelix", { waitUntil: "networkidle" });

  const figure = page.locator('[data-project-demo="reelix"]');
  await expect(figure.locator("[data-demo-state]")).toHaveAttribute(
    "data-demo-state",
    "idle",
  );
  expect(gifRequests).toEqual([]);
});

test("sem JavaScript, a demonstração do Reelix mostra o quadro estático e a legenda, sem botão", async ({
  browser,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("/en/projects/reelix");

  const figure = page.locator('[data-project-demo="reelix"]');
  await expect(figure.locator("img")).toHaveAttribute(
    "src",
    /reelix-demo-poster\.jpg/,
  );
  await expect(figure.locator("figcaption")).toHaveText(reelixDemoEn.caption);
  await expect(figure.getByRole("button")).toHaveCount(0);
  await context.close();
});

test("se o GIF do Reelix falhar, o quadro estático fica e o erro é anunciado", async ({
  page,
}) => {
  await page.route("**/reelix-demo.gif*", (route) => route.abort());
  await page.goto("/en/projects/reelix", { waitUntil: "networkidle" });

  const figure = page.locator('[data-project-demo="reelix"]');
  await figure.getByRole("button", { name: reelixDemoEn.play }).click();
  await expect(figure.locator("[data-demo-state]")).toHaveAttribute(
    "data-demo-state",
    "error",
  );
  await expect(figure.getByRole("status")).toHaveText(reelixDemoEn.error);
  await expect(figure.locator("img")).toHaveAttribute(
    "src",
    /reelix-demo-poster\.jpg/,
  );
  await expect(
    figure.getByRole("button", { name: reelixDemoEn.play }),
  ).toBeVisible();
});

test("só a página do Reelix tem a demonstração em GIF", async ({ page }) => {
  for (const target of [
    "/en",
    "/en/projects",
    "/en/projects/rondo",
    "/en/projects/octopus",
    "/en/projects/fecha11",
    "/en/projects/football-stat-analytics",
    "/pt-BR/projetos",
  ]) {
    await page.goto(target);
    await expect(page.locator("[data-project-demo]"), target).toHaveCount(0);
  }
});

test("o estado do Reelix não diz mais que o app mobile não tem testes automatizados", async ({
  page,
}) => {
  await page.goto("/en/projects/reelix");
  const text = await mainText(page);
  expect(text).not.toContain("no automated tests");
  expect(text).toContain("the mobile app has automated tests");
  expect(text).toContain("no end-to-end tests on a device");
  expect(text).toContain("Remote push notifications are disabled");
  expect(text).toContain("the Android widget is not implemented");
  expect(text.match(/\d+\s?%/g)).toBeNull();
  expect(text).not.toMatch(/\d+ (automated )?tests/);

  await page.goto("/pt-BR/projetos/reelix");
  const textPt = await mainText(page);
  expect(textPt).not.toContain("ainda não tem testes automatizados");
  expect(textPt).toContain("o app mobile tem testes automatizados");
  expect(textPt).toContain("sem testes end-to-end em aparelho");
});

for (const target of [
  "/en/projects/nao-existe",
  "/pt-BR/projetos/nao-existe",
  "/en/projects/fintalab",
]) {
  test(`um slug sem detalhe responde 404: ${target}`, async ({ page }) => {
    const response = await page.goto(target);
    expect(response?.status()).toBe(404);
  });
}

/**
 * Mede, em cada parágrafo longo, a largura do elemento e o maior número de
 * caracteres em uma linha (PROJ-RNF-05). Só considera nós de texto no início.
 */
async function longestLines(page: import("@playwright/test").Page) {
  return page.evaluate(() => {
    const blocks = [...document.querySelectorAll("main p")].filter(
      (el) =>
        el.firstChild?.nodeType === Node.TEXT_NODE &&
        (el.firstChild.textContent ?? "").length > 90,
    );

    return blocks.map((el) => {
      const node = el.firstChild as Text;
      const text = node.textContent ?? "";
      const range = document.createRange();
      const lines: number[] = [];
      let top: number | null = null;
      let count = 0;

      for (let i = 0; i < text.length; i++) {
        range.setStart(node, i);
        range.setEnd(node, i + 1);
        const rect = range.getClientRects()[0];
        if (!rect) {
          count++;
          continue;
        }
        const y = Math.round(rect.top);
        if (top === null) top = y;
        if (y !== top) {
          lines.push(count);
          count = 0;
          top = y;
        }
        count++;
      }
      lines.push(count);

      return {
        width: el.getBoundingClientRect().width,
        longestLine: Math.max(...lines),
      };
    });
  });
}
