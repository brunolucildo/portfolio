import { expect, test } from "@playwright/test";
import { aiLabExperiments } from "../src/config/aiLab";
import { projects } from "../src/config/projects";
import {
  technologyAliases,
  technologyCategories,
} from "../src/config/technologies";
import {
  companyNames,
  findPhrases,
  forbiddenPhrases,
  jobSeekingPhrases,
} from "./support/content-rules";

type Slug =
  | "doodle-mind"
  | "invencible-ai"
  | "rag-grounding"
  | "output-validation"
  | "score-consistency"
  | "analyst-personas"
  | "approach-and-model-choice"
  | "prompt-test-framework"
  | "lora-fine-tuning"
  | "cnn-from-scratch"
  | "mini-gpt-from-scratch";

type Origin = "football" | "fintalab";

/** Dados que não mudam com o idioma (SPEC-006, seção 7.1). */
const shared = {
  // Os dois destaques, no topo da lista (SPEC-017).
  "doodle-mind": {
    model: "ShapeNet",
    technologies: ["TypeScript"],
    origin: null,
    repositoryUrl: "https://github.com/brunolucildo/doodle-mind",
  },
  "invencible-ai": {
    model: "ChessNet",
    technologies: ["TypeScript"],
    origin: null,
    repositoryUrl: "https://github.com/brunolucildo/invencible-ai",
  },
  "rag-grounding": {
    model: "gpt-4o-mini, OpenAI embeddings",
    technologies: ["TypeScript", "Node.js", "OpenAI API", "SQLite", "RAG"],
    origin: "football" as Origin,
  },
  "output-validation": {
    model: "gpt-4o-mini",
    technologies: ["TypeScript", "Node.js", "OpenAI API", "SQLite"],
    origin: "football" as Origin,
  },
  "score-consistency": {
    model: "gpt-4o-mini",
    technologies: ["TypeScript", "Node.js", "OpenAI API"],
    origin: "football" as Origin,
  },
  "analyst-personas": {
    model: "gpt-4o-mini",
    technologies: ["TypeScript", "OpenAI API", "SQLite"],
    origin: "fintalab" as Origin,
  },
  // Material de estudo sem repositório público (SPEC-006 v0.5.0, seção 7.7).
  "approach-and-model-choice": {
    model: null,
    technologies: [],
    origin: null,
  },
  "prompt-test-framework": {
    model: null,
    technologies: [],
    origin: null,
  },
  "lora-fine-tuning": {
    model: "Qwen2.5-1.5B-Instruct, LoRA adapter",
    technologies: [],
    origin: null,
  },
  // Estudo com repositório público próprio (SPEC-006 v0.6.0, seção 7.8).
  "cnn-from-scratch": {
    model: "TinyCNN",
    technologies: ["TypeScript", "Node.js"],
    origin: null,
    repositoryUrl: "https://github.com/brunolucildo/neural-network",
  },
  // Estudo com repositório público próprio (SPEC-006 v0.7.0, seção 7.9).
  "mini-gpt-from-scratch": {
    model: "TinyGPT",
    technologies: ["TypeScript", "Node.js"],
    origin: null,
    repositoryUrl: "https://github.com/brunolucildo/mini-gpt-from-scratch",
  },
} satisfies Record<
  Slug,
  {
    model: string | null;
    technologies: string[];
    origin: Origin | null;
    repositoryUrl?: string;
  }
>;

const slugs = Object.keys(shared) as Slug[];

/** Os dois experimentos com demonstração no topo da página (SPEC-017). */
const interactiveSlugs: Slug[] = ["doodle-mind", "invencible-ai"];

const repositories: Record<Origin, string> = {
  football: "https://github.com/brunolucildo/football-stat-analytics-cli",
  fintalab: "https://github.com/brunolucildo/fintalab",
};

type ExperimentText = {
  name: string;
  /** Título curto, só para o `<title>` (SPEC-013). */
  metaTitle: string;
  summary: string;
  type: string;
  state: string;
  /** Início do texto de Objetivo e de Limitações, como aprovados. */
  objectiveStart: string;
  limitationsStart: string;
  /** Trechos que o texto de Resultados precisa conter (contagens e ressalvas). */
  resultsContain: string[];
};

type AiLabPage = {
  locale: "en" | "pt-BR";
  path: string;
  detailPath: (slug: string) => string;
  title: string;
  description: string;
  openGraphLocale: string;
  h1: string;
  headline: string;
  cta: string;
  intro: string;
  labels: {
    objective: string;
    problem: string;
    approach: string;
    results: string;
    limitations: string;
    learned: string;
    model: string;
    partOf: string;
    repository: string;
    back: string;
    experimentNavigation: string;
    previousExperiment: string;
    nextExperiment: string;
    tryIt: string;
  };
  alternates: Record<string, string>;
  otherLanguage: { name: string; path: string };
  otherDetailPath: (slug: string) => string;
  origins: Record<Origin, { name: string; path: string }>;
  experiments: Record<Slug, ExperimentText>;
  planning: {
    name: string;
    href: string;
    summary: string;
    type: string;
    state: string;
  };
  placeholder: string;
  notCompleted: string;
};

const pages: AiLabPage[] = [
  {
    locale: "en",
    path: "/en/ai-lab",
    detailPath: (slug) => `/en/ai-lab/${slug}`,
    title: "AI Lab | Bruno Lucildo",
    description:
      "Applied AI experiments by Bruno Lucildo: grounded answers, judge-model validation, consistency tests, prompts and fine-tuning, with results and limitations.",
    openGraphLocale: "en_US",
    h1: "AI Lab",
    headline: "Exploring the intelligence behind the code.",
    cta: "Explore experiments",
    intro:
      "I'm studying AI systems development and management, and I use study projects to explore language models. Each experiment states what I wanted to find out, how I approached it, what I measured and where it falls short. They are learning projects, not products.",
    labels: {
      objective: "Objective",
      problem: "Problem investigated",
      approach: "Approach",
      results: "Results",
      limitations: "Limitations",
      learned: "What I learned",
      model: "Model",
      partOf: "Part of",
      repository: "Repository",
      back: "All experiments",
      experimentNavigation: "Experiment navigation",
      previousExperiment: "Previous experiment",
      nextExperiment: "Next experiment",
      tryIt: "Try it",
    },
    alternates: {
      en: "/en/ai-lab",
      "pt-BR": "/pt-BR/ai-lab",
      "x-default": "/en/ai-lab",
    },
    otherLanguage: { name: "PT, Português", path: "/pt-BR/ai-lab" },
    otherDetailPath: (slug) => `/pt-BR/ai-lab/${slug}`,
    origins: {
      football: {
        name: "Football Stat Analytics",
        path: "/en/projects/football-stat-analytics",
      },
      fintalab: { name: "FintaLab", path: "/en/projects" },
    },
    experiments: {
      "doodle-mind": {
        name: "DoodleMind: guessing shapes in unfinished drawings",
        metaTitle: "DoodleMind: unfinished drawings",
        summary:
          "A small convolutional network, written from scratch, guesses circles, squares and triangles as you draw. Draw on the board: real weights run in your browser.",
        type: "Proof of concept",
        state: "Concluded",
        objectiveStart: "Build, with no machine learning library",
        limitationsStart:
          "Every number comes from drawings made by the generator",
        resultsContain: [
          "1,618 of 1,800 validation drawings",
          "1,623 of 1,800 on the test split",
          "838 of 1,200",
          "208 of 310",
          "630 of 639",
          "177.7 seconds",
        ],
      },
      "invencible-ai": {
        name: "Invencible AI: a chess network that trains in the browser",
        metaTitle: "Invencible AI: chess in the browser",
        summary:
          "Six small networks learn chess from a search teacher and evolve in the browser. Replay real recorded games and see what the training did and did not achieve.",
        type: "Proof of concept",
        state: "Concluded",
        objectiveStart: "Make neural networks learn chess in the browser",
        limitationsStart: "The name is the project's, not a claim",
        resultsContain: [
          "102 generations",
          "154,290 training steps",
          "72 of 192",
          "lost all 10 games against each of the four search bots",
          "won 4, drew 1 and lost 5 against search 4",
        ],
      },
      "rag-grounding": {
        name: "Grounded answers over reports (RAG)",
        metaTitle: "Grounded answers over reports (RAG)",
        summary:
          "Answering questions about scouting reports using only retrieved excerpts, and showing how much of each answer can be traced back to them.",
        type: "Proof of concept",
        state: "In development",
        objectiveStart:
          "Answer questions about scouting reports using only what the reports say",
        limitationsStart: "The index has no athlete metadata to filter on",
        resultsContain: [
          "Only a handful of RAG questions were tested",
          "this shows behavior, not a failure rate",
        ],
      },
      "output-validation": {
        name: "Validating model output with rules and a judge model",
        metaTitle: "Judge-model output validation",
        summary:
          "Checking what a language model says with rules in code and a second model that has to quote the evidence.",
        type: "Proof of concept",
        state: "In development",
        objectiveStart:
          "Keep every statement an analyst persona makes tied to the evidence",
        limitationsStart: "The rules are lexical",
        resultsContain: [
          "0 of 15 to 12 of 15",
          "14 of 15",
          "that last figure is optimistic",
          "43 of 48",
          "48 of 48",
          "22 of 24 and 24 of 24",
          "41 of 45",
          "42 of 45",
        ],
      },
      "score-consistency": {
        name: "Median of three samples for stable scores",
        metaTitle: "Median of three for stable scores",
        summary:
          "Testing whether answering with the median of three samples makes a model's scores stable.",
        type: "Study",
        state: "Concluded",
        objectiveStart: "Find out whether any mode makes the scores",
        limitationsStart: "Six cases and two runs are a small sample",
        resultsContain: [
          "No mode made the scores reliably stable",
          "1 point to 8",
        ],
      },
      "analyst-personas": {
        name: "Analyst personas built with prompts",
        metaTitle: "Analyst personas built with prompts",
        summary:
          "Designing analyst personas with prompts, conversation history and simple input and output checks.",
        type: "Study",
        state: "Concluded",
        objectiveStart: "Explore how far prompts alone can shape an assistant",
        limitationsStart: "The checks do not guarantee",
        resultsContain: ["No formal evaluation was done in this experiment"],
      },
      "approach-and-model-choice": {
        name: "Choosing an approach and a model",
        metaTitle: "Choosing an approach and a model",
        summary:
          "Comparing rules, machine learning, language models and a hybrid design, then three models, to decide how to automate football performance analysis.",
        type: "Study",
        state: "Concluded",
        objectiveStart: "Decide, before building anything",
        limitationsStart: "The levels and scores are qualitative",
        resultsContain: [
          "A decision, not a measurement",
          "No scores are published here",
        ],
      },
      "prompt-test-framework": {
        name: "A test framework for prompts",
        metaTitle: "A test framework for prompts",
        summary:
          "A method to test a prompt like software: fixed cases, repeated runs, scored criteria, failures traced to causes and a retest after each fix.",
        type: "Study",
        state: "Concluded",
        objectiveStart: "Define a repeatable way to judge",
        limitationsStart: "It is a method, not a measurement",
        resultsContain: [
          "No results are published for this experiment",
          "illustrative scenario",
        ],
      },
      "lora-fine-tuning": {
        name: "Fine-tuning a small model to classify reviews (LoRA)",
        metaTitle: "Fine-tuning a small model (LoRA)",
        summary:
          "Fine-tuning a 1.5-billion-parameter model with LoRA to classify short football performance reviews, and what the evaluation does and does not show.",
        type: "Study",
        state: "Concluded",
        objectiveStart: "Find out whether a LoRA adapter",
        limitationsStart: "There is no held-out test set",
        resultsContain: [
          "55 correctly and the adapted model 63",
          "13 of 75 to 1 of 75",
          "14 of 25 to 22 of 25",
          "23 of 25 to 25 of 25",
          "18 of 25 to 16 of 25",
          "5 of 25 to 9 of 25",
          "also the training data",
        ],
      },
      "cnn-from-scratch": {
        name: "A convolutional network written from scratch",
        metaTitle: "A CNN written from scratch",
        summary:
          "Writing a small convolutional network by hand, with no machine learning library, to tell day photos from night photos, and watching it overfit.",
        type: "Study",
        state: "Concluded",
        objectiveStart: "Understand how a convolutional network learns",
        limitationsStart: "The data set is small",
        resultsContain: [
          "210 of 210 training photos",
          "43 of 44 validation photos",
          "44 of 46 test photos",
          "lowest at epoch 7 (0.0808)",
          "0.1433 by epoch 50",
          "47 of the 50 epochs",
          "printed 27 times",
          "not the best one on validation",
        ],
      },
      "mini-gpt-from-scratch": {
        name: "A tiny GPT written from scratch",
        metaTitle: "A tiny GPT from scratch",
        summary:
          "Writing a small GPT by hand, with no machine learning library, to predict the next character of a few sentences, and finding out that it memorizes them.",
        type: "Study",
        state: "Concluded",
        objectiveStart: "Understand how a transformer language model learns",
        limitationsStart:
          "The validation and test files are copies of the training file",
        resultsContain: [
          "from 1.1441 in the first epoch to 0.0368 in the seventh",
          "0.2033 and 0.3889",
          "0.0351 in the twelfth",
          "both 0.0341",
          "exactly the training sentences",
          "pizza is twsh s topritstio a se ong futoke tokens hiddece.",
        ],
      },
    },
    planning: {
      name: "Rondo",
      href: "/en/projects/rondo",
      summary:
        "A platform to talk to experts: AI agents specialized in the functions of a football club that answer from the sources a person connects, with citations and a declared gap when nothing covers the question. Development is concluded; it runs locally and is not deployed.",
      type: "Completed project",
      state: "Concluded",
    },
    placeholder: "This section is under construction.",
    notCompleted: "Completed project",
  },
  {
    locale: "pt-BR",
    path: "/pt-BR/ai-lab",
    detailPath: (slug) => `/pt-BR/ai-lab/${slug}`,
    title: "AI Lab | Bruno Lucildo",
    description:
      "Experimentos de IA aplicada: respostas fundamentadas, validação com modelo juiz, consistência, prompts e ajuste fino, com resultados e limitações.",
    openGraphLocale: "pt_BR",
    h1: "AI Lab",
    headline: "Explorando a inteligência por trás do código.",
    cta: "Explorar experimentos",
    intro:
      "Estudo desenvolvimento e gestão de sistemas de IA e uso projetos de estudo para explorar modelos de linguagem. Cada experimento diz o que eu queria descobrir, como abordei, o que medi e onde ele falha. São projetos de aprendizado, não produtos.",
    labels: {
      objective: "Objetivo",
      problem: "Problema investigado",
      approach: "Abordagem",
      results: "Resultados",
      limitations: "Limitações",
      learned: "O que aprendi",
      model: "Modelo",
      partOf: "Parte de",
      repository: "Repositório",
      back: "Todos os experimentos",
      experimentNavigation: "Navegação entre experimentos",
      previousExperiment: "Experimento anterior",
      nextExperiment: "Próximo experimento",
      tryIt: "Experimente",
    },
    alternates: {
      en: "/en/ai-lab",
      "pt-BR": "/pt-BR/ai-lab",
      "x-default": "/en/ai-lab",
    },
    otherLanguage: { name: "EN, English", path: "/en/ai-lab" },
    otherDetailPath: (slug) => `/en/ai-lab/${slug}`,
    origins: {
      football: {
        name: "Football Stat Analytics",
        path: "/pt-BR/projetos/football-stat-analytics",
      },
      fintalab: { name: "FintaLab", path: "/pt-BR/projetos" },
    },
    experiments: {
      "doodle-mind": {
        name: "DoodleMind: adivinhando formas em desenhos incompletos",
        metaTitle: "DoodleMind: desenhos incompletos",
        summary:
          "Uma pequena rede convolucional, escrita do zero, adivinha círculos, quadrados e triângulos enquanto você desenha. Desenhe aqui: pesos reais rodam no navegador.",
        type: "Prova de conceito",
        state: "Concluído",
        objectiveStart: "Construir, sem biblioteca de aprendizado de máquina",
        limitationsStart:
          "Todos os números vêm de desenhos feitos pelo gerador",
        resultsContain: [
          "1.618 de 1.800 desenhos na validação",
          "1.623 de 1.800 no teste",
          "838 de 1.200",
          "208 de 310",
          "630 de 639",
          "177,7 segundos",
        ],
      },
      "invencible-ai": {
        name: "Invencible AI: uma rede de xadrez que treina no navegador",
        metaTitle: "Invencible AI: xadrez no navegador",
        summary:
          "Seis redes pequenas aprendem xadrez com um professor de busca e evoluem no navegador. Reveja partidas reais e veja o que o treino conseguiu e não conseguiu.",
        type: "Prova de conceito",
        state: "Concluído",
        objectiveStart: "Fazer redes neurais aprenderem xadrez no navegador",
        limitationsStart: "O nome é do projeto, não uma promessa",
        resultsContain: [
          "102 gerações",
          "154.290 passos de treino",
          "72 de 192",
          "perdeu as 10 partidas contra cada um dos quatro bots de busca",
          "venceu 4, empatou 1 e perdeu 5 contra a busca 4",
        ],
      },
      "rag-grounding": {
        name: "Respostas fundamentadas em relatórios (RAG)",
        metaTitle: "Respostas fundamentadas (RAG)",
        summary:
          "Responder perguntas sobre relatórios de observação usando só os trechos recuperados, mostrando quanto de cada resposta pode ser rastreado até eles.",
        type: "Prova de conceito",
        state: "Em desenvolvimento",
        objectiveStart:
          "Responder perguntas sobre relatórios de observação usando só o que os relatórios dizem",
        limitationsStart: "O índice não tem metadados do atleta para filtrar",
        resultsContain: [
          "Só poucas perguntas de RAG foram testadas",
          "isto mostra comportamento, não uma taxa de falha",
        ],
      },
      "output-validation": {
        name: "Validação da saída do modelo com regras e um modelo juiz",
        metaTitle: "Validação de saída com modelo juiz",
        summary:
          "Checar o que um modelo de linguagem diz com regras em código e um segundo modelo que precisa citar a evidência.",
        type: "Prova de conceito",
        state: "Em desenvolvimento",
        objectiveStart:
          "Manter cada afirmação de uma persona de analista ligada à evidência",
        limitationsStart: "As regras são lexicais",
        resultsContain: [
          "0 de 15 para 12 de 15",
          "14 de 15",
          "esse último número é otimista",
          "43 de 48",
          "48 de 48",
          "22 de 24 e 24 de 24",
          "41 de 45",
          "42 de 45",
        ],
      },
      "score-consistency": {
        name: "Mediana de três amostras para notas estáveis",
        metaTitle: "Notas estáveis com mediana de três",
        summary:
          "Testar se responder com a mediana de três amostras torna estáveis as notas de um modelo.",
        type: "Estudo",
        state: "Concluído",
        objectiveStart: "Descobrir se algum modo torna confiáveis",
        limitationsStart: "Seis casos e duas rodadas são uma amostra pequena",
        resultsContain: [
          "Nenhum modo estabilizou as notas de forma confiável",
          "1 ponto para 8",
        ],
      },
      "analyst-personas": {
        name: "Personas de analista construídas com prompts",
        metaTitle: "Personas de analista com prompts",
        summary:
          "Desenhar personas de analista com prompts, histórico de conversa e checagens simples de entrada e saída.",
        type: "Estudo",
        state: "Concluído",
        objectiveStart:
          "Explorar até onde só os prompts conseguem moldar um assistente",
        limitationsStart: "As checagens não garantem",
        resultsContain: ["Este experimento não teve avaliação formal"],
      },
      "approach-and-model-choice": {
        name: "Escolha de abordagem e de modelo",
        metaTitle: "Escolha de abordagem e de modelo",
        summary:
          "Comparar regras, aprendizado de máquina, modelos de linguagem e uma abordagem híbrida, e três modelos, para decidir como automatizar a análise de atletas.",
        type: "Estudo",
        state: "Concluído",
        objectiveStart: "Decidir, antes de construir qualquer coisa",
        limitationsStart: "Os níveis e as notas são qualitativos",
        resultsContain: [
          "Uma decisão, não uma medição",
          "Nenhuma nota é publicada aqui",
        ],
      },
      "prompt-test-framework": {
        name: "Um framework de testes para prompts",
        metaTitle: "Um framework de testes para prompts",
        summary:
          "Um método para testar um prompt como se testa software: casos fixos, execuções repetidas, critérios com nota, falhas ligadas a causas e reteste a cada correção.",
        type: "Estudo",
        state: "Concluído",
        objectiveStart: "Definir uma forma repetível de julgar",
        limitationsStart: "É um método, não uma medição",
        resultsContain: [
          "Nenhum resultado é publicado neste experimento",
          "cenário ilustrativo",
        ],
      },
      "lora-fine-tuning": {
        name: "Ajuste fino de um modelo pequeno para classificar avaliações (LoRA)",
        metaTitle: "Ajuste fino de um modelo (LoRA)",
        summary:
          "Ajustar um modelo de 1,5 bilhão de parâmetros com LoRA para classificar avaliações curtas de desempenho no futebol, e o que a avaliação mostra e não mostra.",
        type: "Estudo",
        state: "Concluído",
        objectiveStart: "Descobrir se um adaptador LoRA",
        limitationsStart: "Não há conjunto de teste separado",
        resultsContain: [
          "rotulou 55 corretamente e o modelo ajustado, 63",
          "13 de 75 para 1 de 75",
          "14 de 25 para 22 de 25",
          "23 de 25 para 25 de 25",
          "18 de 25 para 16 de 25",
          "5 de 25 para 9 de 25",
          "também eram os dados de treino",
        ],
      },
      "cnn-from-scratch": {
        name: "Uma rede convolucional escrita do zero",
        metaTitle: "Uma CNN escrita do zero",
        summary:
          "Escrever à mão uma pequena rede convolucional, sem biblioteca de aprendizado de máquina, para separar fotos de dia e de noite, e ver o overfitting acontecer.",
        type: "Estudo",
        state: "Concluído",
        objectiveStart: "Entender como uma rede convolucional aprende",
        limitationsStart: "O conjunto de dados é pequeno",
        resultsContain: [
          "210 de 210 fotos de treino",
          "43 de 44 fotos de validação",
          "44 de 46 fotos de teste",
          "a menor na época 7 (0,0808)",
          "0,1433 na época 50",
          "47 das 50 épocas",
          "apareceu 27 vezes",
          "e não o melhor na validação",
        ],
      },
      "mini-gpt-from-scratch": {
        name: "Um mini GPT escrito do zero",
        metaTitle: "Um mini GPT do zero",
        summary:
          "Escrever à mão um pequeno GPT, sem biblioteca de aprendizado de máquina, para prever o próximo caractere de algumas frases, e ver que ele as memoriza.",
        type: "Estudo",
        state: "Concluído",
        objectiveStart:
          "Entender como um modelo de linguagem do tipo transformer aprende",
        limitationsStart:
          "Os arquivos de validação e de teste são cópias do arquivo de treino",
        resultsContain: [
          "de 1,1441 na primeira época para 0,0368 na sétima",
          "0,2033 e 0,3889",
          "0,0351 na décima segunda",
          "as duas, 0,0341",
          "exatamente as frases do treino",
          "pizza is twsh s topritstio a se ong futoke tokens hiddece.",
        ],
      },
    },
    planning: {
      name: "Rondo",
      href: "/pt-BR/projetos/rondo",
      summary:
        "Uma plataforma para conversar com especialistas: agentes de IA especializados nas funções de um clube de futebol, que respondem a partir das fontes que a pessoa conecta, com citações e a lacuna declarada quando nada cobre a pergunta. O desenvolvimento está concluído; roda localmente e não está implantado.",
      type: "Projeto concluído",
      state: "Concluído",
    },
    placeholder: "Esta seção está em construção.",
    notCompleted: "Projeto concluído",
  },
];

const viewportWidths = [360, 390, 768, 1366, 1440, 1920];

/** Nomes de atletas dos relatórios: nunca entram no site (AIL-RF-12). */
const athleteNames = [
  "Nil Coch",
  "Kevin Kelsy",
  "Kevin Velasco",
  "Segovia",
  "Bersano",
  "Hormiga",
];

/** Texto completo do `main` (sem imagens), para as buscas de conteúdo. */
async function mainText(page: import("@playwright/test").Page) {
  return (await page.getByRole("main").textContent()) ?? "";
}

for (const lab of pages) {
  const allPaths = [lab.path, ...slugs.map((slug) => lab.detailPath(slug))];

  test.describe(`AI Lab (${lab.locale})`, () => {
    test("a lista tem um h1 com o rótulo e a headline, a abertura e doze experimentos na ordem prevista", async ({
      page,
    }) => {
      await page.goto(lab.path);

      const h1 = page.getByRole("heading", { level: 1 });
      await expect(h1).toHaveCount(1);
      await expect(h1).toContainText(lab.h1);
      await expect(h1).toContainText(lab.headline);
      await expect(page.getByRole("main")).toContainText(lab.intro);

      const names = [
        ...slugs.map((slug) => lab.experiments[slug].name),
        lab.planning.name,
      ];
      const cards = page.locator("#ai-lab-list > li");
      await expect(cards).toHaveCount(12);
      await expect(cards.getByRole("heading", { level: 3 })).toHaveText(names);
    });

    test("cada card mostra tipo, estado, resumo, modelo e tecnologias", async ({
      page,
    }) => {
      await page.goto(lab.path);
      const cards = page.locator("#ai-lab-list > li");

      for (const [index, slug] of slugs.entries()) {
        const card = cards.nth(index);
        const text = lab.experiments[slug];
        const data = shared[slug];

        await expect(card, slug).toContainText(text.type);
        await expect(card, slug).toContainText(text.state);
        await expect(card, slug).toContainText(text.summary);
        if (data.model) {
          await expect(card, slug).toContainText(
            `${lab.labels.model}: ${data.model}`,
          );
        } else {
          await expect(card, slug).not.toContainText(`${lab.labels.model}:`);
        }
        await expect(card.getByRole("listitem"), slug).toHaveText(
          data.technologies,
        );
      }
    });

    test("o card do Rondo tem um único link, para o projeto, e declara modelo e tecnologias", async ({
      page,
    }) => {
      await page.goto(lab.path);
      // O card do Rondo é o último da lista, depois dos onze com detalhe.
      const card = page.locator("#ai-lab-list > li").nth(slugs.length);

      await expect(card).toContainText(lab.planning.type);
      await expect(card).toContainText(lab.planning.state);
      await expect(card).toContainText(lab.planning.summary);
      await expect(card.getByRole("link")).toHaveCount(1);
      await expect(card.getByRole("link")).toHaveAttribute(
        "href",
        lab.planning.href,
      );
      await expect(card.getByRole("link")).toHaveText(lab.planning.name);
      await expect(card).toContainText(
        `${lab.labels.model}: gpt-4o-mini, OpenAI embeddings`,
      );
      await expect(card.getByRole("listitem")).toHaveText([
        "TypeScript",
        "Node.js",
        "OpenAI API",
        "PostgreSQL",
        "RAG",
      ]);
    });

    test("cada experimento com detalhe é um único link para a sua página", async ({
      page,
    }) => {
      await page.goto(lab.path);
      const cards = page.locator("#ai-lab-list > li");

      for (const [index, slug] of slugs.entries()) {
        const links = cards.nth(index).getByRole("link");
        await expect(links, slug).toHaveCount(1);
        await expect(links.first(), slug).toHaveAttribute(
          "href",
          lab.detailPath(slug),
        );
        await expect(links.first(), slug).toHaveText(
          lab.experiments[slug].name,
        );
      }
    });

    test("só o Rondo aparece como projeto concluído e a página não é provisória", async ({
      page,
    }) => {
      await page.goto(lab.path);
      const cards = page.locator("#ai-lab-list > li");
      const rondo = cards.nth(slugs.length);

      // O tipo "Projeto concluído" é exclusivo do card do Rondo (AIL-RF-06, v0.6.0).
      await expect(cards.filter({ hasText: lab.notCompleted })).toHaveCount(1);
      await expect(rondo).toContainText(lab.notCompleted);
      expect(await mainText(page)).not.toContain(lab.placeholder);
    });

    test("os links dos cards têm alvo de toque de pelo menos 44 px", async ({
      page,
    }) => {
      await page.goto(lab.path);
      for (const link of await page
        .locator("#ai-lab-list")
        .getByRole("link")
        .all()) {
        const box = await link.boundingBox();
        expect(box?.height ?? 0).toBeGreaterThanOrEqual(44);
      }
    });

    test("o teclado percorre os cards na ordem visual, um alvo por card", async ({
      page,
    }) => {
      await page.goto(lab.path);

      const hrefs: string[] = [];
      for (let i = 0; i < 90; i++) {
        await page.keyboard.press("Tab");
        const href = await page.evaluate(
          () => document.activeElement?.getAttribute("href") ?? "",
        );
        hrefs.push(href);
        if (href.startsWith("mailto:")) break;
      }

      const order = slugs.map((slug) => hrefs.indexOf(lab.detailPath(slug)));
      expect(hrefs[0]).toBe("#main");
      expect(order.every((position) => position > 0)).toBe(true);
      expect([...order].sort((a, b) => a - b)).toEqual(order);
      // Um alvo por card na grade e um link por registro no Research Log.
      expect(hrefs.filter((href) => href.includes("/ai-lab/")).length).toBe(
        slugs.length * 2,
      );
      expect(hrefs).toContain("#experiments");
    });

    test("não há percentuais, citação a curso, empresa, atletas nem expressões proibidas", async ({
      page,
    }) => {
      for (const target of allPaths) {
        await page.goto(target);
        const text = `${await mainText(page)}\n${await page.title()}`;

        expect(text, target).not.toContain("%");
        expect(findPhrases(text, ["Coders", "University"]), target).toEqual([]);
        expect(findPhrases(text, companyNames), target).toEqual([]);
        expect(findPhrases(text, athleteNames), target).toEqual([]);
        expect(findPhrases(text, forbiddenPhrases), target).toEqual([]);
        expect(findPhrases(text, jobSeekingPhrases), target).toEqual([]);
      }
    });

    test("define metadados indexáveis para o idioma", async ({ page }) => {
      await page.goto(lab.path);

      await expect(page.locator("html")).toHaveAttribute("lang", lab.locale);
      await expect(page).toHaveTitle(lab.title);
      await expect(page.locator('meta[name="description"]')).toHaveAttribute(
        "content",
        lab.description,
      );
      await expect(page.locator('meta[property="og:locale"]')).toHaveAttribute(
        "content",
        lab.openGraphLocale,
      );
      await expect(page.locator('meta[name="robots"]')).toHaveCount(0);

      const canonical = await page
        .locator('link[rel="canonical"]')
        .getAttribute("href");
      expect(new URL(canonical ?? "").pathname).toBe(lab.path);

      for (const [hreflang, target] of Object.entries(lab.alternates)) {
        const href = await page
          .locator(`link[rel="alternate"][hreflang="${hreflang}"]`)
          .getAttribute("href");
        expect(new URL(href ?? "").pathname, `hreflang ${hreflang}`).toBe(
          target,
        );
      }
    });

    test("a troca de idioma abre a página equivalente", async ({ page }) => {
      await page.goto(lab.path);
      await page
        .getByRole("link", { name: lab.otherLanguage.name, exact: true })
        .click();
      await expect(page).toHaveURL(new RegExp(`${lab.otherLanguage.path}/?$`));
    });

    for (const width of viewportWidths) {
      test(`a lista não rola na horizontal com ${width} px`, async ({
        page,
      }) => {
        await page.setViewportSize({ width, height: 900 });
        await page.goto(lab.path);

        const overflow = await page.evaluate(
          () =>
            document.documentElement.scrollWidth -
            document.documentElement.clientWidth,
        );
        expect(overflow).toBeLessThanOrEqual(0);
      });
    }

    test("a abertura tem no máximo 80 caracteres por linha", async ({
      page,
    }) => {
      await page.setViewportSize({ width: 1366, height: 900 });
      await page.goto(lab.path);
      const lines = await longestLines(page, "main section p");

      expect(lines.length).toBeGreaterThanOrEqual(1);
      for (const { width, longestLine } of lines) {
        expect(width).toBeLessThanOrEqual(760);
        expect(longestLine).toBeLessThanOrEqual(80);
      }
    });

    test("as redes e as marcas gráficas são decorativas e não entram na árvore de acessibilidade", async ({
      page,
    }) => {
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto(lab.path);

      const networks = page.locator("[data-neural-variant]");
      await expect(networks).toHaveCount(2);
      for (const network of await networks.all()) {
        await expect(network).toHaveAttribute("aria-hidden", "true");
      }
      // As únicas imagens da lista são as capturas dos dois destaques, com texto
      // alternativo (SPEC-017, LAB-RF-02); as redes e as marcas seguem decorativas.
      const images = page.locator("main img");
      await expect(images).toHaveCount(interactiveSlugs.length);
      for (const image of await images.all()) {
        expect(
          ((await image.getAttribute("alt")) ?? "").length,
        ).toBeGreaterThan(20);
        await expect(image.locator("xpath=ancestor::li[1]")).toContainText(
          lab.labels.model,
        );
      }
      expect(
        await page.locator("main svg:not([aria-hidden='true'])").count(),
        "svg sem aria-hidden",
      ).toBe(0);
    });

    test("a estrutura de títulos da lista não pula níveis", async ({
      page,
    }) => {
      await page.goto(lab.path);
      const levels = await page
        .locator("main")
        .evaluate((main) =>
          [...main.querySelectorAll("h1, h2, h3, h4, h5, h6")].map((h) =>
            Number(h.tagName.slice(1)),
          ),
        );

      expect(levels[0]).toBe(1);
      expect(levels.filter((level) => level === 1)).toHaveLength(1);
      for (let i = 1; i < levels.length; i++) {
        expect(levels[i] ?? 0).toBeLessThanOrEqual((levels[i - 1] ?? 0) + 1);
      }
    });

    for (const slug of slugs) {
      const text = lab.experiments[slug];
      const data = shared[slug];
      const detailPath = lab.detailPath(slug);
      const origin = data.origin ? lab.origins[data.origin] : null;

      test.describe(`detalhe ${slug}`, () => {
        test("tem um h1, tipo, estado, resumo, modelo e tecnologias", async ({
          page,
        }) => {
          await page.goto(detailPath);
          const main = page.getByRole("main");

          await expect(page.getByRole("heading", { level: 1 })).toHaveText(
            text.name,
          );
          await expect(main).toContainText(text.type);
          await expect(main).toContainText(text.state);
          await expect(main.locator("header")).toContainText(text.summary);
          if (data.model) {
            await expect(main.locator("header")).toContainText(
              `${lab.labels.model}: ${data.model}`,
            );
          } else {
            await expect(main.locator("header")).not.toContainText(
              `${lab.labels.model}:`,
            );
          }
          await expect(main.locator("header").getByRole("listitem")).toHaveText(
            data.technologies,
          );
          // Sem tecnologias, o rótulo "Technologies" e a lista vazia não aparecem.
          if (data.technologies.length === 0) {
            await expect(
              main.locator("header").getByText(/^(Technologies|Tecnologias)$/),
            ).toHaveCount(0);
          }
        });

        test("tem as seis seções na ordem prevista", async ({ page }) => {
          await page.goto(detailPath);

          // Os dois destaques abrem com a demonstração, sob o título "Try it".
          await expect(page.getByRole("heading", { level: 2 })).toHaveText([
            ...(interactiveSlugs.includes(slug) ? [lab.labels.tryIt] : []),
            lab.labels.objective,
            lab.labels.problem,
            lab.labels.approach,
            lab.labels.results,
            lab.labels.limitations,
            lab.labels.learned,
          ]);
        });

        test("os textos aprovados e as ressalvas dos resultados estão presentes", async ({
          page,
        }) => {
          await page.goto(detailPath);

          await expect(page.locator("#objective")).toContainText(
            text.objectiveStart,
          );
          await expect(page.locator("#limitations")).toContainText(
            text.limitationsStart,
          );
          for (const fragment of text.resultsContain) {
            await expect(page.locator("#results"), fragment).toContainText(
              fragment,
            );
          }
        });

        test("liga ao projeto de origem e ao repositório público, quando existem", async ({
          page,
        }) => {
          await page.goto(detailPath);
          const header = page.getByRole("main").locator("header");

          if (!origin || !data.origin) {
            // Nenhum estudo sem projeto de origem mostra "Parte de".
            await expect(header).not.toContainText(`${lab.labels.partOf}:`);

            // Estudo com repositório público próprio (AIL-RF-20): só o link
            // "Repositório", com o nome do experimento no nome acessível.
            if ("repositoryUrl" in data) {
              const own = header.getByRole("link", {
                name: new RegExp(`^${lab.labels.repository}`),
              });
              await expect(own).toHaveCount(1);
              await expect(own).toHaveAttribute("href", data.repositoryUrl);
              await expect(own).toHaveAttribute("target", "_blank");
              await expect(own).toHaveAttribute("rel", "noopener noreferrer");
              await expect(own).toContainText(text.name);
              return;
            }

            // Material de estudo sem repositório público: sem "Repositório".
            await expect(
              header.getByRole("link", {
                name: new RegExp(`^${lab.labels.repository}`),
              }),
            ).toHaveCount(0);
            await expect(header.locator('a[target="_blank"]')).toHaveCount(0);
            return;
          }

          const originLink = header.getByRole("link", {
            name: origin.name,
            exact: true,
          });
          await expect(originLink).toHaveAttribute("href", origin.path);

          const repository = header.getByRole("link", {
            name: new RegExp(`^${lab.labels.repository}`),
          });
          await expect(repository).toHaveAttribute(
            "href",
            repositories[data.origin],
          );
          await expect(repository).toHaveAttribute("target", "_blank");
          await expect(repository).toHaveAttribute(
            "rel",
            "noopener noreferrer",
          );
        });

        test("define metadados indexáveis, com a rota equivalente no outro idioma", async ({
          page,
        }) => {
          await page.goto(detailPath);

          await expect(page).toHaveTitle(
            `${text.metaTitle} | AI Lab | Bruno Lucildo`,
          );
          const description = await page
            .locator('meta[name="description"]')
            .getAttribute("content");
          expect(description).toBe(text.summary);
          expect(description?.length ?? 0).toBeLessThanOrEqual(160);
          await expect(page.locator('meta[name="robots"]')).toHaveCount(0);

          const expected = {
            en: `/en/ai-lab/${slug}`,
            "pt-BR": `/pt-BR/ai-lab/${slug}`,
            "x-default": `/en/ai-lab/${slug}`,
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

        test("a troca de idioma mantém o experimento", async ({ page }) => {
          await page.goto(detailPath);
          await page
            .getByRole("link", { name: lab.otherLanguage.name, exact: true })
            .click();
          await expect(page).toHaveURL(
            new RegExp(`${lab.otherDetailPath(slug)}/?$`),
          );
        });

        test("o link de voltar leva à lista", async ({ page }) => {
          await page.goto(detailPath);
          await page.getByRole("link", { name: lab.labels.back }).click();
          await expect(page).toHaveURL(new RegExp(`${lab.path}/?$`));
        });

        test("a navegação oferece o experimento anterior e o seguinte, na ordem da lista", async ({
          page,
        }) => {
          await page.goto(detailPath);
          const index = slugs.indexOf(slug);
          const before = slugs[index - 1];
          const after = slugs[index + 1];
          const nav = page.getByRole("navigation", {
            name: lab.labels.experimentNavigation,
          });

          await expect(nav).toHaveCount(1);
          const links = nav.getByRole("link");
          await expect(links).toHaveCount(Number(!!before) + Number(!!after));

          if (before) {
            const previous = nav.getByRole("link", {
              name: `${lab.labels.previousExperiment} ${lab.experiments[before].name}`,
            });
            await expect(previous).toHaveAttribute(
              "href",
              lab.detailPath(before),
            );
          } else {
            await expect(
              nav.getByText(lab.labels.previousExperiment),
            ).toHaveCount(0);
          }

          if (after) {
            const next = nav.getByRole("link", {
              name: `${lab.labels.nextExperiment} ${lab.experiments[after].name}`,
            });
            await expect(next).toHaveAttribute("href", lab.detailPath(after));
          } else {
            await expect(nav.getByText(lab.labels.nextExperiment)).toHaveCount(
              0,
            );
          }
        });

        test("os links dos vizinhos têm 44 px, foco visível e levam ao experimento", async ({
          page,
        }) => {
          await page.goto(detailPath);
          const index = slugs.indexOf(slug);
          const target = slugs[index + 1] ?? slugs[index - 1];
          const nav = page.getByRole("navigation", {
            name: lab.labels.experimentNavigation,
          });

          for (const link of await nav.getByRole("link").all()) {
            const box = await link.boundingBox();
            expect(box?.height ?? 0).toBeGreaterThanOrEqual(44);

            await link.focus();
            const outline = await link.evaluate(
              (element) => getComputedStyle(element).outlineStyle,
            );
            expect(outline).not.toBe("none");
          }

          const destination = nav.getByRole("link").last();
          await destination.click();
          await expect(page).toHaveURL(
            new RegExp(`${lab.detailPath(target ?? slug)}/?$`),
          );
          await expect(page.getByRole("heading", { level: 1 })).toHaveText(
            lab.experiments[target ?? slug].name,
          );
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
            expect(levels[i] ?? 0).toBeLessThanOrEqual(
              (levels[i - 1] ?? 0) + 1,
            );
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
          const lines = await longestLines(page, "main p");

          expect(lines.length).toBeGreaterThanOrEqual(6);
          for (const { width, longestLine } of lines) {
            expect(width).toBeLessThanOrEqual(760);
            expect(longestLine).toBeLessThanOrEqual(80);
          }
        });
      });
    }
  });
}

test("a fonte de dados lista os doze experimentos com os slugs e estados previstos", () => {
  expect(
    aiLabExperiments.map(({ slug, type, state }) => ({ slug, type, state })),
  ).toEqual([
    { slug: "doodle-mind", type: "proofOfConcept", state: "concluded" },
    { slug: "invencible-ai", type: "proofOfConcept", state: "concluded" },
    { slug: "rag-grounding", type: "proofOfConcept", state: "inDevelopment" },
    {
      slug: "output-validation",
      type: "proofOfConcept",
      state: "inDevelopment",
    },
    { slug: "score-consistency", type: "study", state: "concluded" },
    { slug: "analyst-personas", type: "study", state: "concluded" },
    { slug: "approach-and-model-choice", type: "study", state: "concluded" },
    { slug: "prompt-test-framework", type: "study", state: "concluded" },
    { slug: "lora-fine-tuning", type: "study", state: "concluded" },
    { slug: "cnn-from-scratch", type: "study", state: "concluded" },
    { slug: "mini-gpt-from-scratch", type: "study", state: "concluded" },
    { slug: null, type: "completed", state: "concluded" },
  ]);
  // Só o Rondo é "Projeto concluído" (AIL-RF-06, v0.6.0).
  expect(
    aiLabExperiments
      .filter((item) => item.type === "completed")
      .map((item) => item.key),
  ).toEqual(["rondo"]);
});

test("toda tecnologia do AI Lab existe em Technologies e o projeto de origem existe em Projects", () => {
  const known = new Set(
    technologyCategories.flatMap((category) =>
      category.technologies.map((technology) => technology.name),
    ),
  );
  const normalize = (name: string): readonly string[] =>
    technologyAliases[name] ?? [name];

  for (const experiment of aiLabExperiments) {
    for (const name of experiment.technologies) {
      for (const unified of normalize(name)) {
        expect(known.has(unified), `${experiment.key}: ${unified}`).toBe(true);
      }
    }

    if (experiment.origin) {
      expect(
        projects.some((project) => project.key === experiment.origin),
        experiment.key,
      ).toBe(true);
    }
  }

  // Os dados do teste e da fonte única coincidem.
  for (const experiment of aiLabExperiments) {
    if (experiment.slug === null) continue;
    const expected = shared[experiment.slug as Slug];
    expect(experiment.model).toBe(expected.model);
    expect([...experiment.technologies]).toEqual(expected.technologies);
    expect(experiment.origin).toBe(expected.origin);
    expect(experiment.repositoryUrl).toBe(
      "repositoryUrl" in expected ? expected.repositoryUrl : undefined,
    );
    // Quem tem projeto de origem usa o repositório dele (AIL-RF-20).
    if (experiment.origin) expect(experiment.repositoryUrl).toBeUndefined();
  }
});

for (const lab of pages) {
  test.describe(`AI Lab, material da pós (${lab.locale})`, () => {
    test("o fine-tuning só publica contagens e diz que os dados de teste são os de treino", async ({
      page,
    }) => {
      await page.goto(lab.detailPath("lora-fine-tuning"));
      const results = (await page.locator("#results").textContent()) ?? "";
      const limitations =
        (await page.locator("#limitations").textContent()) ?? "";
      const ofWord = lab.locale === "en" ? "of" : "de";
      const counts = new RegExp(`\\d+ ${ofWord} \\d+`, "g");

      // Toda quantidade de Resultados é "X de Y" e não há porcentagem.
      expect(results.match(counts)?.length ?? 0).toBeGreaterThanOrEqual(8);
      expect(results).not.toContain("%");
      expect(limitations).toContain(
        lab.locale === "en" ? "training data" : "dados de treino",
      );
      expect(limitations).toContain(
        lab.locale === "en"
          ? "no evidence of generalization"
          : "não como evidência de generalização",
      );
    });

    test("o framework de testes não publica nenhum número em Resultados", async ({
      page,
    }) => {
      await page.goto(lab.detailPath("prompt-test-framework"));
      const results = (await page.locator("#results").textContent()) ?? "";

      expect(results).not.toMatch(/\d/);
      expect(results).toContain(
        lab.locale === "en"
          ? "No results are published"
          : "Nenhum resultado é publicado",
      );
    });

    test("a escolha de modelo não publica notas nem médias dos modelos", async ({
      page,
    }) => {
      await page.goto(lab.detailPath("approach-and-model-choice"));
      const main = await mainText(page);
      const results = (await page.locator("#results").textContent()) ?? "";

      // Notas de 1 a 5 só aparecem como descrição da escala, nunca por modelo.
      expect(results).not.toMatch(/\d/);
      expect(main).not.toMatch(/\b[1-5][.,][0-9]\b/);
      expect(main).toContain("Claude Sonnet");
      expect(main).toContain("gpt-4o-mini");
    });

    test("os três não citam curso, instituição, nome de empresa nem atletas", async ({
      page,
    }) => {
      for (const slug of [
        "approach-and-model-choice",
        "prompt-test-framework",
        "lora-fine-tuning",
      ]) {
        await page.goto(lab.detailPath(slug));
        const found = findPhrases(
          `${await mainText(page)}\n${await page.title()}`,
          [...companyNames, ...forbiddenPhrases, ...jobSeekingPhrases],
        );
        expect(found, slug).toEqual([]);
      }
    });
  });
}

for (const lab of pages) {
  test.describe(`AI Lab, rede convolucional do zero (${lab.locale})`, () => {
    test("os resultados são contagens X de Y, sem percentual, e a limitação declara a origem do teste", async ({
      page,
    }) => {
      await page.goto(lab.detailPath("cnn-from-scratch"));
      const results = (await page.locator("#results").textContent()) ?? "";
      const limitations =
        (await page.locator("#limitations").textContent()) ?? "";
      const ofWord = lab.locale === "en" ? "of" : "de";
      const counts = new RegExp(`\\d+ ${ofWord} \\d+`, "g");

      // Treino, validação e teste, mais a época da menor perda e as épocas com
      // acerto estável: ao menos cinco contagens "X de Y" (AIL-RF-07).
      expect(results.match(counts)?.length ?? 0).toBeGreaterThanOrEqual(5);
      expect(results).not.toContain("%");
      // O número de teste não é apresentado como desempenho geral (AIL-RF-21).
      expect(limitations).toContain(
        lab.locale === "en" ? "same source" : "mesma fonte",
      );
      expect(limitations).toContain(
        lab.locale === "en"
          ? "probably optimistic"
          : "provavelmente é otimista",
      );
      expect(results).toContain(
        lab.locale === "en" ? "describes this set" : "descreve este conjunto",
      );
    });

    test("não cita curso, instituição, nome de empresa nem expressões proibidas", async ({
      page,
    }) => {
      await page.goto(lab.detailPath("cnn-from-scratch"));
      const found = findPhrases(
        `${await mainText(page)}
${await page.title()}`,
        [...companyNames, ...forbiddenPhrases, ...jobSeekingPhrases],
      );
      expect(found).toEqual([]);
    });
  });
}

for (const target of [
  "/en/ai-lab/nao-existe",
  "/pt-BR/ai-lab/nao-existe",
  "/en/ai-lab/analytics-personas",
  "/pt-BR/ai-lab/analytics-personas",
]) {
  test(`um slug sem detalhe responde 404: ${target}`, async ({ page }) => {
    const response = await page.goto(target);
    expect(response?.status()).toBe(404);
  });
}

/**
 * Mede, em cada parágrafo longo, a largura do elemento e o maior número de
 * caracteres em uma linha (AIL-RNF-02). Só considera nós de texto no início.
 */
async function longestLines(
  page: import("@playwright/test").Page,
  selector: string,
) {
  return page.evaluate((selectorInPage) => {
    const blocks = [...document.querySelectorAll(selectorInPage)].filter(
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
  }, selector);
}
