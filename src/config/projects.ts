/**
 * Projetos do portfólio (SPEC-004): fonte única de nome do repositório,
 * slug, tecnologias e imagens, consumida pela Home, pela lista e pelos
 * detalhes. Nome, categoria, estado e descrição ficam em `projects.items.<key>`
 * nos arquivos de conteúdo.
 */
export type ProjectKey =
  | "octopus"
  | "fecha11"
  | "football"
  | "reelix"
  | "rondo"
  | "fintalab";

/** Arquivo de imagem, único ou por idioma (o protótipo do FintaLab é bilíngue). */
export type ProjectImageSource =
  | string
  | { readonly en: string; readonly "pt-BR": string };

export type ProjectImage = {
  /** Chave do texto alternativo em `projects.images`. */
  alt:
    | "reelixHome"
    | "reelixMovies"
    | "reelixSearch"
    | "reelixTitle"
    | "reelixReviews"
    | "reelixWatchlist"
    | "reelixTracking"
    | "reelixProfile"
    | "reelixStats"
    | "reelixLogin"
    | "rondoExpert"
    | "rondoExpertHealth"
    | "rondoAnswer"
    | "rondoGap"
    | "rondoConnections"
    | "rondoHistoryDark"
    | "octopusRunSteps"
    | "octopusApproval"
    | "octopusChain"
    | "octopusKnowledge"
    | "octopusLive3d"
    | "octopusAgents"
    | "fecha11Explore"
    | "fecha11Map"
    | "fecha11MatchApprox"
    | "fecha11MatchConfirmed"
    | "fecha11Requests"
    | "fecha11Chat"
    | "fecha11Stats"
    | "fintalabLanding"
    | "fintalabEvaluation"
    | "fintalabRoster";
  src: ProjectImageSource;
  width: number;
  height: number;
};

/** Demonstração animada: o quadro estático (primeiro quadro do GIF) e o GIF, do mesmo tamanho. */
export type ProjectDemoConfig = {
  /** Chave dos textos em `projects.demo.<key>`. */
  key: "reelix";
  poster: string;
  gif: string;
  width: number;
  height: number;
};

export type ProjectConfig = {
  key: ProjectKey;
  /** Slug da página de detalhe; `null` quando o projeto só aparece na lista. */
  slug: string | null;
  /** Aparece nos destaques da Home; a lista de Projects mostra todos. */
  featured: boolean;
  /** Repositório público no GitHub. */
  repositoryUrl: string;
  /** Tecnologias do que existe hoje nos repositórios (PROJ-RF-07). */
  technologies: readonly string[];
  /** Imagens da entrada na lista (a primeira é a capa). */
  listImages: readonly ProjectImage[];
  /** Imagens da página de detalhe. */
  detailImages: readonly ProjectImage[];
  /** Chave da legenda das imagens em `projects.captions`. */
  caption: "octopus" | "fecha11" | "reelix" | "rondo" | "fintalab" | null;
  /** GIF de demonstração do app na página de detalhe (SPEC-015); `null` nos demais. */
  demo: ProjectDemoConfig | null;
};

const reelixHome: ProjectImage = {
  alt: "reelixHome",
  src: "/images/projects/reelix-home.jpg",
  width: 860,
  height: 1800,
};

const reelixMovies: ProjectImage = {
  alt: "reelixMovies",
  src: "/images/projects/reelix-movies.jpg",
  width: 860,
  height: 1800,
};

const reelixSearch: ProjectImage = {
  alt: "reelixSearch",
  src: "/images/projects/reelix-search.jpg",
  width: 860,
  height: 1800,
};

const reelixTitle: ProjectImage = {
  alt: "reelixTitle",
  src: "/images/projects/reelix-title.jpg",
  width: 860,
  height: 1800,
};

const reelixReviews: ProjectImage = {
  alt: "reelixReviews",
  src: "/images/projects/reelix-reviews.png",
  width: 860,
  height: 1800,
};

const reelixWatchlist: ProjectImage = {
  alt: "reelixWatchlist",
  src: "/images/projects/reelix-watchlist.jpg",
  width: 860,
  height: 1800,
};

const reelixTracking: ProjectImage = {
  alt: "reelixTracking",
  src: "/images/projects/reelix-tracking.png",
  width: 860,
  height: 1800,
};

const reelixProfile: ProjectImage = {
  alt: "reelixProfile",
  src: "/images/projects/reelix-profile.png",
  width: 860,
  height: 1800,
};

const reelixStats: ProjectImage = {
  alt: "reelixStats",
  src: "/images/projects/reelix-stats.png",
  width: 860,
  height: 1800,
};

const reelixLogin: ProjectImage = {
  alt: "reelixLogin",
  src: "/images/projects/reelix-login.png",
  width: 860,
  height: 1800,
};

/**
 * Telas do app em desenvolvimento local, capturadas pelo próprio repositório do
 * Rondo (SPEC-014, seção 7.4). Respostas do modelo roteirizadas, sem dados reais.
 */
const rondoExpert: ProjectImage = {
  alt: "rondoExpert",
  src: "/images/projects/rondo-expert.png",
  width: 1280,
  height: 800,
};

const rondoExpertHealth: ProjectImage = {
  alt: "rondoExpertHealth",
  src: "/images/projects/rondo-expert-health.png",
  width: 1280,
  height: 800,
};

const rondoAnswer: ProjectImage = {
  alt: "rondoAnswer",
  src: "/images/projects/rondo-answer.png",
  width: 1280,
  height: 800,
};

const rondoGap: ProjectImage = {
  alt: "rondoGap",
  src: "/images/projects/rondo-gap.png",
  width: 1280,
  height: 800,
};

const rondoConnections: ProjectImage = {
  alt: "rondoConnections",
  src: "/images/projects/rondo-connections.png",
  width: 1280,
  height: 800,
};

const rondoHistoryDark: ProjectImage = {
  alt: "rondoHistoryDark",
  src: "/images/projects/rondo-history-dark.png",
  width: 1280,
  height: 800,
};

/**
 * Telas capturadas em 2026-12-18 do app em desenvolvimento local, com agentes e
 * dados fictícios criados só para as capturas (SPEC-018).
 */
const octopusRunSteps: ProjectImage = {
  alt: "octopusRunSteps",
  src: "/images/projects/octopus-run-steps.png",
  width: 1440,
  height: 900,
};

const octopusApproval: ProjectImage = {
  alt: "octopusApproval",
  src: "/images/projects/octopus-approval.png",
  width: 1440,
  height: 900,
};

const octopusChain: ProjectImage = {
  alt: "octopusChain",
  src: "/images/projects/octopus-chain.png",
  width: 1440,
  height: 900,
};

const octopusKnowledge: ProjectImage = {
  alt: "octopusKnowledge",
  src: "/images/projects/octopus-knowledge-search.png",
  width: 1440,
  height: 900,
};

const octopusLive3d: ProjectImage = {
  alt: "octopusLive3d",
  src: "/images/projects/octopus-live-3d.png",
  width: 1440,
  height: 900,
};

const octopusAgents: ProjectImage = {
  alt: "octopusAgents",
  src: "/images/projects/octopus-agents.png",
  width: 1440,
  height: 560,
};

const fecha11Explore: ProjectImage = {
  alt: "fecha11Explore",
  src: "/images/projects/fecha11-explore.jpg",
  width: 780,
  height: 1688,
};

const fecha11Map: ProjectImage = {
  alt: "fecha11Map",
  src: "/images/projects/fecha11-map.jpg",
  width: 780,
  height: 1688,
};

const fecha11MatchApprox: ProjectImage = {
  alt: "fecha11MatchApprox",
  src: "/images/projects/fecha11-match-approximate.jpg",
  width: 780,
  height: 1688,
};

const fecha11MatchConfirmed: ProjectImage = {
  alt: "fecha11MatchConfirmed",
  src: "/images/projects/fecha11-match-confirmed.jpg",
  width: 780,
  height: 1688,
};

const fecha11Requests: ProjectImage = {
  alt: "fecha11Requests",
  src: "/images/projects/fecha11-requests.jpg",
  width: 780,
  height: 1688,
};

const fecha11Chat: ProjectImage = {
  alt: "fecha11Chat",
  src: "/images/projects/fecha11-chat.jpg",
  width: 780,
  height: 1688,
};

const fecha11Stats: ProjectImage = {
  alt: "fecha11Stats",
  src: "/images/projects/fecha11-stats.jpg",
  width: 780,
  height: 1688,
};

const fintalabImages: readonly ProjectImage[] = [
  {
    alt: "fintalabLanding",
    src: {
      en: "/images/projects/fintalab-landing.en.png",
      "pt-BR": "/images/projects/fintalab-landing.pt-BR.png",
    },
    width: 2160,
    height: 1350,
  },
  {
    alt: "fintalabEvaluation",
    src: {
      en: "/images/projects/fintalab-evaluation.en.png",
      "pt-BR": "/images/projects/fintalab-evaluation.pt-BR.png",
    },
    width: 2160,
    height: 1350,
  },
  {
    alt: "fintalabRoster",
    src: {
      en: "/images/projects/fintalab-roster.en.png",
      "pt-BR": "/images/projects/fintalab-roster.pt-BR.png",
    },
    width: 2160,
    height: 1350,
  },
];

/**
 * Ordem da lista (PROJ-RF-01) e, entre os `featured`, da Home (PROJ-RF-14):
 * primeiro os projetos em destaque, depois os acadêmicos e o conceito.
 */
export const projects: readonly ProjectConfig[] = [
  {
    key: "octopus",
    slug: "octopus",
    featured: true,
    repositoryUrl: "https://github.com/brunolucildo/octopus",
    technologies: [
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
    listImages: [octopusRunSteps, octopusApproval, octopusLive3d],
    detailImages: [
      octopusRunSteps,
      octopusApproval,
      octopusChain,
      octopusKnowledge,
      octopusLive3d,
      octopusAgents,
    ],
    caption: "octopus",
    demo: null,
  },
  {
    key: "rondo",
    slug: "rondo",
    featured: true,
    repositoryUrl: "https://github.com/brunolucildo/rondo",
    technologies: [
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
    listImages: [rondoExpert, rondoAnswer, rondoConnections],
    detailImages: [
      rondoExpert,
      rondoExpertHealth,
      rondoAnswer,
      rondoGap,
      rondoConnections,
      rondoHistoryDark,
    ],
    caption: "rondo",
    demo: null,
  },
  {
    key: "fecha11",
    slug: "fecha11",
    featured: true,
    repositoryUrl: "https://github.com/brunolucildo/fecha11",
    technologies: [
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
    listImages: [fecha11Explore, fecha11Map, fecha11MatchApprox],
    detailImages: [
      fecha11Explore,
      fecha11Map,
      fecha11MatchApprox,
      fecha11MatchConfirmed,
      fecha11Requests,
      fecha11Chat,
      fecha11Stats,
    ],
    caption: "fecha11",
    demo: null,
  },
  {
    key: "reelix",
    slug: "reelix",
    featured: true,
    repositoryUrl: "https://github.com/brunolucildo/reelix",
    technologies: [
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
    listImages: [reelixHome, reelixSearch, reelixWatchlist],
    detailImages: [
      reelixHome,
      reelixMovies,
      reelixSearch,
      reelixTitle,
      reelixReviews,
      reelixWatchlist,
      reelixTracking,
      reelixProfile,
      reelixStats,
      reelixLogin,
    ],
    caption: "reelix",
    demo: {
      key: "reelix",
      poster: "/images/projects/reelix-demo-poster.jpg",
      gif: "/images/projects/reelix-demo.gif",
      width: 360,
      height: 753,
    },
  },
  {
    key: "football",
    slug: "football-stat-analytics",
    featured: false,
    repositoryUrl:
      "https://github.com/brunolucildo/football-stat-analytics-cli",
    technologies: ["TypeScript", "Node.js", "OpenAI API", "SQLite", "RAG"],
    listImages: [],
    detailImages: [],
    caption: null,
    demo: null,
  },
  {
    key: "fintalab",
    slug: null,
    featured: false,
    repositoryUrl: "https://github.com/brunolucildo/fintalab",
    technologies: ["TypeScript", "OpenAI API", "SQLite"],
    listImages: fintalabImages,
    detailImages: [],
    caption: "fintalab",
    demo: null,
  },
];

export type DetailProject = Omit<ProjectConfig, "key" | "slug"> & {
  key: "octopus" | "fecha11" | "football" | "reelix" | "rondo";
  slug: string;
};

/** Projetos com página de detalhe e os slugs válidos (PROJ-RF-05). */
export const projectsWithDetail = projects.filter(
  (project): project is DetailProject => project.slug !== null,
);

export function findProjectBySlug(slug: string): DetailProject | undefined {
  return projectsWithDetail.find((project) => project.slug === slug);
}

/** Caminho do arquivo da imagem no idioma informado. */
export function imageSource(image: ProjectImage, locale: string): string {
  if (typeof image.src === "string") {
    return image.src;
  }

  return locale === "pt-BR" ? image.src["pt-BR"] : image.src.en;
}
