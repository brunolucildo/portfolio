import type { ProjectKey } from "./projects";

/**
 * Experimentos do AI Lab (SPEC-006): fonte única de slug, tipo, estado, modelo,
 * tecnologias e projeto de origem, na ordem da lista. Nome, resumo e os textos
 * de cada experimento ficam em `aiLab.experiments.<key>` nos arquivos de
 * conteúdo. Modelo e tecnologias são nomes próprios e não mudam com o idioma.
 */
export type AiLabExperimentKey =
  | "doodleMind"
  | "invencibleAi"
  | "ragGrounding"
  | "outputValidation"
  | "scoreConsistency"
  | "analystPersonas"
  | "approachAndModelChoice"
  | "promptTestFramework"
  | "loraFineTuning"
  | "cnnFromScratch"
  | "miniGptFromScratch"
  | "rondo";

/**
 * "Projeto concluído" é só o Rondo (SPEC-006 v0.6.0): um projeto de IA com página
 * em Projects, que o AI Lab aponta sob o filtro "Projects" em vez de apresentar
 * como estudo.
 */
export type ExperimentType = "study" | "proofOfConcept" | "completed";

export type ExperimentState = "inDevelopment" | "concluded" | "planning";

/**
 * Captura do aplicativo no destaque da lista (SPEC-017, LAB-RF-02). A chave do texto
 * alternativo está em `aiLab.images`; o arquivo é o mesmo nos dois idiomas.
 */
export type ExperimentImage = {
  src: string;
  width: number;
  height: number;
  alt: "doodleMindApp" | "invencibleBoard";
};

export type AiLabExperiment = {
  key: AiLabExperimentKey;
  /** Slug da página de detalhe; `null` no card que aponta para um projeto. */
  slug: string | null;
  /** Projeto cuja página o card abre em Projects (SPEC-014, o Rondo); `null` nos demais. */
  projectPage?: Extract<ProjectKey, "rondo">;
  type: ExperimentType;
  state: ExperimentState;
  /** Modelo documentado; `null` quando o repositório não o define. */
  model: string | null;
  /** Tecnologias que o experimento usa de fato (nomes de `technologies.ts`). */
  technologies: readonly string[];
  /** Projeto de onde o experimento saiu; `null` quando não há página de origem. */
  origin: Extract<ProjectKey, "football" | "fintalab"> | null;
  /**
   * Repositório público do próprio experimento (SPEC-006 v0.6.0, AIL-RF-20), para
   * o que não nasceu de um projeto de Projects; quem tem `origin` usa o
   * repositório do projeto e deixa este campo vazio.
   */
  repositoryUrl?: string;
  /** Experimento em destaque na lista (SPEC-012, NEU-RF-13). */
  featured?: boolean;
  /** Captura do app, mostrada no topo do destaque (SPEC-017). */
  image?: ExperimentImage;
};

export const aiLabExperiments: readonly AiLabExperiment[] = [
  // Os dois destaques (SPEC-017): aplicativos completos, com repositório público próprio
  // e demonstração interativa na página de detalhe.
  {
    key: "doodleMind",
    slug: "doodle-mind",
    featured: true,
    type: "proofOfConcept",
    state: "concluded",
    model: "ShapeNet",
    technologies: ["TypeScript"],
    origin: null,
    repositoryUrl: "https://github.com/brunolucildo/doodle-mind",
    image: {
      src: "/images/ai-lab/doodle-mind-app.jpg",
      width: 1440,
      height: 900,
      alt: "doodleMindApp",
    },
  },
  {
    key: "invencibleAi",
    slug: "invencible-ai",
    featured: true,
    type: "proofOfConcept",
    state: "concluded",
    model: "ChessNet",
    technologies: ["TypeScript"],
    origin: null,
    repositoryUrl: "https://github.com/brunolucildo/invencible-ai",
    image: {
      src: "/images/ai-lab/invencible-board.jpg",
      width: 1440,
      height: 900,
      alt: "invencibleBoard",
    },
  },
  {
    key: "ragGrounding",
    slug: "rag-grounding",
    type: "proofOfConcept",
    state: "inDevelopment",
    model: "gpt-4o-mini, OpenAI embeddings",
    technologies: ["TypeScript", "Node.js", "OpenAI API", "SQLite", "RAG"],
    origin: "football",
  },
  {
    key: "outputValidation",
    slug: "output-validation",
    type: "proofOfConcept",
    state: "inDevelopment",
    model: "gpt-4o-mini",
    technologies: ["TypeScript", "Node.js", "OpenAI API", "SQLite"],
    origin: "football",
  },
  {
    key: "scoreConsistency",
    slug: "score-consistency",
    type: "study",
    state: "concluded",
    model: "gpt-4o-mini",
    technologies: ["TypeScript", "Node.js", "OpenAI API"],
    origin: "football",
  },
  {
    key: "analystPersonas",
    slug: "analyst-personas",
    type: "study",
    state: "concluded",
    model: "gpt-4o-mini",
    technologies: ["TypeScript", "OpenAI API", "SQLite"],
    origin: "fintalab",
  },
  // Material de estudo sem repositório público (SPEC-006 v0.5.0, seção 7.7):
  // sem projeto de origem e sem tecnologias listadas.
  {
    key: "approachAndModelChoice",
    slug: "approach-and-model-choice",
    type: "study",
    state: "concluded",
    model: null,
    technologies: [],
    origin: null,
  },
  {
    key: "promptTestFramework",
    slug: "prompt-test-framework",
    type: "study",
    state: "concluded",
    model: null,
    technologies: [],
    origin: null,
  },
  {
    key: "loraFineTuning",
    slug: "lora-fine-tuning",
    type: "study",
    state: "concluded",
    model: "Qwen2.5-1.5B-Instruct, LoRA adapter",
    technologies: [],
    origin: null,
  },
  // Estudo com repositório público próprio (SPEC-006 v0.6.0, seção 7.8): rede
  // convolucional escrita sem biblioteca de aprendizado de máquina.
  {
    key: "cnnFromScratch",
    slug: "cnn-from-scratch",
    type: "study",
    state: "concluded",
    model: "TinyCNN",
    technologies: ["TypeScript", "Node.js"],
    origin: null,
    repositoryUrl: "https://github.com/brunolucildo/neural-network",
  },
  // Estudo com repositório público próprio (SPEC-006 v0.7.0, seção 7.9): um mini GPT
  // escrito sem biblioteca de aprendizado de máquina.
  {
    key: "miniGptFromScratch",
    slug: "mini-gpt-from-scratch",
    type: "study",
    state: "concluded",
    model: "TinyGPT",
    technologies: ["TypeScript", "Node.js"],
    origin: null,
    repositoryUrl: "https://github.com/brunolucildo/mini-gpt-from-scratch",
  },
  {
    key: "rondo",
    slug: null,
    projectPage: "rondo",
    type: "completed",
    state: "concluded",
    model: "gpt-4o-mini, OpenAI embeddings",
    technologies: ["TypeScript", "Node.js", "OpenAI API", "PostgreSQL", "RAG"],
    origin: null,
  },
];

export type DetailExperiment = Omit<AiLabExperiment, "key" | "slug"> & {
  key: Exclude<AiLabExperimentKey, "rondo">;
  slug: string;
};

/** Experimentos com página de detalhe e os slugs válidos (AIL-RF-03). */
export const experimentsWithDetail = aiLabExperiments.filter(
  (experiment): experiment is DetailExperiment => experiment.slug !== null,
);

export function findExperimentBySlug(
  slug: string,
): DetailExperiment | undefined {
  return experimentsWithDetail.find((experiment) => experiment.slug === slug);
}

/** Filtros da lista do AI Lab (SPEC-012, NEU-RF-16). */
export type ExperimentFilter = "experiments" | "research" | "projects";

/**
 * Filtro de cada tipo: prova de conceito é "Experiments", estudo é "Research"
 * e projeto concluído é "Projects" (nenhum na v1).
 */
export function filterOf(type: ExperimentType): ExperimentFilter {
  switch (type) {
    case "proofOfConcept":
      return "experiments";
    case "study":
      return "research";
    case "completed":
      return "projects";
  }
}

/** Identificador do experimento, pela posição na lista: `EXP / 001`. */
export function experimentNumber(key: AiLabExperimentKey): string {
  const index = aiLabExperiments.findIndex((item) => item.key === key);
  return `EXP / ${String(index + 1).padStart(3, "0")}`;
}
