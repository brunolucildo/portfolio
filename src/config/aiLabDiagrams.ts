import type { AiLabExperimentKey } from "./aiLab";

/**
 * Diagramas do método dos experimentos sem material real (SPEC-016, Anexo A). Os
 * passos são texto em `aiLab.diagrams.<experimento>.steps.<id>`; aqui ficam só a
 * ordem de leitura, a posição na grade (a partir de 768 px; abaixo disso o fluxo é
 * vertical, na mesma ordem) e as ligações. A ordem de `steps` é a ordem da lista.
 */
export type DiagramLayout = "flow" | "stack" | "cycle";

export type DiagramArrow = "right" | "down" | "left" | "up";

export type DiagramStep = {
  id: string;
  /** Coluna e linha na grade (a partir de 1), com `rowSpan` e `colSpan` opcionais. */
  col: number;
  row: number;
  rowSpan?: number;
  colSpan?: number;
  /** Direção da seta que sai do passo (a partir de 768 px); sem seta, não há ligação. */
  arrow?: DiagramArrow;
  /** Checagem ou decisão: leva a marca verde, sempre com o texto ao lado (ILU-RF-22). */
  check?: boolean;
  /** Nota de rodapé do diagrama (um item da lista, sem seta). */
  note?: boolean;
};

export type ExperimentDiagram = {
  layout: DiagramLayout;
  columns: number;
  rows: number;
  steps: readonly DiagramStep[];
};

export const aiLabDiagrams: Partial<
  Record<AiLabExperimentKey, ExperimentDiagram>
> = {
  // DoodleMind (SPEC-017, LAB-RF-14): o caminho de um gesto até o palpite, em duas linhas.
  doodleMind: {
    layout: "flow",
    columns: 4,
    rows: 2,
    steps: [
      { id: "webcam", col: 1, row: 1, arrow: "right" },
      { id: "tracking", col: 2, row: 1, arrow: "right" },
      { id: "pinch", col: 3, row: 1, arrow: "right", check: true },
      { id: "board", col: 4, row: 1, arrow: "down" },
      { id: "preprocess", col: 4, row: 2, arrow: "left" },
      { id: "network", col: 3, row: 2, arrow: "left" },
      { id: "guess", col: 2, row: 2, arrow: "left", check: true },
      { id: "again", col: 1, row: 2, note: true },
    ],
  },
  // Invencible AI (SPEC-017, LAB-RF-14): o laço de uma geração de treino.
  invencibleAi: {
    layout: "cycle",
    columns: 3,
    rows: 3,
    steps: [
      { id: "teacher", col: 1, row: 1, arrow: "right" },
      { id: "learn", col: 2, row: 1, arrow: "right" },
      { id: "tournament", col: 3, row: 1, arrow: "down" },
      { id: "rating", col: 3, row: 2, arrow: "left" },
      { id: "select", col: 2, row: 2, arrow: "left", check: true },
      { id: "ladder", col: 1, row: 2, arrow: "up" },
      { id: "forever", col: 1, row: 3, colSpan: 3, note: true },
    ],
  },
  analystPersonas: {
    layout: "flow",
    columns: 5,
    rows: 2,
    steps: [
      { id: "message", col: 1, row: 1, rowSpan: 2, arrow: "right" },
      {
        id: "inputCheck",
        col: 2,
        row: 1,
        rowSpan: 2,
        arrow: "right",
        check: true,
      },
      { id: "persona", col: 3, row: 1, arrow: "right" },
      { id: "history", col: 3, row: 2, arrow: "right" },
      { id: "model", col: 4, row: 1, rowSpan: 2, arrow: "right" },
      { id: "outputCheck", col: 5, row: 1, rowSpan: 2, check: true },
    ],
  },
  approachAndModelChoice: {
    layout: "stack",
    columns: 2,
    rows: 5,
    steps: [
      { id: "approaches", col: 1, row: 1, rowSpan: 2, arrow: "right" },
      { id: "models", col: 1, row: 3, rowSpan: 2, arrow: "right" },
      { id: "rules", col: 2, row: 1 },
      { id: "machineLearning", col: 2, row: 2 },
      { id: "languageModel", col: 2, row: 3 },
      { id: "validation", col: 2, row: 4, check: true },
      { id: "humanReview", col: 2, row: 5 },
    ],
  },
  promptTestFramework: {
    layout: "cycle",
    columns: 3,
    rows: 3,
    steps: [
      { id: "test", col: 1, row: 1, arrow: "right" },
      { id: "failures", col: 2, row: 1, arrow: "right" },
      { id: "causes", col: 3, row: 1, arrow: "down" },
      { id: "fix", col: 3, row: 2, arrow: "left" },
      { id: "retest", col: 2, row: 2, arrow: "left" },
      { id: "validate", col: 1, row: 2, arrow: "up", check: true },
      { id: "repeat", col: 1, row: 3, colSpan: 3, note: true },
    ],
  },
};
