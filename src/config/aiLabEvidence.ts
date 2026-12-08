import type { AiLabExperimentKey } from "./aiLab";
import {
  cnnTrainingLines,
  consistencyLines,
  doodleMindTrainingLines,
  invencibleRunLines,
  judgeCalibrationLines,
  miniGptTrainingLines,
} from "./aiLabEvidenceLines";

/**
 * Evidências dos experimentos do AI Lab (SPEC-016): terminal que reproduz uma saída
 * com fonte registrada, tabelas de contagens, filtros aprendidos da CNN e diagramas
 * do método, por experimento e por seção do detalhe. Nada aqui executa código: o
 * terminal só reproduz linhas que já existem nos repositórios (ILU-RF-05).
 *
 * Os textos em torno das figuras (rótulos, avisos, legendas) ficam em
 * `aiLab.evidence` e `aiLab.diagrams` nos arquivos de conteúdo; a saída do programa
 * é citação e fica no idioma do programa (ILU-RF-12).
 */

/**
 * Seção do detalhe em que a figura aparece, logo depois do parágrafo (ILU-RF-02).
 * `hero` é o bloco "Experimente" em largura total, entre o cabeçalho e as seções
 * (SPEC-017, seção 6.2).
 */
export type EvidencePlacement = "hero" | "approach" | "results";

/**
 * Origem das linhas (ILU-RF-03): `recorded` é trecho literal de um log do repositório;
 * `documented`, de um exemplo do README; `reconstructed`, o formato que o próprio
 * código imprime preenchido com os valores de um arquivo de resultados salvo.
 */
export type TerminalKind = "recorded" | "documented" | "reconstructed";

export type OmissionKey =
  | "ragAnswer"
  | "cnnEpochs2to6"
  | "cnnEpochs9to49"
  | "consistencyRows"
  | "doodleData"
  | "doodleArchitecture"
  | "doodleEpochs"
  | "doodleCompletion";

export type TerminalLine =
  | { role: "command"; text: string }
  | { role: "output"; text: string }
  | { role: "omission"; key: OmissionKey };

export type TerminalCaptionKey =
  | "rag"
  | "cnn"
  | "miniGpt"
  | "judgeTerminal"
  | "consistencyTerminal"
  | "doodleMind"
  | "invencible";

export type TerminalEvidence = {
  type: "terminal";
  id: string;
  placement: EvidencePlacement;
  kind: TerminalKind;
  /** Idioma da saída do programa, para o leitor de tela. */
  lang: "en" | "pt-BR";
  /** Arquivo de origem das linhas, no repositório público. */
  source: { label: string; url: string };
  caption: TerminalCaptionKey;
  lines: readonly TerminalLine[];
};

export type CountsTableKey = "judge" | "lora";

export type CountsTableEvidence = {
  type: "table";
  id: string;
  placement: EvidencePlacement;
  table: CountsTableKey;
};

export type FiltersEvidence = {
  type: "filters";
  id: string;
  placement: EvidencePlacement;
};

export type DiagramEvidence = {
  type: "diagram";
  id: string;
  placement: EvidencePlacement;
};

export type GalleryImageAlt =
  | "doodleMindApp"
  | "doodleMindPartial"
  | "doodleMindModel"
  | "invencibleBoard"
  | "invencibleNetwork"
  | "invencibleEvolution";

export type GalleryCaptionKey =
  | "doodleMindApp"
  | "doodleMindModel"
  | "invencibleApp"
  | "invencibleEvolution";

export type GalleryImage = {
  src: string;
  width: number;
  height: number;
  /** Chave do texto alternativo em `aiLab.images`. */
  alt: GalleryImageAlt;
};

/** Capturas reais do aplicativo, com legenda (SPEC-017, LAB-RF-12). */
export type GalleryEvidence = {
  type: "gallery";
  id: string;
  placement: EvidencePlacement;
  images: readonly GalleryImage[];
  caption: GalleryCaptionKey;
};

/**
 * Demonstrações e gráficos dos dois destaques (SPEC-017): laboratório de desenho,
 * explorador de desenho incompleto, curvas, matriz de confusão, replay de partidas e
 * placar. Cada uma lê dados de `doodleMindData.ts` ou de `invencibleData.ts`.
 */
export type LabKey =
  | "shapeLab"
  | "shapeExplorer"
  | "doodleCurves"
  | "doodleEvaluation"
  | "gameReplay"
  | "invencibleCurves"
  | "scoreboard";

export type LabEvidence = {
  type: "lab";
  id: string;
  placement: EvidencePlacement;
  lab: LabKey;
};

export type Evidence =
  | TerminalEvidence
  | CountsTableEvidence
  | FiltersEvidence
  | DiagramEvidence
  | GalleryEvidence
  | LabEvidence;

const footballRepository =
  "https://github.com/brunolucildo/football-stat-analytics-cli/blob/main";
const neuralNetworkRepository =
  "https://github.com/brunolucildo/neural-network/blob/main";
const miniGptRepository =
  "https://github.com/brunolucildo/mini-gpt-from-scratch/blob/main";
const doodleMindRepository =
  "https://github.com/brunolucildo/doodle-mind/blob/main";
const invencibleRepository =
  "https://github.com/brunolucildo/invencible-ai/blob/main";

/**
 * Relatório de fundamentação documentado no README do Football (conferido em
 * 2026-12-01). É um exemplo do README, não uma execução gravada; a resposta e os
 * trechos recuperados não aparecem (vêm de relatórios que não são públicos).
 */
const ragGroundingLines: readonly TerminalLine[] = [
  {
    role: "command",
    text: "node --experimental-strip-types --env-file=.env.local src/index.ts",
  },
  { role: "omission", key: "ragAnswer" },
  {
    role: "output",
    text: "Verificação de fundamentação (lexical, não semântica): 1 de 2 afirmações com suporte nos trechos recuperados.",
  },
  {
    role: "output",
    text: '[!] Sem suporte lexical suficiente (0.25): "O atleta lidera a competição em finalizações certas."',
  },
  {
    role: "output",
    text: "[!] Números ausentes dos trechos recuperados: 20",
  },
];

export const aiLabEvidence: Partial<
  Record<AiLabExperimentKey, readonly Evidence[]>
> = {
  // DoodleMind (SPEC-017): laboratório de desenho no topo, pipeline e capturas na
  // Abordagem, curvas, matriz de confusão e log gravado nos Resultados.
  doodleMind: [
    { type: "lab", id: "shape-lab", placement: "hero", lab: "shapeLab" },
    { type: "diagram", id: "method", placement: "approach" },
    {
      type: "gallery",
      id: "app-screens",
      placement: "approach",
      caption: "doodleMindApp",
      images: [
        {
          src: "/images/ai-lab/doodle-mind-app.jpg",
          width: 1440,
          height: 900,
          alt: "doodleMindApp",
        },
        {
          src: "/images/ai-lab/doodle-mind-partial.jpg",
          width: 1440,
          height: 900,
          alt: "doodleMindPartial",
        },
      ],
    },
    {
      type: "lab",
      id: "shape-explorer",
      placement: "approach",
      lab: "shapeExplorer",
    },
    { type: "lab", id: "curves", placement: "results", lab: "doodleCurves" },
    {
      type: "lab",
      id: "evaluation",
      placement: "results",
      lab: "doodleEvaluation",
    },
    {
      type: "gallery",
      id: "model-panel",
      placement: "results",
      caption: "doodleMindModel",
      images: [
        {
          src: "/images/ai-lab/doodle-mind-model.jpg",
          width: 1272,
          height: 997,
          alt: "doodleMindModel",
        },
      ],
    },
    {
      type: "terminal",
      id: "training-log",
      placement: "results",
      kind: "recorded",
      lang: "pt-BR",
      source: {
        label: "evidence/training-log.txt",
        url: `${doodleMindRepository}/evidence/training-log.txt`,
      },
      caption: "doodleMind",
      lines: doodleMindTrainingLines,
    },
  ],
  // Invencible AI (SPEC-017): replay de partidas no topo; laço de treino e capturas na
  // Abordagem; curvas, placar e a saída gravada da rodada nos Resultados.
  invencibleAi: [
    { type: "lab", id: "game-replay", placement: "hero", lab: "gameReplay" },
    { type: "diagram", id: "method", placement: "approach" },
    {
      type: "gallery",
      id: "app-screens",
      placement: "approach",
      caption: "invencibleApp",
      images: [
        {
          src: "/images/ai-lab/invencible-board.jpg",
          width: 1440,
          height: 900,
          alt: "invencibleBoard",
        },
      ],
    },
    {
      type: "lab",
      id: "curves",
      placement: "results",
      lab: "invencibleCurves",
    },
    { type: "lab", id: "scoreboard", placement: "results", lab: "scoreboard" },
    {
      type: "gallery",
      id: "evolution-panel",
      placement: "results",
      caption: "invencibleEvolution",
      images: [
        {
          src: "/images/ai-lab/invencible-network.jpg",
          width: 447,
          height: 413,
          alt: "invencibleNetwork",
        },
        {
          src: "/images/ai-lab/invencible-evolution.jpg",
          width: 447,
          height: 321,
          alt: "invencibleEvolution",
        },
      ],
    },
    {
      type: "terminal",
      id: "run-output",
      placement: "results",
      kind: "recorded",
      lang: "pt-BR",
      source: {
        label: "evidence/run-output.txt",
        url: `${invencibleRepository}/evidence/run-output.txt`,
      },
      caption: "invencible",
      lines: invencibleRunLines,
    },
  ],
  ragGrounding: [
    {
      type: "terminal",
      id: "grounding-report",
      placement: "approach",
      kind: "documented",
      lang: "pt-BR",
      source: {
        label: "README.md",
        url: `${footballRepository}/README.md`,
      },
      caption: "rag",
      lines: ragGroundingLines,
    },
  ],
  outputValidation: [
    {
      type: "terminal",
      id: "judge-calibration",
      placement: "approach",
      kind: "reconstructed",
      lang: "pt-BR",
      source: {
        label: "eval-results/judge-calibration-2026-11-05.json",
        url: `${footballRepository}/eval-results/judge-calibration-2026-11-05.json`,
      },
      caption: "judgeTerminal",
      lines: judgeCalibrationLines,
    },
    {
      type: "table",
      id: "judge-counts",
      placement: "approach",
      table: "judge",
    },
  ],
  scoreConsistency: [
    {
      type: "terminal",
      id: "consistency-run",
      placement: "results",
      kind: "reconstructed",
      lang: "pt-BR",
      source: {
        label: "eval-results/consistency-2026-11-05-run2.json",
        url: `${footballRepository}/eval-results/consistency-2026-11-05-run2.json`,
      },
      caption: "consistencyTerminal",
      lines: consistencyLines,
    },
  ],
  analystPersonas: [{ type: "diagram", id: "method", placement: "approach" }],
  approachAndModelChoice: [
    { type: "diagram", id: "method", placement: "approach" },
  ],
  promptTestFramework: [
    { type: "diagram", id: "method", placement: "approach" },
  ],
  loraFineTuning: [
    { type: "table", id: "lora-counts", placement: "results", table: "lora" },
  ],
  cnnFromScratch: [
    {
      type: "terminal",
      id: "training-log",
      placement: "results",
      kind: "recorded",
      lang: "en",
      source: {
        label: "logs/train-output.txt",
        url: `${neuralNetworkRepository}/logs/train-output.txt`,
      },
      caption: "cnn",
      lines: cnnTrainingLines,
    },
    { type: "filters", id: "learned-filters", placement: "results" },
  ],
  miniGptFromScratch: [
    {
      type: "terminal",
      id: "training-log",
      placement: "results",
      kind: "recorded",
      lang: "en",
      source: {
        label: "logs/train-output.txt",
        url: `${miniGptRepository}/logs/train-output.txt`,
      },
      caption: "miniGpt",
      lines: miniGptTrainingLines,
    },
  ],
};

/** Figuras de um experimento em uma seção do detalhe, na ordem de `aiLabEvidence`. */
export function evidenceFor(
  key: AiLabExperimentKey,
  placement: EvidencePlacement,
): readonly Evidence[] {
  return (aiLabEvidence[key] ?? []).filter(
    (item) => item.placement === placement,
  );
}

/**
 * Contagens das tabelas (SPEC-016, 7.6): as da calibração do verificador vêm do
 * README do Football e as do adaptador LoRA, do texto aprovado da SPEC-006 (7.7).
 */
export const judgeCounts = {
  /** Afirmações de cada tipo: 15 por repetição, em três repetições. */
  total: 45,
  rows: [
    { key: "unsupported", rejected: 41, accepted: 4 },
    { key: "supported", rejected: 3, accepted: 42 },
  ],
} as const;

export const loraCounts = {
  rows: [
    { key: "correct", off: 55, on: 63, total: 75 },
    { key: "invalid", off: 13, on: 1, total: 75 },
    { key: "negative", off: 14, on: 22, total: 25 },
    { key: "positive", off: 23, on: 25, total: 25 },
    { key: "neutral", off: 18, on: 16, total: 25 },
    { key: "neutralAsPositive", off: 5, on: 9, total: 25 },
  ],
} as const;
